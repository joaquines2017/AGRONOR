import { Entity, PrimaryGeneratedColumn, Column, ManyToOne, JoinColumn, CreateDateColumn } from 'typeorm';
import { IsNotEmpty, IsNumber, Min, IsDateString } from 'class-validator';
import { Cobranza } from './cobranza.entity';

@Entity('pagos_cobranza')
export class PagoCobranza {
  @PrimaryGeneratedColumn()
  id: number;

  @Column()
  @IsNotEmpty({ message: 'La cobranza es requerida' })
  id_cobranza: number;

  @ManyToOne(() => Cobranza, (cobranza: Cobranza) => cobranza.pagos)
  @JoinColumn({ name: 'id_cobranza' })
  cobranza: Cobranza;

  @Column({ type: 'decimal', precision: 12, scale: 2 })
  @IsNumber()
  @Min(0.01)
  monto: number;

  @Column({ type: 'date' })
  @IsDateString()
  fecha_pago: string;

  @Column()
  @IsNotEmpty({ message: 'El método de pago es requerido' })
  metodo_pago: string; // efectivo, transferencia, tarjeta_debito, tarjeta_credito, cheque

  @Column({ nullable: true })
  referencia: string; // número de transacción, cheque, etc.

  @Column({ type: 'text', nullable: true })
  notas: string;

  @CreateDateColumn()
  fecha_registro: Date;

  @Column({ type: 'boolean', default: true })
  activo: boolean;
}
