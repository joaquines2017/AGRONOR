import { Router } from 'express';
import { CatalogoController } from '../controllers/catalogo.controller';
import { auth } from '../middlewares/auth.middleware';

const router = Router();
const ctrl = new CatalogoController();

router.use(auth);
router.get('/paises', ctrl.paises.bind(ctrl));
router.get('/provincias', ctrl.provincias.bind(ctrl));
router.get('/localidades', ctrl.localidades.bind(ctrl));
router.get('/barrios', ctrl.barrios.bind(ctrl));
router.get('/tipos-documento', ctrl.tiposDocumento.bind(ctrl));
router.get('/marcas', ctrl.marcas.bind(ctrl));
router.post('/marcas', ctrl.crearMarca.bind(ctrl));
router.put('/marcas/:id', ctrl.actualizarMarca.bind(ctrl));
router.delete('/marcas/:id', ctrl.eliminarMarca.bind(ctrl));
router.get('/categorias', ctrl.categorias.bind(ctrl));
router.post('/categorias', ctrl.crearCategoria.bind(ctrl));
router.put('/categorias/:id', ctrl.actualizarCategoria.bind(ctrl));
router.delete('/categorias/:id', ctrl.eliminarCategoria.bind(ctrl));
router.get('/unidades-medida', ctrl.unidadesMedida.bind(ctrl));
router.post('/unidades-medida', ctrl.crearUnidad.bind(ctrl));
router.put('/unidades-medida/:id', ctrl.actualizarUnidad.bind(ctrl));
router.delete('/unidades-medida/:id', ctrl.eliminarUnidad.bind(ctrl));

export default router;
