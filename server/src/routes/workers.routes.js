const router = require("express").Router();
const { auth } = require("../middleware/auth");

const { listWorkers, getWorkerReviews } = require("../controllers/workers.controller");

// list approved workers (filterable)
router.get("/", auth, listWorkers);

// worker profile reviews
router.get("/:id/reviews", auth, getWorkerReviews);

module.exports = router;
