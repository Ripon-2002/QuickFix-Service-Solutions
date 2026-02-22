const router = require("express").Router();
const { auth } = require("../middleware/auth");
const {
  listMyNotifications,
  markRead,
  markAllRead,
} = require("../controllers/notificationController");

router.get("/", auth, listMyNotifications);
router.post("/read/:id", auth, markRead);
router.post("/read-all", auth, markAllRead);

module.exports = router;
