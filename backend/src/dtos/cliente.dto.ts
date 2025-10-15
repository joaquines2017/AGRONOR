import { IsNotEmpty, IsEmail, IsOptional, MaxLength, IsNumber, Min } from 'class-validator';
import { Type } from 'class-transformer';

export class CreateClienteDto {
    @IsOptional()
    @MaxLength(100, { message: 'La razón social no puede exceder los 100 caracteres' })
    razon_social?: string;

    @IsNotEmpty({ message: 'El tipo de documento es requerido' })
    @Type(() => Number)
    @IsNumber({}, { message: 'El tipo de documento debe ser un número' })
    id_tipo_documento: number;

    @IsNotEmpty({ message: 'El número de documento es requerido' })
    @MaxLength(20, { message: 'El número de documento no puede exceder los 20 caracteres' })
    numero_documento: string;

    @IsOptional()
    @MaxLength(50, { message: 'Los nombres no pueden exceder los 50 caracteres' })
    nombres?: string;

    @IsOptional()
    @MaxLength(50, { message: 'Los apellidos no pueden exceder los 50 caracteres' })
    apellidos?: string;

    @IsOptional()
    @IsEmail({}, { message: 'El correo electrónico no es válido' })
    correo?: string;

    @IsOptional()
    @MaxLength(20, { message: 'El teléfono no puede exceder los 20 caracteres' })
    telefono?: string;

    @IsOptional()
    @MaxLength(13, { message: 'El CUIT/CUIL no puede exceder los 13 caracteres (XX-XXXXXXXX-X)' })
    cuit_cuil?: string;

    @IsNotEmpty({ message: 'El país es requerido' })
    @Type(() => Number)
    @IsNumber({}, { message: 'El país debe ser un número' })
    id_pais: number;

    @IsNotEmpty({ message: 'La provincia es requerida' })
    @Type(() => Number)
    @IsNumber({}, { message: 'La provincia debe ser un número' })
    id_provincia: number;

    @IsNotEmpty({ message: 'La localidad es requerida' })
    @Type(() => Number)
    @IsNumber({}, { message: 'La localidad debe ser un número' })
    id_localidad: number;

    @IsOptional()
    @Type(() => Number)
    @IsNumber({}, { message: 'El barrio debe ser un número' })
    id_barrio?: number;

    @IsOptional()
    direccion?: string;

    @IsOptional()
    @Type(() => Number)
    @IsNumber({ maxDecimalPlaces: 2 }, { message: 'El límite de crédito debe ser un número con máximo 2 decimales' })
    @Min(0, { message: 'El límite de crédito no puede ser negativo' })
    limite_credito?: number = 0;

    // Domicilio estructurado (opcionales)
    @IsOptional()
    @MaxLength(120)
    calle?: string;

    @IsOptional()
    @MaxLength(20)
    numero?: string;

    @IsOptional()
    @MaxLength(20)
    piso?: string;

    @IsOptional()
    @MaxLength(20)
    depto?: string;

    @IsOptional()
    @MaxLength(160)
    entre_calles?: string;

    @IsOptional()
    referencia?: string;

    @IsOptional()
    @MaxLength(10)
    codigo_postal?: string;

    @IsOptional()
    @MaxLength(20)
    tipo_domicilio?: string; // 'personal' | 'comercial'

    @IsOptional()
    @MaxLength(120)
    barrio_texto?: string;

    @IsOptional()
    @Type(() => Number)
    latitud?: number;

    @IsOptional()
    @Type(() => Number)
    longitud?: number;
}

export class UpdateClienteDto {
    @IsOptional()
    @MaxLength(100, { message: 'La razón social no puede exceder los 100 caracteres' })
    razon_social?: string;

    @IsOptional()
    @Type(() => Number)
    @IsNumber({}, { message: 'El tipo de documento debe ser un número' })
    id_tipo_documento?: number;

    @IsOptional()
    @MaxLength(20, { message: 'El número de documento no puede exceder los 20 caracteres' })
    numero_documento?: string;

    @IsOptional()
    @MaxLength(50, { message: 'Los nombres no pueden exceder los 50 caracteres' })
    nombres?: string;

    @IsOptional()
    @MaxLength(50, { message: 'Los apellidos no pueden exceder los 50 caracteres' })
    apellidos?: string;

    @IsOptional()
    @IsEmail({}, { message: 'El correo electrónico no es válido' })
    correo?: string;

    @IsOptional()
    @MaxLength(20, { message: 'El teléfono no puede exceder los 20 caracteres' })
    telefono?: string;

    @IsOptional()
    @MaxLength(13, { message: 'El CUIT/CUIL no puede exceder los 13 caracteres (XX-XXXXXXXX-X)' })
    cuit_cuil?: string;

    @IsOptional()
    @Type(() => Number)
    @IsNumber({}, { message: 'El país debe ser un número' })
    id_pais?: number;

    @IsOptional()
    @Type(() => Number)
    @IsNumber({}, { message: 'La provincia debe ser un número' })
    id_provincia?: number;

    @IsOptional()
    @Type(() => Number)
    @IsNumber({}, { message: 'La localidad debe ser un número' })
    id_localidad?: number;

    @IsOptional()
    @Type(() => Number)
    @IsNumber({}, { message: 'El barrio debe ser un número' })
    id_barrio?: number;

    @IsOptional()
    direccion?: string;

    @IsOptional()
    @Type(() => Number)
    @IsNumber({ maxDecimalPlaces: 2 }, { message: 'El límite de crédito debe ser un número con máximo 2 decimales' })
    @Min(0, { message: 'El límite de crédito no puede ser negativo' })
    limite_credito?: number;

    // Domicilio estructurado (opcionales)
    @IsOptional()
    @MaxLength(120)
    calle?: string;

    @IsOptional()
    @MaxLength(20)
    numero?: string;

    @IsOptional()
    @MaxLength(20)
    piso?: string;

    @IsOptional()
    @MaxLength(20)
    depto?: string;

    @IsOptional()
    @MaxLength(160)
    entre_calles?: string;

    @IsOptional()
    referencia?: string;

    @IsOptional()
    @MaxLength(10)
    codigo_postal?: string;

    @IsOptional()
    @MaxLength(20)
    tipo_domicilio?: string; // 'personal' | 'comercial'

    @IsOptional()
    @MaxLength(120)
    barrio_texto?: string;

    @IsOptional()
    @Type(() => Number)
    latitud?: number;

    @IsOptional()
    @Type(() => Number)
    longitud?: number;
}