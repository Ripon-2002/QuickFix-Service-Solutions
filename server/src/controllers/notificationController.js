const { prisma } = require("../config/db");

// GET /api/notifications
async function listMyNotifications(req, res) {
  const userId = req.user.id;

  const items = await prisma.notification.findMany({
    where: { userId },
    orderBy: { createdAt: "desc" },
    take: 50,
  });

  res.json({ notifications: items });
}

// POST /api/notifications/read/:id
async function markRead(req, res) {
  const userId = req.user.id;
  const { id } = req.params;

  const notif = await prisma.notification.findFirst({ where: { id, userId } });
  if (!notif) return res.status(404).json({ error: "Not found" });

  const updated = await prisma.notification.update({
    where: { id },
    data: { isRead: true },
  });

  res.json({ notification: updated });
}

// POST /api/notifications/read-all
async function markAllRead(req, res) {
  const userId = req.user.id;

  await prisma.notification.updateMany({
    where: { userId, isRead: false },
    data: { isRead: true },
  });

  res.json({ ok: true });
}

module.exports = { listMyNotifications, markRead, markAllRead };
