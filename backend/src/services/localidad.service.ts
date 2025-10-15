import { ILike, Repository } from 'typeorm';
import { AppDataSource } from '../config/database';
import { Localidad } from '../entities/localidad.entity';

export class LocalidadService {
  private repo: Repository<Localidad>;
  constructor() {
    this.repo = AppDataSource.getRepository(Localidad);
  }
  async findAll(): Promise<Localidad[]> {
    return this.repo.find({ where: { activo: true }, relations: ['provincia', 'provincia.pais'], order: { nombre: 'ASC' } });
  }
  async findByProvincia(idProvincia: number): Promise<Localidad[]> {
    return this.repo.find({ where: { activo: true, id_provincia: idProvincia }, order: { nombre: 'ASC' } });
  }

  async searchByName(q: string, idProvincia?: number): Promise<Localidad[]> {
    const where: any = { activo: true, nombre: ILike(`%${q}%`) };
    if (idProvincia) where.id_provincia = idProvincia;
    return this.repo.find({ where, relations: ['provincia', 'provincia.pais'], order: { nombre: 'ASC' } });
  }

  async findById(id: number): Promise<Localidad | null> {
    return this.repo.findOne({ where: { id }, relations: ['provincia', 'provincia.pais'] });
  }

  async create(data: Partial<Localidad>): Promise<Localidad> {
    const entity = this.repo.create({ ...data, activo: true } as Localidad);
    return this.repo.save(entity);
  }

  async update(id: number, data: Partial<Localidad>): Promise<Localidad> {
    const entity = await this.repo.findOne({ where: { id } });
    if (!entity) throw new Error('Localidad no encontrada');
    Object.assign(entity, data);
    return this.repo.save(entity);
  }

  async softDelete(id: number): Promise<void> {
    const entity = await this.repo.findOne({ where: { id } });
    if (!entity) throw new Error('Localidad no encontrada');
    entity.activo = false;
    await this.repo.save(entity);
  }
}
