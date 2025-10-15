import { Entity, PrimaryGeneratedColumn, Column, CreateDateColumn, UpdateDateColumn, ManyToOne, JoinColumn } from 'typeorm';
import { IsNotEmpty, MaxLength, IsOptional } from 'class-validator';

@Entity('categorias')
export class Categoria {
    @PrimaryGeneratedColumn()
    id: number;

    @Column({ length: 100 })
    @IsNotEmpty({ message: 'El nombre es requerido' })
    @MaxLength(100, { message: 'El nombre no puede exceder los 100 caracteres' })
    nombre: string;

    @Column({ type: 'text', nullable: true })
    descripcion: string;

    @Column({ nullable: true })
    @IsOptional()
    id_categoria_padre: number;

    @ManyToOne(() => Categoria)
    @JoinColumn({ name: 'id_categoria_padre' })
    categoria_padre: Categoria;

    @Column({ nullable: true })
    icono: string;

    @Column({ default: true })
    activo: boolean;

    @CreateDateColumn()
    fecha_creacion: Date;

    @UpdateDateColumn()
    fecha_actualizacion: Date;

    // Método de utilidad
    getRutaCompleta(): string {
        let ruta = this.nombre;
        let categoriaActual = this.categoria_padre;
        
        while (categoriaActual) {
            ruta = `${categoriaActual.nombre} > ${ruta}`;
            categoriaActual = categoriaActual.categoria_padre;
        }
        
        return ruta;
    }
}