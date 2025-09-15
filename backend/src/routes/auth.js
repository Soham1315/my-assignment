const express = require('express');
const router = express.Router();
const { PrismaClient } = require('@prisma/client');
const bcrypt = require('bcryptjs');
const jwt = require('jsonwebtoken');
const prisma = new PrismaClient();
const secret = process.env.JWT_SECRET || 'dev_secret';

// login: body { email, password }
router.post('/login', async (req,res)=>{
  const { email, password } = req.body;
  const user = await prisma.user.findUnique({ where: { email }, include: { tenant: true } });
  if (!user) return res.status(401).json({ error: 'Invalid credentials' });
  const ok = await bcrypt.compare(password, user.password);
  if (!ok) return res.status(401).json({ error: 'Invalid credentials' });
  const token = jwt.sign({ userId: user.id, tenantId: user.tenantId }, secret, { expiresIn: '7d' });
  res.json({ token, user: { id: user.id, email: user.email, role: user.role, tenant: user.tenant } });
});

module.exports = router;
