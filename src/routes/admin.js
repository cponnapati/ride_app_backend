const express = require("express");
const { prisma } = require("../prisma");
const { requireRole } = require("../auth");

const router = express.Router();

router.get("/rides", requireRole("ADMIN"), async (req, res) => {
  const rides = await prisma.ride.findMany({
    orderBy: { createdAt: "desc" },
    take: 200
  });
  res.json({ rides });
});

module.exports = router;
