import { Request, Response } from 'express';
import { validate } from 'class-validator';
import { plainToClass } from 'class-transformer';
import { CreateMovimientoStockDto } from '../dtos/stock.dto';
import { StockService } from '../services/stock.service';

export class StockController {
  private stockService = new StockService();

  listar = async (req: Request, res: Response) => {
    try {
      const q = req.query.q ? String(req.query.q) : undefined;
      const desdeStr = req.query.desde ? String(req.query.desde) : undefined; // YYYY-MM-DD
      const hastaStr = req.query.hasta ? String(req.query.hasta) : undefined; // YYYY-MM-DD
      const desde = desdeStr ? new Date(`${desdeStr}T00:00:00`) : undefined;
      const hasta = hastaStr ? new Date(`${hastaStr}T23:59:59`) : undefined;
      const page = req.query.page ? Math.max(0, parseInt(String(req.query.page))) : undefined;
      const pageSize = req.query.pageSize ? Math.max(1, parseInt(String(req.query.pageSize))) : undefined;
      const all = req.query.all ? String(req.query.all).toLowerCase() === 'true' : false;
      const { data, total } = await this.stockService.listarMovimientos({ q, desde, hasta }, { page, pageSize, all });
      return res.json({ data, total });
    } catch (e) {
      return res.status(500).json({ message: 'Error al listar movimientos' });
    }
  };

  crear = async (req: Request, res: Response) => {
    try {
      const dto = plainToClass(CreateMovimientoStockDto, req.body);
      const errores = await validate(dto);
      if (errores.length > 0) {
        return res.status(400).json({ errores: errores.map(er => er.constraints) });
      }
      const usuario = (req as any).user?.username as string | undefined;
      const mov = await this.stockService.crearMovimiento(dto, usuario);
      return res.status(201).json(mov);
    } catch (e: any) {
      if (e.message === 'Producto no encontrado') return res.status(404).json({ message: e.message });
      if (e.message === 'La cantidad a retirar supera el stock disponible') return res.status(400).json({ message: e.message });
      return res.status(500).json({ message: 'Error al crear movimiento' });
    }
  };
}
