import { Vehicle, VehicleType } from './types';

export const MOCK_VEHICLES: Vehicle[] = [
  {
    id: 'v1',
    name: 'Velox Model S',
    type: VehicleType.SEDAN,
    price: 74990,
    range: 405,
    acceleration: 3.1,
    imageUrl: 'https://images.unsplash.com/photo-1617788138017-80ad40651399?auto=format&fit=crop&q=80&w=1000',
    description: 'The ultimate electric sedan combining luxury with unmatched performance.',
    features: ['Autopilot', 'Premium Sound', 'All-Glass Roof']
  },
  {
    id: 'v2',
    name: 'Velox Terra',
    type: VehicleType.SUV,
    price: 89990,
    range: 350,
    acceleration: 3.8,
    imageUrl: 'https://images.unsplash.com/photo-1533473359331-0135ef1b58bf?auto=format&fit=crop&q=80&w=1000',
    description: 'Built for any terrain, the Terra offers space, power, and versatility.',
    features: ['AWD', '7 Seats', 'Towing Package']
  },
  {
    id: 'v3',
    name: 'Velox Cyber',
    type: VehicleType.TRUCK,
    price: 69900,
    range: 500,
    acceleration: 2.9,
    imageUrl: 'https://images.unsplash.com/photo-1552519507-da3b142c6e3d?auto=format&fit=crop&q=80&w=1000',
    description: 'The future of utility. Indestructible exoskeleton and massive towing capacity.',
    features: ['Exoskeleton', 'Adaptive Air Suspension', 'Solar Bed Cover']
  },
  {
    id: 'v4',
    name: 'Velox GT',
    type: VehicleType.SPORTS,
    price: 120000,
    range: 300,
    acceleration: 1.9,
    imageUrl: 'https://images.unsplash.com/photo-1503376763036-066120622c74?auto=format&fit=crop&q=80&w=1000',
    description: 'Pure speed. The fastest production car we have ever built.',
    features: ['Carbon Ceramic Brakes', 'Track Mode', 'Active Aerodynamics']
  }
];

export const MOCK_ORDERS = [
  { 
    id: 'o1', 
    userId: 'u1', 
    date: '2023-10-15', 
    total: 74990, 
    status: 'delivered', 
    items: [{ ...MOCK_VEHICLES[0], quantity: 1 }] 
  },
  { 
    id: 'o2', 
    userId: 'u1', 
    date: '2023-11-20', 
    total: 89990, 
    status: 'processing', 
    items: [{ ...MOCK_VEHICLES[1], quantity: 1 }] 
  },
];