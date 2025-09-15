const express = require('express');
const router = express.Router();
const { PrismaClient } = require('@prisma/client');
const { auth } = require('../middleware/auth');
const prisma = new PrismaClient();

// Create note (enforce tenant and subscription limit)
router.post('/', auth, async (req,res)=>{
  const { title, content } = req.body;
  const tenant = req.user.tenant;
  // If tenant is FREE, limit to 3 notes
  if (tenant.plan === 'FREE') {
    const count = await prisma.note.count({ where: { tenantId: tenant.id } });
    if (count >= 3) return res.status(403).json({ error: 'Note limit reached. Upgrade to Pro.' });
  }
  const note = await prisma.note.create({
    data: {
      title, content,
      tenantId: tenant.id,
      ownerId: req.user.id
    }
  });
  res.json(note);
});

// List notes for tenant
router.get('/', auth, async (req,res)=>{
  const tenantId = req.user.tenantId;
  const notes = await prisma.note.findMany({ where: { tenantId } , orderBy: { createdAt: 'desc' }});
  res.json(notes);
});

// Get note by id (ensure tenant)
router.get('/:id', auth, async (req,res)=>{
  const id = parseInt(req.params.id,10);
  const note = await prisma.note.findUnique({ where: { id } });
  if (!note || note.tenantId !== req.user.tenantId) return res.status(404).json({ error: 'Not found' });
  res.json(note);
});

// Update
router.put('/:id', auth, async (req,res)=>{
  const id = parseInt(req.params.id,10);
  const note = await prisma.note.findUnique({ where: { id } });
  if (!note || note.tenantId !== req.user.tenantId) return res.status(404).json({ error: 'Not found' });
  const updated = await prisma.note.update({ where: { id }, data: { title: req.body.title, content: req.body.content }});
  res.json(updated);
});

// Delete
router.delete('/:id', auth, async (req,res)=>{
  const id = parseInt(req.params.id,10);
  const note = await prisma.note.findUnique({ where: { id } });
  if (!note || note.tenantId !== req.user.tenantId) return res.status(404).json({ error: 'Not found' });
  await prisma.note.delete({ where: { id }});
  res.json({ ok: true });
});

module.exports = router;
