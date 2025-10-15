import { Router } from 'express';
import { dashboardController } from '../controllers/dashboardController';
import { auth } from '../middlewares/auth.middleware';

const router = Router();

// Todas las rutas requieren autenticación
router.use(auth);

// GET /api/dashboard/estadisticas - Obtener estadísticas generales
router.get('/estadisticas', (req, res) => dashboardController.obtenerEstadisticas(req, res));

// GET /api/dashboard/actividad - Obtener actividad reciente
router.get('/actividad', (req, res) => dashboardController.obtenerActividadReciente(req, res));

export default router;
