import { ILike, Repository } from 'typeorm';
import { AppDataSource } from '../config/database';
import { UnidadMedida } from '../entities/unidad-medida.entity';

export class UnidadMedidaService {
  private repo: Repository<UnidadMedida>;
  constructor() {
    this.repo = AppDataSource.getRepository(UnidadMedida);
  }
  async findAll(): Promise<UnidadMedida[]> {
    return this.repo.find({ where: { activo: true }, order: { nombre: 'ASC' } });
  }
  async searchByName(q: string): Promise<UnidadMedida[]> {
    return this.repo.find({ where: { activo: true, nombre: ILike(`%${q}%`) }, order: { nombre: 'ASC' } });
  }
  async create(nombre: string, abreviatura: string, permite_decimales = false, descripcion?: string): Promise<UnidadMedida> {
    const byName = await this.repo.findOne({ where: { nombre } });
    const byAbbr = await this.repo.findOne({ where: { abreviatura } });
    if ((byName && byName.activo) || (byAbbr && byAbbr.activo)) throw new Error('Ya existe una unidad con ese nombre o abreviatura');
    const base = byName || byAbbr;
    const um = base ? Object.assign(base, { nombre, abreviatura, permite_decimales, descripcion, activo: true }) : this.repo.create({ nombre, abreviatura, permite_decimales, descripcion, activo: true });
    return this.repo.save(um);
  }
  async update(id: number, payload: Partial<Pick<UnidadMedida,'nombre'|'abreviatura'|'permite_decimales'|'descripcion'>>): Promise<UnidadMedida> {
    const um = await this.repo.findOne({ where: { id } });
    if (!um) throw new Error('Unidad no encontrada');
    if (payload.nombre && payload.nombre !== um.nombre) {
      const dup = await this.repo.findOne({ where: { nombre: payload.nombre } });
      if (dup && dup.id !== id && dup.activo) throw new Error('Ya existe una unidad con ese nombre');
    }
    if (payload.abreviatura && payload.abreviatura !== um.abreviatura) {
      const dup = await this.repo.findOne({ where: { abreviatura: payload.abreviatura } });
      if (dup && dup.id !== id && dup.activo) throw new Error('Ya existe una unidad con esa abreviatura');
    }
    Object.assign(um, payload);
    return this.repo.save(um);
  }
  async remove(id: number): Promise<void> {
    const um = await this.repo.findOne({ where: { id } });
    if (!um) throw new Error('Unidad no encontrada');
    um.activo = false;
    await this.repo.save(um);
  }
}
