import { IsNotEmpty, IsNumber, IsOptional, MaxLength, Min, Matches, ValidateIf } from 'class-validator';
import { Type, Transform } from 'class-transformer';

export class CreateProductoDto {
    @IsOptional()
    @MaxLength(50, { message: 'El código no puede exceder los 50 caracteres' })
    codigo?: string;

    @IsNotEmpty({ message: 'El nombre es requerido' })
    @MaxLength(100, { message: 'El nombre no puede exceder los 100 caracteres' })
    nombre: string;

    @IsOptional()
    descripcion?: string;

    @IsNotEmpty({ message: 'La marca es requerida' })
    @Type(() => Number)
    @IsNumber({}, { message: 'La marca debe ser un número' })
    id_marca: number;

    @IsOptional()
    @MaxLength(50, { message: 'El modelo no puede exceder los 50 caracteres' })
    modelo?: string;

    @IsNotEmpty({ message: 'La categoría es requerida' })
    @Type(() => Number)
    @IsNumber({}, { message: 'La categoría debe ser un número' })
    id_categoria: number;

    @IsNotEmpty({ message: 'La unidad de medida es requerida' })
    @Type(() => Number)
    @IsNumber({}, { message: 'La unidad de medida debe ser un número' })
    id_unidad_medida: number;

    @IsNotEmpty({ message: 'El precio de costo es requerido' })
    @Type(() => Number)
    @IsNumber({ maxDecimalPlaces: 2 }, { message: 'El precio de costo debe ser un número con máximo 2 decimales' })
    @Min(0, { message: 'El precio de costo no puede ser negativo' })
    precio_costo: number;

    @IsNotEmpty({ message: 'El precio de venta es requerido' })
    @Type(() => Number)
    @IsNumber({ maxDecimalPlaces: 2 }, { message: 'El precio de venta debe ser un número con máximo 2 decimales' })
    @Min(0, { message: 'El precio de venta no puede ser negativo' })
    precio_venta: number;

    @IsOptional()
    @Type(() => Number)
    @IsNumber({}, { message: 'El stock debe ser un número' })
    @Min(0, { message: 'El stock no puede ser negativo' })
    stock?: number = 0;

    @IsOptional()
    @Type(() => Number)
    @IsNumber({}, { message: 'El stock mínimo debe ser un número' })
    @Min(0, { message: 'El stock mínimo no puede ser negativo' })
    stock_minimo?: number = 0;

    @IsOptional()
    especificaciones?: Record<string, any>;

    @IsOptional()
    @Transform(({ value }) => (value === '' ? undefined : value))
    @ValidateIf((_o, value) => value !== null && value !== undefined)
    @Matches(/^(https?:\/\/|\/uploads\/).+/, { message: 'La URL de la imagen debe ser absoluta (http/https) o un path /uploads' })
    url_imagen?: string;
}

export class UpdateProductoDto {
    @IsOptional()
    @MaxLength(50, { message: 'El código no puede exceder los 50 caracteres' })
    codigo?: string;

    @IsOptional()
    @MaxLength(100, { message: 'El nombre no puede exceder los 100 caracteres' })
    nombre?: string;

    @IsOptional()
    descripcion?: string;

    @IsOptional()
    @Type(() => Number)
    @IsNumber({}, { message: 'La marca debe ser un número' })
    id_marca?: number;

    @IsOptional()
    @MaxLength(50, { message: 'El modelo no puede exceder los 50 caracteres' })
    modelo?: string;

    @IsOptional()
    @Type(() => Number)
    @IsNumber({}, { message: 'La categoría debe ser un número' })
    id_categoria?: number;

    @IsOptional()
    @Type(() => Number)
    @IsNumber({}, { message: 'La unidad de medida debe ser un número' })
    id_unidad_medida?: number;

    @IsOptional()
    @Type(() => Number)
    @IsNumber({ maxDecimalPlaces: 2 }, { message: 'El precio de costo debe ser un número con máximo 2 decimales' })
    @Min(0, { message: 'El precio de costo no puede ser negativo' })
    precio_costo?: number;

    @IsOptional()
    @Type(() => Number)
    @IsNumber({ maxDecimalPlaces: 2 }, { message: 'El precio de venta debe ser un número con máximo 2 decimales' })
    @Min(0, { message: 'El precio de venta no puede ser negativo' })
    precio_venta?: number;

    @IsOptional()
    @Type(() => Number)
    @IsNumber({}, { message: 'El stock debe ser un número' })
    @Min(0, { message: 'El stock no puede ser negativo' })
    stock?: number;

    @IsOptional()
    @Type(() => Number)
    @IsNumber({}, { message: 'El stock mínimo debe ser un número' })
    @Min(0, { message: 'El stock mínimo no puede ser negativo' })
    stock_minimo?: number;

    @IsOptional()
    especificaciones?: Record<string, any>;

    @IsOptional()
    @Transform(({ value }) => (value === '' ? undefined : value))
    @ValidateIf((_o, value) => value !== null && value !== undefined)
    @Matches(/^(https?:\/\/|\/uploads\/).+/, { message: 'La URL de la imagen debe ser absoluta (http/https) o un path /uploads' })
    url_imagen?: string | null;
}