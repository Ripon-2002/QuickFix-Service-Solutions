const { prisma } = require("../config/db");

// helper: allow only participants (customer/worker) or admin
async function ensureJobAccess(jobId, user) {
  const job = await prisma.job.findUnique({
    where: { id: jobId },
    include: {
      customer: { select: { id: true, name: true, location: true } },
      worker: { select: { id: true, name: true, location: true } },
      payment: true,
      review: true
    }
  });

  if (!job) return { ok: false, status: 404, error: "Job not found" };

  const isAdmin = user.role === "ADMIN";
  const isCustomer = job.customerId === user.id;
  const isWorker = job.workerId === user.id;

  if (!isAdmin && !isCustomer && !isWorker) {
    return { ok: false, status: 403, error: "Forbidden" };
  }

  return { ok: true, job, isAdmin, isCustomer, isWorker };
}

// GET /api/jobs-extra/my-posted
async function getMyPostedJobs(req, res) {
  const jobs = await prisma.job.findMany({
    where: { customerId: req.user.id },
    orderBy: { createdAt: "desc" },
    include: {
      worker: { select: { id: true, name: true } },
      payment: true,
      review: true
    }
  });

  res.json({ jobs });
}

// GET /api/jobs-extra/my-accepted
async function getMyAcceptedJobs(req, res) {
  const jobs = await prisma.job.findMany({
    where: { workerId: req.user.id },
    orderBy: { createdAt: "desc" },
    include: {
      customer: { select: { id: true, name: true, location: true } },
      payment: true,
      review: true
    }
  });

  res.json({ jobs });
}

// GET /api/jobs-extra/:id
async function getJobById(req, res) {
  const { id } = req.params;

  const access = await ensureJobAccess(id, req.user);
  if (!access.ok) return res.status(access.status).json({ error: access.error });

  res.json({ job: access.job });
}

// GET /api/jobs-extra/:id/messages
async function getJobMessages(req, res) {
  const { id } = req.params;

  const access = await ensureJobAccess(id, req.user);
  if (!access.ok) return res.status(access.status).json({ error: access.error });

  const messages = await prisma.message.findMany({
    where: { jobId: id },
    orderBy: { createdAt: "asc" },
    include: { sender: { select: { id: true, name: true, role: true } } }
  });

  res.json({ messages });
}

module.exports = { getJobById, getMyPostedJobs, getMyAcceptedJobs, getJobMessages };
