const router = require("express").Router();
const { auth } = require("../middleware/auth");
const { requireRole } = require("../middleware/roles");
const { upload } = require("../utils/upload");
const { me, updateProfile, uploadCertificate } = require("../controllers/users.controller");

router.get("/me", auth, me);
router.put("/me", auth, updateProfile);
router.post("/me/certificate", auth, requireRole("WORKER"), upload.single("certificate"), uploadCertificate);

module.exports = router;
