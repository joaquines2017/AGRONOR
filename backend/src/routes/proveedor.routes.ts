import { Router } from 'express';
import { ProveedorController } from '../controllers/proveedor.controller';
import { auth } from '../middlewares/auth.middleware';

const router = Router();
const controller = new ProveedorController();

router.use(auth);
router.get('/', controller.listar.bind(controller));
router.get('/buscar', controller.buscar.bind(controller));
router.get('/export/csv', controller.exportCsv.bind(controller));
router.get('/:id', controller.obtener.bind(controller));
router.post('/', controller.crear.bind(controller));
router.put('/:id', controller.actualizar.bind(controller));
router.delete('/:id', controller.eliminar.bind(controller));

export default router;
