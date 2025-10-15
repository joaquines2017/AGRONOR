import { IsArray, IsDateString, IsIn, IsInt, IsNumber, IsOptional, IsString, Min, ValidateNested } from 'class-validator';
import { Type } from 'class-transformer';

export class PedidoDetalleItemDto {
  @IsInt()
  id_producto!: number;

  @IsNumber()
  @Min(0.01)
  cantidad!: number;

  @IsNumber()
  @Min(0)
  precio_unitario!: number;
}

export class CreatePedidoDto {
  @IsDateString()
  fecha!: string;

  @IsInt()
  id_cliente!: number;

  @IsOptional()
  @IsString()
  notas?: string;

  @IsArray()
  @ValidateNested({ each: true })
  @Type(() => PedidoDetalleItemDto)
  items!: PedidoDetalleItemDto[];
}

export class UpdatePedidoDto {
  @IsOptional()
  @IsDateString()
  fecha?: string;

  @IsOptional()
  @IsInt()
  id_cliente?: number;

  @IsOptional()
  @IsString()
  notas?: string;

  @IsOptional()
  @IsArray()
  @ValidateNested({ each: true })
  @Type(() => PedidoDetalleItemDto)
  items?: PedidoDetalleItemDto[];

  @IsOptional()
  @IsIn(['borrador', 'confirmado', 'preparacion', 'entregado', 'cerrado', 'cancelado'])
  estado?: string;
}
