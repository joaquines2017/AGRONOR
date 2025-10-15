import { Repository } from 'typeorm';
import { AppDataSource } from '../config/database';
import { Cobranza } from '../entities/cobranza.entity';
import { PagoCobranza } from '../entities/pago-cobranza.entity';
import { CreateCobranzaDto, CreatePagoDto, UpdateCobranzaDto } from '../dtos/cobranza.dto';

export class CobranzaService {
  private repo: Repository<Cobranza>;
  private pagoRepo: Repository<PagoCobranza>;

  constructor() {
    this.repo = AppDataSource.getRepository(Cobranza);
    this.pagoRepo = AppDataSource.getRepository(PagoCobranza);
  }

  async crear(dto: CreateCobranzaDto): Promise<Cobranza> {
    const cobranza = this.repo.create({
      id_pedido: dto.id_pedido,
      monto_total: dto.monto_total,
      monto_pagado: 0,
      monto_pendiente: dto.monto_total,
      estado: 'pendiente',
      activo: true,
    });
    return await this.repo.save(cobranza);
  }

  async findAll(): Promise<Cobranza[]> {
    return this.repo.find({
      where: { activo: true },
      relations: ['pedido', 'pedido.cliente'],
      order: { fecha_creacion: 'DESC' }
    });
  }

  async findById(id: number): Promise<Cobranza> {
    const cobranza = await this.repo.findOne({
      where: { id, activo: true },
      relations: ['pedido', 'pedido.cliente', 'pagos']
    });
    if (!cobranza) throw new Error('Cobranza no encontrada');
    return cobranza;
  }

  async findByPedidoId(id_pedido: number): Promise<Cobranza | null> {
    return this.repo.findOne({
      where: { id_pedido, activo: true },
      relations: ['pedido', 'pedido.cliente', 'pagos']
    });
  }

  async registrarPago(id_cobranza: number, dto: CreatePagoDto): Promise<PagoCobranza> {
    const cobranza = await this.findById(id_cobranza);
    
    // Validar que el monto no exceda el pendiente
    if (Number(dto.monto) > Number(cobranza.monto_pendiente)) {
      throw new Error('El monto del pago excede el saldo pendiente');
    }

    // Crear el pago con fecha actual
    const fechaActual = new Date().toISOString().split('T')[0];
    const pago = this.pagoRepo.create({
      id_cobranza,
      monto: dto.monto,
      fecha_pago: fechaActual, // Siempre fecha actual
      metodo_pago: dto.metodo_pago,
      referencia: dto.referencia,
      notas: dto.notas,
      activo: true,
    });
    const savedPago = await this.pagoRepo.save(pago);

    // Actualizar montos de la cobranza
    const nuevoMontoPagado = Number(cobranza.monto_pagado) + Number(dto.monto);
    const nuevoMontoPendiente = Number(cobranza.monto_total) - nuevoMontoPagado;

    let nuevoEstado: string;
    if (nuevoMontoPendiente <= 0) {
      nuevoEstado = 'completado';
    } else if (nuevoMontoPagado > 0) {
      nuevoEstado = 'parcial';
    } else {
      nuevoEstado = 'pendiente';
    }

    await this.repo.update(id_cobranza, {
      monto_pagado: nuevoMontoPagado,
      monto_pendiente: Math.max(0, nuevoMontoPendiente),
      estado: nuevoEstado,
    });

    return savedPago;
  }

  async actualizar(id: number, dto: UpdateCobranzaDto): Promise<Cobranza> {
    const cobranza = await this.findById(id);
    const merged = Object.assign(cobranza, dto);
    await this.repo.save(merged);
    return this.findById(id);
  }

  async eliminar(id: number): Promise<void> {
    const cobranza = await this.findById(id);
    cobranza.activo = false;
    await this.repo.save(cobranza);
  }

  async obtenerPagos(id_cobranza: number): Promise<PagoCobranza[]> {
    return this.pagoRepo.find({
      where: { id_cobranza, activo: true },
      order: { fecha_pago: 'DESC' }
    });
  }

  // Verificar si una cobranza está vencida
  async verificarVencimiento(id: number): Promise<{ vencida: boolean; diasVencidos: number }> {
    const cobranza = await this.findById(id);
    
    // Si no tiene fecha de cobro estimada o ya está completada, no está vencida
    if (!cobranza.fecha_cobro || cobranza.estado === 'completado') {
      return { vencida: false, diasVencidos: 0 };
    }

    const fechaCobro = new Date(cobranza.fecha_cobro + 'T00:00:00');
    const hoy = new Date();
    hoy.setHours(0, 0, 0, 0);

    const diferenciaDias = Math.floor((hoy.getTime() - fechaCobro.getTime()) / (1000 * 60 * 60 * 24));
    
    return {
      vencida: diferenciaDias > 0,
      diasVencidos: diferenciaDias > 0 ? diferenciaDias : 0
    };
  }

  // Aplicar recargo por demora
  async aplicarRecargo(id: number, porcentaje: number): Promise<Cobranza> {
    const cobranza = await this.findById(id);

    // Validaciones
    if (cobranza.recargo_aplicado) {
      throw new Error('Ya se aplicó un recargo a esta cobranza');
    }

    if (cobranza.estado === 'completado') {
      throw new Error('No se puede aplicar recargo a una cobranza completada');
    }

    const vencimiento = await this.verificarVencimiento(id);
    if (!vencimiento.vencida) {
      throw new Error('La cobranza no está vencida, no se puede aplicar recargo');
    }

    // Calcular el recargo sobre el monto pendiente
    const recargoMonto = Number(cobranza.monto_pendiente) * (Number(porcentaje) / 100);
    const nuevoMontoTotal = Number(cobranza.monto_total) + recargoMonto;
    const nuevoMontoPendiente = Number(cobranza.monto_pendiente) + recargoMonto;

    await this.repo.update(id, {
      recargo_porcentaje: porcentaje,
      recargo_monto: recargoMonto,
      recargo_aplicado: true,
      monto_total: nuevoMontoTotal,
      monto_pendiente: nuevoMontoPendiente,
    });

    return this.findById(id);
  }

  // Obtener todas las cobranzas vencidas
  async obtenerVencidas(): Promise<Cobranza[]> {
    const todasCobranzas = await this.findAll();
    const vencidas: Cobranza[] = [];

    for (const cobranza of todasCobranzas) {
      if (cobranza.estado !== 'completado' && cobranza.fecha_cobro) {
        const vencimiento = await this.verificarVencimiento(cobranza.id);
        if (vencimiento.vencida) {
          vencidas.push(cobranza);
        }
      }
    }

    return vencidas;
  }
}

