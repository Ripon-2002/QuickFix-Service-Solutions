const { prisma } = require("../config/db");

async function listPendingWorkers(req, res) {
  const workers = await prisma.user.findMany({
    where: { role: "WORKER", workerStatus: "PENDING" },
    select: { id: true, name: true, email: true, categories: true, certificateUrl: true, createdAt: true }
  });
  res.json({ workers });
}

async function setWorkerStatus(req, res) {
  const { workerId } = req.params;
  const { status } = req.body; // APPROVED or REJECTED

  if (!["APPROVED", "REJECTED"].includes(status)) {
    return res.status(400).json({ error: "status must be APPROVED or REJECTED" });
  }

  const updated = await prisma.user.update({
    where: { id: workerId },
    data: { workerStatus: status },
    select: { id: true, workerStatus: true }
  });

  res.json({ worker: updated });
}

module.exports = { listPendingWorkers, setWorkerStatus };
