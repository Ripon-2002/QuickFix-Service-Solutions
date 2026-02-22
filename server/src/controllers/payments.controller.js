const { prisma } = require("../config/db");

function calcSplit(amount, feePercent) {
  const platformFee = Math.round((amount * feePercent) / 100);
  const workerAmount = amount - platformFee;
  return { platformFee, workerAmount };
}

async function customerPayMock(req, res) {
  const { jobId } = req.params;

  const job = await prisma.job.findUnique({ where: { id: jobId } });
  if (!job) return res.status(404).json({ error: "Job not found" });
  if (job.customerId !== req.user.id) return res.status(403).json({ error: "Forbidden" });
  if (job.status !== "ACCEPTED") return res.status(400).json({ error: "Job must be ACCEPTED before payment" });

  const feePercent = Number(process.env.PLATFORM_FEE_PERCENT || 10);
  const { platformFee, workerAmount } = calcSplit(job.budget, feePercent);

  const payment = await prisma.payment.upsert({
    where: { jobId: job.id },
    update: { amount: job.budget, platformFee, workerAmount, status: "HELD" },
    create: { jobId: job.id, amount: job.budget, platformFee, workerAmount, status: "HELD" }
  });

  const updatedJob = await prisma.job.update({
    where: { id: job.id },
    data: { status: "IN_PROGRESS" }
  });

  res.json({ payment, job: updatedJob });
}

async function adminReleasePayment(req, res) {
  const { jobId } = req.params;

  const job = await prisma.job.findUnique({ where: { id: jobId }, include: { payment: true } });
  if (!job) return res.status(404).json({ error: "Job not found" });
  if (!job.payment) return res.status(400).json({ error: "No payment to release" });
  if (job.status !== "DONE_REQUESTED") return res.status(400).json({ error: "Customer must request done first" });

  const payment = await prisma.payment.update({
    where: { jobId },
    data: { status: "RELEASED" }
  });

  const updatedJob = await prisma.job.update({
    where: { id: jobId },
    data: { status: "COMPLETED" }
  });

  res.json({ payment, job: updatedJob });
}

module.exports = { customerPayMock, adminReleasePayment };
