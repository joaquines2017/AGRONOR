import { Router } from 'express';
import { CobranzaController } from '../controllers/cobranza.controller';

const router = Router();
const controller = new CobranzaController();

router.post('/', (req, res) => controller.crear(req, res));
router.get('/', (req, res) => controller.listar(req, res));
router.get('/:id', (req, res) => controller.obtener(req, res));
router.patch('/:id', (req, res) => controller.actualizar(req, res));
router.delete('/:id', (req, res) => controller.eliminar(req, res));

// Rutas específicas de pagos
router.post('/:id/pagos', (req, res) => controller.registrarPago(req, res));
router.get('/:id/pagos', (req, res) => controller.obtenerPagos(req, res));

// Rutas para vencimiento y recargos
router.get('/vencidas/lista', (req, res) => controller.obtenerVencidas(req, res));
router.get('/:id/vencimiento', (req, res) => controller.verificarVencimiento(req, res));
router.post('/:id/recargo', (req, res) => controller.aplicarRecargo(req, res));

export default router;
