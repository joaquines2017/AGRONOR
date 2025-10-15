import { Request, Response } from 'express';
import { validate } from 'class-validator';
import { plainToClass } from 'class-transformer';
import { CreatePresupuestoDto, UpdatePresupuestoDto } from '../dtos/presupuesto.dto';
import { PresupuestoService } from '../services/presupuesto.service';
import { PedidoService } from '../services/pedido.service';

export class PresupuestoController {
  private service = new PresupuestoService();
  private pedidoService = new PedidoService();

  async crear(req: Request, res: Response): Promise<void> {
    const dto = plainToClass(CreatePresupuestoDto, req.body);
    const errors = await validate(dto);
    if (errors.length) { res.status(400).json({ errores: errors }); return; }
    try {
      const data = await this.service.crear(dto);
      res.status(201).json(data);
    } catch (e) {
      res.status(500).json({ message: 'Error al crear el presupuesto' });
    }
  }

  async listar(_req: Request, res: Response): Promise<void> {
    try { res.json(await this.service.findAll()); }
    catch { res.status(500).json({ message: 'Error al listar presupuestos' }); }
  }

  async obtener(req: Request, res: Response): Promise<void> {
    try {
      const id = parseInt(req.params.id);
      const pres = await this.service.findById(id);
      // Adjuntar items del detalle con la relación producto
      const detalleRepo: any = (this.service as any)['detalleRepo'];
      const items = await detalleRepo.find({ 
        where: { id_presupuesto: id },
        relations: ['producto']
      });
      const mapped = items.map((it: any) => ({
        id_producto: Number(it.id_producto),
        cantidad: Number(it.cantidad),
        precio_unitario: Number(it.precio_unitario),
        subtotal: Number(it.subtotal),
        iva_porcentaje: Number(it.iva_porcentaje ?? 0),
        producto: it.producto ? {
          id: it.producto.id,
          codigo: it.producto.codigo,
          nombre: it.producto.nombre
        } : null
      }));
      res.json({ ...pres, items: mapped });
    }
    catch (e: any) { res.status(e.message === 'Presupuesto no encontrado' ? 404 : 500).json({ message: e.message }); }
  }

  async actualizar(req: Request, res: Response): Promise<void> {
    const dto = plainToClass(UpdatePresupuestoDto, req.body);
    const errors = await validate(dto);
    if (errors.length) { res.status(400).json({ errores: errors }); return; }
    try { res.json(await this.service.actualizar(parseInt(req.params.id), dto)); }
    catch (e: any) { res.status(e.message === 'Presupuesto no encontrado' ? 404 : 500).json({ message: e.message }); }
  }

  async eliminar(req: Request, res: Response): Promise<void> {
    try { await this.service.eliminar(parseInt(req.params.id)); res.status(204).send(); }
    catch (e: any) { res.status(e.message === 'Presupuesto no encontrado' ? 404 : 500).json({ message: e.message }); }
  }

  async convertir(req: Request, res: Response): Promise<void> {
    try {
      const id = parseInt(req.params.id);
      const pres = await this.service.findById(id);
      // Obtener detalle de items
      const detalleRepo: any = (this.service as any)['detalleRepo'];
      const items = await detalleRepo.find({ where: { id_presupuesto: id } });
      const dto = {
        fecha: pres.fecha,
        id_cliente: pres.id_cliente,
        notas: pres.notas,
        items: items.map((it: any) => ({ id_producto: it.id_producto, cantidad: Number(it.cantidad), precio_unitario: Number(it.precio_unitario) })),
      };
      const pedido = await this.pedidoService.crear(dto);
      res.json(pedido);
    } catch (e: any) {
      res.status(500).json({ message: 'Error al convertir presupuesto a pedido' });
    }
  }
}
