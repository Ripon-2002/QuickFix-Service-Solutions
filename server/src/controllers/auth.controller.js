const { prisma } = require("../config/db");
const { hashPassword, verifyPassword } = require("../utils/hash");
const { signToken } = require("../utils/jwt");

async function register(req, res) {
  const { role, name, email, password, phone, location, categories } = req.body;

  if (!role || !name || !email || !password) {
    return res.status(400).json({ error: "role, name, email, password required" });
  }

  const existing = await prisma.user.findUnique({ where: { email } });
  if (existing) return res.status(409).json({ error: "Email already used" });

  const passwordHash = await hashPassword(password);

  const user = await prisma.user.create({
    data: {
      role,
      name,
      email,
      phone,
      location,
      passwordHash,
      workerStatus: role === "WORKER" ? "PENDING" : null,
      categories: role === "WORKER" ? (Array.isArray(categories) ? categories : []) : []
    },
    select: { id: true, role: true, name: true, email: true, workerStatus: true }
  });

  const token = signToken({ id: user.id, role: user.role });
  res.json({ user, token });
}

async function login(req, res) {
  const { email, password } = req.body;
  if (!email || !password) return res.status(400).json({ error: "email & password required" });

  const user = await prisma.user.findUnique({ where: { email } });
  if (!user) return res.status(401).json({ error: "Invalid credentials" });

  const ok = await verifyPassword(password, user.passwordHash);
  if (!ok) return res.status(401).json({ error: "Invalid credentials" });

  const token = signToken({ id: user.id, role: user.role });
  res.json({
    user: { id: user.id, role: user.role, name: user.name, email: user.email, workerStatus: user.workerStatus },
    token
  });
}

module.exports = { register, login };
