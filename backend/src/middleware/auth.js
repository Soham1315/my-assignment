const jwt = require('jsonwebtoken');
const { PrismaClient } = require('@prisma/client');
const prisma = new PrismaClient();
const secret = process.env.JWT_SECRET || 'dev_secret';

async function auth(req, res, next) {
  const h = req.headers.authorization;
  if (!h) return res.status(401).json({ error: 'Missing Authorization' });
  const parts = h.split(' ');
  if (parts.length !== 2) return res.status(401).json({ error: 'Invalid Authorization' });
  const token = parts[1];
  try {
    const payload = jwt.verify(token, secret);
    const user = await prisma.user.findUnique({ where: { id: payload.userId }, include: { tenant: true } });
    if (!user) return res.status(401).json({ error: 'Invalid user' });
    req.user = user;
    next();
  } catch (e) {
    return res.status(401).json({ error: 'Invalid token' });
  }
}

function requireRole(role){
  return (req,res,next)=>{
    if(req.user.role !== role) return res.status(403).json({ error: 'Forbidden' });
    next();
  }
}

module.exports = { auth, requireRole };
