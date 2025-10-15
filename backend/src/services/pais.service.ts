import { Repository } from 'typeorm';
import { AppDataSource } from '../config/database';
import { Pais } from '../entities/pais.entity';

export class PaisService {
  private repo: Repository<Pais>;
  constructor() {
    this.repo = AppDataSource.getRepository(Pais);
  }
  async findAll(): Promise<Pais[]> {
    return this.repo.find({ where: { activo: true }, order: { nombre: 'ASC' } });
  }
}
