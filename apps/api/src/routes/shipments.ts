import { Router } from "express";
import { v4 as uuid } from "uuid";
import { Db } from "../db";
import { AuthedRequest, requireAuth, requireRole } from "../middleware/auth";
import { Offer, Shipment } from "../types";

const router = Router();

// List shipments based on role
router.get("/", requireAuth, (req: AuthedRequest, res) => {
  const userId = req.user!.id;
  const role = req.user!.role;
  const all = Db.listShipments();
  let list: Shipment[];
  if (role === "seller") {
    list = all.filter((s) => s.sellerId === userId);
  } else if (role === "carrier") {
    list = all.filter((s) => s.status === "open");
  } else {
    list = all;
  }
  res.json(list);
});

// Create shipment (seller)
router.post("/", requireAuth, requireRole("seller"), (req: AuthedRequest, res) => {
  const { title, description, origin, destination, weightKg, size, basePrice, recipientName, recipientPhone } =
    req.body as Partial<Shipment> & { recipientName?: string; recipientPhone?: string };

  if (!title || !origin || !destination || !recipientName || !recipientPhone) {
    return res.status(400).json({ error: "Missing required fields" });
  }

  const now = new Date().toISOString();
  const shipment: Shipment = {
    id: uuid(),
    sellerId: req.user!.id,
    title,
    description,
    origin,
    destination,
    weightKg,
    size,
    basePrice,
    recipientName,
    recipientPhone,
    status: "open",
    createdAt: now,
    updatedAt: now,
  };

  Db.createShipment(shipment);
  res.status(201).json(shipment);
});

// Get shipment detail
router.get("/:id", requireAuth, (req: AuthedRequest, res) => {
  const shipment = Db.getShipmentById(req.params.id);
  if (!shipment) return res.status(404).json({ error: "Not found" });

  // Authorization: seller who owns it, assigned carrier, carriers can see open shipments
  const role = req.user!.role;
  const userId = req.user!.id;
  if (
    role === "admin" ||
    shipment.sellerId === userId ||
    shipment.assignedCarrierId === userId ||
    (role === "carrier" && shipment.status === "open")
  ) {
    const offers: Offer[] = Db.listOffersByShipment(shipment.id);
    return res.json({ ...shipment, offers });
  }
  return res.status(403).json({ error: "Forbidden" });
});

// Update shipment status (seller)
router.post("/:id/status", requireAuth, requireRole("seller"), (req: AuthedRequest, res) => {
  const { status } = req.body as { status?: Shipment["status"] };
  const shipment = Db.getShipmentById(req.params.id);
  if (!shipment) return res.status(404).json({ error: "Not found" });
  if (shipment.sellerId !== req.user!.id) return res.status(403).json({ error: "Forbidden" });
  if (!status) return res.status(400).json({ error: "Missing status" });
  shipment.status = status;
  shipment.updatedAt = new Date().toISOString();
  Db.updateShipment(shipment);
  res.json(shipment);
});

// List chat messages for a shipment
router.get("/:id/messages", requireAuth, (req: AuthedRequest, res) => {
  const shipment = Db.getShipmentById(req.params.id);
  if (!shipment) return res.status(404).json({ error: "Not found" });
  const userId = req.user!.id;
  const role = req.user!.role;
  if (
    role === "admin" ||
    shipment.sellerId === userId ||
    shipment.assignedCarrierId === userId
  ) {
    const messages = Db.listMessagesByShipment(shipment.id);
    return res.json(messages);
  }
  return res.status(403).json({ error: "Forbidden" });
});

export default router;
