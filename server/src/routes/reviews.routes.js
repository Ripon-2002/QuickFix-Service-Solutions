const router = require("express").Router();
const { auth } = require("../middleware/auth");
const { requireRole } = require("../middleware/roles");
const { createReview } = require("../controllers/reviews.controller");

router.post("/:jobId", auth, requireRole("CUSTOMER"), createReview);

module.exports = router;
