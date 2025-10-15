import { IsEmail, IsOptional, MaxLength, IsNotEmpty, Matches } from 'class-validator';

export class CreateProveedorDto {
  @IsNotEmpty({ message: 'La razón social es requerida' })
  @MaxLength(120)
  razon_social!: string;

  @IsOptional()
  @MaxLength(13)
  @Matches(/^\d{2}-?\d{8}-?\d$/,{ message:'CUIT inválido (formato esperado: XX-XXXXXXXX-X)' })
  cuit?: string | null;

  @IsOptional()
  @MaxLength(120)
  contacto?: string | null;

  @IsOptional()
  @IsEmail({}, { message: 'El correo no es válido' })
  correo?: string | null;

  @IsOptional()
  @MaxLength(30)
  telefono?: string | null;

  @IsOptional()
  direccion?: string | null;
}

export class UpdateProveedorDto {
  @IsOptional()
  @MaxLength(120)
  razon_social?: string;

  @IsOptional()
  @MaxLength(13)
  @Matches(/^\d{2}-?\d{8}-?\d$/,{ message:'CUIT inválido (formato esperado: XX-XXXXXXXX-X)' })
  cuit?: string | null;

  @IsOptional()
  @MaxLength(120)
  contacto?: string | null;

  @IsOptional()
  @IsEmail({}, { message: 'El correo no es válido' })
  correo?: string | null;

  @IsOptional()
  @MaxLength(30)
  telefono?: string | null;

  @IsOptional()
  direccion?: string | null;
}
