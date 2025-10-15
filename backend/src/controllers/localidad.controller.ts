import { Request, Response } from 'express';
import { validate } from 'class-validator';
import { plainToClass } from 'class-transformer';
import { LocalidadService } from '../services/localidad.service';
import { CreateLocalidadDto, UpdateLocalidadDto } from '../dtos/localidad.dto';

export class LocalidadController {
  private service = new LocalidadService();

  async listar(_req: Request, res: Response): Promise<void> {
    const data = await this.service.findAll();
    return void res.json(data);
  }
  async buscar(req: Request, res: Response): Promise<void> {
    const { q, idProvincia } = req.query as any;
    const data = await this.service.searchByName(String(q || ''), idProvincia ? parseInt(idProvincia) : undefined);
    return void res.json(data);
  }
  async crear(req: Request, res: Response): Promise<void> {
    const dto = plainToClass(CreateLocalidadDto, req.body);
    const errores = await validate(dto);
    if (errores.length) { res.status(400).json({ errores }); return; }
    const repo = (this.service as any).repo as import('typeorm').Repository<any>;
    const entity = repo.create({ ...dto, activo: true });
    const saved = await repo.save(entity);
    return void res.status(201).json(saved);
  }
  async actualizar(req: Request, res: Response): Promise<void> {
    const id = parseInt(req.params.id);
    const dto = plainToClass(UpdateLocalidadDto, req.body);
    const errores = await validate(dto);
    if (errores.length) { res.status(400).json({ errores }); return; }
    const repo = (this.service as any).repo as import('typeorm').Repository<any>;
    const entity = await repo.findOne({ where: { id } });
    if (!entity) { res.status(404).json({ message: 'Localidad no encontrada' }); return; }
    Object.assign(entity, dto);
    const saved = await repo.save(entity);
    return void res.json(saved);
  }
  async eliminar(req: Request, res: Response): Promise<void> {
    const id = parseInt(req.params.id);
    const repo = (this.service as any).repo as import('typeorm').Repository<any>;
    const entity = await repo.findOne({ where: { id } });
    if (!entity) { res.status(404).json({ message: 'Localidad no encontrada' }); return; }
    entity.activo = false;
    await repo.save(entity);
    return void res.status(204).send();
  }
}
