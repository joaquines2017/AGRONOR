import { Entity, PrimaryGeneratedColumn, Column, CreateDateColumn, UpdateDateColumn, ManyToOne, JoinColumn } from 'typeorm';
import { IsNotEmpty, IsOptional, IsNumber, Min } from 'class-validator';
import { Cliente } from './cliente.entity';

export type PedidoEstado = 'borrador' | 'confirmado' | 'preparacion' | 'entregado' | 'cerrado' | 'cancelado';

@Entity('pedidos')
export class Pedido {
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

  @Column({ length: 20, default: 'borrador' })
  estado: PedidoEstado;

  @Column({ type: 'text', nullable: true })
  @IsOptional()
  notas?: string;

  @Column({ type: 'decimal', precision: 12, scale: 2, default: 0 })
  @IsNumber()
  @Min(0)
  subtotal: number;

  @Column({ type: 'decimal', precision: 12, scale: 2, default: 0 })
  @IsNumber()
  @Min(0)
  impuesto: number;

  @Column({ type: 'decimal', precision: 12, scale: 2, default: 0 })
  @IsNumber()
  @Min(0)
  total: number;

  @Column({ default: true })
  activo: boolean;

  @Column({ default: false })
  stock_aplicado: boolean;

  @CreateDateColumn()
  fecha_creacion: Date;

  @UpdateDateColumn()
  fecha_actualizacion: Date;
}
