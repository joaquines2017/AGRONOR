import { Entity, PrimaryGeneratedColumn, Column, CreateDateColumn, UpdateDateColumn } from 'typeorm';
import { IsNotEmpty, MaxLength } from 'class-validator';

@Entity('unidades_medida')
export class UnidadMedida {
    @PrimaryGeneratedColumn()
    id: number;

    @Column({ length: 50, unique: true })
    @IsNotEmpty({ message: 'El nombre es requerido' })
    @MaxLength(50, { message: 'El nombre no puede exceder los 50 caracteres' })
    nombre: string;

    @Column({ length: 10, unique: true })
    @IsNotEmpty({ message: 'La abreviatura es requerida' })
    @MaxLength(10, { message: 'La abreviatura no puede exceder los 10 caracteres' })
    abreviatura: string;

    @Column({ type: 'text', nullable: true })
    descripcion: string;

    @Column({ type: 'boolean', default: false })
    permite_decimales: boolean;

    @Column({ default: true })
    activo: boolean;

    @CreateDateColumn()
    fecha_creacion: Date;

    @UpdateDateColumn()
    fecha_actualizacion: Date;
}