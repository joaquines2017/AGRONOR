import { IsNotEmpty, IsEmail, MinLength, MaxLength, Matches, IsNumber, IsBoolean, IsOptional } from 'class-validator';

export class CreateUsuarioDto {
    @IsNotEmpty({ message: 'El nombre de usuario es requerido' })
    @MinLength(4, { message: 'El nombre de usuario debe tener al menos 4 caracteres' })
    @MaxLength(50, { message: 'El nombre de usuario no puede exceder los 50 caracteres' })
    @Matches(/^[a-zA-Z0-9._-]+$/, { message: 'El nombre de usuario solo puede contener letras, números, puntos, guiones y guiones bajos' })
    nombre_usuario: string;

    @IsNotEmpty({ message: 'El correo electrónico es requerido' })
    @IsEmail({}, { message: 'El correo electrónico no es válido' })
    correo: string;

    @IsNotEmpty({ message: 'La contraseña es requerida' })
    @MinLength(8, { message: 'La contraseña debe tener al menos 8 caracteres' })
    @Matches(
        /^(?=.*[a-z])(?=.*[A-Z])(?=.*\d)(?=.*[@$!%*?&])[A-Za-z\d@$!%*?&]/,
        { message: 'La contraseña debe contener al menos una letra mayúscula, una minúscula, un número y un carácter especial' }
    )
    clave: string;

    @IsNotEmpty({ message: 'Los nombres son requeridos' })
    @MaxLength(50, { message: 'Los nombres no pueden exceder los 50 caracteres' })
    nombres: string;

    @IsNotEmpty({ message: 'Los apellidos son requeridos' })
    @MaxLength(50, { message: 'Los apellidos no pueden exceder los 50 caracteres' })
    apellidos: string;

    @IsNumber({}, { message: 'El rol debe ser un número' })
    @IsNotEmpty({ message: 'El rol es requerido' })
    id_rol: number;

    @IsBoolean()
    @IsOptional()
    activo?: boolean;
}

export class UpdateUsuarioDto {
    @IsOptional()
    @MinLength(4, { message: 'El nombre de usuario debe tener al menos 4 caracteres' })
    @MaxLength(50, { message: 'El nombre de usuario no puede exceder los 50 caracteres' })
    @Matches(/^[a-zA-Z0-9._-]+$/, { message: 'El nombre de usuario solo puede contener letras, números, puntos, guiones y guiones bajos' })
    nombre_usuario?: string;

    @IsOptional()
    @IsEmail({}, { message: 'El correo electrónico no es válido' })
    correo?: string;

    @IsOptional()
    @MinLength(8, { message: 'La contraseña debe tener al menos 8 caracteres' })
    @Matches(
        /^(?=.*[a-z])(?=.*[A-Z])(?=.*\d)(?=.*[@$!%*?&])[A-Za-z\d@$!%*?&]/,
        { message: 'La contraseña debe contener al menos una letra mayúscula, una minúscula, un número y un carácter especial' }
    )
    clave?: string;

    @IsOptional()
    @MaxLength(50, { message: 'Los nombres no pueden exceder los 50 caracteres' })
    nombres?: string;

    @IsOptional()
    @MaxLength(50, { message: 'Los apellidos no pueden exceder los 50 caracteres' })
    apellidos?: string;

    @IsOptional()
    @IsNumber({}, { message: 'El rol debe ser un número' })
    id_rol?: number;

    @IsOptional()
    @IsBoolean()
    activo?: boolean;
}

export class LoginUsuarioDto {
    @IsNotEmpty({ message: 'El nombre de usuario es requerido' })
    nombre_usuario: string;

    @IsNotEmpty({ message: 'La contraseña es requerida' })
    clave: string;
}