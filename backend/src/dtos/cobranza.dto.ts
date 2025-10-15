import { IsNotEmpty, IsNumber, IsDateString, IsOptional, Min } from 'class-validator';

export class CreateCobranzaDto {
  @IsNotEmpty({ message: 'El pedido es requerido' })
  @IsNumber()
  id_pedido: number;

  @IsNotEmpty({ message: 'El monto total es requerido' })
  @IsNumber()
  @Min(0.01)
  monto_total: number;

  @IsOptional()
  @IsDateString()
  fecha_cobro?: string; // Fecha estimada o planificada de cobro
}

export class CreatePagoDto {
  @IsNotEmpty({ message: 'El monto es requerido' })
  @IsNumber()
  @Min(0.01)
  monto: number;

  // fecha_pago se genera automáticamente con la fecha actual

  @IsNotEmpty({ message: 'El método de pago es requerido' })
  metodo_pago: string;

  @IsOptional()
  referencia?: string;

  @IsOptional()
  notas?: string;
}

export class UpdateCobranzaDto {
  @IsOptional()
  estado?: 'pendiente' | 'parcial' | 'completado' | 'cancelado';

  @IsOptional()
  @IsDateString()
  fecha_cobro?: string;
}
