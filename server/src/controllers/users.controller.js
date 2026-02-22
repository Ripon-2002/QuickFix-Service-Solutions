const { prisma } = require("../config/db");

async function me(req, res) {
  const user = await prisma.user.findUnique({
    where: { id: req.user.id },
    select: {
      id: true, role: true, name: true, email: true, phone: true, location: true,
      workerStatus: true, categories: true, certificateUrl: true
    }
  });
  res.json({ user });
}

async function updateProfile(req, res) {
  const { name, phone, location } = req.body;
  const updated = await prisma.user.update({
    where: { id: req.user.id },
    data: { name, phone, location },
    select: { id: true, role: true, name: true, email: true, phone: true, location: true }
  });
  res.json({ user: updated });
}

async function uploadCertificate(req, res) {
  if (!req.file) return res.status(400).json({ error: "No file uploaded" });

  const certUrl = `/uploads/${req.file.filename}`;
  const updated = await prisma.user.update({
    where: { id: req.user.id },
    data: { certificateUrl: certUrl, workerStatus: "PENDING" },
    select: { id: true, workerStatus: true, certificateUrl: true }
  });

  res.json({ worker: updated });
}

module.exports = { me, updateProfile, uploadCertificate };
