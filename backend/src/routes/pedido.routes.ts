import { Router } from 'express';
import { auth } from '../middlewares/auth.middleware';
import { PedidoController } from '../controllers/pedido.controller';

const router = Router();
const ctrl = new PedidoController();

router.use(auth);
router.post('/', ctrl.crear.bind(ctrl));
router.get('/', ctrl.listar.bind(ctrl));
router.get('/:id', ctrl.obtener.bind(ctrl));
router.put('/:id', ctrl.actualizar.bind(ctrl));
router.delete('/:id', ctrl.eliminar.bind(ctrl));

export default router;
