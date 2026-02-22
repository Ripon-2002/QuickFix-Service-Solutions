const express = require("express");
const cors = require("cors");
const path = require("path");

const authRoutes = require("./routes/auth.routes");
const usersRoutes = require("./routes/users.routes");
const jobsRoutes = require("./routes/jobs.routes");
const adminRoutes = require("./routes/admin.routes");
const reviewsRoutes = require("./routes/reviews.routes");
const paymentsRoutes = require("./routes/payments.routes");
const jobsExtraRoutes = require("./routes/jobs.extra.routes");
const workersRoutes = require("./routes/workers.routes");
const notificationRoutes = require("./routes/notificationRoutes");



const app = express();

app.use(cors());
app.use(express.json());
app.use(express.urlencoded({ extended: true }));

app.use("/uploads", express.static(path.join(process.cwd(), process.env.UPLOAD_DIR || "uploads")));

app.get("/health", (req, res) => res.json({ ok: true }));

app.use("/api/auth", authRoutes);
app.use("/api/users", usersRoutes);
app.use("/api/jobs", jobsRoutes);
app.use("/api/admin", adminRoutes);
app.use("/api/reviews", reviewsRoutes);
app.use("/api/payments", paymentsRoutes);
app.use("/api/jobs-extra", jobsExtraRoutes);
app.use("/api/workers", workersRoutes);
app.use("/api/notifications", notificationRoutes);


module.exports = { app };
