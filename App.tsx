import React, { useState, useEffect, useRef } from 'react';
import { CameraType, ReportType, Location, LiveReport, SafetyStatus, SearchResult, HazardType } from './types';
import { FIXED_CAMERAS, HISTORICAL_RISK_DATA } from './constants';
import { calculateDistance, calculateHeading, isAligned, calculateReportConfidence, projectGhostLocation, findGhostPatrolMatch } from './services/logic';
import DashboardIsland from './components/DashboardIsland';
import TopAlertIsland from './components/TopAlertIsland';
import MapView from './components/MapView';
import ConfirmationPrompt from './components/ConfirmationPrompt';
import SearchOverlay from './components/SearchOverlay';
import { performMapSearch } from './services/ai';

const DECAY_THRESHOLD = -3;
const DECAY_INTERVAL_MS = 60000; 
const CONFIDENCE_LIVE_THRESHOLD = 0.7; // Red/Live
const CONFIDENCE_PENDING_THRESHOLD = 0.4; // Yellow/Pending

const App: React.FC = () => {
  const [isNight, setIsNight] = useState(false);
  const [userLocation, setUserLocation] = useState<Location>({ lat: 31.9454, lng: 35.9284 });
  const [heading, setHeading] = useState(0);
  const [speed, setSpeed] = useState(0);
  const [speedHistory, setSpeedHistory] = useState<{speed: number, time: number}[]>([]);
  const [currentLimit, setCurrentLimit] = useState<number | null>(100);
  const [activeAlert, setActiveAlert] = useState<{ type: string; distance: number; voice?: string } | null>(null);
  const [safetyStatus, setSafetyStatus] = useState<SafetyStatus>(SafetyStatus.SAFE);
  const [mapFollowsUser, setMapFollowsUser] = useState(true);
  const [locationError, setLocationError] = useState<string | null>(null);

  // User Mock (Kashif Karma)
  const [userTrustScore, setUserTrustScore] = useState(0.7);

  // Search State
  const [isSearchOpen, setIsSearchOpen] = useState(false);
  const [isSearching, setIsSearching] = useState(false);
  const [aiResponse, setAiResponse] = useState<string | null>(null);
  const [searchResults, setSearchResults] = useState<SearchResult[]>([]);

  // Live Reports State
  const [liveReports, setLiveReports] = useState<LiveReport[]>([]);
  const [promptReport, setPromptReport] = useState<LiveReport | null>(null);
  const [interactedReportIds, setInteractedReportIds] = useState<Record<string, boolean>>({});

  useEffect(() => {
    const matchMedia = window.matchMedia('(prefers-color-scheme: dark)');
    setIsNight(matchMedia.matches);
    const handler = (e: MediaQueryListEvent) => setIsNight(e.matches);
    matchMedia.addEventListener('change', handler);
    return () => matchMedia.removeEventListener('change', handler);
  }, []);

  // Telematics tracking for sudden deceleration
  useEffect(() => {
    setSpeedHistory(prev => {
      const now = Date.now();
      const updated = [...prev, { speed, time: now }];
      return updated.filter(s => now - s.time < 15000); // Keep 15s history
    });
  }, [speed]);

  // Geolocation Logic
  useEffect(() => {
    let watchId: number;
    if (!navigator.geolocation) {
      setLocationError("Geolocation is not supported by your browser.");
      return;
    }

    const handlePositionUpdate = (pos: GeolocationPosition) => {
      setLocationError(null);
      const { latitude, longitude, heading: posHeading, speed: posSpeed } = pos.coords;
      const newLoc = { lat: latitude, lng: longitude };
      let kmh = posSpeed ? posSpeed * 3.6 : 0;
      if (kmh < 2) kmh = 0;
      setSpeed(Math.round(kmh));
      if (posHeading !== null) {
        setHeading(posHeading);
      } else if (kmh > 5) {
        setHeading(calculateHeading(userLocation, newLoc));
      }
      setUserLocation(newLoc);
    };

    const handleError = (err: GeolocationPositionError) => {
      switch(err.code) {
        case err.PERMISSION_DENIED: setLocationError("Location access denied."); break;
        case err.POSITION_UNAVAILABLE: setLocationError("Location unavailable."); break;
        default: setLocationError("GPS error occurred.");
      }
    };

    watchId = navigator.geolocation.watchPosition(handlePositionUpdate, handleError, {
      enableHighAccuracy: true,
      maximumAge: 0,
      timeout: 10000
    });
    return () => navigator.geolocation.clearWatch(watchId);
  }, [userLocation]);

  /**
   * Predictive Engine Loop: Ghost Patrol Update & Decay
   */
  useEffect(() => {
    const predictiveInterval = setInterval(() => {
      const now = Date.now();
      setLiveReports(prevReports => {
        return prevReports
          .map(report => {
            // Logic 1: Ghost Patrol Movement
            if (report.isGhost && report.velocity) {
              const projected = projectGhostLocation(
                report.location, 
                report.heading, 
                report.velocity, 
                DECAY_INTERVAL_MS / 1000
              );
              return { ...report, location: projected, timestamp: now };
            }

            // Logic 2: Standard Karma Decay
            const timeSinceUpdate = now - report.timestamp;
            const needsDecay = timeSinceUpdate > 300000; // 5 Mins
            
            if (needsDecay) {
              return { 
                ...report, 
                confirmationScore: report.confirmationScore - 1,
                timestamp: now 
              };
            }
            return report;
          })
          .filter(report => 
            report.confirmationScore >= DECAY_THRESHOLD && 
            now < report.validUntil &&
            report.confidenceScore > CONFIDENCE_PENDING_THRESHOLD
          );
      });
    }, DECAY_INTERVAL_MS);

    return () => clearInterval(predictiveInterval);
  }, []);

  // Alert & Safety Logic
  useEffect(() => {
    let closestAlert = null;
    let minDistance = 5000; 
    let newSafetyStatus = SafetyStatus.SAFE;
    let activeLimit = 100;

    if (speed > (currentLimit || 100) + 5) {
      newSafetyStatus = SafetyStatus.DANGER;
    }

    // Fixed Infrastructure Check
    for (const cam of FIXED_CAMERAS) {
      const dist = calculateDistance(userLocation, cam.location);
      const aligned = cam.isBidirectional || isAligned(heading, cam.heading);
      if (dist < 1000 && aligned) {
        if (newSafetyStatus !== SafetyStatus.DANGER) newSafetyStatus = SafetyStatus.CAUTION;
        if (dist < 200) newSafetyStatus = SafetyStatus.DANGER;
        if (dist < 600) {
          closestAlert = { type: cam.type === CameraType.RED_LIGHT ? 'Red Light' : 'Fixed Radar', distance: dist };
          activeLimit = cam.speedLimit;
        }
      }
    }

    // Live Hazard / Patrol Check
    let nearbyLiveReportToPrompt: LiveReport | null = null;
    for (const report of liveReports) {
      // Discard low-confidence (Pending) reports from active alerts unless confirmed
      if (report.confidenceScore < CONFIDENCE_LIVE_THRESHOLD) continue;

      const dist = calculateDistance(userLocation, report.location);
      const detectionRadius = report.hazardType === HazardType.policeMoving ? 2000 : 1000;

      if (dist < detectionRadius) {
        if (newSafetyStatus !== SafetyStatus.DANGER) newSafetyStatus = SafetyStatus.CAUTION;
        if (dist < 200) newSafetyStatus = SafetyStatus.DANGER;
        
        if (dist < minDistance) {
          minDistance = dist;
          if (!closestAlert) {
            let typeLabel = report.isGhost ? "Ghost Patrol" : "Hazard";
            let voiceMsg = "Caution. Hazard ahead.";
            
            if (report.hazardType === HazardType.surveillance) {
              typeLabel = "Smart Cam";
              voiceMsg = "Smart Camera Ahead. Check Belt.";
            } else if (report.hazardType === HazardType.policeMoving) {
              typeLabel = "Patrol";
              voiceMsg = "Police patrol reported in this area.";
            } else if (report.hazardType === HazardType.speedMoving) {
              typeLabel = "Radar Gun";
            }

            closestAlert = { type: typeLabel, distance: dist, voice: voiceMsg };
          }
        }
      }

      if (dist < 300 && !interactedReportIds[report.id]) nearbyLiveReportToPrompt = report;
    }

    setCurrentLimit(activeLimit);
    setSafetyStatus(newSafetyStatus);
    setPromptReport(nearbyLiveReportToPrompt);
    setActiveAlert(closestAlert);
  }, [userLocation, heading, speed, currentLimit, liveReports, interactedReportIds]);

  const handleReport = (reportTypeStr: string) => {
    const now = Date.now();
    let type = ReportType.MOBILE_RADAR;
    let hazard = HazardType.speedMoving;
    let ttl = 30 * 60 * 1000;

    if (reportTypeStr === 'Hazard') {
       type = ReportType.ACCIDENT;
       hazard = HazardType.policeStopping;
       ttl = 60 * 60 * 1000;
    } else if (reportTypeStr === 'Camera') {
       type = ReportType.SURVEILLANCE;
       hazard = HazardType.surveillance;
       ttl = 120 * 60 * 1000;
    } else if (reportTypeStr === 'Police') {
       type = ReportType.POLICE_STOP;
       hazard = HazardType.policeMoving;
       ttl = 45 * 60 * 1000;
    }

    // Trust & Verify Algorithm (Telematics)
    const recentSpeeds = speedHistory.filter(s => now - s.time < 10000);
    const maxSpeedRecent = recentSpeeds.length > 0 ? Math.max(...recentSpeeds.map(s => s.speed)) : speed;
    const deceleration = Math.max(0, maxSpeedRecent - speed);

    // Get Risk Context (Heat Map weight)
    const riskContext = HISTORICAL_RISK_DATA.find(p => calculateDistance(p.location, userLocation) < 500)?.riskWeight || 0.1;

    const confidence = calculateReportConfidence(userTrustScore, riskContext, deceleration);

    const newReport: LiveReport = {
      id: Math.random().toString(36).substr(2, 9),
      location: { ...userLocation },
      type,
      hazardType: hazard,
      heading,
      timestamp: now,
      validUntil: now + ttl,
      confirmationScore: 1,
      confidenceScore: confidence
    };

    // Task 2: Ghost Patrol Integration
    if (hazard === HazardType.policeMoving) {
      const match = findGhostPatrolMatch(newReport, liveReports);
      if (match) {
        // Calculate velocity based on Point A to Point B
        const dist = calculateDistance(match.location, newReport.location);
        const timeHrs = (now - match.timestamp) / 3600000;
        const velocity = Math.min(dist / 1000 / timeHrs, 120); // Cap at 120km/h
        
        // Spawn Ghost Pin
        const ghost: LiveReport = {
          ...newReport,
          id: `ghost-${newReport.id}`,
          isGhost: true,
          velocity: velocity,
          confidenceScore: 0.9 // Higher confidence because it's vectored
        };
        setLiveReports(prev => [...prev, newReport, ghost]);
      } else {
        setLiveReports(prev => [...prev, newReport]);
      }
    } else {
      setLiveReports(prev => [...prev, newReport]);
    }

    setInteractedReportIds(prev => ({ ...prev, [newReport.id]: true }));
  };

  const handleSearch = async (query: string) => {
    setIsSearching(true);
    setAiResponse(null);
    setSearchResults([]);
    const { text, results } = await performMapSearch(query, userLocation);
    setAiResponse(text);
    setSearchResults(results);
    setIsSearching(false);
  };

  const confirmReport = (reportId: string) => {
    setLiveReports(prev => prev.map(r => 
      r.id === reportId ? { 
        ...r, 
        confirmationScore: r.confirmationScore + 1, 
        confidenceScore: Math.min(r.confidenceScore + 0.1, 1.0),
        timestamp: Date.now() 
      } : r
    ));
    setUserTrustScore(prev => Math.min(prev + 0.01, 1.0));
    setInteractedReportIds(prev => ({ ...prev, [reportId]: true }));
    setPromptReport(null);
  };

  const dismissReport = (reportId: string) => {
    setLiveReports(prev => {
      const updated = prev.map(r => 
        r.id === reportId ? { ...r, confirmationScore: r.confirmationScore - 1, timestamp: Date.now() } : r
      );
      return updated.filter(r => r.confirmationScore >= DECAY_THRESHOLD);
    });
    setUserTrustScore(prev => Math.max(prev - 0.05, 0.1));
    setInteractedReportIds(prev => ({ ...prev, [reportId]: true }));
    setPromptReport(null);
  };

  return (
    <div className={`w-screen h-screen relative overflow-hidden transition-colors duration-500 ${isNight ? 'bg-black' : 'bg-[#F2F2F7]'}`}>
      
      <MapView 
        userLocation={userLocation} 
        cameras={FIXED_CAMERAS} 
        liveReports={liveReports}
        isNight={isNight} 
        heading={heading}
        followUser={mapFollowsUser}
        onMapInteraction={() => setMapFollowsUser(false)}
      />

      {locationError && (
        <div className="absolute inset-0 z-[200] flex items-center justify-center bg-black/60 glass">
          <div className="bg-white dark:bg-[#1C1C1E] p-8 rounded-[32px] shadow-2xl max-w-[85%] text-center border border-white/10">
            <h2 className="text-black dark:text-white text-xl font-black uppercase mb-2">Location Required</h2>
            <p className="text-zinc-500 dark:text-zinc-400 text-sm mb-6">{locationError}</p>
            <button onClick={() => window.location.reload()} className="w-full py-4 bg-blue-500 text-white font-black uppercase text-xs rounded-2xl">Re-Authorize GPS</button>
          </div>
        </div>
      )}

      {isSearchOpen && (
        <SearchOverlay 
          onClose={() => setIsSearchOpen(false)} 
          onSearch={handleSearch}
          isNight={isNight}
          isSearching={isSearching}
          aiResponse={aiResponse}
          results={searchResults}
        />
      )}

      {!locationError && <TopAlertIsland activeAlert={activeAlert} safetyStatus={safetyStatus} isNight={isNight} />}

      {promptReport && (
        <ConfirmationPrompt 
          key={promptReport.id}
          type={promptReport.type.replace('_', ' ')}
          onConfirm={() => confirmReport(promptReport.id)}
          onDismiss={() => dismissReport(promptReport.id)}
          isNight={isNight}
        />
      )}

      <div className="absolute inset-0 pointer-events-none flex flex-col justify-end items-center p-5 gap-4">
        {!mapFollowsUser && !locationError && (
          <button onClick={() => setMapFollowsUser(true)} className="pointer-events-auto w-12 h-12 rounded-full bg-white/90 glass shadow-lg flex items-center justify-center text-blue-500 active:scale-90 transition-transform mb-4 border border-white/20">
            <svg className="w-6 h-6" fill="currentColor" viewBox="0 0 24 24"><path d="M12 8c-2.21 0-4 1.79-4 4s1.79 4 4 4 4-1.79 4-4-1.79-4-4-4zm8.94 3c-.46-4.17-3.77-7.48-7.94-7.94V1h-2v2.06C6.83 3.52 3.52 6.83 3.06 11H1v2h2.06c.46 4.17 3.77 7.48 7.94 7.94V23h2v-2.06c4.17-.46 7.48-3.77 7.94-7.94H23v-2h-2.06zM12 19c-3.87 0-7-3.13-7-7s3.13-7 7-7 7 3.13 7 7-3.13 7-7 7z"/></svg>
          </button>
        )}
        {!locationError && (
          <div className="pointer-events-auto w-full flex justify-center">
            <DashboardIsland speed={speed} limit={currentLimit} safetyStatus={safetyStatus} isNight={isNight} onReport={handleReport} onSearchClick={() => setIsSearchOpen(true)} />
          </div>
        )}
      </div>

      {safetyStatus === SafetyStatus.DANGER && !locationError && (
        <div className="fixed inset-0 pointer-events-none border-[12px] border-red-500/30 animate-pulse z-[150]" />
      )}
    </div>
  );
};

export default App;
