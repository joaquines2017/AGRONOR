import { Repository } from 'typeorm';
import { AppDataSource } from '../config/database';
import { Pedido } from '../entities/pedido.entity';
import { PedidoDetalle } from '../entities/pedido-detalle.entity';
import { CreatePedidoDto, UpdatePedidoDto } from '../dtos/pedido.dto';
import { StockService } from './stock.service';
import { CobranzaService } from './cobranza.service';

export class PedidoService {
  private repo: Repository<Pedido>;
  private detalleRepo: Repository<PedidoDetalle>;
  private stockService: StockService;
  private cobranzaService: CobranzaService;

  constructor() {
    this.repo = AppDataSource.getRepository(Pedido);
    this.detalleRepo = AppDataSource.getRepository(PedidoDetalle);
    this.stockService = new StockService();
    this.cobranzaService = new CobranzaService();
  }

  async generarNumero(): Promise<string> {
    const r = await this.repo.createQueryBuilder('p').select('MAX(p.id)', 'max').getRawOne<{ max: string | null }>();
    const next = (r?.max ? parseInt(r.max, 10) : 0) + 1;
    return `PED-${String(next).padStart(6, '0')}`;
  }

  async crear(dto: CreatePedidoDto): Promise<Pedido> {
    const numero = await this.generarNumero();
    const subtotal = dto.items.reduce((acc, it) => acc + it.cantidad * it.precio_unitario, 0);
    const impuesto = 0;
    const total = subtotal + impuesto;
    const ped = this.repo.create({
      numero,
      fecha: dto.fecha,
      id_cliente: dto.id_cliente,
      notas: dto.notas,
      subtotal,
      impuesto,
      total,
      estado: 'borrador',
      activo: true,
    });
    const saved = await this.repo.save(ped);
    for (const item of dto.items) {
      const det = this.detalleRepo.create({
        id_pedido: saved.id,
        id_producto: item.id_producto,
        cantidad: item.cantidad,
        precio_unitario: item.precio_unitario,
        subtotal: item.cantidad * item.precio_unitario,
      });
      await this.detalleRepo.save(det);
    }
    return this.findById(saved.id);
  }

  async findAll(): Promise<Pedido[]> {
    return this.repo.find({ where: { activo: true }, relations: ['cliente'] });
  }

  async findById(id: number): Promise<Pedido> {
    const ped = await this.repo.findOne({ where: { id }, relations: ['cliente'] });
    if (!ped) throw new Error('Pedido no encontrado');
    return ped;
  }

  async actualizar(id: number, dto: UpdatePedidoDto): Promise<Pedido> {
    const ped = await this.findById(id);
    const merged = Object.assign(ped, {
      fecha: dto.fecha ?? ped.fecha,
      id_cliente: dto.id_cliente ?? ped.id_cliente,
      notas: dto.notas ?? ped.notas,
      estado: (dto as any).estado ?? ped.estado,
    });
    if (dto.items) {
      const actuales = await this.detalleRepo.find({ where: { id_pedido: id } });
      if (actuales.length) await this.detalleRepo.remove(actuales);
      const nuevos = dto.items.map((it) => this.detalleRepo.create({
        id_pedido: id,
        id_producto: it.id_producto,
        cantidad: it.cantidad,
        precio_unitario: it.precio_unitario,
        subtotal: it.cantidad * it.precio_unitario,
      }));
      await this.detalleRepo.save(nuevos);
      merged.subtotal = dto.items.reduce((acc, it) => acc + it.cantidad * it.precio_unitario, 0);
      merged.impuesto = 0;
      merged.total = merged.subtotal;
    }
    await this.repo.save(merged);

    // Si el estado cambia a confirmado, crear cobranza y reservar stock
    if ((dto as any).estado === 'confirmado' && ped.estado !== 'confirmado') {
      // Crear cobranza si no existe
      const cobranzaExistente = await this.cobranzaService.findByPedidoId(id);
      if (!cobranzaExistente) {
        await this.cobranzaService.crear({
          id_pedido: id,
          monto_total: merged.total,
        });
      }

      // Reservar stock (movimiento de salida por reserva)
      const detalles = await this.detalleRepo.find({ 
        where: { id_pedido: id },
        relations: ['producto']
      });
      for (const d of detalles) {
        try {
          await this.stockService.crearMovimiento({
            id_producto: d.id_producto,
            tipo: 'SALIDA',
            cantidad: Number(d.cantidad),
            motivo: 'reserva por pedido confirmado',
            referencia: ped.numero,
          } as any, 'sistema');
        } catch (e) {
          console.error(`Error al reservar stock para producto ${d.id_producto}:`, e);
        }
      }
      ped.stock_aplicado = true;
      await this.repo.save(ped);
    }

    // Si el estado cambia a entregado y aún no se aplicó el descuento de stock, generamos movimientos de salida
    if ((dto as any).estado === 'entregado' && !ped.stock_aplicado) {
      const detalles = await this.detalleRepo.find({ where: { id_pedido: id } });
      for (const d of detalles) {
        try {
          await this.stockService.crearMovimiento({
            id_producto: d.id_producto,
            tipo: 'SALIDA',
            cantidad: Number(d.cantidad),
            motivo: 'entrega de mercaderia',
            referencia: ped.numero,
          } as any, 'sistema');
        } catch (e) {
          // En MVP, continuamos aunque falle un item; en producción, considerar transacción compuesta
        }
      }
      ped.stock_aplicado = true;
      await this.repo.save(ped);
    }

    return this.findById(id);
  }

  async eliminar(id: number): Promise<void> {
    const ped = await this.findById(id);
    ped.activo = false;
    await this.repo.save(ped);
  }
}
