import { Repository, Not } from 'typeorm';
import { AppDataSource } from '../config/database';
import { Usuario } from '../entities/usuario.entity';
import { CreateUsuarioDto, UpdateUsuarioDto } from '../dtos/usuario.dto';
import { IUsuarioService } from '../interfaces/usuario.service.interface';
import bcrypt from 'bcryptjs';

export class UsuarioService implements IUsuarioService {
    private usuarioRepository: Repository<Usuario>;

    constructor() {
        this.usuarioRepository = AppDataSource.getRepository(Usuario);
    }

    async crear(createUsuarioDto: CreateUsuarioDto): Promise<Usuario> {
        // Verificar si ya existe un usuario con el mismo nombre de usuario o correo
        const existeUsuario = await this.usuarioRepository.findOne({
            where: [
                { nombre_usuario: createUsuarioDto.nombre_usuario },
                { correo: createUsuarioDto.correo }
            ]
        });

        if (existeUsuario) {
            throw new Error('Ya existe un usuario con ese nombre de usuario o correo');
        }

        const usuario = this.usuarioRepository.create({
            ...createUsuarioDto,
            clave_hash: createUsuarioDto.clave // El decorator @BeforeInsert se encargará del hash
        });

        return this.usuarioRepository.save(usuario);
    }

    async encontrarTodos(): Promise<Usuario[]> {
        return this.usuarioRepository.find({
            where: { activo: true },
            relations: ['rol']
        });
    }

    async encontrarPorId(id: number): Promise<Usuario> {
        const usuario = await this.usuarioRepository.findOne({
            where: { id },
            relations: ['rol']
        });

        if (!usuario) {
            throw new Error('Usuario no encontrado');
        }

        return usuario;
    }

    async encontrarPorNombreUsuario(nombreUsuario: string): Promise<Usuario | null> {
        return this.usuarioRepository.findOne({
            where: { nombre_usuario: nombreUsuario, activo: true },
            relations: ['rol']
        });
    }

    async encontrarPorCorreo(correo: string): Promise<Usuario | null> {
        return this.usuarioRepository.findOne({
            where: { correo, activo: true },
            relations: ['rol']
        });
    }

    async actualizar(id: number, updateUsuarioDto: UpdateUsuarioDto): Promise<Usuario> {
        const usuario = await this.encontrarPorId(id);

        // Si se está actualizando el nombre de usuario o correo, verificar que no exista
        if (updateUsuarioDto.nombre_usuario || updateUsuarioDto.correo) {
            const existeUsuario = await this.usuarioRepository.findOne({
                where: [
                    { nombre_usuario: updateUsuarioDto.nombre_usuario, id: Not(id) },
                    { correo: updateUsuarioDto.correo, id: Not(id) }
                ]
            });

            if (existeUsuario) {
                throw new Error('Ya existe un usuario con ese nombre de usuario o correo');
            }
        }

        Object.assign(usuario, updateUsuarioDto);
        return this.usuarioRepository.save(usuario);
    }

    async eliminar(id: number): Promise<void> {
        const usuario = await this.encontrarPorId(id);
        usuario.activo = false;
        await this.usuarioRepository.save(usuario);
    }

    async validarCredenciales(nombreUsuario: string, clave: string): Promise<Usuario | null> {
        const usuario = await this.encontrarPorNombreUsuario(nombreUsuario);
        
        if (!usuario) {
            return null;
        }

        const claveValida = await bcrypt.compare(clave, usuario.clave_hash);
        return claveValida ? usuario : null;
    }
}