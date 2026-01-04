require("dotenv").config();
const express = require("express");
const cors = require("cors");
const http = require("http");
const { Server } = require("socket.io");

const { authMiddleware } = require("./auth");
const { initSocket } = require("./socket");

const authRoutes = require("./routes/auth");
const ridesRoutes = require("./routes/rides");
const driverRoutes = require("./routes/driver");
const adminRoutes = require("./routes/admin");

const app = express();
app.use(express.json());

app.use(
  cors({
    origin: process.env.CORS_ORIGIN || "http://localhost:5173",
    credentials: true
  })
);

app.get("/health", (req, res) => res.json({ ok: true }));

app.use("/api/auth", authRoutes);
app.use("/api/rides", authMiddleware, ridesRoutes);
app.use("/api/driver", authMiddleware, driverRoutes);
app.use("/api/admin", authMiddleware, adminRoutes);

const server = http.createServer(app);

const io = new Server(server, {
  cors: { origin: process.env.CORS_ORIGIN || "http://localhost:5173", credentials: true }
});
initSocket(io);

const port = Number(process.env.PORT || 4000);
server.listen(port, () => console.log(`Backend: http://localhost:${port}`));
