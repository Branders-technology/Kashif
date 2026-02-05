import { CameraType, FixedCamera, RiskPoint } from './types';

export const COLORS = {
  day: {
    bg: '#F2F2F7',
    card: 'rgba(255, 255, 255, 0.7)',
    text: '#000000',
    blue: '#007AFF',
    orange: '#FF9500',
    red: '#FF3B30'
  },
  night: {
    bg: '#1C1C1E',
    card: 'rgba(44, 44, 46, 0.7)',
    text: '#FFFFFF',
    blue: '#0A84FF',
    orange: '#FF9F0A',
    red: '#FF453A'
  }
};

// Historical Risk Data for Jordan (Amman Hot Spots)
export const HISTORICAL_RISK_DATA: RiskPoint[] = [
  { location: { lat: 31.8512, lng: 35.9124 }, riskWeight: 1.0 }, // Airport Road High Risk
  { location: { lat: 31.8550, lng: 35.9110 }, riskWeight: 0.8 },
  { location: { lat: 31.8600, lng: 35.9080 }, riskWeight: 0.7 },
  { location: { lat: 31.9542, lng: 35.8576 }, riskWeight: 0.9 }, // Seventh Circle
  { location: { lat: 31.9441, lng: 35.8923 }, riskWeight: 0.6 }, // Abdoun Bridge
  { location: { lat: 31.9400, lng: 35.9300 }, riskWeight: 0.5 }, // Downhill curves
  { location: { lat: 31.9380, lng: 35.9320 }, riskWeight: 1.0 },
  { location: { lat: 31.9700, lng: 35.8400 }, riskWeight: 0.7 }, // Near University of Jordan
];

export const FIXED_CAMERAS: FixedCamera[] = [
  {
    id: 'c1',
    name: 'Airport Road Northbound 1',
    location: { lat: 31.8512, lng: 35.9124 },
    type: CameraType.AVG_SPEED_START,
    speedLimit: 100,
    heading: 345,
    isBidirectional: false
  },
  {
    id: 'c2',
    name: 'Airport Road Northbound 2',
    location: { lat: 31.8924, lng: 35.9012 },
    type: CameraType.AVG_SPEED_END,
    speedLimit: 100,
    heading: 345,
    isBidirectional: false
  },
  {
    id: 'c3',
    name: 'Seventh Circle Fixed',
    location: { lat: 31.9542, lng: 35.8576 },
    type: CameraType.SPEED_FIXED,
    speedLimit: 80,
    heading: 0,
    isBidirectional: true
  },
  {
    id: 'c4',
    name: 'Abdoun Bridge Speed',
    location: { lat: 31.9441, lng: 35.8923 },
    type: CameraType.RED_LIGHT,
    speedLimit: 60,
    heading: 270,
    isBidirectional: false
  }
];
