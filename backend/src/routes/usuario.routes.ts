import { Router } from 'express';
import { UsuarioController } from '../controllers/usuario.controller';
import { auth } from '../middlewares/auth.middleware';

const router = Router();
const usuarioController = new UsuarioController();

// Rutas públicas
router.post('/login', usuarioController.login.bind(usuarioController));

// Rutas protegidas
router.use(auth);
router.post('/', usuarioController.crear.bind(usuarioController));
router.get('/', usuarioController.obtenerTodos.bind(usuarioController));
router.get('/:id', usuarioController.obtenerPorId.bind(usuarioController));
router.put('/:id', usuarioController.actualizar.bind(usuarioController));
router.delete('/:id', usuarioController.eliminar.bind(usuarioController));

export default router;