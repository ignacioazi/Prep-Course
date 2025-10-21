export type UserRole = 'sender' | 'carrier';

export interface Bid {
  id: string;
  carrierName: string;
  price: number;
  message?: string;
  createdAt: string;
  status: 'pending' | 'accepted' | 'rejected';
}

export interface Shipment {
  id: string;
  createdAt: string;
  status: 'open' | 'assigned' | 'in_transit' | 'delivered' | 'cancelled';
  fromAddress: string;
  toAddress: string;
  description: string;
  weightKg: number;
  priceOffer: number;
  senderName: string;
  assignedBidId?: string;
  bids: Bid[];
}
