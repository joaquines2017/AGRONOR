import { IsArray, IsDateString, IsIn, IsInt, IsNumber, IsOptional, IsString, Min, ValidateNested } from 'class-validator';
import { Type } from 'class-transformer';

export class PresupuestoDetalleItemDto {
  @IsInt()
  id_producto!: number;

  @IsNumber()
  @Min(0.01)
  cantidad!: number;

  @IsNumber()
  @Min(0)
  precio_unitario!: number;

  @IsOptional()
  @IsNumber()
  @Min(0)
  iva_porcentaje?: number;
}

export class CreatePresupuestoDto {
  @IsDateString()
  fecha!: string;

  @IsInt()
  id_cliente!: number;

  @IsOptional()
  @IsDateString()
  validez_hasta?: string;

  @IsOptional()
  @IsString()
  notas?: string;

  @IsOptional()
  @IsIn(['porcentaje','monto'])
  descuento_tipo?: 'porcentaje' | 'monto';

  @IsOptional()
  @IsNumber()
  @Min(0)
  descuento_valor?: number;

  @IsArray()
  @ValidateNested({ each: true })
  @Type(() => PresupuestoDetalleItemDto)
  items!: PresupuestoDetalleItemDto[];
}

export class UpdatePresupuestoDto {
  @IsOptional()
  @IsDateString()
  fecha?: string;

  @IsOptional()
  @IsInt()
  id_cliente?: number;

  @IsOptional()
  @IsDateString()
  validez_hasta?: string;

  @IsOptional()
  @IsString()
  notas?: string;

  @IsOptional()
  @IsIn(['porcentaje','monto'])
  descuento_tipo?: 'porcentaje' | 'monto';

  @IsOptional()
  @IsNumber()
  @Min(0)
  descuento_valor?: number;

  @IsOptional()
  @IsArray()
  @ValidateNested({ each: true })
  @Type(() => PresupuestoDetalleItemDto)
  items?: PresupuestoDetalleItemDto[];

  @IsOptional()
  @IsIn(['borrador', 'enviado', 'aceptado', 'rechazado', 'vencido'])
  estado?: string;
}
