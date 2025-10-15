import { CreateProductoDto, UpdateProductoDto } from '../dtos/producto.dto';
import { Producto } from '../entities/producto.entity';

export interface IProductoService {
    crear(createProductoDto: CreateProductoDto): Promise<Producto>;
    encontrarTodos(): Promise<Producto[]>;
    encontrarPorId(id: number): Promise<Producto>;
    encontrarPorCodigo(codigo: string): Promise<Producto | null>;
    actualizar(id: number, updateProductoDto: UpdateProductoDto): Promise<Producto>;
    eliminar(id: number): Promise<void>;
    actualizarStock(id: number, cantidad: number): Promise<Producto>;
    encontrarPorCategoria(idCategoria: number): Promise<Producto[]>;
    encontrarPorMarca(idMarca: number): Promise<Producto[]>;
    buscarProductos(termino: string): Promise<Producto[]>;
}