import { Request, Response } from 'express';
import { validate } from 'class-validator';
import { plainToClass } from 'class-transformer';
import { CreateProductoDto, UpdateProductoDto } from '../dtos/producto.dto';
import { ProductoService } from '../services/producto.service';

export class ProductoController {
    private productoService: ProductoService;

    constructor() {
        this.productoService = new ProductoService();
    }

    async crear(req: Request, res: Response): Promise<void> {
        try {
            const createProductoDto = plainToClass(CreateProductoDto, req.body);
            const errores = await validate(createProductoDto);

            if (errores.length > 0) {
                res.status(400).json({ errores: errores.map(error => error.constraints) });
                return;
            }

            const producto = await this.productoService.crear(createProductoDto);
            res.status(201).json(producto);
        } catch (error) {
            if (error.message.includes('Ya existe')) {
                res.status(409).json({ message: error.message });
                return;
            }
            res.status(500).json({ message: 'Error al crear el producto' });
        }
    }

    async obtenerTodos(_req: Request, res: Response): Promise<void> {
        try {
            const productos = await this.productoService.encontrarTodos();
            res.json(productos);
        } catch (error) {
            res.status(500).json({ message: 'Error al obtener los productos' });
        }
    }

    async obtenerPorId(req: Request, res: Response): Promise<void> {
        try {
            const id = parseInt(req.params.id);
            const producto = await this.productoService.encontrarPorId(id);
            res.json(producto);
        } catch (error) {
            if (error.message === 'Producto no encontrado') {
                res.status(404).json({ message: error.message });
                return;
            }
            res.status(500).json({ message: 'Error al obtener el producto' });
        }
    }

    async actualizar(req: Request, res: Response): Promise<void> {
        try {
            const id = parseInt(req.params.id);
            const updateProductoDto = plainToClass(UpdateProductoDto, req.body);
            const errores = await validate(updateProductoDto);

            if (errores.length > 0) {
                res.status(400).json({ errores: errores.map(error => error.constraints) });
                return;
            }

            const producto = await this.productoService.actualizar(id, updateProductoDto);
            res.json(producto);
        } catch (error) {
            if (error.message === 'Producto no encontrado') {
                res.status(404).json({ message: error.message });
                return;
            }
            if (error.message.includes('Ya existe')) {
                res.status(409).json({ message: error.message });
                return;
            }
            res.status(500).json({ message: 'Error al actualizar el producto' });
        }
    }

    async eliminar(req: Request, res: Response): Promise<void> {
        try {
            const id = parseInt(req.params.id);
            await this.productoService.eliminar(id);
            res.status(204).send();
        } catch (error) {
            if (error.message === 'Producto no encontrado') {
                res.status(404).json({ message: error.message });
                return;
            }
            res.status(500).json({ message: 'Error al eliminar el producto' });
        }
    }

    async actualizarStock(req: Request, res: Response): Promise<void> {
        try {
            const id = parseInt(req.params.id);
            const { cantidad } = req.body;

            if (typeof cantidad !== 'number') {
                res.status(400).json({ message: 'La cantidad debe ser un número' });
                return;
            }

            const producto = await this.productoService.actualizarStock(id, cantidad);
            res.json(producto);
        } catch (error) {
            if (error.message === 'Producto no encontrado') {
                res.status(404).json({ message: error.message });
                return;
            }
            res.status(500).json({ message: 'Error al actualizar el stock del producto' });
        }
    }

    async buscar(req: Request, res: Response): Promise<void> {
        try {
            const { termino } = req.query;

            if (typeof termino !== 'string') {
                res.status(400).json({ message: 'El término de búsqueda es requerido' });
                return;
            }

            const productos = await this.productoService.buscarProductos(termino);
            res.json(productos);
        } catch (error) {
            res.status(500).json({ message: 'Error al buscar productos' });
        }
    }

    async obtenerPorCategoria(req: Request, res: Response): Promise<void> {
        try {
            const idCategoria = parseInt(req.params.idCategoria);
            const productos = await this.productoService.encontrarPorCategoria(idCategoria);
            res.json(productos);
        } catch (error) {
            res.status(500).json({ message: 'Error al obtener productos por categoría' });
        }
    }

    async obtenerPorMarca(req: Request, res: Response): Promise<void> {
        try {
            const idMarca = parseInt(req.params.idMarca);
            const productos = await this.productoService.encontrarPorMarca(idMarca);
            res.json(productos);
        } catch (error) {
            res.status(500).json({ message: 'Error al obtener productos por marca' });
        }
    }
}