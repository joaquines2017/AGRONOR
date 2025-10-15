import { Entity, PrimaryGeneratedColumn, Column, CreateDateColumn, UpdateDateColumn, ManyToOne, JoinColumn } from 'typeorm';
import { IsNotEmpty, MaxLength } from 'class-validator';
import { Localidad } from './localidad.entity';

@Entity('barrios')
export class Barrio {
    @PrimaryGeneratedColumn()
    id: number;

    @Column({ length: 100 })
    @IsNotEmpty({ message: 'El nombre es requerido' })
    @MaxLength(100, { message: 'El nombre no puede exceder los 100 caracteres' })
    nombre: string;

    @Column()
    @IsNotEmpty({ message: 'La localidad es requerida' })
    id_localidad: number;

    @ManyToOne(() => Localidad)
    @JoinColumn({ name: 'id_localidad' })
    localidad: Localidad;

    @Column({ type: 'text', nullable: true })
    observaciones: string;

    @Column({ default: true })
    activo: boolean;

    @CreateDateColumn()
    fecha_creacion: Date;

    @UpdateDateColumn()
    fecha_actualizacion: Date;

    // Método de utilidad
    getUbicacionCompleta(): string {
        return `${this.nombre}, ${this.localidad?.getUbicacionCompleta()}`;
    }
}