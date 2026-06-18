import express from 'express';
import { createCar, getCars, getCarById } from '../controllers/carController.js';

const router = express.Router();

router.post('/', createCar);
router.get('/', getCars);
router.get('/:id', getCarById);

export default router;
