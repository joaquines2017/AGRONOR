import { Router } from 'express';
import { ClienteController } from '../controllers/cliente.controller';
import { auth } from '../middlewares/auth.middleware';

const router = Router();
const clienteController = new ClienteController();

router.use(auth); // Todas las rutas requieren autenticación

// Rutas principales
router.post('/', clienteController.crear.bind(clienteController));
router.get('/', clienteController.obtenerTodos.bind(clienteController));
router.get('/:id', clienteController.obtenerPorId.bind(clienteController));
router.put('/:id', clienteController.actualizar.bind(clienteController));
router.delete('/:id', clienteController.eliminar.bind(clienteController));

// Rutas adicionales
router.patch('/:id/limite-credito', clienteController.actualizarLimiteCredito.bind(clienteController));
router.get('/buscar', clienteController.buscar.bind(clienteController));
router.get('/localidad/:idLocalidad', clienteController.obtenerPorLocalidad.bind(clienteController));
router.get('/provincia/:idProvincia', clienteController.obtenerPorProvincia.bind(clienteController));

export default router;