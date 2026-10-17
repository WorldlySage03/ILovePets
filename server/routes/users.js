const router = require('express').Router();
const User = require('../models/User');
const { verifyToken, requireRole } = require('../middleware/auth');

// Create/update my profile (called after Firebase registration)
router.post('/', verifyToken, async (req, res) => {
  const { name, phone, role } = req.body;
  const existing = req.user;
  // Admins are never self-assigned; existing role is kept on re-save
  const safeRole = existing ? existing.role : role === 'seller' ? 'seller' : 'buyer';

  const user = await User.findOneAndUpdate(
    { uid: req.firebaseUser.uid },
    {
      name: name || req.firebaseUser.name || req.firebaseUser.email.split('@')[0],
      email: req.firebaseUser.email,
      phone: phone || '',
      role: safeRole,
    },
    { upsert: true, new: true, runValidators: true }
  );
  res.status(201).json(user);
});

// My profile (role lookup used by AuthContext)
router.get('/me', verifyToken, (req, res) => {
  if (!req.user) return res.status(404).json({ error: 'Profile not found' });
  res.json(req.user);
});

// Admin: list all users
router.get('/', verifyToken, requireRole('admin'), async (req, res) => {
  res.json(await User.find().sort({ createdAt: -1 }));
});

// Admin: change a user's role
router.patch('/:id/role', verifyToken, requireRole('admin'), async (req, res) => {
  const { role } = req.body;
  if (!['buyer', 'seller', 'admin'].includes(role)) {
    return res.status(400).json({ error: 'Invalid role' });
  }
  if (req.user._id.equals(req.params.id)) {
    return res.status(400).json({ error: 'You cannot change your own role' });
  }
  const user = await User.findByIdAndUpdate(req.params.id, { role }, { new: true });
  if (!user) return res.status(404).json({ error: 'User not found' });
  res.json(user);
});
module.exports = router;