import { Repository, Not } from 'typeorm';
import { AppDataSource } from '../config/database';
import { Proveedor } from '../entities/proveedor.entity';
import { CreateProveedorDto, UpdateProveedorDto } from '../dtos/proveedor.dto';

export class ProveedorService {
  private repo: Repository<Proveedor>;
  constructor() { this.repo = AppDataSource.getRepository(Proveedor); }

  async crear(dto: CreateProveedorDto): Promise<Proveedor> {
    if (dto.cuit) {
      const exist = await this.repo.findOne({ where: { cuit: dto.cuit } });
      if (exist) throw new Error('Ya existe un proveedor con ese CUIT');
    }
    const p = this.repo.create({ ...dto, activo: true });
    return this.repo.save(p);
  }

  async listar(estado: 'all'|'activos'|'inactivos' = 'activos'): Promise<Proveedor[]> {
    if (estado === 'all') return this.repo.find();
    if (estado === 'inactivos') return this.repo.find({ where: { activo: false } });
    return this.repo.find({ where: { activo: true } });
  }

  async obtener(id: number): Promise<Proveedor> {
    const p = await this.repo.findOne({ where: { id } });
    if (!p) throw new Error('Proveedor no encontrado');
    return p;
  }

  async actualizar(id: number, dto: UpdateProveedorDto): Promise<Proveedor> {
    const p = await this.obtener(id);
    if (dto.cuit) {
      const exist = await this.repo.findOne({ where: { cuit: dto.cuit, id: Not(id) } });
      if (exist) throw new Error('Ya existe un proveedor con ese CUIT');
    }
    Object.assign(p, dto);
    return this.repo.save(p);
  }

  async eliminar(id: number): Promise<void> {
    const p = await this.obtener(id);
    p.activo = false;
    await this.repo.save(p);
  }

  async buscar(q: string): Promise<Proveedor[]> {
    return this.repo.createQueryBuilder('p')
      .where('p.activo = true')
      .andWhere('(LOWER(p.razon_social) LIKE :q OR LOWER(p.cuit) LIKE :q OR LOWER(p.contacto) LIKE :q OR LOWER(p.correo) LIKE :q)')
      .setParameters({ q: `%${q.toLowerCase()}%` })
      .orderBy('p.razon_social', 'ASC')
      .getMany();
  }
}
