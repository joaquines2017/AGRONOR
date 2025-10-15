import { IsInt, IsNotEmpty, IsOptional, Min, Matches } from 'class-validator';
import { Type } from 'class-transformer';

export class CreateProductoImagenDto {
  @IsNotEmpty()
  @Type(() => Number)
  @IsInt()
  id_producto: number;

  @IsNotEmpty()
  @Matches(/^(https?:\/\/|\/uploads\/).+/, { message: 'La URL de la imagen debe ser absoluta (http/https) o un path /uploads' })
  url: string;

  @IsOptional()
  @Type(() => Number)
  @IsInt()
  @Min(0)
  orden?: number;
}
