import express from "express";
import cors from "cors";
import http from "http";
import { Server as IOServer } from "socket.io";
import authRoutes from "./routes/auth.js";
import shipmentsRoutes from "./routes/shipments.js";
import offersRoutes from "./routes/offers.js";
import { AuthedRequest, requireAuth } from "./middleware/auth.js";
import { Db } from "./db.js";
import { ChatMessage } from "./types.js";
import { v4 as uuid } from "uuid";
import { verifyJwt } from "./utils/jwt.js";

const app = express();
app.use(cors());
app.use(express.json());

app.get("/health", (_req, res) => res.json({ ok: true }));

app.use("/auth", authRoutes);
app.use("/shipments", shipmentsRoutes);
app.use("/", offersRoutes);

const server = http.createServer(app);
const io = new IOServer(server, { cors: { origin: "*" } });

io.use((socket, next) => {
  const token = socket.handshake.auth?.token as string | undefined;
  if (!token) return next(new Error("Missing token"));
  try {
    const payload = verifyJwt(token);
    (socket as any).user = { id: payload.userId, role: payload.role };
    next();
  } catch (err) {
    next(new Error("Invalid token"));
  }
});

io.on("connection", (socket) => {
  const user = (socket as any).user as { id: string; role: string };

  socket.on("join:shipment", (shipmentId: string) => {
    const shipment = Db.getShipmentById(shipmentId);
    if (!shipment) return;
    if (
      shipment.sellerId === user.id ||
      shipment.assignedCarrierId === user.id ||
      user.role === "admin"
    ) {
      socket.join(`shipment:${shipmentId}`);
    }
  });

  socket.on("chat:send", (payload: { shipmentId: string; text: string }) => {
    const { shipmentId, text } = payload || {};
    const shipment = Db.getShipmentById(shipmentId);
    if (!shipment) return;
    if (
      shipment.sellerId !== user.id &&
      shipment.assignedCarrierId !== user.id &&
      user.role !== "admin"
    ) {
      return;
    }
    const message: ChatMessage = {
      id: uuid(),
      shipmentId,
      senderUserId: user.id,
      text,
      createdAt: new Date().toISOString(),
    };
    Db.addMessage(message);
    io.to(`shipment:${shipmentId}`).emit("chat:new", message);
  });

  socket.on("location:update", (payload: { shipmentId: string; lat: number; lng: number }) => {
    const { shipmentId, lat, lng } = payload || {} as any;
    const shipment = Db.getShipmentById(shipmentId);
    if (!shipment) return;
    if (shipment.assignedCarrierId !== user.id) return;
    shipment.lastLocation = { lat, lng, at: new Date().toISOString() };
    shipment.updatedAt = new Date().toISOString();
    Db.updateShipment(shipment);
    io.to(`shipment:${shipmentId}`).emit("location:new", shipment.lastLocation);
  });
});

const PORT = process.env.PORT ? Number(process.env.PORT) : 4000;
server.listen(PORT, () => {
  // eslint-disable-next-line no-console
  console.log(`API listening on http://localhost:${PORT}`);
});
