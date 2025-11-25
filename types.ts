export enum VehicleType {
  SEDAN = 'Sedan',
  SUV = 'SUV',
  TRUCK = 'Truck',
  COUPE = 'Coupe',
  SPORTS = 'Sports'
}

export interface Vehicle {
  id: string;
  name: string;
  type: VehicleType;
  price: number;
  range: number; // in miles
  acceleration: number; // 0-60 time
  imageUrl: string;
  description: string;
  features: string[];
}

export interface CartItem extends Vehicle {
  quantity: number;
}

export interface User {
  id: string;
  name: string;
  email: string;
  role: 'admin' | 'customer';
}

export interface Order {
  id: string;
  userId: string;
  date: string;
  items: CartItem[];
  total: number;
  status: 'pending' | 'processing' | 'shipped' | 'delivered';
}

export interface ChatMessage {
  role: 'user' | 'model';
  text: string;
}
