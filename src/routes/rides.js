const express = require("express");
const { z } = require("zod");
const { prisma } = require("../prisma");
const { requireRole } = require("../auth");
const { bus } = require("../socket");

const router = express.Router();

// From/To plain text (no suggestions, no lat/lng)
const createRideSchema = z.object({
  fromLocation: z.string().min(3, "From location is required"),
  toLocation: z.string().min(3, "To location is required"),
});

router.post("/", requireRole("RIDER"), async (req, res) => {
  const parsed = createRideSchema.safeParse(req.body);
  if (!parsed.success) return res.status(400).json({ error: parsed.error.flatten() });

  const ride = await prisma.ride.create({
    data: {
      riderId: req.auth.sub,
      status: "REQUESTED",
      fromLocation: parsed.data.fromLocation,
      toLocation: parsed.data.toLocation,
    },
  });

  bus.emitNewRide(ride);
  res.json({ ride });
});

router.get("/my", async (req, res) => {
  if (req.auth.role === "RIDER") {
    const rides = await prisma.ride.findMany({
      where: { riderId: req.auth.sub },
      orderBy: { createdAt: "desc" },
    });
    return res.json({ rides });
  }

  if (req.auth.role === "DRIVER") {
    const rides = await prisma.ride.findMany({
      where: { driverId: req.auth.sub },
      orderBy: { createdAt: "desc" },
    });
    return res.json({ rides });
  }

  return res.status(403).json({ error: "Forbidden" });
});

router.get("/:id", async (req, res) => {
  const ride = await prisma.ride.findUnique({ where: { id: req.params.id } });
  if (!ride) return res.status(404).json({ error: "Not found" });

  const allowed =
    req.auth.role === "ADMIN" ||
    ride.riderId === req.auth.sub ||
    ride.driverId === req.auth.sub;

  if (!allowed) return res.status(403).json({ error: "Forbidden" });

  res.json({ ride });
});

module.exports = router;
