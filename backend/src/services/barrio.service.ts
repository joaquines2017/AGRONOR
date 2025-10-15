import { ILike, Repository } from 'typeorm';
import { AppDataSource } from '../config/database';
import { Barrio } from '../entities/barrio.entity';

export class BarrioService {
  private repo: Repository<Barrio>;
  constructor() {
    this.repo = AppDataSource.getRepository(Barrio);
  }
  async findAll(): Promise<Barrio[]> {
    return this.repo.find({ where: { activo: true }, relations: ['localidad', 'localidad.provincia', 'localidad.provincia.pais'], order: { nombre: 'ASC' } });
  }
  async findByLocalidad(idLocalidad: number): Promise<Barrio[]> {
    return this.repo.find({ where: { activo: true, id_localidad: idLocalidad }, order: { nombre: 'ASC' } });
  }

  async searchByName(q: string, idLocalidad?: number): Promise<Barrio[]> {
    const where: any = { activo: true, nombre: ILike(`%${q}%`) };
    if (idLocalidad) where.id_localidad = idLocalidad;
    return this.repo.find({ where, relations: ['localidad', 'localidad.provincia', 'localidad.provincia.pais'], order: { nombre: 'ASC' } });
  }

  async findById(id: number): Promise<Barrio | null> {
    return this.repo.findOne({ where: { id }, relations: ['localidad', 'localidad.provincia', 'localidad.provincia.pais'] });
  }

  async create(data: Partial<Barrio>): Promise<Barrio> {
    const entity = this.repo.create({ ...data, activo: true } as Barrio);
    return this.repo.save(entity);
  }

  async update(id: number, data: Partial<Barrio>): Promise<Barrio> {
    const entity = await this.repo.findOne({ where: { id } });
    if (!entity) throw new Error('Barrio no encontrado');
    Object.assign(entity, data);
    return this.repo.save(entity);
  }

  async softDelete(id: number): Promise<void> {
    const entity = await this.repo.findOne({ where: { id } });
    if (!entity) throw new Error('Barrio no encontrado');
    entity.activo = false;
    await this.repo.save(entity);
  }
}
