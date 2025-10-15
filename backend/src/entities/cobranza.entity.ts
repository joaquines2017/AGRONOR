import { Entity, PrimaryGeneratedColumn, Column, ManyToOne, JoinColumn, OneToMany, CreateDateColumn } from 'typeorm';
import { IsNotEmpty, IsNumber, Min, IsIn } from 'class-validator';
import { Pedido } from './pedido.entity';
// eslint-disable-next-line @typescript-eslint/no-unused-vars
import { PagoCobranza } from './pago-cobranza.entity';

@Entity('cobranzas')
export class Cobranza {
  @PrimaryGeneratedColumn()
  id: number;

  @Column()
  @IsNotEmpty({ message: 'El pedido es requerido' })
  id_pedido: number;

  @ManyToOne(() => Pedido)
  @JoinColumn({ name: 'id_pedido' })
  pedido: Pedido;

  @Column({ type: 'decimal', precision: 12, scale: 2 })
  @IsNumber()
  @Min(0)
  monto_total: number;

  @Column({ type: 'decimal', precision: 12, scale: 2, default: 0 })
  @IsNumber()
  @Min(0)
  monto_pagado: number;

  @Column({ type: 'decimal', precision: 12, scale: 2 })
  @IsNumber()
  @Min(0)
  monto_pendiente: number;

  @Column({ default: 'pendiente' })
  @IsIn(['pendiente', 'parcial', 'completado'])
  estado: string;

  @CreateDateColumn()
  fecha_creacion: Date;

  @Column({ type: 'date', nullable: true })
  fecha_cobro: string; // Fecha estimada o planificada de cobro

  @Column({ type: 'decimal', precision: 5, scale: 2, default: 0 })
  @IsNumber()
  @Min(0)
  recargo_porcentaje: number; // Porcentaje de recargo por demora

  @Column({ type: 'decimal', precision: 12, scale: 2, default: 0 })
  @IsNumber()
  @Min(0)
  recargo_monto: number; // Monto del recargo aplicado

  @Column({ type: 'boolean', default: false })
  recargo_aplicado: boolean; // Indica si ya se aplicó el recargo

  @Column({ type: 'boolean', default: true })
  activo: boolean;

  @OneToMany(() => PagoCobranza, (pago: PagoCobranza) => pago.cobranza)
  pagos: PagoCobranza[];
}
