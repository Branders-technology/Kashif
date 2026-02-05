export enum CameraType {
  RED_LIGHT = 'RED_LIGHT',
  SPEED_FIXED = 'SPEED_FIXED',
  AVG_SPEED_START = 'AVG_SPEED_START',
  AVG_SPEED_END = 'AVG_SPEED_END'
}

export enum ReportType {
  MOBILE_RADAR = 'MOBILE_RADAR',
  POLICE_STOP = 'POLICE_STOP',
  ACCIDENT = 'ACCIDENT',
  SURVEILLANCE = 'SURVEILLANCE'
}

export enum HazardType {
  speedStatic = 'speedStatic',       // Fixed Box
  speedMoving = 'speedMoving',       // Radar Gun
  policeMoving = 'policeMoving',     // Patrol
  policeStopping = 'policeStopping', // Ambush/Checkpoint
  surveillance = 'surveillance'      // Seatbelt/Phone Camera
}

export enum SafetyStatus {
  SAFE = 'SAFE',
  CAUTION = 'CAUTION',
  DANGER = 'DANGER'
}

export interface Location {
  lat: number;
  lng: number;
}

export interface RiskPoint {
  location: Location;
  riskWeight: number; // 0.0 to 1.0
}

export interface FixedCamera {
  id: string;
  location: Location;
  type: CameraType;
  speedLimit: number;
  heading: number; // 0-360
  isBidirectional: boolean;
  name?: string;
}

export interface LiveReport {
  id: string;
  location: Location;
  type: ReportType;
  hazardType: HazardType;
  heading: number;
  timestamp: number;
  validUntil: number;
  confirmationScore: number;
  confidenceScore: number; // 0.0 to 1.0
  isGhost?: boolean;       // Predicted moving patrol
  velocity?: number;       // Predicted speed in km/h for Ghost Patrols
  riskWeight?: number;
}

export interface SearchResult {
  title: string;
  location: Location;
  uri: string;
  snippet?: string;
}
