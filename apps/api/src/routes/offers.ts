import { Router } from "express";
import { v4 as uuid } from "uuid";
import { AuthedRequest, requireAuth, requireRole } from "../middleware/auth";
import { Db } from "../db";
import { Offer } from "../types";

const router = Router();

// Carrier creates an offer on a shipment
router.post("/shipments/:id/offers", requireAuth, requireRole("carrier"), (req: AuthedRequest, res) => {
  const shipment = Db.getShipmentById(req.params.id);
  if (!shipment) return res.status(404).json({ error: "Shipment not found" });
  if (shipment.status !== "open") return res.status(400).json({ error: "Shipment is not open" });
  const { price, message } = req.body as { price?: number; message?: string };
  if (typeof price !== "number") return res.status(400).json({ error: "Price required" });

  const now = new Date().toISOString();
  const offer: Offer = {
    id: uuid(),
    shipmentId: shipment.id,
    carrierId: req.user!.id,
    price,
    message,
    status: "pending",
    createdAt: now,
    updatedAt: now,
  };
  Db.createOffer(offer);
  return res.status(201).json(offer);
});

// Seller accepts an offer
router.post("/offers/:offerId/accept", requireAuth, requireRole("seller"), (req: AuthedRequest, res) => {
  const offer = Db.getOfferById(req.params.offerId);
  if (!offer) return res.status(404).json({ error: "Offer not found" });
  const shipment = Db.getShipmentById(offer.shipmentId);
  if (!shipment) return res.status(404).json({ error: "Shipment not found" });
  if (shipment.sellerId !== req.user!.id) return res.status(403).json({ error: "Forbidden" });
  if (shipment.status !== "open") return res.status(400).json({ error: "Shipment is not open" });

  // Mark other offers as rejected
  const offers = Db.listOffersByShipment(shipment.id);
  offers.forEach((o) => {
    if (o.id === offer.id) return;
    if (o.status === "pending") {
      o.status = "rejected";
      o.updatedAt = new Date().toISOString();
      Db.updateOffer(o);
    }
  });

  offer.status = "accepted";
  offer.updatedAt = new Date().toISOString();
  Db.updateOffer(offer);

  shipment.status = "assigned";
  shipment.assignedCarrierId = offer.carrierId;
  shipment.acceptedOfferId = offer.id;
  shipment.updatedAt = new Date().toISOString();
  Db.updateShipment(shipment);

  return res.json({ shipment, offer });
});

export default router;
