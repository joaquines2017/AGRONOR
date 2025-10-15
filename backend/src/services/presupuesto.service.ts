import { Repository } from 'typeorm';
import { AppDataSource } from '../config/database';
import { Presupuesto } from '../entities/presupuesto.entity';
import { PresupuestoDetalle } from '../entities/presupuesto-detalle.entity';
import { CreatePresupuestoDto, UpdatePresupuestoDto } from '../dtos/presupuesto.dto';

export class PresupuestoService {
  private repo: Repository<Presupuesto>;
  private detalleRepo: Repository<PresupuestoDetalle>;

  constructor() {
    this.repo = AppDataSource.getRepository(Presupuesto);
    this.detalleRepo = AppDataSource.getRepository(PresupuestoDetalle);
  }

  async generarNumero(): Promise<string> {
    const r = await this.repo.createQueryBuilder('p').select('MAX(p.id)', 'max').getRawOne<{ max: string | null }>();
    const next = (r?.max ? parseInt(r.max, 10) : 0) + 1;
    return `PRS-${String(next).padStart(6, '0')}`;
  }

  async crear(dto: CreatePresupuestoDto): Promise<Presupuesto> {
    const numero = await this.generarNumero();
    const subtotal = dto.items.reduce((acc, it) => acc + it.cantidad * it.precio_unitario, 0);
    const impuesto = dto.items.reduce((acc, it) => {
      const base = it.cantidad * it.precio_unitario;
      const iva = (it as any).iva_porcentaje ? (it as any).iva_porcentaje / 100 : 0;
      return acc + base * iva;
    }, 0);
    const bruto = subtotal + impuesto;
    const descuento = dto.descuento_tipo === 'porcentaje'
      ? bruto * ((dto.descuento_valor || 0) / 100)
      : (dto.descuento_valor || 0);
    const total = Math.max(0, bruto - descuento);
    const pres = this.repo.create({
      numero,
      fecha: dto.fecha,
      id_cliente: dto.id_cliente,
      validez_hasta: dto.validez_hasta,
      notas: dto.notas,
      subtotal,
      impuesto,
      total,
      descuento_tipo: (dto as any).descuento_tipo ?? null,
      descuento_valor: (dto as any).descuento_valor ?? 0,
      estado: 'borrador',
      activo: true,
    });
    const saved = await this.repo.save(pres);
    for (const item of dto.items) {
      const det = this.detalleRepo.create({
        id_presupuesto: saved.id,
        id_producto: item.id_producto,
        cantidad: item.cantidad,
        precio_unitario: item.precio_unitario,
        subtotal: item.cantidad * item.precio_unitario,
        iva_porcentaje: (item as any).iva_porcentaje ?? 0,
      });
      await this.detalleRepo.save(det);
    }
    return this.findById(saved.id);
  }

  async findAll(): Promise<Presupuesto[]> {
    return this.repo.find({ where: { activo: true }, relations: ['cliente'] });
  }

  async findById(id: number): Promise<Presupuesto> {
    const pres = await this.repo.findOne({ where: { id }, relations: ['cliente'] });
    if (!pres) throw new Error('Presupuesto no encontrado');
    return pres;
  }

  async actualizar(id: number, dto: UpdatePresupuestoDto): Promise<Presupuesto> {
    const pres = await this.findById(id);
    const merged = Object.assign(pres, {
      fecha: dto.fecha ?? pres.fecha,
      id_cliente: dto.id_cliente ?? pres.id_cliente,
      validez_hasta: dto.validez_hasta ?? pres.validez_hasta,
      notas: dto.notas ?? pres.notas,
      descuento_tipo: (dto as any).descuento_tipo ?? pres.descuento_tipo,
      descuento_valor: (dto as any).descuento_valor ?? pres.descuento_valor,
      estado: (dto as any).estado ?? pres.estado,
    });
    if (dto.items) {
      // Reemplazar items (MVP)
      const actuales = await this.detalleRepo.find({ where: { id_presupuesto: id } });
      if (actuales.length) await this.detalleRepo.remove(actuales);
      const nuevos = dto.items.map((it) => this.detalleRepo.create({
        id_presupuesto: id,
        id_producto: it.id_producto,
        cantidad: it.cantidad,
        precio_unitario: it.precio_unitario,
        subtotal: it.cantidad * it.precio_unitario,
        iva_porcentaje: (it as any).iva_porcentaje ?? 0,
      }));
      await this.detalleRepo.save(nuevos);
      merged.subtotal = dto.items.reduce((acc, it) => acc + it.cantidad * it.precio_unitario, 0);
      merged.impuesto = dto.items.reduce((acc, it) => {
        const base = it.cantidad * it.precio_unitario;
        const iva = (it as any).iva_porcentaje ? (it as any).iva_porcentaje / 100 : 0;
        return acc + base * iva;
      }, 0);
      const bruto = merged.subtotal + merged.impuesto;
      const desc = merged.descuento_tipo === 'porcentaje'
        ? bruto * ((merged.descuento_valor || 0) / 100)
        : (merged.descuento_valor || 0);
      merged.total = Math.max(0, bruto - (desc || 0));
    }
    await this.repo.save(merged);
    return this.findById(id);
  }

  async eliminar(id: number): Promise<void> {
    const pres = await this.findById(id);
    pres.activo = false;
    await this.repo.save(pres);
  }
}
