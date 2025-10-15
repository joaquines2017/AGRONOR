import { Entity, PrimaryGeneratedColumn, Column, CreateDateColumn, UpdateDateColumn } from 'typeorm';
import { IsNotEmpty, MaxLength } from 'class-validator';

@Entity('roles')
export class Rol {
    @PrimaryGeneratedColumn()
    id: number;

    @Column({ length: 50, unique: true })
    @IsNotEmpty({ message: 'El nombre es requerido' })
    @MaxLength(50, { message: 'El nombre no puede exceder los 50 caracteres' })
    nombre: string;

    @Column({ type: 'text', nullable: true })
    descripcion: string;

    @Column({ type: 'jsonb', nullable: true })
    permisos: Record<string, boolean>;

    @Column({ default: true })
    activo: boolean;

    @CreateDateColumn()
    fecha_creacion: Date;

    @UpdateDateColumn()
    fecha_actualizacion: Date;

    // Métodos de utilidad
    tienePermiso(permiso: string): boolean {
        return this.permisos?.[permiso] === true;
    }

    actualizarPermiso(permiso: string, valor: boolean) {
        if (!this.permisos) this.permisos = {};
        this.permisos[permiso] = valor;
    }

    obtenerListaPermisos(): string[] {
        if (!this.permisos) return [];
        return Object.entries(this.permisos)
            .filter(([_, valor]) => valor)
            .map(([permiso]) => permiso);
    }
}