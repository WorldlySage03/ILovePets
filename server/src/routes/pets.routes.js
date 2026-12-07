import { Router } from 'express';
import {
  listPets,
  getPet,
  createPet,
  updatePet,
  updatePetStatus,
  deletePet,
  getMyPets,
} from '../controllers/pet.controller.js';
import {
  verifyToken,
  optionalAuth,
  loadMongoUser,
  requireActiveUser,
} from '../middleware/verifyToken.js';
import { requireRole } from '../middleware/requireRole.js';
import { validate } from '../middleware/validate.js';
import {
  listPetsSchema,
  createPetSchema,
  updatePetSchema,
  petStatusSchema,
} from '../validators/pet.validators.js';

const router = Router();

// Public feed (optionalAuth populates isFavorite for logged-in users)
router.get('/', optionalAuth, validate(listPetsSchema, 'query'), listPets);

// Protected — seller or admin (must come before /:id)
router.get('/mine', verifyToken, loadMongoUser, requireActiveUser, requireRole('seller', 'admin'), getMyPets);

router.get('/:id', optionalAuth, getPet);

router.post(
  '/',
  verifyToken,
  loadMongoUser,
  requireActiveUser,
  requireRole('seller', 'admin'),
  validate(createPetSchema),
  createPet
);
router.patch(
  '/:id',
  verifyToken,
  loadMongoUser,
  requireActiveUser,
  requireRole('seller', 'admin'),
  validate(updatePetSchema),
  updatePet
);
router.patch(
  '/:id/status',
  verifyToken,
  loadMongoUser,
  requireActiveUser,
  requireRole('seller', 'admin'),
  validate(petStatusSchema),
  updatePetStatus
);
router.delete(
  '/:id',
  verifyToken,
  loadMongoUser,
  requireActiveUser,
  requireRole('seller', 'admin'),
  deletePet
);

export default router;
