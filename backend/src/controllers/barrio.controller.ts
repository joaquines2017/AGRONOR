import { Request, Response } from 'express';
import { validate } from 'class-validator';
import { plainToClass } from 'class-transformer';
import { BarrioService } from '../services/barrio.service';
import { CreateBarrioDto, UpdateBarrioDto } from '../dtos/barrio.dto';

export class BarrioController {
  private service = new BarrioService();

  async listar(_req: Request, res: Response): Promise<void> {
    const data = await this.service.findAll();
    return void res.json(data);
  }
  async buscar(req: Request, res: Response): Promise<void> {
    const { q, idLocalidad } = req.query as any;
    const data = await this.service.searchByName(String(q || ''), idLocalidad ? parseInt(idLocalidad) : undefined);
    return void res.json(data);
  }
  async crear(req: Request, res: Response): Promise<void> {
    const dto = plainToClass(CreateBarrioDto, req.body);
    const errores = await validate(dto);
    if (errores.length) { res.status(400).json({ errores }); return; }
    const saved = await this.service.create(dto);
    return void res.status(201).json(saved);
  }
  async actualizar(req: Request, res: Response): Promise<void> {
    const id = parseInt(req.params.id);
    const dto = plainToClass(UpdateBarrioDto, req.body);
    const errores = await validate(dto);
    if (errores.length) { res.status(400).json({ errores }); return; }
    try {
      const saved = await this.service.update(id, dto);
      return void res.json(saved);
    } catch (e: any) {
      if (e.message?.includes('no encontrado')) { res.status(404).json({ message: 'Barrio no encontrado' }); return; }
      throw e;
    }
  }
  async eliminar(req: Request, res: Response): Promise<void> {
    const id = parseInt(req.params.id);
    try {
      await this.service.softDelete(id);
      return void res.status(204).send();
    } catch (e: any) {
      if (e.message?.includes('no encontrado')) { res.status(404).json({ message: 'Barrio no encontrado' }); return; }
      throw e;
    }
  }
}
