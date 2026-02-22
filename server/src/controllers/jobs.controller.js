const { prisma } = require("../config/db");

async function createJob(req, res) {
  const { title, description, category, budget, location } = req.body;
  if (!title || !description || !category || !budget || !location) {
    return res
      .status(400)
      .json({ error: "title, description, category, budget, location required" });
  }

  const photoUrl = req.file ? `/uploads/${req.file.filename}` : null;

  const job = await prisma.job.create({
    data: {
      title,
      description,
      category,
      budget: Number(budget),
      location,
      photoUrl,
      customerId: req.user.id,
    },
  });

  res.json({ job });
}

async function listOpenJobs(req, res) {
  const { category, minBudget, maxBudget } = req.query;

  const where = { status: "OPEN" };
  if (category) where.category = category;
  if (minBudget || maxBudget) {
    where.budget = {};
    if (minBudget) where.budget.gte = Number(minBudget);
    if (maxBudget) where.budget.lte = Number(maxBudget);
  }

  const jobs = await prisma.job.findMany({
    where,
    orderBy: { createdAt: "desc" },
    include: { customer: { select: { id: true, name: true, location: true } } },
  });

  res.json({ jobs });
}

async function acceptJob(req, res) {
  const { id } = req.params;

  const worker = await prisma.user.findUnique({ where: { id: req.user.id } });
  if (!worker || worker.workerStatus !== "APPROVED") {
    return res.status(403).json({ error: "Worker not approved by admin" });
  }

  const job = await prisma.job.findUnique({ where: { id } });
  if (!job) return res.status(404).json({ error: "Job not found" });
  if (job.status !== "OPEN") return res.status(400).json({ error: "Job not open" });

  const updated = await prisma.job.update({
    where: { id },
    data: { status: "ACCEPTED", workerId: req.user.id },
  });

  // ✅ Notification for customer
  await prisma.notification.create({
    data: {
      userId: updated.customerId,
      jobId: updated.id,
      type: "JOB_ACCEPTED",
      title: "Job Accepted",
      message: `Your job "${updated.title}" was accepted by a worker.`,
    },
  });

  res.json({ job: updated });
}

async function customerRequestDone(req, res) {
  const { id } = req.params;

  const job = await prisma.job.findUnique({ where: { id } });
  if (!job) return res.status(404).json({ error: "Job not found" });
  if (job.customerId !== req.user.id) return res.status(403).json({ error: "Forbidden" });

  const updated = await prisma.job.update({
    where: { id },
    data: { status: "DONE_REQUESTED" },
  });

  // ✅ Notify worker that customer requested done (only if worker exists)
  if (updated.workerId) {
    await prisma.notification.create({
      data: {
        userId: updated.workerId,
        jobId: updated.id,
        type: "JOB_STATUS",
        title: "Completion Requested",
        message: `Customer requested job completion for "${updated.title}".`,
      },
    });
  }

  res.json({ job: updated });
}

module.exports = { createJob, listOpenJobs, acceptJob, customerRequestDone };
