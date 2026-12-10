import type { EmergencyIncident } from '../types/dashboard';

export const INITIAL_INCIDENTS: EmergencyIncident[] = [
  {
    id: 'INC-2041',
    title: 'Flash Flood — Brahmaputra North Basin',
    type: 'Flood',
    severity: 'Critical',
    status: 'Response in Progress',
    location: 'Dhemaji Lowland Cluster, Ward 4–9',
    region: 'Sector 4 · Riverine Zone',
    description:
      'Rapid embankment breach following 180mm overnight rainfall. Submerging residential pockets and cutting off primary road access.',
    affectedPeople: 14200,
    reportedAt: '2026-12-10T06:15',
    contactInfo: 'District Control Room · +91-98001-44210',
    coordinates: { lat: 27.48, lng: 94.55 }, // Simulated coordinates
    timeline: [
      {
        id: 'TL-1',
        status: 'Reported',
        timestamp: '2026-12-10 06:15',
        note: 'Initial distress call received from Ward 4 Panchayat.',
        updatedBy: 'Dispatch Desk',
      },
      {
        id: 'TL-2',
        status: 'Verified',
        timestamp: '2026-12-10 06:32',
        note: 'Confirmed via river gauge telemetry and local responder.',
        updatedBy: 'Ops Coordinator',
      },
      {
        id: 'TL-3',
        status: 'Response in Progress',
        timestamp: '2026-12-10 07:05',
        note: '2 rescue boats and 1 medical unit dispatched.',
        updatedBy: 'Ops Coordinator',
      },
    ],
  },
  {
    id: 'INC-2039',
    title: 'Bridge Washout — Highway NH-27',
    type: 'Flood',
    severity: 'Critical',
    status: 'Response in Progress',
    location: 'Km 142, East Corridor Culvert',
    region: 'Sector 2 · East Corridor',
    description:
      'Approach slab washed out by swollen tributary, isolating 3 relief staging posts.',
    affectedPeople: 6800,
    reportedAt: '2026-12-10T05:40',
    contactInfo: 'NHAI Field Engineer · +91-98001-77320',
    coordinates: { lat: 26.75, lng: 92.80 }, // Simulated coordinates
    timeline: [
      {
        id: 'TL-4',
        status: 'Reported',
        timestamp: '2026-12-10 05:40',
        note: 'Convoy #12 reported impassable crossing.',
        updatedBy: 'Fleet Telemetry',
      },
      {
        id: 'TL-5',
        status: 'Verified',
        timestamp: '2026-12-10 05:55',
        note: 'Structural damage verified by highway patrol.',
        updatedBy: 'Ops Coordinator',
      },
      {
        id: 'TL-6',
        status: 'Response in Progress',
        timestamp: '2026-12-10 06:20',
        note: 'Alternate corridor routing initiated.',
        updatedBy: 'Ops Coordinator',
      },
    ],
  },
  {
    id: 'INC-2036',
    title: 'Substation Fire & Waterlogging',
    type: 'Fire',
    severity: 'High',
    status: 'Verified',
    location: '33kV Coastal Grid Substation',
    region: 'Sector 7 · Coastal District',
    description:
      'Transformer short-circuit triggered localized fire during coastal surge; power cut to 4 shelters.',
    affectedPeople: 9500,
    reportedAt: '2026-12-10T04:50',
    contactInfo: 'Grid Safety Officer · +91-98001-55109',
    coordinates: { lat: 26.14, lng: 91.73 }, // Simulated coordinates
    timeline: [
      {
        id: 'TL-7',
        status: 'Reported',
        timestamp: '2026-12-10 04:50',
        note: 'Automated grid alarm + fire brigade alert.',
        updatedBy: 'Grid Monitor',
      },
      {
        id: 'TL-8',
        status: 'Verified',
        timestamp: '2026-12-10 05:12',
        note: 'Fire containment team on site; backup generators requested.',
        updatedBy: 'Ops Coordinator',
      },
    ],
  },
  {
    id: 'INC-2033',
    title: 'Landslide Blocking Relief Access Road',
    type: 'Landslide',
    severity: 'Medium',
    status: 'Reported',
    location: 'Upper Foothill Pass, Marker 18',
    region: 'Sector 1 · Highland Foothills',
    description:
      'Slope failure deposited debris across 120m of single-lane mountain road.',
    affectedPeople: 2100,
    reportedAt: '2026-12-10T03:30',
    contactInfo: 'Hill Station Post · +91-98001-33981',
    coordinates: { lat: 27.10, lng: 93.62 }, // Simulated coordinates
    timeline: [
      {
        id: 'TL-9',
        status: 'Reported',
        timestamp: '2026-12-10 03:30',
        note: 'Reported by local village volunteer.',
        updatedBy: 'Dispatch Desk',
      },
    ],
  },
  {
    id: 'INC-2028',
    title: 'Cyclonic Wind Damage — Shelter Roofs',
    type: 'Cyclone',
    severity: 'Low',
    status: 'Resolved',
    location: 'South Bay Community Hall',
    region: 'Sector 7 · Coastal District',
    description:
      'Temporary tarpaulin and tin sheeting secured after gust damage; residents safely accommodated.',
    affectedPeople: 420,
    reportedAt: '2026-12-09T19:15',
    contactInfo: 'Shelter Warden · +91-98001-11842',
    coordinates: { lat: 26.05, lng: 91.58 }, // Simulated coordinates
    timeline: [
      {
        id: 'TL-10',
        status: 'Reported',
        timestamp: '2026-12-09 19:15',
        note: 'Roofing damage reported.',
        updatedBy: 'Shelter Warden',
      },
      {
        id: 'TL-11',
        status: 'Verified',
        timestamp: '2026-12-09 19:40',
        note: 'Engineering team assessed damage.',
        updatedBy: 'Ops Coordinator',
      },
      {
        id: 'TL-12',
        status: 'Response in Progress',
        timestamp: '2026-12-09 20:10',
        note: 'Repair crew deployed.',
        updatedBy: 'Ops Coordinator',
      },
      {
        id: 'TL-13',
        status: 'Resolved',
        timestamp: '2026-12-09 22:30',
        note: 'Repairs completed and shelter declared safe.',
        updatedBy: 'Ops Coordinator',
      },
    ],
  },
];
