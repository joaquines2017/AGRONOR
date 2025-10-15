export interface User {
    id: number;
    nombre_usuario: string;
    correo: string;
    nombres: string;
    apellidos: string;
    id_rol: number;
    activo: boolean;
    fecha_creacion: string;
    fecha_actualizacion: string;
}

export interface Role {
    id: number;
    nombre: string;
    descripcion: string;
    permisos: Record<string, string[]>;
    activo: boolean;
}

export interface CreateUserDto {
    nombre_usuario: string;
    correo: string;
    clave: string;
    nombres: string;
    apellidos: string;
    id_rol: number;
    activo?: boolean;
}

export interface UpdateUserDto {
    nombre_usuario?: string;
    correo?: string;
    clave?: string;
    nombres?: string;
    apellidos?: string;
    id_rol?: number;
    activo?: boolean;
}