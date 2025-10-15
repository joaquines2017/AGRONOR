import { IsIn, IsNotEmpty, IsNumber, IsOptional, MaxLength, Min } from 'class-validator';

export class CreateMovimientoStockDto {
  @IsNotEmpty()
  id_producto: number;

  @IsIn(['ENTRADA', 'SALIDA', 'AJUSTE'])
  tipo: 'ENTRADA' | 'SALIDA' | 'AJUSTE';

  // Para ENTRADA/SALIDA: cantidad a mover; para AJUSTE: stock final objetivo
  @IsNumber({}, { message: 'La cantidad debe ser un número' })
  @Min(0, { message: 'La cantidad no puede ser negativa' })
  cantidad: number;

  @IsOptional()
  @MaxLength(200)
  motivo?: string;

  @IsOptional()
  @MaxLength(100)
  referencia?: string;
}
