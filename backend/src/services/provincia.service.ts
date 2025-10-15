import { ILike, Repository } from 'typeorm';
import { AppDataSource } from '../config/database';
import { Provincia } from '../entities/provincia.entity';

export class ProvinciaService {
  private repo: Repository<Provincia>;
  constructor() {
    this.repo = AppDataSource.getRepository(Provincia);
  }
  async findAll(): Promise<Provincia[]> {
    return this.repo.find({ where: { activo: true }, relations: ['pais'], order: { nombre: 'ASC' } });
  }
  async findByPais(idPais: number): Promise<Provincia[]> {
    return this.repo.find({ where: { activo: true, id_pais: idPais }, order: { nombre: 'ASC' } });
  }

  async searchByName(q: string, idPais?: number): Promise<Provincia[]> {
    const where: any = { activo: true, nombre: ILike(`%${q}%`) };
    if (idPais) where.id_pais = idPais;
    return this.repo.find({ where, order: { nombre: 'ASC' } });
  }
}
