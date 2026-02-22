const router = require("express").Router();
const { auth } = require("../middleware/auth");
const { requireRole } = require("../middleware/roles");
const { listPendingWorkers, setWorkerStatus } = require("../controllers/admin.controller");

router.get("/workers/pending", auth, requireRole("ADMIN"), listPendingWorkers);
router.post("/workers/:workerId/status", auth, requireRole("ADMIN"), setWorkerStatus);

module.exports = router;
