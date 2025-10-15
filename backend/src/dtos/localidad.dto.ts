import { IsNotEmpty, IsOptional, MaxLength, IsInt } from 'class-validator';

export class CreateLocalidadDto {
  @IsNotEmpty({ message: 'El nombre es requerido' })
  @MaxLength(100)
  nombre!: string;

  @IsInt({ message: 'La provincia es requerida' })
  id_provincia!: number;

  @IsOptional()
  @MaxLength(10)
  codigo_postal?: string;
}

export class UpdateLocalidadDto {
  @IsOptional()
  @MaxLength(100)
  nombre?: string;

  @IsOptional()
  @IsInt()
  id_provincia?: number;

  @IsOptional()
  @MaxLength(10)
  codigo_postal?: string;

  @IsOptional()
  activo?: boolean;
}
