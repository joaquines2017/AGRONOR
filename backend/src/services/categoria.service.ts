import { ILike, Repository } from 'typeorm';
import { AppDataSource } from '../config/database';
import { Categoria } from '../entities/categoria.entity';

export class CategoriaService {
  private repo: Repository<Categoria>;
  constructor() {
    this.repo = AppDataSource.getRepository(Categoria);
  }
  async findAll(): Promise<Categoria[]> {
    return this.repo.find({ where: { activo: true }, order: { nombre: 'ASC' } });
  }
  async searchByName(q: string): Promise<Categoria[]> {
    return this.repo.find({ where: { activo: true, nombre: ILike(`%${q}%`) }, order: { nombre: 'ASC' } });
  }
  async create(nombre: string, descripcion?: string): Promise<Categoria> {
    const exists = await this.repo.findOne({ where: { nombre } });
    if (exists && exists.activo) throw new Error('Ya existe una categoría con ese nombre');
    const cat = exists ? Object.assign(exists, { nombre, descripcion, activo: true }) : this.repo.create({ nombre, descripcion, activo: true });
    return this.repo.save(cat);
  }
  async update(id: number, payload: Partial<Pick<Categoria,'nombre'|'descripcion'>>): Promise<Categoria> {
    const cat = await this.repo.findOne({ where: { id } });
    if (!cat) throw new Error('Categoría no encontrada');
    if (payload.nombre && payload.nombre !== cat.nombre) {
      const dup = await this.repo.findOne({ where: { nombre: payload.nombre } });
      if (dup && dup.id !== id && dup.activo) throw new Error('Ya existe una categoría con ese nombre');
    }
    Object.assign(cat, payload);
    return this.repo.save(cat);
  }
  async remove(id: number): Promise<void> {
    const cat = await this.repo.findOne({ where: { id } });
    if (!cat) throw new Error('Categoría no encontrada');
    cat.activo = false;
    await this.repo.save(cat);
  }
}
