import { Repository } from 'typeorm';
import { AppDataSource } from '../config/database';
import { TipoDocumento } from '../entities/tipo-documento.entity';

export class TipoDocumentoService {
  private repo: Repository<TipoDocumento>;
  constructor() {
    this.repo = AppDataSource.getRepository(TipoDocumento);
  }
  async findAll(): Promise<TipoDocumento[]> {
    // Devolver todos; si se requiere filtrar por activo, garantizar que existan registros marcados como activos
    return this.repo.find();
  }
}
