import { Router } from 'express';
import { RoleController } from '../controllers/role.controller';
import { verificarToken } from '../middlewares/auth';

const router = Router();
const roleController = new RoleController();

// Rutas protegidas que requieren autenticación
router.use(verificarToken);

// Obtener todos los roles
router.get('/', (req, res) => roleController.obtenerTodos(req, res));

// Obtener un rol por ID
router.get('/:id', (req, res) => roleController.obtenerPorId(req, res));

// Crear un nuevo rol
router.post('/', (req, res) => roleController.crear(req, res));

// Actualizar un rol
router.put('/:id', (req, res) => roleController.actualizar(req, res));

// Eliminar un rol
router.delete('/:id', (req, res) => roleController.eliminar(req, res));

export default router;