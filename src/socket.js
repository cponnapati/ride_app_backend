let ioRef = null;

const bus = {
  bind(io) {
    ioRef = io;
  },

  emitNewRide(ride) {
    if (!ioRef) return;
    ioRef.to("role:DRIVER").emit("ride:new", ride);
  },

  emitRideUpdate(ride) {
    if (!ioRef) return;
    ioRef.to(`user:${ride.riderId}`).emit("ride:update", ride);
    if (ride.driverId) ioRef.to(`user:${ride.driverId}`).emit("ride:update", ride);
    ioRef.to("role:ADMIN").emit("ride:update", ride);
  },

  emitDriverLocation(driverId, lat, lng) {
    if (!ioRef) return;
    ioRef.emit("driver:location", { driverId, lat, lng });
  }
};

function initSocket(io) {
  bus.bind(io);

  io.use((socket, next) => {
    try {
      const token = socket.handshake.auth?.token;
      if (!token) return next(new Error("Missing token"));

      const jwt = require("jsonwebtoken");
      const decoded = jwt.verify(token, process.env.JWT_SECRET);
      socket.auth = decoded; // { sub, role }
      next();
    } catch {
      next(new Error("Unauthorized"));
    }
  });

  io.on("connection", (socket) => {
    socket.join(`user:${socket.auth.sub}`);
    socket.join(`role:${socket.auth.role}`);
    socket.emit("socket:ready", { userId: socket.auth.sub, role: socket.auth.role });
  });
}

module.exports = { initSocket, bus };
