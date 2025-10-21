export type UserRole = "seller" | "carrier" | "admin";

export interface User {
  id: string;
  name: string;
  email: string;
  passwordHash: string;
  role: UserRole;
  createdAt: string;
}

export type ShipmentStatus =
  | "open"
  | "assigned"
  | "in_transit"
  | "delivered"
  | "cancelled";

export interface LocationPoint {
  lat: number;
  lng: number;
  at: string; // ISO timestamp
}

export interface Shipment {
  id: string;
  sellerId: string;
  title: string;
  description?: string;
  origin: string;
  destination: string;
  weightKg?: number;
  size?: string;
  basePrice?: number;
  recipientName: string;
  recipientPhone: string;
  status: ShipmentStatus;
  assignedCarrierId?: string;
  acceptedOfferId?: string;
  lastLocation?: LocationPoint;
  createdAt: string;
  updatedAt: string;
}

export type OfferStatus = "pending" | "accepted" | "rejected" | "withdrawn";

export interface Offer {
  id: string;
  shipmentId: string;
  carrierId: string;
  price: number;
  message?: string;
  status: OfferStatus;
  createdAt: string;
  updatedAt: string;
}

export interface ChatMessage {
  id: string;
  shipmentId: string;
  senderUserId: string;
  text: string;
  createdAt: string;
}

export interface DatabaseSchema {
  users: User[];
  shipments: Shipment[];
  offers: Offer[];
  messages: ChatMessage[];
}
