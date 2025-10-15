import { ILike, Repository } from 'typeorm';
import { AppDataSource } from '../config/database';
import { Marca } from '../entities/marca.entity';

export class MarcaService {
  private repo: Repository<Marca>;
  constructor() {
    this.repo = AppDataSource.getRepository(Marca);
  }
  async findAll(): Promise<Marca[]> {
    return this.repo.find({ where: { activo: true }, order: { nombre: 'ASC' } });
  }
  async searchByName(q: string): Promise<Marca[]> {
    return this.repo.find({ where: { activo: true, nombre: ILike(`%${q}%`) }, order: { nombre: 'ASC' } });
  }
  async create(nombre: string, descripcion?: string): Promise<Marca> {
    const exists = await this.repo.findOne({ where: { nombre } });
    if (exists && exists.activo) throw new Error('Ya existe una marca con ese nombre');
    const marca = exists ? Object.assign(exists, { nombre, descripcion, activo: true }) : this.repo.create({ nombre, descripcion, activo: true });
    return this.repo.save(marca);
  }
  async update(id: number, payload: Partial<Pick<Marca,'nombre'|'descripcion'>>): Promise<Marca> {
    const marca = await this.repo.findOne({ where: { id } });
    if (!marca) throw new Error('Marca no encontrada');
    if (payload.nombre && payload.nombre !== marca.nombre) {
      const dup = await this.repo.findOne({ where: { nombre: payload.nombre } });
      if (dup && dup.id !== id && dup.activo) throw new Error('Ya existe una marca con ese nombre');
    }
    Object.assign(marca, payload);
    return this.repo.save(marca);
  }
  async remove(id: number): Promise<void> {
    const marca = await this.repo.findOne({ where: { id } });
    if (!marca) throw new Error('Marca no encontrada');
    marca.activo = false;
    await this.repo.save(marca);
  }
}
