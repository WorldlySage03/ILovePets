const mongoose = require('mongoose');
const router = require('express').Router();
const Pet = require('../models/Pet');
const { verifyToken, requireRole } = require('../middleware/auth');

// Fields a seller is allowed to set
const EDITABLE = [
  'name', 'species', 'breed', 'age', 'city', 'type',
  'price', 'description', 'medical', 'images', 'available',
];
const pick = (obj, keys) =>
  Object.fromEntries(keys.filter((k) => obj[k] !== undefined).map((k) => [k, obj[k]]));

// Public: browse approved, available pets
router.get('/', async (req, res) => {
  const { species, type, city, q, minPrice, maxPrice } = req.query;
  const filter = { status: 'approved', available: true };
  if (req.query.ids) {
  const ids = req.query.ids.split(',').filter((id) => mongoose.isValidObjectId(id));
  filter._id = { $in: ids };
}
  if (species) filter.species = new RegExp(`^${species}$`, 'i');
  if (type) filter.type = type;
  if (city) filter.city = new RegExp(`^${city}$`, 'i');
  if (q) filter.$or = [{ name: new RegExp(q, 'i') }, { breed: new RegExp(q, 'i') }];
  if (minPrice || maxPrice) {
    filter.price = {};
    if (minPrice) filter.price.$gte = Number(minPrice);
    if (maxPrice) filter.price.$lte = Number(maxPrice);
  }
  res.json(await Pet.find(filter).populate('seller', 'name phone').sort({ createdAt: -1 }));
});

// Seller: my own listings (any status)
router.get('/mine', verifyToken, requireRole('seller', 'admin'), async (req, res) => {
  res.json(await Pet.find({ seller: req.user._id }).sort({ createdAt: -1 }));
});

// Admin: all listings, optionally filtered by status
router.get('/all', verifyToken, requireRole('admin'), async (req, res) => {
  const filter = req.query.status ? { status: req.query.status } : {};
  res.json(await Pet.find(filter).populate('seller', 'name email phone').sort({ createdAt: -1 }));
});

// Public: one pet (only if approved)
router.get('/:id', async (req, res) => {
  const pet = await Pet.findOne({ _id: req.params.id, status: 'approved' })
    .populate('seller', 'name phone');
  if (!pet) return res.status(404).json({ error: 'Pet not found' });
  res.json(pet);
});

// Seller: create (always starts as pending)
router.post('/', verifyToken, requireRole('seller', 'admin'), async (req, res) => {
  const pet = await Pet.create({
    ...pick(req.body, EDITABLE),
    seller: req.user._id,
    status: req.user.role === 'admin' ? 'approved' : 'pending',
  });
  res.status(201).json(pet);
});

// Owner or admin: update
router.put('/:id', verifyToken, requireRole('seller', 'admin'), async (req, res) => {
  const pet = await Pet.findById(req.params.id);
  if (!pet) return res.status(404).json({ error: 'Pet not found' });

  const isOwner = pet.seller.equals(req.user._id);
  if (!isOwner && req.user.role !== 'admin') {
    return res.status(403).json({ error: 'Not allowed' });
  }

  Object.assign(pet, pick(req.body, EDITABLE));
  // A seller's edit sends the listing back for review
  if (req.user.role !== 'admin') pet.status = 'pending';
  await pet.save();
  res.json(pet);
});

// Admin: approve or reject
router.patch('/:id/status', verifyToken, requireRole('admin'), async (req, res) => {
  const { status } = req.body;
  if (!['approved', 'rejected', 'pending', 'hidden'].includes(status)) {
    return res.status(400).json({ error: 'Invalid status' });
  }
  const pet = await Pet.findByIdAndUpdate(req.params.id, { status }, { new: true });
  if (!pet) return res.status(404).json({ error: 'Pet not found' });
  res.json(pet);
});

// Owner or admin: delete
router.delete('/:id', verifyToken, requireRole('seller', 'admin'), async (req, res) => {
  const pet = await Pet.findById(req.params.id);
  if (!pet) return res.status(404).json({ error: 'Pet not found' });

  const isOwner = pet.seller.equals(req.user._id);
  if (!isOwner && req.user.role !== 'admin') {
    return res.status(403).json({ error: 'Not allowed' });
  }

  await pet.deleteOne();
  res.json({ message: 'Deleted' });
});

module.exports = router;