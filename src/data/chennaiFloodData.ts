export type NavTab =
  | 'home'
  | 'need-help'
  | 'give-help'
  | 'control-room'
  | 'alerts'
  | 'security'
  | 'food-shelter'
  | 'satellite'
  | 'weather';

export type SeverityLevel = 'Critical' | 'High' | 'Moderate' | 'Watch';

export interface ChennaiZone {
  id: string;
  name: string;
  basin: string;
  severity: SeverityLevel;
  waterDepthCm: number;
  rainfallMmHr: number;
  activeTeams: number;
  strandedEstimate: number;
  sheltersOpen: number;
  aiSummary: string;
  coordinates: { x: number; y: number };
}

export interface IncidentTicket {
  id: string;
  zoneId: string;
  zoneName: string;
  category: 'Stranded' | 'Medical' | 'Supplies' | 'Evacuation' | 'SOS Distress';
  peopleCount: number;
  waterDepth: string;
  priority: 'Urgent' | 'High' | 'Standard';
  status: 'Open' | 'Dispatched' | 'Resolved';
  reportedAt: string;
  notes: string;
  assignedUnit?: string;
  photos?: string[];
}

export interface ReservoirStatus {
  id: string;
  name: string;
  capacityPct: number;
  inflowCusecs: number;
  outflowCusecs: number;
  status: 'Surplus Discharge' | 'High Storage' | 'Controlled';
}

export interface VolunteerNeed {
  id: string;
  zoneName: string;
  item: string;
  category: 'Boats & Gear' | 'Medical' | 'Food & Water' | 'Transport';
  needed: number;
  fulfilled: number;
  unit: string;
  urgency: 'Urgent' | 'High';
}

export interface ReliefShelter {
  id: string;
  name: string;
  zoneName: string;
  occupancy: number;
  capacity: number;
  distanceKm: number;
  facilities: string;
}

export interface LiveAlertItem {
  id: string;
  title: string;
  time: string;
  severity: 'HIGH' | 'MEDIUM' | 'LOW';
  location: string;
  description: string;
  photoUrl?: string;
}

export interface RescueTeamUnit {
  id: string;
  teamName: string;
  zoneName: string;
  status: 'SAFE' | 'NEED BACKUP' | 'SOS';
  members: number;
  boatId: string;
  lastPing: string;
  coords: { x: number; y: number };
}

export interface FoodShelterFacility {
  id: string;
  name: string;
  peopleCount: number;
  foodPackets: number;
  foodCapacity: number;
  medicineStatus: string;
  waterLitres: number;
}

export interface AiAgentCardData {
  id: string;
  name: string;
  role: string;
  metricLabel: string;
  metricValue: string;
  status: 'Active' | 'Analyzing' | 'Routing';
  detail: string;
}

export const CHENNAI_ZONES: ChennaiZone[] = [
  {
    id: 'velachery',
    name: 'Velachery & Pallikaranai',
    basin: 'South Chennai Marsh Basin',
    severity: 'Critical',
    waterDepthCm: 118,
    rainfallMmHr: 44,
    activeTeams: 9,
    strandedEstimate: 142,
    sheltersOpen: 6,
    aiSummary: 'Rapid marsh backflow along Velachery Bypass; inflatable boats prioritized for ground-floor evacuations.',
    coordinates: { x: 46, y: 74 },
  },
  {
    id: 'mudichur',
    name: 'Tambaram & Mudichur',
    basin: 'Adyar Upper Catchment',
    severity: 'Critical',
    waterDepthCm: 132,
    rainfallMmHr: 48,
    activeTeams: 11,
    strandedEstimate: 185,
    sheltersOpen: 7,
    aiSummary: 'Chembarambakkam surplus discharge raising Adyar tributary levels; 4x4 high-clearance trucks active.',
    coordinates: { x: 24, y: 82 },
  },
  {
    id: 'adyar',
    name: 'Adyar & Kotturpuram',
    basin: 'Adyar River Estuary',
    severity: 'High',
    waterDepthCm: 76,
    rainfallMmHr: 36,
    activeTeams: 7,
    strandedEstimate: 64,
    sheltersOpen: 4,
    aiSummary: 'Estuary tide lock slowing runoff; riverfront apartments advised to stage on upper floors.',
    coordinates: { x: 64, y: 63 },
  },
  {
    id: 'tnagar',
    name: 'T. Nagar & Saidapet',
    basin: 'Central Urban Grid',
    severity: 'High',
    waterDepthCm: 62,
    rainfallMmHr: 34,
    activeTeams: 6,
    strandedEstimate: 48,
    sheltersOpen: 5,
    aiSummary: 'Stormwater pumps operating at 92% load near Mambalam canal; arterial roads restricted to rescue vans.',
    coordinates: { x: 50, y: 49 },
  },
  {
    id: 'ennore',
    name: 'North Chennai & Ennore',
    basin: 'Kosasthalaiyar Basin',
    severity: 'Moderate',
    waterDepthCm: 41,
    rainfallMmHr: 29,
    activeTeams: 5,
    strandedEstimate: 27,
    sheltersOpen: 5,
    aiSummary: 'Coastal surge monitored near Ennore creek; precautionary evacuation complete for low-lying wards.',
    coordinates: { x: 68, y: 21 },
  },
  {
    id: 'sholinganallur',
    name: 'OMR & Sholinganallur',
    basin: 'Buckingham Canal Corridor',
    severity: 'High',
    waterDepthCm: 84,
    rainfallMmHr: 39,
    activeTeams: 8,
    strandedEstimate: 91,
    sheltersOpen: 4,
    aiSummary: 'Canal overflow along IT corridor link roads; medical and drinking water shuttles active.',
    coordinates: { x: 63, y: 84 },
  },
];

export const INITIAL_INCIDENTS: IncidentTicket[] = [
  {
    id: 'RSC-4082',
    zoneId: 'velachery',
    zoneName: 'Velachery & Pallikaranai',
    category: 'Stranded',
    peopleCount: 5,
    waterDepth: 'Chest deep (115 cm)',
    priority: 'Urgent',
    status: 'Dispatched',
    reportedAt: '6 min ago',
    notes: 'Two senior citizens stranded on first floor near Vijayanagar 4th Main Road.',
    assignedUnit: 'NDRF Boat-04',
  },
  {
    id: 'RSC-4081',
    zoneId: 'mudichur',
    zoneName: 'Tambaram & Mudichur',
    category: 'Medical',
    peopleCount: 3,
    waterDepth: 'Waist deep (90 cm)',
    priority: 'Urgent',
    status: 'Open',
    reportedAt: '11 min ago',
    notes: 'Dialysis patient requires immediate transfer to Chromepet GH.',
  },
  {
    id: 'RSC-4079',
    zoneId: 'sholinganallur',
    zoneName: 'OMR & Sholinganallur',
    category: 'Supplies',
    peopleCount: 18,
    waterDepth: 'Knee deep (55 cm)',
    priority: 'High',
    status: 'Open',
    reportedAt: '19 min ago',
    notes: 'Residential block without power; drinking water and infant formula needed.',
  },
  {
    id: 'RSC-4076',
    zoneId: 'tnagar',
    zoneName: 'T. Nagar & Saidapet',
    category: 'Evacuation',
    peopleCount: 7,
    waterDepth: 'Waist deep (75 cm)',
    priority: 'High',
    status: 'Dispatched',
    reportedAt: '28 min ago',
    notes: 'Family near Jones Road subway requesting safe transfer to Saidapet relief camp.',
    assignedUnit: 'GCC Rescue-11',
  },
];

export const RESERVOIRS: ReservoirStatus[] = [
  {
    id: 'chembarambakkam',
    name: 'Chembarambakkam',
    capacityPct: 91,
    inflowCusecs: 6850,
    outflowCusecs: 4500,
    status: 'Surplus Discharge',
  },
  {
    id: 'puzhal',
    name: 'Red Hills (Puzhal)',
    capacityPct: 86,
    inflowCusecs: 4120,
    outflowCusecs: 2200,
    status: 'High Storage',
  },
  {
    id: 'poondi',
    name: 'Poondi Reservoir',
    capacityPct: 83,
    inflowCusecs: 5300,
    outflowCusecs: 3100,
    status: 'High Storage',
  },
  {
    id: 'cholavaram',
    name: 'Cholavaram',
    capacityPct: 74,
    inflowCusecs: 1450,
    outflowCusecs: 600,
    status: 'Controlled',
  },
];

export const VOLUNTEER_NEEDS: VolunteerNeed[] = [
  {
    id: 'need-1',
    zoneName: 'Tambaram & Mudichur',
    item: 'Inflatable Rescue Boats & Life Jackets',
    category: 'Boats & Gear',
    needed: 12,
    fulfilled: 8,
    unit: 'kits',
    urgency: 'Urgent',
  },
  {
    id: 'need-2',
    zoneName: 'Velachery & Pallikaranai',
    item: 'Clean Drinking Water (20L Cans)',
    category: 'Food & Water',
    needed: 400,
    fulfilled: 265,
    unit: 'cans',
    urgency: 'Urgent',
  },
  {
    id: 'need-3',
    zoneName: 'OMR & Sholinganallur',
    item: 'Emergency First-Aid & Insulin Coolers',
    category: 'Medical',
    needed: 60,
    fulfilled: 41,
    unit: 'packs',
    urgency: 'High',
  },
  {
    id: 'need-4',
    zoneName: 'Adyar & Kotturpuram',
    item: 'High-Clearance 4x4 Transport Volunteers',
    category: 'Transport',
    needed: 15,
    fulfilled: 11,
    unit: 'vehicles',
    urgency: 'High',
  },
];

export const RELIEF_SHELTERS: ReliefShelter[] = [
  {
    id: 'sh-1',
    name: 'Velachery Corporation School Shelter',
    zoneName: 'Velachery & Pallikaranai',
    occupancy: 210,
    capacity: 280,
    distanceKm: 1.4,
    facilities: 'Hot meals · Medical desk · Backup generator',
  },
  {
    id: 'sh-2',
    name: 'Tambaram Municipal Community Hall',
    zoneName: 'Tambaram & Mudichur',
    occupancy: 340,
    capacity: 400,
    distanceKm: 2.1,
    facilities: '24/7 ambulance · Infant care · Dry bedding',
  },
  {
    id: 'sh-3',
    name: 'Saidapet Anna Auditorium Camp',
    zoneName: 'T. Nagar & Saidapet',
    occupancy: 145,
    capacity: 250,
    distanceKm: 1.8,
    facilities: 'Potable water · Charging station · Doctor on call',
  },
  {
    id: 'sh-4',
    name: 'Sholinganallur Govt Higher Sec. Camp',
    zoneName: 'OMR & Sholinganallur',
    occupancy: 175,
    capacity: 300,
    distanceKm: 2.6,
    facilities: 'Hot meals · Boat staging point · First aid',
  },
];

export const HOURLY_RAINFALL = [
  { hour: '18:00', mm: 26 },
  { hour: '19:00', mm: 31 },
  { hour: '20:00', mm: 38 },
  { hour: '21:00', mm: 44 },
  { hour: '22:00', mm: 49 },
  { hour: '23:00', mm: 42 },
  { hour: '00:00', mm: 35 },
  { hour: '01:00', mm: 28 },
];

export const INITIAL_ALERTS: LiveAlertItem[] = [
  {
    id: 'alt-1',
    title: 'Velachery Flood Rising',
    time: '2 min ago · 21:44 IST',
    severity: 'HIGH',
    location: 'Velachery Bypass & Vijayanagar',
    description: 'Water level rose +18 cm in 30 minutes due to Pallikaranai marsh overflow. Move to upper floors.',
  },
  {
    id: 'alt-2',
    title: 'Chembarambakkam Water Release',
    time: '9 min ago · 21:37 IST',
    severity: 'HIGH',
    location: 'Chembarambakkam Surplus Weir',
    description: 'Surplus outflow increased to 4,500 cusecs into Adyar river channel. Low-lying bank wards on alert.',
  },
  {
    id: 'alt-3',
    title: 'Tambaram Road Blocked',
    time: '14 min ago · 21:32 IST',
    severity: 'MEDIUM',
    location: 'GST Road & Mudichur Link',
    description: 'Subway submerged under 1.1m water. Traffic diverted via Outer Ring Road high-clearance corridor.',
  },
  {
    id: 'alt-4',
    title: 'Adyar Rescue Team Arriving',
    time: '18 min ago · 21:28 IST',
    severity: 'LOW',
    location: 'Kotturpuram & Adyar Bridge',
    description: 'NDRF Boat-07 and two inflatable dinghies entering Surya Nagar lane for planned evacuation.',
  },
  {
    id: 'alt-5',
    title: 'Power Cut in T.Nagar',
    time: '24 min ago · 21:22 IST',
    severity: 'MEDIUM',
    location: 'T. Nagar & Mambalam Feeder',
    description: 'Preventive feeder shutdown during transformer waterlogging mitigation. Emergency generators active.',
  },
];

export const INITIAL_RESCUE_TEAMS: RescueTeamUnit[] = [
  {
    id: 'team-a',
    teamName: 'Team A Anna Nagar',
    zoneName: 'Anna Nagar West & Koyambedu',
    status: 'SAFE',
    members: 6,
    boatId: 'NDRF-A01',
    lastPing: '18 sec ago',
    coords: { x: 34, y: 31 },
  },
  {
    id: 'team-b',
    teamName: 'Team B Velachery',
    zoneName: 'Velachery 100ft Bypass',
    status: 'NEED BACKUP',
    members: 5,
    boatId: 'NDRF-B04',
    lastPing: '6 sec ago',
    coords: { x: 48, y: 72 },
  },
  {
    id: 'team-c',
    teamName: 'Team C Tambaram',
    zoneName: 'Tambaram & Mudichur Basin',
    status: 'SAFE',
    members: 7,
    boatId: 'GCC-C09',
    lastPing: '22 sec ago',
    coords: { x: 24, y: 80 },
  },
  {
    id: 'team-d',
    teamName: 'Team D Adyar',
    zoneName: 'Adyar Estuary & Kotturpuram',
    status: 'SOS',
    members: 4,
    boatId: 'NDRF-D02',
    lastPing: '2 sec ago',
    coords: { x: 64, y: 61 },
  },
];

export const INITIAL_FOOD_SHELTERS: FoodShelterFacility[] = [
  {
    id: 'fs-velachery',
    name: 'Velachery Shelter',
    peopleCount: 450,
    foodPackets: 1200,
    foodCapacity: 1600,
    medicineStatus: 'Medicine Available',
    waterLitres: 3200,
  },
  {
    id: 'fs-tambaram',
    name: 'Tambaram Shelter',
    peopleCount: 300,
    foodPackets: 800,
    foodCapacity: 1200,
    medicineStatus: 'Medicine Available',
    waterLitres: 2400,
  },
  {
    id: 'fs-adyar',
    name: 'Adyar Shelter',
    peopleCount: 200,
    foodPackets: 650,
    foodCapacity: 1000,
    medicineStatus: 'Medicine Available',
    waterLitres: 1850,
  },
];

export const AI_AGENTS: AiAgentCardData[] = [
  {
    id: 'agent-vision',
    name: 'Vision Agent',
    role: 'Drone & CCTV Waterline Detection',
    metricLabel: 'Frames Analyzed',
    metricValue: '1,420 / min',
    status: 'Active',
    detail: 'Detecting submerged vehicles and rooftop distress flags across South Chennai feeds.',
  },
  {
    id: 'agent-damage',
    name: 'Damage Agent',
    role: 'Structural & Roadway Impact Scoring',
    metricLabel: 'Corridors Assessed',
    metricValue: '38 Wards',
    status: 'Analyzing',
    detail: 'Flagging inundated arterial subways and power transformer flood proximity.',
  },
  {
    id: 'agent-geo',
    name: 'Geo Agent',
    role: 'SAR Elevation & Pinpoint Localization',
    metricLabel: 'Accuracy',
    metricValue: 'Accuracy 8.5m',
    status: 'Active',
    detail: 'Triangulating citizen SOS coordinates against LiDAR street-level flood depth.',
  },
  {
    id: 'agent-priority',
    name: 'Priority Agent',
    role: 'Life-Safety Triage Classification',
    metricLabel: 'Severity Tiers',
    metricValue: 'HIGH / MEDIUM / LOW',
    status: 'Routing',
    detail: 'Ranking medical & chest-deep stranded calls above supply requests in real time.',
  },
  {
    id: 'agent-planner',
    name: 'Planner Agent',
    role: 'Boat & 4x4 Fleet Route Optimization',
    metricLabel: 'Active Routes',
    metricValue: '14 Boat Loops',
    status: 'Active',
    detail: 'Computing dry-corridor staging hubs and minimizing boat turnaround under 9 min.',
  },
];
