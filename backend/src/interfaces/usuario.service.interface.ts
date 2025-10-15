import { CreateUsuarioDto, UpdateUsuarioDto } from '../dtos/usuario.dto';
import { Usuario } from '../entities/usuario.entity';

export interface IUsuarioService {
    crear(createUsuarioDto: CreateUsuarioDto): Promise<Usuario>;
    encontrarTodos(): Promise<Usuario[]>;
    encontrarPorId(id: number): Promise<Usuario>;
    encontrarPorNombreUsuario(nombreUsuario: string): Promise<Usuario | null>;
    encontrarPorCorreo(correo: string): Promise<Usuario | null>;
    actualizar(id: number, updateUsuarioDto: UpdateUsuarioDto): Promise<Usuario>;
    eliminar(id: number): Promise<void>;
    validarCredenciales(nombreUsuario: string, clave: string): Promise<Usuario | null>;
}