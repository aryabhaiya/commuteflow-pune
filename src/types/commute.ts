export type WorkspaceTab =
  | 'trip'
  | 'map'
  | 'departures'
  | 'advisor'
  | 'pass'
  | 'scanner'
  | 'admin';

export type JourneyDirection = 'going' | 'return';

export type ThemePresetId = 'pune-saffron' | 'metro-aqua' | 'daylight-crisp' | 'custom';

export type PassTier = 'vidyarthi' | 'smartcard' | 'cash';

export type TransitMode =
  | 'metro_combo'
  | 'metro_aqua'
  | 'metro_purple'
  | 'pmpml_bus'
  | 'shared_auto'
  | 'direct_auto'
  | 'split_auto'
  | 'walk';

export type LocationId =
  | 'viman-nagar'
  | 'vit-pune'
  | 'fc-road'
  | 'kharadi-eon'
  | 'yerawada-area'
  | 'ramwadi-metro'
  | 'swargate-metro'
  | 'district-court'
  | 'deccan-metro'
  | 'yerawada-metro';

export interface PuneLocation {
  id: LocationId;
  label: string;
  shortLabel: string;
  category: 'Metro Station' | 'College / Landmark' | 'IT Park / Hub';
  nearestMetro: string;
  metroLine: 'Aqua Line' | 'Purple Line' | 'Interchange';
  feederBuses: string[];
}

export interface CorridorPresetChip {
  id: string;
  label: string;
  originId: LocationId;
  destinationId: LocationId;
}

export interface MetroStationNode {
  id: string;
  name: string;
  line: 'aqua' | 'purple' | 'pink' | 'purple_pink' | 'interchange';
  x: number;
  y: number;
  labelDx: number;
  labelDy: number;
  labelAnchor: 'start' | 'middle' | 'end';
  locationId: LocationId;
  feederBuses: string[];
  interchangeNote: string;
  gatesInfo: string;
}

export interface HubBucketState {
  hubName: string;
  bucketALabel: string;
  bucketACount: number;
  bucketACapacity: number;
  bucketBLabel: string;
  bucketBCount: number;
  bucketBCapacity: number;
  cooldownMinutes: number;
  isRushHour: boolean;
}

export interface CommuteConditions {
  heavyRain: boolean;
  runningLate: boolean;
  heavyBag: boolean;
  feelingTired: boolean;
}

export interface RouteLeg {
  stepNumber: number;
  mode: TransitMode;
  stepTitle: string;
  directions: string;
  durationMinutes: number;
  fareDisplay: string;
  fareInr: number;
  lineBadge?: string;
}

export interface CommutePlanResponse {
  planTitle: string;
  vibeTag: string;
  goingFareInr: number;
  returnFareInr: number;
  roundTripTotalInr: number;
  remainingRoundTripBudgetInr: number;
  budgetStatus: 'Within Budget' | 'Tight Fit' | 'Over Budget';
  totalDurationMinutes: number;
  legs: RouteLeg[];
  travelTip: string;
  localNote: string;
}

export interface BusScanResponse {
  documentType: 'Marathi Bus Board' | 'PMPML Ticket Receipt' | 'Metro / Transit Sign' | 'Other';
  detectedMarathiText: string;
  englishTranslation: string;
  routeNumber: string;
  originStop: string;
  destinationStop: string;
  viaStops: string[];
  extractedFareInr: number | null;
  corridorMatch: string;
  studentTip: string;
}

export interface UserProfile {
  isLoggedIn: boolean;
  name: string;
  email: string;
  collegeOrWorkplace: string;
  defaultOriginId: LocationId;
  defaultDestinationId: LocationId;
  defaultBudgetInr: number;
  passTier: PassTier;
  passId: string;
}

export interface ChatMessage {
  id: string;
  role: 'user' | 'assistant';
  text: string;
  timestamp: string;
}
