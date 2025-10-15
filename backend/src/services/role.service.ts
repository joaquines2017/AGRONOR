import { Repository } from 'typeorm';
import { AppDataSource } from '../config/database';
import { Role } from '../entities/role.entity';
import { CreateRoleDto, UpdateRoleDto } from '../dtos/role.dto';

export class RoleService {
    private roleRepository: Repository<Role>;

    constructor() {
        this.roleRepository = AppDataSource.getRepository(Role);
    }

    async crear(createRoleDto: CreateRoleDto): Promise<Role> {
        const roleExistente = await this.roleRepository.findOne({
            where: { nombre: createRoleDto.nombre }
        });

        if (roleExistente) {
            throw new Error('Ya existe un rol con ese nombre');
        }

        const role = this.roleRepository.create({
            nombre: createRoleDto.nombre,
            descripcion: createRoleDto.descripcion,
            permisos: createRoleDto.permisos, // TypeORM maneja automáticamente JSONB
            activo: createRoleDto.activo ?? true
        });
        return await this.roleRepository.save(role);
    }

    async encontrarTodos(): Promise<Role[]> {
        return await this.roleRepository.find();
    }

    async encontrarPorId(id: number): Promise<Role> {
        const role = await this.roleRepository.findOne({
            where: { id }
        });

        if (!role) {
            throw new Error('Rol no encontrado');
        }

        return role;
    }

    async actualizar(id: number, updateRoleDto: UpdateRoleDto): Promise<Role> {
        const role = await this.encontrarPorId(id);

        if (updateRoleDto.nombre && updateRoleDto.nombre !== role.nombre) {
            const roleExistente = await this.roleRepository.findOne({
                where: { nombre: updateRoleDto.nombre }
            });

            if (roleExistente) {
                throw new Error('Ya existe un rol con ese nombre');
            }
        }

        if (updateRoleDto.nombre) role.nombre = updateRoleDto.nombre;
        if (updateRoleDto.descripcion) role.descripcion = updateRoleDto.descripcion;
        if (updateRoleDto.permisos) role.permisos = updateRoleDto.permisos; // TypeORM maneja automáticamente JSONB
        if (updateRoleDto.activo !== undefined) role.activo = updateRoleDto.activo;
        
        return await this.roleRepository.save(role);
    }

    async eliminar(id: number): Promise<void> {
        const role = await this.encontrarPorId(id);
        await this.roleRepository.remove(role);
    }
}