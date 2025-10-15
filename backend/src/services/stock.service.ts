import { DataSource, Repository } from 'typeorm';
import { AppDataSource } from '../config/database';
import { Producto } from '../entities/producto.entity';
import { MovimientoStock } from '../entities/movimiento-stock.entity';
import { CreateMovimientoStockDto } from '../dtos/stock.dto';

export class StockService {
  private movimientoRepo: Repository<MovimientoStock>;
  private ds: DataSource;

  constructor() {
    this.ds = AppDataSource;
    this.movimientoRepo = this.ds.getRepository(MovimientoStock);
  }

  // Overloads: without paging param returns array; with paging returns {data,total}
  async listarMovimientos(filter?: { q?: string; desde?: Date; hasta?: Date }): Promise<MovimientoStock[]>;
  async listarMovimientos(filter: { q?: string; desde?: Date; hasta?: Date } | undefined, paging: { page?: number; pageSize?: number; all?: boolean }): Promise<{ data: MovimientoStock[]; total: number }>;
  async listarMovimientos(filter?: { q?: string; desde?: Date; hasta?: Date }, paging?: { page?: number; pageSize?: number; all?: boolean }): Promise<MovimientoStock[] | { data: MovimientoStock[]; total: number }> {
    const qb = this.movimientoRepo.createQueryBuilder('m').leftJoinAndSelect('m.producto','producto');
    
    if (filter?.q) {
      const searchTerm = `%${filter.q.toLowerCase()}%`;
      qb.andWhere(
        '(LOWER(producto.codigo) LIKE :search OR LOWER(producto.nombre) LIKE :search OR LOWER(m.tipo) LIKE :search OR LOWER(m.motivo) LIKE :search OR LOWER(m.referencia) LIKE :search)',
        { search: searchTerm }
      );
    }
    
    if (filter?.desde) qb.andWhere('m.fecha_creacion >= :desde', { desde: filter.desde });
    if (filter?.hasta) qb.andWhere('m.fecha_creacion <= :hasta', { hasta: filter.hasta });
    qb.orderBy('m.id','DESC');
    if (!paging) {
      return qb.getMany();
    }
    const total = await qb.getCount();
    if (!paging.all) {
      const page = paging.page ?? 0;
      const pageSize = paging.pageSize ?? 25;
      qb.skip(page * pageSize).take(pageSize);
    }
    const data = await qb.getMany();
    return { data, total };
  }

  async crearMovimiento(dto: CreateMovimientoStockDto, usuario?: string): Promise<MovimientoStock> {
    return this.ds.transaction(async (manager) => {
      const producto = await manager.getRepository(Producto).findOne({ where: { id: dto.id_producto } });
      if (!producto) throw new Error('Producto no encontrado');

      const stockAnterior = Number(producto.stock || 0);
      let stockNuevo = stockAnterior;

      if (dto.tipo === 'ENTRADA') {
        stockNuevo = stockAnterior + Number(dto.cantidad);
      } else if (dto.tipo === 'SALIDA') {
        if (Number(dto.cantidad) > stockAnterior) {
          throw new Error('La cantidad a retirar supera el stock disponible');
        }
        stockNuevo = stockAnterior - Number(dto.cantidad);
      } else if (dto.tipo === 'AJUSTE') {
        stockNuevo = Math.max(0, Number(dto.cantidad));
      }

      producto.stock = stockNuevo;
      await manager.getRepository(Producto).save(producto);

      const mov = manager.getRepository(MovimientoStock).create({
        id_producto: producto.id,
        tipo: dto.tipo,
        cantidad: Number(dto.cantidad),
        stock_anterior: stockAnterior,
        stock_nuevo: stockNuevo,
        motivo: dto.motivo,
        referencia: dto.referencia,
        creado_por: usuario,
      });

      return manager.getRepository(MovimientoStock).save(mov);
    });
  }
}
