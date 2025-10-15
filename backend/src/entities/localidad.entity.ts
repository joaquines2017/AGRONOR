import { Entity, PrimaryGeneratedColumn, Column, CreateDateColumn, UpdateDateColumn, ManyToOne, JoinColumn } from 'typeorm';
import { IsNotEmpty, MaxLength } from 'class-validator';
import { Provincia } from './provincia.entity';

@Entity('localidades')
export class Localidad {
    @PrimaryGeneratedColumn()
    id: number;

    @Column({ length: 100 })
    @IsNotEmpty({ message: 'El nombre es requerido' })
    @MaxLength(100, { message: 'El nombre no puede exceder los 100 caracteres' })
    nombre: string;

    @Column()
    @IsNotEmpty({ message: 'La provincia es requerida' })
    id_provincia: number;

    @ManyToOne(() => Provincia)
    @JoinColumn({ name: 'id_provincia' })
    provincia: Provincia;

    @Column({ length: 10, nullable: true })
    @MaxLength(10, { message: 'El código postal no puede exceder los 10 caracteres' })
    codigo_postal: string;

    @Column({ default: true })
    activo: boolean;

    @CreateDateColumn()
    fecha_creacion: Date;

    @UpdateDateColumn()
    fecha_actualizacion: Date;

    // Método de utilidad
    getUbicacionCompleta(): string {
        return `${this.nombre}, ${this.provincia?.getUbicacionCompleta()}`;
    }
}