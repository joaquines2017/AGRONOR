import { Router } from 'express';
import { BarrioController } from '../controllers/barrio.controller';
import { auth } from '../middlewares/auth.middleware';

const router = Router();
const ctrl = new BarrioController();

router.use(auth);
router.get('/', ctrl.listar.bind(ctrl));
router.get('/buscar', ctrl.buscar.bind(ctrl));
router.post('/', ctrl.crear.bind(ctrl));
router.put('/:id', ctrl.actualizar.bind(ctrl));
router.delete('/:id', ctrl.eliminar.bind(ctrl));

export default router;
