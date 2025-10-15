import { Router } from 'express';
import { StockController } from '../controllers/stock.controller';
import { auth } from '../middlewares/auth.middleware';

const router = Router();
const controller = new StockController();

router.use(auth);

router.get('/movimientos', controller.listar);
router.post('/movimientos', controller.crear);

export default router;
