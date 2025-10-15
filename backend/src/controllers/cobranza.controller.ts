import { Request, Response } from 'express';
import { validate } from 'class-validator';
import { plainToClass } from 'class-transformer';
import { CreateCobranzaDto, CreatePagoDto, UpdateCobranzaDto } from '../dtos/cobranza.dto';
import { CobranzaService } from '../services/cobranza.service';

export class CobranzaController {
  private service = new CobranzaService();

  async crear(req: Request, res: Response): Promise<void> {
    const dto = plainToClass(CreateCobranzaDto, req.body);
    const errors = await validate(dto);
    if (errors.length) { res.status(400).json({ errores: errors }); return; }
    try {
      const data = await this.service.crear(dto);
      res.status(201).json(data);
    } catch (e) {
      res.status(500).json({ message: 'Error al crear la cobranza' });
    }
  }

  async listar(_req: Request, res: Response): Promise<void> {
    try { res.json(await this.service.findAll()); }
    catch { res.status(500).json({ message: 'Error al listar cobranzas' }); }
  }

  async obtener(req: Request, res: Response): Promise<void> {
    try {
      const id = parseInt(req.params.id);
      const cobranza = await this.service.findById(id);
      res.json(cobranza);
    }
    catch (e: any) { res.status(e.message === 'Cobranza no encontrada' ? 404 : 500).json({ message: e.message }); }
  }

  async registrarPago(req: Request, res: Response): Promise<void> {
    const dto = plainToClass(CreatePagoDto, req.body);
    const errors = await validate(dto);
    if (errors.length) { res.status(400).json({ errores: errors }); return; }
    try {
      const id_cobranza = parseInt(req.params.id);
      const pago = await this.service.registrarPago(id_cobranza, dto);
      res.status(201).json(pago);
    } catch (e: any) {
      res.status(e.message.includes('excede') || e.message.includes('encontrada') ? 400 : 500)
        .json({ message: e.message });
    }
  }

  async obtenerPagos(req: Request, res: Response): Promise<void> {
    try {
      const id_cobranza = parseInt(req.params.id);
      const pagos = await this.service.obtenerPagos(id_cobranza);
      res.json(pagos);
    }
    catch { res.status(500).json({ message: 'Error al obtener pagos' }); }
  }

  async actualizar(req: Request, res: Response): Promise<void> {
    const dto = plainToClass(UpdateCobranzaDto, req.body);
    const errors = await validate(dto);
    if (errors.length) { res.status(400).json({ errores: errors }); return; }
    try { res.json(await this.service.actualizar(parseInt(req.params.id), dto)); }
    catch (e: any) { res.status(e.message === 'Cobranza no encontrada' ? 404 : 500).json({ message: e.message }); }
  }

  async eliminar(req: Request, res: Response): Promise<void> {
    try { await this.service.eliminar(parseInt(req.params.id)); res.status(204).send(); }
    catch (e: any) { res.status(e.message === 'Cobranza no encontrada' ? 404 : 500).json({ message: e.message }); }
  }

  async verificarVencimiento(req: Request, res: Response): Promise<void> {
    try {
      const id = parseInt(req.params.id);
      const resultado = await this.service.verificarVencimiento(id);
      res.json(resultado);
    }
    catch (e: any) { res.status(e.message === 'Cobranza no encontrada' ? 404 : 500).json({ message: e.message }); }
  }

  async aplicarRecargo(req: Request, res: Response): Promise<void> {
    try {
      const id = parseInt(req.params.id);
      const { porcentaje } = req.body;
      
      if (!porcentaje || porcentaje <= 0) {
        res.status(400).json({ message: 'El porcentaje de recargo debe ser mayor a 0' });
        return;
      }

      const cobranza = await this.service.aplicarRecargo(id, Number(porcentaje));
      res.json(cobranza);
    }
    catch (e: any) { 
      res.status(e.message.includes('no está vencida') || e.message.includes('Ya se aplicó') ? 400 : 500)
        .json({ message: e.message }); 
    }
  }

  async obtenerVencidas(_req: Request, res: Response): Promise<void> {
    try {
      const vencidas = await this.service.obtenerVencidas();
      res.json(vencidas);
    }
    catch { res.status(500).json({ message: 'Error al obtener cobranzas vencidas' }); }
  }
}

