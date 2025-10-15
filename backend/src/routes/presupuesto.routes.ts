import { Router } from 'express';
import { auth } from '../middlewares/auth.middleware';
import { PresupuestoController } from '../controllers/presupuesto.controller';

const router = Router();
const ctrl = new PresupuestoController();

router.use(auth);
router.post('/', ctrl.crear.bind(ctrl));
router.get('/', ctrl.listar.bind(ctrl));
router.get('/:id', ctrl.obtener.bind(ctrl));
router.put('/:id', ctrl.actualizar.bind(ctrl));
router.delete('/:id', ctrl.eliminar.bind(ctrl));
router.post('/:id/convertir', ctrl.convertir.bind(ctrl));

export default router;
