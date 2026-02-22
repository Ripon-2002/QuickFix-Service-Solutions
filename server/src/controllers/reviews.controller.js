const { prisma } = require("../config/db");

async function createReview(req, res) {
  const { jobId } = req.params;
  const { rating, comment } = req.body;

  const job = await prisma.job.findUnique({ where: { id: jobId } });
  if (!job) return res.status(404).json({ error: "Job not found" });
  if (job.customerId !== req.user.id) return res.status(403).json({ error: "Forbidden" });
  if (job.status !== "COMPLETED") return res.status(400).json({ error: "Job must be COMPLETED" });
  if (!job.workerId) return res.status(400).json({ error: "No worker assigned" });

  const r = Number(rating);
  if (!Number.isInteger(r) || r < 1 || r > 5) return res.status(400).json({ error: "rating 1..5" });

  const review = await prisma.review.create({
    data: {
      jobId: job.id,
      customerId: job.customerId,
      workerId: job.workerId,
      rating: r,
      comment
    }
  });

  res.json({ review });
}

module.exports = { createReview };
