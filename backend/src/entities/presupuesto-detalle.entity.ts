import { Entity, PrimaryGeneratedColumn, Column, ManyToOne, JoinColumn } from 'typeorm';
import { IsNotEmpty, IsNumber, Min } from 'class-validator';
import { Producto } from './producto.entity';
import { Presupuesto } from './presupuesto.entity';

@Entity('presupuestos_detalle')
export class PresupuestoDetalle {
  @PrimaryGeneratedColumn()
  id: number;

  @Column()
  @IsNotEmpty({ message: 'El presupuesto es requerido' })
  id_presupuesto: number;

  @ManyToOne(() => Presupuesto)
  @JoinColumn({ name: 'id_presupuesto' })
  presupuesto: Presupuesto;

  @Column()
  @IsNotEmpty({ message: 'El producto es requerido' })
  id_producto: number;

  @ManyToOne(() => Producto)
  @JoinColumn({ name: 'id_producto' })
  producto: Producto;

  @Column({ type: 'decimal', precision: 12, scale: 2 })
  @IsNumber()
  @Min(0.01)
  cantidad: number;

  @Column({ type: 'decimal', precision: 12, scale: 2 })
  @IsNumber()
  @Min(0)
  precio_unitario: number;

  @Column({ type: 'decimal', precision: 12, scale: 2 })
  @IsNumber()
  @Min(0)
  subtotal: number;

  @Column({ type: 'decimal', precision: 5, scale: 2, default: 0 })
  @IsNumber()
  @Min(0)
  iva_porcentaje: number;
}
