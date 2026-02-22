const { prisma } = require("../config/db");

// GET /api/workers?category=Plumbing
async function listWorkers(req, res) {
  const { category } = req.query;

  const where = {
    role: "WORKER",
    workerStatus: "APPROVED"
  };

  // categories is a String[] so we can filter with "has"
  if (category) where.categories = { has: String(category) };

  const workers = await prisma.user.findMany({
    where,
    select: {
      id: true,
      name: true,
      email: true,
      location: true,
      categories: true,
      profilePhoto: true,
      workerStatus: true
    },
    orderBy: { createdAt: "desc" }
  });

  res.json({ workers });
}

// GET /api/workers/:id/reviews
async function getWorkerReviews(req, res) {
  const { id } = req.params;

  const reviews = await prisma.review.findMany({
    where: { workerId: id },
    orderBy: { createdAt: "desc" },
    include: {
      customer: { select: { id: true, name: true } },
      job: { select: { id: true, title: true, category: true } }
    }
  });

  // basic average rating
  const avg =
    reviews.length === 0
      ? null
      : Math.round(
          (reviews.reduce((sum, r) => sum + r.rating, 0) / reviews.length) * 10
        ) / 10;

  res.json({ avgRating: avg, count: reviews.length, reviews });
}

module.exports = { listWorkers, getWorkerReviews };
