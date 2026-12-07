import { Router } from 'express';
import {
  listFavorites,
  listFavoriteIds,
  toggleFavorite,
} from '../controllers/favorite.controller.js';
import { verifyToken, loadMongoUser, requireActiveUser } from '../middleware/verifyToken.js';

const router = Router();

router.get('/', verifyToken, loadMongoUser, requireActiveUser, listFavorites);
router.get('/ids', verifyToken, loadMongoUser, requireActiveUser, listFavoriteIds);
router.post('/:petId/toggle', verifyToken, loadMongoUser, requireActiveUser, toggleFavorite);

export default router;
