const express = require('express');
const router = express.Router();
const { PrismaClient } = require('@prisma/client');
const { auth, requireRole } = require('../middleware/auth');
const prisma = new PrismaClient();

// Upgrade tenant: POST /tenants/:slug/upgrade
router.post('/:slug/upgrade', auth, requireRole('ADMIN'), async (req,res)=>{
  const { slug } = req.params;
  // ensure admin belongs to same tenant
  if (req.user.tenant.slug !== slug) return res.status(403).json({ error: 'Forbidden' });
  const tenant = await prisma.tenant.update({
    where: { slug },
    data: { plan: 'PRO' }
  });
  res.json({ ok: true, tenant });
});

module.exports = router;
