import { IsNotEmpty, IsOptional, MaxLength, IsInt } from 'class-validator';

export class CreateBarrioDto {
  @IsNotEmpty({ message: 'El nombre es requerido' })
  @MaxLength(100)
  nombre!: string;

  @IsInt({ message: 'La localidad es requerida' })
  id_localidad!: number;

  @IsOptional()
  observaciones?: string;
}

export class UpdateBarrioDto {
  @IsOptional()
  @MaxLength(100)
  nombre?: string;

  @IsOptional()
  @IsInt()
  id_localidad?: number;

  @IsOptional()
  observaciones?: string;

  @IsOptional()
  activo?: boolean;
}
