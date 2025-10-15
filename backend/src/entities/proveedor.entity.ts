import { Entity, PrimaryGeneratedColumn, Column, CreateDateColumn, UpdateDateColumn } from 'typeorm';
import { IsEmail, IsOptional, MaxLength } from 'class-validator';

@Entity('proveedores')
export class Proveedor {
  @PrimaryGeneratedColumn()
  id: number;

  @Column('varchar', { length: 120 })
  @MaxLength(120, { message: 'La razón social no puede exceder 120 caracteres' })
  razon_social!: string;

  @Column('varchar', { length: 13, nullable: true, unique: true })
  @IsOptional()
  @MaxLength(13, { message: 'El CUIT no puede exceder 13 caracteres' })
  cuit: string | null;

  @Column('varchar', { length: 120, nullable: true })
  @IsOptional()
  @MaxLength(120)
  contacto: string | null;

  @Column('varchar', { length: 100, nullable: true })
  @IsOptional()
  @IsEmail({}, { message: 'El correo no es válido' })
  correo: string | null;

  @Column('varchar', { length: 30, nullable: true })
  @IsOptional()
  @MaxLength(30)
  telefono: string | null;

  @Column('text', { nullable: true })
  @IsOptional()
  direccion: string | null;

  @Column({ default: true })
  activo: boolean;

  @CreateDateColumn()
  fecha_creacion: Date;

  @UpdateDateColumn()
  fecha_actualizacion: Date;
}
