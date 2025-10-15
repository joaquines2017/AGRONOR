import { Request, Response } from 'express';
import { validate } from 'class-validator';
import { plainToClass } from 'class-transformer';
import { CreatePedidoDto, UpdatePedidoDto } from '../dtos/pedido.dto';
import { PedidoService } from '../services/pedido.service';

export class PedidoController {
  private service = new PedidoService();

  async crear(req: Request, res: Response): Promise<void> {
    const dto = plainToClass(CreatePedidoDto, req.body);
    const errors = await validate(dto);
    if (errors.length) { res.status(400).json({ errores: errors }); return; }
    try { const data = await this.service.crear(dto); res.status(201).json(data); }
    catch { res.status(500).json({ message: 'Error al crear el pedido' }); }
  }

  async listar(_req: Request, res: Response): Promise<void> {
    try { res.json(await this.service.findAll()); }
    catch { res.status(500).json({ message: 'Error al listar pedidos' }); }
  }

  async obtener(req: Request, res: Response): Promise<void> {
    try {
      const id = parseInt(req.params.id);
      const ped = await this.service.findById(id);
      const detalleRepo: any = (this.service as any)['detalleRepo'];
      const items = await detalleRepo.find({ 
        where: { id_pedido: id },
        relations: ['producto']
      });
      const mapped = items.map((it: any) => ({
        id_producto: Number(it.id_producto),
        cantidad: Number(it.cantidad),
        precio_unitario: Number(it.precio_unitario),
        subtotal: Number(it.subtotal),
        producto: it.producto ? {
          id: it.producto.id,
          codigo: it.producto.codigo,
          nombre: it.producto.nombre
        } : null
      }));
      res.json({ ...ped, items: mapped });
    }
    catch (e: any) { res.status(e.message === 'Pedido no encontrado' ? 404 : 500).json({ message: e.message }); }
  }

  async actualizar(req: Request, res: Response): Promise<void> {
    const dto = plainToClass(UpdatePedidoDto, req.body);
    const errors = await validate(dto);
    if (errors.length) { res.status(400).json({ errores: errors }); return; }
    try { res.json(await this.service.actualizar(parseInt(req.params.id), dto)); }
    catch (e: any) { res.status(e.message === 'Pedido no encontrado' ? 404 : 500).json({ message: e.message }); }
  }

  async eliminar(req: Request, res: Response): Promise<void> {
    try { await this.service.eliminar(parseInt(req.params.id)); res.status(204).send(); }
    catch (e: any) { res.status(e.message === 'Pedido no encontrado' ? 404 : 500).json({ message: e.message }); }
  }
}
