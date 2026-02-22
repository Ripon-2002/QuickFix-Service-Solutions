const router = require("express").Router();
const { auth } = require("../middleware/auth");
const { requireRole } = require("../middleware/roles");
const { customerPayMock, adminReleasePayment } = require("../controllers/payments.controller");

router.post("/:jobId/pay", auth, requireRole("CUSTOMER"), customerPayMock);
router.post("/:jobId/release", auth, requireRole("ADMIN"), adminReleasePayment);

module.exports = router;
