const multer = require("multer");
const fs = require("fs");
const path = require("path");

const dir = path.join(process.cwd(), process.env.UPLOAD_DIR || "uploads");
if (!fs.existsSync(dir)) fs.mkdirSync(dir, { recursive: true });

const storage = multer.diskStorage({
  destination: (_, __, cb) => cb(null, dir),
  filename: (_, file, cb) => {
    const unique = Date.now() + "-" + Math.round(Math.random() * 1e9);
    const safe = file.originalname.replace(/\s+/g, "_");
    cb(null, `${unique}-${safe}`);
  }
});

const upload = multer({ storage });
module.exports = { upload };
