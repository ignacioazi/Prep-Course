import { apiGet, apiPost } from './client';
import type { Shipment, Bid } from '@/src/types';

export async function listShipments(): Promise<Shipment[]> {
  return apiGet<Shipment[]>('/shipments');
}

export async function getShipment(id: string): Promise<Shipment> {
  return apiGet<Shipment>(`/shipments/${id}`);
}

export interface CreateShipmentInput {
  fromAddress: string;
  toAddress: string;
  description: string;
  weightKg: number;
  priceOffer: number;
  senderName: string;
}

export async function createShipment(input: CreateShipmentInput): Promise<Shipment> {
  return apiPost<Shipment>('/shipments', input);
}

export interface CreateBidInput {
  carrierName: string;
  price: number;
  message?: string;
}

export async function createBid(shipmentId: string, input: CreateBidInput): Promise<Bid> {
  return apiPost<Bid>(`/shipments/${shipmentId}/bids`, input);
}

export async function acceptBid(
  shipmentId: string,
  senderName: string,
  bidId: string
): Promise<Shipment> {
  return apiPost<Shipment>(`/shipments/${shipmentId}/accept-bid`, { senderName, bidId });
}
