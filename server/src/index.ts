import express from 'express';
import cors from 'cors';
import { z } from 'zod';
import { randomUUID } from 'crypto';

const app = express();
app.use(cors());
app.use(express.json());

interface Bid {
  id: string;
  carrierName: string;
  price: number;
  message?: string;
  createdAt: string;
  status: 'pending' | 'accepted' | 'rejected';
}

interface Shipment {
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

const shipments: Shipment[] = [];

const createShipmentSchema = z.object({
  fromAddress: z.string().min(3),
  toAddress: z.string().min(3),
  description: z.string().min(3),
  weightKg: z.number().positive(),
  priceOffer: z.number().nonnegative(),
  senderName: z.string().min(2),
});

app.get('/health', (_req, res) => res.json({ ok: true }));

app.get('/shipments', (_req, res) => {
  res.json(shipments);
});

app.get('/shipments/:id', (req, res) => {
  const shipment = shipments.find((s) => s.id === req.params.id);
  if (!shipment) return res.status(404).json({ error: 'Not found' });
  res.json(shipment);
});

app.post('/shipments', (req, res) => {
  const parsed = createShipmentSchema.safeParse(req.body);
  if (!parsed.success) return res.status(400).json({ error: parsed.error.flatten() });
  const data = parsed.data;

  const shipment: Shipment = {
    id: randomUUID(),
    createdAt: new Date().toISOString(),
    status: 'open',
    fromAddress: data.fromAddress,
    toAddress: data.toAddress,
    description: data.description,
    weightKg: data.weightKg,
    priceOffer: data.priceOffer,
    senderName: data.senderName,
    bids: [],
  };
  shipments.unshift(shipment);
  res.status(201).json(shipment);
});

const createBidSchema = z.object({
  carrierName: z.string().min(2),
  price: z.number().positive(),
  message: z.string().optional(),
});

app.post('/shipments/:id/bids', (req, res) => {
  const shipment = shipments.find((s) => s.id === req.params.id);
  if (!shipment) return res.status(404).json({ error: 'Not found' });
  if (shipment.status !== 'open') return res.status(400).json({ error: 'Shipment not open' });

  const parsed = createBidSchema.safeParse(req.body);
  if (!parsed.success) return res.status(400).json({ error: parsed.error.flatten() });

  const bid: Bid = {
    id: randomUUID(),
    carrierName: parsed.data.carrierName,
    price: parsed.data.price,
    message: parsed.data.message,
    createdAt: new Date().toISOString(),
    status: 'pending',
  };
  shipment.bids.push(bid);
  res.status(201).json(bid);
});

const acceptBidSchema = z.object({
  senderName: z.string().min(2),
  bidId: z.string().uuid(),
});

app.post('/shipments/:id/accept-bid', (req, res) => {
  const shipment = shipments.find((s) => s.id === req.params.id);
  if (!shipment) return res.status(404).json({ error: 'Not found' });
  if (shipment.status !== 'open') return res.status(400).json({ error: 'Shipment not open' });

  const parsed = acceptBidSchema.safeParse(req.body);
  if (!parsed.success) return res.status(400).json({ error: parsed.error.flatten() });
  if (shipment.senderName !== parsed.data.senderName)
    return res.status(403).json({ error: 'Only sender can accept' });

  const bid = shipment.bids.find((b) => b.id === parsed.data.bidId);
  if (!bid) return res.status(404).json({ error: 'Bid not found' });

  shipment.status = 'assigned';
  shipment.assignedBidId = bid.id;
  bid.status = 'accepted';
  shipment.bids.forEach((b) => {
    if (b.id !== bid.id && b.status === 'pending') b.status = 'rejected';
  });

  res.json(shipment);
});

const PORT = process.env.PORT || 4000;
app.listen(PORT, () => {
  console.log(`Server listening on http://localhost:${PORT}`);
});
