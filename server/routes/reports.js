const router = require('express').Router();
const StrayReport = require('../models/StrayReport');
const { verifyToken, requireRole } = require('../middleware/auth');

// Anyone can report a stray animal (no login needed)
router.post('/', async (req, res) => {
  const { city, location, description, urgency, phone } = req.body;
  const report = await StrayReport.create({ city, location, description, urgency, phone });
  res.status(201).json(report);
});

// Admin: list all reports
router.get('/', verifyToken, requireRole('admin'), async (req, res) => {
  res.json(await StrayReport.find().sort({ createdAt: -1 }));
});

// Admin: update status
router.patch('/:id/status', verifyToken, requireRole('admin'), async (req, res) => {
  const { status } = req.body;
  if (!['pending', 'in-progress', 'rescued'].includes(status)) {
    return res.status(400).json({ error: 'Invalid status' });
  }
  const report = await StrayReport.findByIdAndUpdate(req.params.id, { status }, { new: true });
  if (!report) return res.status(404).json({ error: 'Report not found' });
  res.json(report);
});

module.exports = router;