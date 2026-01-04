const express = require("express");
const { z } = require("zod");
const { prisma } = require("../prisma");
const { requireRole } = require("../auth");
const { bus } = require("../socket");

const router = express.Router();

router.post("/online", requireRole("DRIVER"), async (req, res) => {
  const profile = await prisma.driverProfile.update({
    where: { userId: req.auth.sub },
    data: { isOnline: true }
  });
  res.json({ profile });
});

router.post("/offline", requireRole("DRIVER"), async (req, res) => {
  const profile = await prisma.driverProfile.update({
    where: { userId: req.auth.sub },
    data: { isOnline: false }
  });
  res.json({ profile });
});

const locationSchema = z.object({
  currentLocation: z.string().min(3, "Current location required"),
});


router.post("/location", requireRole("DRIVER"), async (req, res) => {
  const parsed = locationSchema.safeParse(req.body);
  if (!parsed.success) return res.status(400).json({ error: parsed.error.flatten() });

  const profile = await prisma.driverProfile.update({
    where: { userId: req.auth.sub },
    data: { currentLocation: parsed.data.currentLocation }
  });

  // Emit string location (update socket event signature too if needed)
  bus.emitDriverLocation(req.auth.sub, parsed.data.currentLocation);

  res.json({ profile });
});


const acceptSchema = z.object({ rideId: z.string() });

router.post("/accept", requireRole("DRIVER"), async (req, res) => {
  const parsed = acceptSchema.safeParse(req.body);
  if (!parsed.success) return res.status(400).json({ error: parsed.error.flatten() });

  const ride = await prisma.ride.findUnique({ where: { id: parsed.data.rideId } });
  if (!ride) return res.status(404).json({ error: "Ride not found" });
  if (ride.status !== "REQUESTED") return res.status(409).json({ error: "Ride already taken" });

  const updated = await prisma.ride.update({
    where: { id: ride.id },
    data: { driverId: req.auth.sub, status: "ASSIGNED" }
  });

  bus.emitRideUpdate(updated);
  res.json({ ride: updated });
});

const statusSchema = z.object({
  rideId: z.string(),
  status: z.enum(["ARRIVING", "IN_PROGRESS", "COMPLETED", "CANCELLED"])
});

router.post("/status", requireRole("DRIVER"), async (req, res) => {
  const parsed = statusSchema.safeParse(req.body);
  if (!parsed.success) return res.status(400).json({ error: parsed.error.flatten() });

  const ride = await prisma.ride.findUnique({ where: { id: parsed.data.rideId } });
  if (!ride) return res.status(404).json({ error: "Ride not found" });
  if (ride.driverId !== req.auth.sub) return res.status(403).json({ error: "Not your ride" });

  const updated = await prisma.ride.update({
    where: { id: ride.id },
    data: { status: parsed.data.status }
  });

  bus.emitRideUpdate(updated);
  res.json({ ride: updated });
});

module.exports = router;
