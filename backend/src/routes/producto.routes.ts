import { Router, Request, Response } from 'express';
import multer from 'multer';
import sharp from 'sharp';
import fs from 'fs';
import path from 'path';
import { ProductoService } from '../services/producto.service';
import { ProductoController } from '../controllers/producto.controller';
import { auth } from '../middlewares/auth.middleware';

const router = Router();
const productoController = new ProductoController();
const productoService = new ProductoService();

// Configuración de multer para subir imágenes
const storage = multer.diskStorage({
	destination: function (_req: Request, _file: Express.Multer.File, cb: (error: Error | null, destination: string) => void) {
		const dir = path.join(__dirname, '../../uploads/products');
		try {
			fs.mkdirSync(dir, { recursive: true });
		} catch (e) {
			// ignore
		}
		cb(null, dir);
	},
	filename: function (_req: Request, file: Express.Multer.File, cb: (error: Error | null, filename: string) => void) {
		const uniqueSuffix = Date.now() + '-' + Math.round(Math.random() * 1e9);
		const ext = path.extname(file.originalname);
		cb(null, 'producto-' + uniqueSuffix + ext);
	}
});
const upload = multer({
	storage,
	fileFilter: (_req, file, cb) => {
		const ok = /image\/(png|jpe?g|webp)/i.test(file.mimetype);
		if (!ok) return cb(new Error('Formato de imagen no permitido'));
		cb(null, true);
	},
	limits: { fileSize: 5 * 1024 * 1024 }, // 5MB
});

router.use(auth); // Todas las rutas requieren autenticación

// Rutas principales
router.post('/', productoController.crear.bind(productoController));
router.get('/', productoController.obtenerTodos.bind(productoController));
// Endpoint para obtener el siguiente código correlativo (preview)
router.get('/siguiente-codigo', async (_req: Request, res: Response) => {
	try {
		const service = new ProductoService();
		const codigo = await service.obtenerSiguienteCodigo();
		res.json({ codigo });
	} catch (e) {
		res.status(500).json({ message: 'Error al obtener el siguiente código' });
	}
});
router.get('/:id', productoController.obtenerPorId.bind(productoController));
router.put('/:id', productoController.actualizar.bind(productoController));
router.delete('/:id', productoController.eliminar.bind(productoController));

// Rutas adicionales
router.patch('/:id/stock', productoController.actualizarStock.bind(productoController));
router.get('/buscar', productoController.buscar.bind(productoController));
router.get('/categoria/:idCategoria', productoController.obtenerPorCategoria.bind(productoController));
router.get('/marca/:idMarca', productoController.obtenerPorMarca.bind(productoController));

// Subida de una imagen principal (compatibilidad)
router.post('/:id/upload-image', upload.single('imagen'), async (req: Request, res: Response) => {
	try {
		const id = parseInt(req.params.id);
		const file = (req as any).file as Express.Multer.File | undefined;
		if (!file) {
			return res.status(400).json({ message: 'No se envió archivo de imagen' });
		}
		
		// Obtener el producto para usar su código como nombre de carpeta
		const productoRepo = (await import('../config/database')).AppDataSource.getRepository((await import('../entities/producto.entity')).Producto);
		const producto = await productoRepo.findOne({ where: { id } });
		if (!producto) {
			return res.status(404).json({ message: 'Producto no encontrado' });
		}
		
		// Crear directorio específico para este producto
		const productDir = path.join(__dirname, '../../uploads/products', producto.codigo);
		fs.mkdirSync(productDir, { recursive: true });
		
		// Convertir a webp y guardar en el directorio del producto
		const base = file.filename.replace(/\.[^/.]+$/, '');
		const webpFilename = `${base}.webp`;
		const targetPath = path.join(productDir, webpFilename);
		await sharp(file.path).webp({ quality: 82 }).toFile(targetPath);
		// borrar original
		fs.promises.unlink(file.path).catch(()=>{});
		
		const fileUrl = `/uploads/products/${producto.codigo}/${webpFilename}`;
		await productoService.actualizar(id, { url_imagen: fileUrl });
		return res.json({ url: fileUrl });
	} catch (e) {
		console.error('Error subiendo imagen', e);
		return res.status(500).json({ message: 'Error al subir la imagen' });
	}
});

// Subida múltiple de imágenes al carrusel del producto
router.post('/:id/upload-images', upload.array('imagenes', 10), async (req: Request, res: Response) => {
	try {
		const id = parseInt(req.params.id);
		const files = (req as any).files as Express.Multer.File[] | undefined;
		if (!files || files.length === 0) {
			return res.status(400).json({ message: 'No se enviaron archivos de imagen' });
		}
		
		// Obtener el producto para usar su código como nombre de carpeta
		const productoRepo = (await import('../config/database')).AppDataSource.getRepository((await import('../entities/producto.entity')).Producto);
		const producto = await productoRepo.findOne({ where: { id } });
		if (!producto) {
			return res.status(404).json({ message: 'Producto no encontrado' });
		}
		
		// Crear directorio específico para este producto
		const productDir = path.join(__dirname, '../../uploads/products', producto.codigo);
		fs.mkdirSync(productDir, { recursive: true });
		
		const results: { id: number; url: string }[] = [];
		let ordenBase = (await productoService.listarImagenes(id)).length;
		
		for (const f of files) {
			const base = f.filename.replace(/\.[^/.]+$/, '');
			const webpFilename = `${base}.webp`;
			const targetPath = path.join(productDir, webpFilename);
			await sharp(f.path).webp({ quality: 82 }).toFile(targetPath);
			fs.promises.unlink(f.path).catch(()=>{});
			
			const fileUrl = `/uploads/products/${producto.codigo}/${webpFilename}`;
			const saved = await productoService.agregarImagen(id, fileUrl, ordenBase++);
			results.push({ id: saved.id, url: saved.url });
		}
		return res.json({ imagenes: results });
	} catch (e) {
		console.error('Error subiendo imágenes', e);
		return res.status(500).json({ message: 'Error al subir las imágenes' });
	}
});

// Listar imágenes del producto
router.get('/:id/imagenes', async (req: Request, res: Response) => {
	try {
		const id = parseInt(req.params.id);
		const imagenes = await productoService.listarImagenes(id);
		res.json(imagenes);
	} catch (e) {
		res.status(500).json({ message: 'Error al listar imágenes' });
	}
});

// Eliminar imagen del producto
router.delete('/:id/imagenes/:idImagen', async (req: Request, res: Response) => {
	try {
		const idImagen = parseInt(req.params.idImagen);
		await productoService.eliminarImagen(idImagen);
		res.status(204).send();
	} catch (e) {
		res.status(500).json({ message: 'Error al eliminar la imagen' });
	}
});

// Reordenar imágenes del producto
router.patch('/:id/imagenes/reordenar', async (req: Request, res: Response) => {
	try {
		const id = parseInt(req.params.id);
		const ordenes = req.body as { id: number; orden: number }[];
		if (!Array.isArray(ordenes)) {
			res.status(400).json({ message: 'Formato inválido' });
			return;
		}
		await productoService.reordenarImagenes(id, ordenes);
		res.status(204).send();
		return;
	} catch (e) {
		res.status(500).json({ message: 'Error al reordenar imágenes' });
		return;
	}
});

// Establecer imagen principal del producto
router.patch('/:id/imagenes/:idImagen/principal', async (req: Request, res: Response) => {
	try {
		const id = parseInt(req.params.id);
		const idImagen = parseInt(req.params.idImagen);
		await productoService.establecerImagenPrincipal(id, idImagen);
		res.status(204).send();
		return;
	} catch (e) {
		res.status(500).json({ message: 'Error al establecer imagen principal' });
		return;
	}
});

export default router;