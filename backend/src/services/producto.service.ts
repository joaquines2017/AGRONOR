import { Repository, ILike, Not } from 'typeorm';
import { AppDataSource } from '../config/database';
import { Producto } from '../entities/producto.entity';
import { CreateProductoDto, UpdateProductoDto } from '../dtos/producto.dto';
import { IProductoService } from '../interfaces/producto.service.interface';
import { ProductoImagen } from '../entities/producto-imagen.entity';
import path from 'path';
import fs from 'fs';

export class ProductoService implements IProductoService {
    private productoRepository: Repository<Producto>;
    private imagenRepository: Repository<ProductoImagen>;

    constructor() {
        this.productoRepository = AppDataSource.getRepository(Producto);
        this.imagenRepository = AppDataSource.getRepository(ProductoImagen);
    }

    async crear(createProductoDto: CreateProductoDto): Promise<Producto> {
        // Si viene código, verificar unicidad
        if (createProductoDto.codigo) {
            const existeProducto = await this.productoRepository.findOne({
                where: { codigo: createProductoDto.codigo }
            });
            if (existeProducto) {
                throw new Error('Ya existe un producto con ese código');
            }
        }

        // Crear producto inicial
        const producto = this.productoRepository.create(createProductoDto);
        // Si no vino código, asignar uno provisional único para cumplir NOT NULL + UNIQUE
        let necesitaActualizarCodigo = false;
        if (!producto.codigo || producto.codigo.trim() === '') {
            necesitaActualizarCodigo = true;
            const provisionalUnico = `PRD-TMP-${Date.now()}-${Math.floor(Math.random() * 100000)}`;
            producto.codigo = provisionalUnico;
        }

        // Guardar para obtener ID
        const guardado = await this.productoRepository.save(producto);

        // Si era provisional, actualizar con el definitivo consecutivo
        if (necesitaActualizarCodigo) {
            const codigoGenerado = `PRD-${String(guardado.id).padStart(6, '0')}`;
            guardado.codigo = codigoGenerado;
            return this.productoRepository.save(guardado);
        }

        return guardado;
    }

    async obtenerSiguienteCodigo(): Promise<string> {
        // Obtiene el próximo ID estimado a partir del máximo ID actual
        const result = await this.productoRepository
            .createQueryBuilder('p')
            .select('MAX(p.id)', 'max')
            .getRawOne<{ max: string | null }>();
        const maxId = result?.max ? parseInt(result.max, 10) : 0;
        const nextId = maxId + 1;
        return `PRD-${String(nextId).padStart(6, '0')}`;
    }

    async encontrarTodos(): Promise<Producto[]> {
        return this.productoRepository.find({
            where: { activo: true },
            relations: ['marca', 'categoria', 'unidad_medida', 'imagenes']
        });
    }

    async encontrarPorId(id: number): Promise<Producto> {
        const producto = await this.productoRepository.findOne({
            where: { id },
            relations: ['marca', 'categoria', 'unidad_medida', 'imagenes']
        });

        if (!producto) {
            throw new Error('Producto no encontrado');
        }

        return producto;
    }

    async encontrarPorCodigo(codigo: string): Promise<Producto | null> {
        return this.productoRepository.findOne({
            where: { codigo, activo: true },
            relations: ['marca', 'categoria', 'unidad_medida', 'imagenes']
        });
    }

    async actualizar(id: number, updateProductoDto: UpdateProductoDto): Promise<Producto> {
        const producto = await this.encontrarPorId(id);

        // Si se está actualizando el código, verificar que no exista
        if (updateProductoDto.codigo) {
            const existeProducto = await this.productoRepository.findOne({
                where: { codigo: updateProductoDto.codigo, id: Not(id) }
            });

            if (existeProducto) {
                throw new Error('Ya existe un producto con ese código');
            }
        }

        Object.assign(producto, updateProductoDto);
        return this.productoRepository.save(producto);
    }

    async eliminar(id: number): Promise<void> {
        const producto = await this.encontrarPorId(id);
        producto.activo = false;
        await this.productoRepository.save(producto);
    }

    async actualizarStock(id: number, cantidad: number): Promise<Producto> {
        const producto = await this.encontrarPorId(id);
        producto.stock = Math.max(0, producto.stock + cantidad); // Evitar stock negativo
        return this.productoRepository.save(producto);
    }

    async encontrarPorCategoria(idCategoria: number): Promise<Producto[]> {
        return this.productoRepository.find({
            where: { id_categoria: idCategoria, activo: true },
            relations: ['marca', 'categoria', 'unidad_medida', 'imagenes']
        });
    }

    async encontrarPorMarca(idMarca: number): Promise<Producto[]> {
        return this.productoRepository.find({
            where: { id_marca: idMarca, activo: true },
            relations: ['marca', 'categoria', 'unidad_medida', 'imagenes']
        });
    }

    async buscarProductos(termino: string): Promise<Producto[]> {
        return this.productoRepository.find({
            where: [
                { nombre: ILike(`%${termino}%`), activo: true },
                { codigo: ILike(`%${termino}%`), activo: true },
                { descripcion: ILike(`%${termino}%`), activo: true }
            ],
            relations: ['marca', 'categoria', 'unidad_medida', 'imagenes']
        });
    }

    // Imagenes
    async agregarImagen(idProducto: number, url: string, orden = 0): Promise<ProductoImagen> {
        const img = this.imagenRepository.create({ id_producto: idProducto, url, orden });
        return this.imagenRepository.save(img);
    }

    async listarImagenes(idProducto: number): Promise<ProductoImagen[]> {
        return this.imagenRepository.find({ where: { id_producto: idProducto }, order: { orden: 'ASC', id: 'ASC' } });
    }

    async eliminarImagen(idImagen: number): Promise<void> {
        // Obtener imagen con su producto
        const img = await this.imagenRepository.findOne({ where: { id: idImagen } });
        if (!img) { await this.imagenRepository.delete(idImagen); return; }
        const producto = await this.productoRepository.findOne({ where: { id: img.id_producto }, relations: ['imagenes'] });
        await this.imagenRepository.delete(idImagen);
        // Intentar borrar archivo físico
        try {
            if (img.url) {
                const relative = img.url.replace(/^\/?uploads\//, '');
                const uploadsRoot = path.resolve(__dirname, '../../uploads');
                const abs = path.join(uploadsRoot, relative);
                fs.promises.unlink(abs).catch(()=>{});
            }
        } catch {}
        if (!producto) return;
        // Si era la principal, elegir la siguiente por orden y actualizar url_imagen
        if (producto.url_imagen && img.url && producto.url_imagen === img.url) {
            const restantes = (await this.imagenRepository.find({ where: { id_producto: producto.id }, order: { orden: 'ASC', id: 'ASC' } }));
            const siguiente = restantes[0];
            await this.productoRepository.update({ id: producto.id }, { url_imagen: siguiente ? siguiente.url : null as any });
        }
    }

    async reordenarImagenes(idProducto: number, ordenes: { id: number; orden: number }[]): Promise<void> {
        // Simple: iterar y guardar; se puede optimizar con query builder bulk update
        for (const { id, orden } of ordenes) {
            await this.imagenRepository.update({ id, id_producto: idProducto }, { orden });
        }
    }

    async establecerImagenPrincipal(idProducto: number, idImagen: number): Promise<void> {
        const img = await this.imagenRepository.findOne({ where: { id: idImagen, id_producto: idProducto } });
        if (!img) throw new Error('Imagen no encontrada');
        await this.productoRepository.update({ id: idProducto }, { url_imagen: img.url });
    }
}