import { Location, LiveReport, HazardType, ReportType } from '../types';

/**
 * Haversine formula to calculate distance between two points in meters
 */
export const calculateDistance = (l1: Location, l2: Location): number => {
  const R = 6371e3; // metres
  const φ1 = (l1.lat * Math.PI) / 180;
  const φ2 = (l2.lat * Math.PI) / 180;
  const Δφ = ((l2.lat - l1.lat) * Math.PI) / 180;
  const Δλ = ((l2.lng - l1.lng) * Math.PI) / 180;

  const a =
    Math.sin(Δφ / 2) * Math.sin(Δφ / 2) +
    Math.cos(φ1) * Math.cos(φ2) * Math.sin(Δλ / 2) * Math.sin(Δλ / 2);
  const c = 2 * Math.atan2(Math.sqrt(a), Math.sqrt(1 - a));

  return R * c;
};

/**
 * Calculate heading between two points in degrees
 */
export const calculateHeading = (l1: Location, l2: Location): number => {
  const y = Math.sin((l2.lng - l1.lng) * (Math.PI / 180)) * Math.cos(l2.lat * (Math.PI / 180));
  const x =
    Math.cos(l1.lat * (Math.PI / 180)) * Math.sin(l2.lat * (Math.PI / 180)) -
    Math.sin(l1.lat * (Math.PI / 180)) *
      Math.cos(l2.lat * (Math.PI / 180)) *
      Math.cos((l2.lng - l1.lng) * (Math.PI / 180));
  const θ = Math.atan2(y, x);
  return ((θ * 180) / Math.PI + 360) % 360;
};

/**
 * Directional Filtering Logic
 */
export const isAligned = (driverHeading: number, cameraHeading: number, threshold: number = 45): boolean => {
  const diff = Math.abs(driverHeading - cameraHeading);
  const normalizedDiff = Math.min(diff, 360 - diff);
  return normalizedDiff <= threshold;
};

/**
 * Task 1: Trust & Verify Algorithm
 * Weighs User History, Location Risk, and Telematics (Deceleration).
 */
export const calculateReportConfidence = (
  userTrustScore: number, // 0.5 to 1.0
  locationRiskWeight: number, // 0.0 to 1.0
  decelerationMagnitude: number // Speed drop in last 10s (km/h)
): number => {
  // Factor 1: User History (40%)
  const historyScore = userTrustScore * 0.4;
  
  // Factor 2: Location Context (30%)
  const contextScore = locationRiskWeight * 0.3;
  
  // Factor 3: Telematics (30%) - 15km/h drop is 100% telemetry confidence
  const telematicsScore = Math.min(decelerationMagnitude / 15, 1.0) * 0.3;
  
  return historyScore + contextScore + telematicsScore;
};

/**
 * Task 2: Ghost Patrol Vectoring
 * Projects the future location of a moving police car based on previous reports.
 */
export const projectGhostLocation = (
  currentLoc: Location,
  heading: number,
  velocityKmh: number,
  timeElapsedSec: number
): Location => {
  const R = 6371000; // Earth radius in meters
  const dist = (velocityKmh / 3.6) * timeElapsedSec; // Distance in meters
  
  const lat1 = currentLoc.lat * Math.PI / 180;
  const lon1 = currentLoc.lng * Math.PI / 180;
  const brng = heading * Math.PI / 180;

  const lat2 = Math.asin(Math.sin(lat1) * Math.cos(dist / R) +
    Math.cos(lat1) * Math.sin(dist / R) * Math.cos(brng));
  const lon2 = lon1 + Math.atan2(Math.sin(brng) * Math.sin(dist / R) * Math.cos(lat1),
    Math.cos(dist / R) - Math.sin(lat1) * Math.sin(lat2));

  return {
    lat: lat2 * 180 / Math.PI,
    lng: lon2 * 180 / Math.PI
  };
};

/**
 * Clusters reports to identify if they belong to the same moving patrol.
 */
export const findGhostPatrolMatch = (
  newReport: LiveReport,
  existingReports: LiveReport[]
): LiveReport | null => {
  return existingReports.find(r => 
    r.hazardType === HazardType.policeMoving &&
    r.id !== newReport.id &&
    calculateDistance(r.location, newReport.location) < 10000 && // Within 10km
    Math.abs(r.heading - newReport.heading) < 30 && // Same direction
    (newReport.timestamp - r.timestamp) < 900000 // Within 15 mins
  ) || null;
};
