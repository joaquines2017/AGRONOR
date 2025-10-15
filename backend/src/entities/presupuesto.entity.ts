import { Entity, PrimaryGeneratedColumn, Column, CreateDateColumn, UpdateDateColumn, ManyToOne, JoinColumn } from 'typeorm';
import { IsNotEmpty, IsOptional, IsNumber, Min } from 'class-validator';
import { Cliente } from './cliente.entity';

export type PresupuestoEstado = 'borrador' | 'enviado' | 'aceptado' | 'rechazado' | 'vencido';

@Entity('presupuestos')
export class Presupuesto {
  @PrimaryGeneratedColumn()
  id: number;

  @Column({ length: 30, unique: true })
  @IsNotEmpty({ message: 'El número es requerido' })
  numero: string;

  @Column({ type: 'date' })
  fecha: string;

  @Column()
  @IsNotEmpty({ message: 'El cliente es requerido' })
  id_cliente: number;

  @ManyToOne(() => Cliente)
  @JoinColumn({ name: 'id_cliente' })
  cliente: Cliente;

  @Column({ type: 'date', nullable: true })
  @IsOptional()
  validez_hasta?: string | null;

  @Column({ length: 20, default: 'borrador' })
  estado: PresupuestoEstado;

  @Column({ type: 'text', nullable: true })
  @IsOptional()
  notas?: string;

  @Column({ type: 'decimal', precision: 12, scale: 2, default: 0 })
  @IsNumber({}, { message: 'El subtotal debe ser numérico' })
  @Min(0)
  subtotal: number;

  @Column({ type: 'decimal', precision: 12, scale: 2, default: 0 })
  @IsNumber({}, { message: 'El impuesto debe ser numérico' })
  @Min(0)
  impuesto: number;

  @Column({ type: 'decimal', precision: 12, scale: 2, default: 0 })
  @IsNumber({}, { message: 'El total debe ser numérico' })
  @Min(0)
  total: number;

  @Column({ type: 'varchar', length: 12, nullable: true })
  @IsOptional()
  descuento_tipo?: 'porcentaje' | 'monto' | null;

  @Column({ type: 'decimal', precision: 12, scale: 2, default: 0 })
  @IsNumber()
  @Min(0)
  descuento_valor: number;

  @Column({ default: true })
  activo: boolean;

  @CreateDateColumn()
  fecha_creacion: Date;

  @UpdateDateColumn()
  fecha_actualizacion: Date;
}
