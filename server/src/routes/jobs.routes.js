const router = require("express").Router();
const { auth } = require("../middleware/auth");
const { requireRole } = require("../middleware/roles");
const { upload } = require("../utils/upload");
const { createJob, listOpenJobs, acceptJob, customerRequestDone } = require("../controllers/jobs.controller");

router.post("/", auth, requireRole("CUSTOMER"), upload.single("photo"), createJob);
router.get("/open", auth, requireRole("WORKER"), listOpenJobs);
router.post("/:id/accept", auth, requireRole("WORKER"), acceptJob);
router.post("/:id/request-done", auth, requireRole("CUSTOMER"), customerRequestDone);

module.exports = router;
