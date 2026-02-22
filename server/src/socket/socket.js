const { Server } = require("socket.io");
const { prisma } = require("../config/db");
const { verifyToken } = require("../utils/jwt");

function initSocket(server) {
  const io = new Server(server, {
    cors: { origin: "*", methods: ["GET", "POST"] },
  });

  // userId -> socketIds
  const userSockets = new Map();

  function addSocket(userId, socketId) {
    if (!userSockets.has(userId)) userSockets.set(userId, new Set());
    userSockets.get(userId).add(socketId);
  }

  function removeSocket(userId, socketId) {
    if (!userSockets.has(userId)) return;
    userSockets.get(userId).delete(socketId);
    if (userSockets.get(userId).size === 0) userSockets.delete(userId);
  }

  function emitToUser(userId, event, payload) {
    const sockets = userSockets.get(userId);
    if (!sockets) return;
    for (const sid of sockets) {
      io.to(sid).emit(event, payload);
    }
  }

  io.use((socket, next) => {
    try {
      const token = socket.handshake.auth?.token;
      if (!token) return next(new Error("Missing token"));
      socket.user = verifyToken(token); // { id, role }
      next();
    } catch {
      next(new Error("Invalid token"));
    }
  });

  io.on("connection", (socket) => {
    addSocket(socket.user.id, socket.id);

    socket.on("disconnect", () => {
      removeSocket(socket.user.id, socket.id);
    });

    socket.on("joinJob", ({ jobId }) => {
      if (!jobId) return;
      socket.join(`job:${jobId}`);
    });

    socket.on("sendMessage", async ({ jobId, text }) => {
      try {
        if (!jobId || !text) return;

        // create message
        const msg = await prisma.message.create({
          data: { jobId, senderId: socket.user.id, text },
        });

        // emit chat to room
        io.to(`job:${jobId}`).emit("newMessage", {
          id: msg.id,
          jobId: msg.jobId,
          senderId: msg.senderId,
          text: msg.text,
          createdAt: msg.createdAt,
        });

        // ✅ notification part
        const job = await prisma.job.findUnique({
          where: { id: jobId },
          select: { id: true, title: true, customerId: true, workerId: true },
        });

        if (!job) return;

        // decide receiver: if sender is customer -> notify worker, else notify customer
        let receiverId = null;
        if (socket.user.id === job.customerId) receiverId = job.workerId;
        else receiverId = job.customerId;

        if (!receiverId) return;

        const notif = await prisma.notification.create({
          data: {
            userId: receiverId,
            jobId: job.id,
            type: "NEW_MESSAGE",
            title: "New Message",
            message: text.length > 60 ? text.slice(0, 60) + "..." : text,
          },
        });

        // realtime push (frontend can listen "notification")
        emitToUser(receiverId, "notification", notif);
      } catch (err) {
        console.log("sendMessage error:", err?.message || err);
      }
    });
  });

  console.log("✅ Socket.io ready");

  return { emitToUser };
}

module.exports = { initSocket };
