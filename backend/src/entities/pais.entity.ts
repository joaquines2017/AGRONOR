import { Entity, PrimaryGeneratedColumn, Column, CreateDateColumn, UpdateDateColumn } from 'typeorm';
import { IsNotEmpty, MaxLength } from 'class-validator';

@Entity('paises')
export class Pais {
    @PrimaryGeneratedColumn()
    id: number;

    @Column({ length: 100, unique: true })
    @IsNotEmpty({ message: 'El nombre es requerido' })
    @MaxLength(100, { message: 'El nombre no puede exceder los 100 caracteres' })
    nombre: string;

    @Column({ length: 2, unique: true })
    @IsNotEmpty({ message: 'El código ISO es requerido' })
    @MaxLength(2, { message: 'El código ISO debe tener 2 caracteres' })
    codigo_iso: string;

    @Column({ length: 5, nullable: true })
    @MaxLength(5, { message: 'El código de llamada no puede exceder los 5 caracteres' })
    codigo_llamada: string;

    @Column({ default: true })
    activo: boolean;

    @CreateDateColumn()
    fecha_creacion: Date;

    @UpdateDateColumn()
    fecha_actualizacion: Date;
}