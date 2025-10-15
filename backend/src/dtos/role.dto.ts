import { IsString, IsObject, IsBoolean, IsOptional } from 'class-validator';

export class CreateRoleDto {
    @IsString()
    nombre: string;

    @IsString()
    @IsOptional()
    descripcion?: string;

    @IsObject()
    permisos: Record<string, string[]>;

    @IsBoolean()
    @IsOptional()
    activo?: boolean;
}

export class UpdateRoleDto {
    @IsString()
    @IsOptional()
    nombre?: string;

    @IsString()
    @IsOptional()
    descripcion?: string;

    @IsObject()
    @IsOptional()
    permisos?: Record<string, string[]>;

    @IsBoolean()
    @IsOptional()
    activo?: boolean;
}