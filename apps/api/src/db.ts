import { existsSync, mkdirSync, readFileSync, writeFileSync } from "fs";
import { dirname, join } from "path";
import { fileURLToPath } from "url";
import { ChatMessage, DatabaseSchema, Offer, Shipment, User } from "./types";

const __filename = fileURLToPath(import.meta.url);
const __dirname = dirname(__filename);

const DATA_DIR = join(__dirname, "..", ".data");
const DB_PATH = join(DATA_DIR, "db.json");

const DEFAULT_DB: DatabaseSchema = {
  users: [],
  shipments: [],
  offers: [],
  messages: [],
};

function ensureDataFile(): void {
  if (!existsSync(DATA_DIR)) {
    mkdirSync(DATA_DIR, { recursive: true });
  }
  if (!existsSync(DB_PATH)) {
    writeFileSync(DB_PATH, JSON.stringify(DEFAULT_DB, null, 2), "utf-8");
  }
}

export function readDb(): DatabaseSchema {
  ensureDataFile();
  const raw = readFileSync(DB_PATH, "utf-8");
  return JSON.parse(raw) as DatabaseSchema;
}

export function writeDb(db: DatabaseSchema): void {
  ensureDataFile();
  writeFileSync(DB_PATH, JSON.stringify(db, null, 2), "utf-8");
}

export const Db = {
  getUserByEmail(email: string): User | undefined {
    const db = readDb();
    return db.users.find((u) => u.email.toLowerCase() === email.toLowerCase());
  },
  getUserById(id: string): User | undefined {
    const db = readDb();
    return db.users.find((u) => u.id === id);
  },
  createUser(user: User): User {
    const db = readDb();
    db.users.push(user);
    writeDb(db);
    return user;
  },
  createShipment(shipment: Shipment): Shipment {
    const db = readDb();
    db.shipments.push(shipment);
    writeDb(db);
    return shipment;
  },
  updateShipment(updated: Shipment): Shipment {
    const db = readDb();
    const idx = db.shipments.findIndex((s) => s.id === updated.id);
    if (idx === -1) throw new Error("Shipment not found");
    db.shipments[idx] = updated;
    writeDb(db);
    return updated;
  },
  listShipments(): Shipment[] {
    const db = readDb();
    return db.shipments;
  },
  getShipmentById(id: string): Shipment | undefined {
    const db = readDb();
    return db.shipments.find((s) => s.id === id);
  },
  createOffer(offer: Offer): Offer {
    const db = readDb();
    db.offers.push(offer);
    writeDb(db);
    return offer;
  },
  listOffersByShipment(shipmentId: string): Offer[] {
    const db = readDb();
    return db.offers.filter((o) => o.shipmentId === shipmentId);
  },
  getOfferById(id: string): Offer | undefined {
    const db = readDb();
    return db.offers.find((o) => o.id === id);
  },
  updateOffer(updated: Offer): Offer {
    const db = readDb();
    const idx = db.offers.findIndex((o) => o.id === updated.id);
    if (idx === -1) throw new Error("Offer not found");
    db.offers[idx] = updated;
    writeDb(db);
    return updated;
  },
  addMessage(message: ChatMessage): ChatMessage {
    const db = readDb();
    db.messages.push(message);
    writeDb(db);
    return message;
  },
  listMessagesByShipment(shipmentId: string): ChatMessage[] {
    const db = readDb();
    return db.messages.filter((m) => m.shipmentId === shipmentId);
  },
};
