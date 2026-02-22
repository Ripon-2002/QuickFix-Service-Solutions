const router = require("express").Router();
const { auth } = require("../middleware/auth");
const { requireRole } = require("../middleware/roles");

const {
  getJobById,
  getMyPostedJobs,
  getMyAcceptedJobs,
  getJobMessages
} = require("../controllers/jobs.extra.controller");

// Customer: my posted jobs
router.get("/my-posted", auth, requireRole("CUSTOMER"), getMyPostedJobs);

// Worker: my accepted jobs
router.get("/my-accepted", auth, requireRole("WORKER"), getMyAcceptedJobs);

// Anyone involved (customer/worker/admin): job detail
router.get("/:id", auth, getJobById);

// Anyone involved: messages history
router.get("/:id/messages", auth, getJobMessages);

module.exports = router;
