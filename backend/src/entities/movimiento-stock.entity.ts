import { Entity, PrimaryGeneratedColumn, Column, CreateDateColumn, ManyToOne, JoinColumn } from 'typeorm';
import { IsIn, IsNotEmpty, IsNumber, IsOptional, Min, MaxLength } from 'class-validator';
import { Producto } from './producto.entity';

export type TipoMovimiento = 'ENTRADA' | 'SALIDA' | 'AJUSTE';

@Entity('movimientos_stock')
export class MovimientoStock {
  @PrimaryGeneratedColumn()
  id: number;

  @Column()
  @IsNotEmpty()
  id_producto: number;

  @ManyToOne(() => Producto)
  @JoinColumn({ name: 'id_producto' })
  producto: Producto;

  @Column({ type: 'varchar', length: 10 })
  @IsIn(['ENTRADA', 'SALIDA', 'AJUSTE'])
  tipo: TipoMovimiento;

  // Para ENTRADA/SALIDA representa la cantidad a sumar/restar.
  // Para AJUSTE representa el stock final absoluto.
  @Column({ type: 'decimal', precision: 12, scale: 2 })
  @IsNumber({}, { message: 'La cantidad debe ser un número' })
  @Min(0, { message: 'La cantidad no puede ser negativa' })
  cantidad: number;

  @Column({ type: 'decimal', precision: 12, scale: 2 })
  stock_anterior: number;

  @Column({ type: 'decimal', precision: 12, scale: 2 })
  stock_nuevo: number;

  @Column({ type: 'text', nullable: true })
  @IsOptional()
  motivo?: string;

  @Column({ length: 100, nullable: true })
  @IsOptional()
  @MaxLength(100)
  referencia?: string;

  @Column({ length: 100, nullable: true })
  @IsOptional()
  creado_por?: string;

  @CreateDateColumn()
  fecha_creacion: Date;
}
