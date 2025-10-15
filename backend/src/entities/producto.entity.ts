import { Entity, PrimaryGeneratedColumn, Column, CreateDateColumn, UpdateDateColumn, ManyToOne, JoinColumn, OneToMany } from 'typeorm';
import { IsNotEmpty, IsNumber, Min, MaxLength, IsOptional } from 'class-validator';
import { Marca } from './marca.entity';
import { Categoria } from './categoria.entity';
import { UnidadMedida } from './unidad-medida.entity';
import { ProductoImagen } from './producto-imagen.entity';

@Entity('productos')
export class Producto {
    @PrimaryGeneratedColumn()
    id: number;

    @Column({ length: 50, unique: true })
    @IsNotEmpty({ message: 'El código es requerido' })
    @MaxLength(50, { message: 'El código no puede exceder los 50 caracteres' })
    codigo: string;

    @Column({ length: 100 })
    @IsNotEmpty({ message: 'El nombre es requerido' })
    @MaxLength(100, { message: 'El nombre no puede exceder los 100 caracteres' })
    nombre: string;

    @Column({ type: 'text', nullable: true })
    @IsOptional()
    descripcion: string;

    @Column()
    @IsNotEmpty({ message: 'La marca es requerida' })
    id_marca: number;

    @ManyToOne(() => Marca)
    @JoinColumn({ name: 'id_marca' })
    marca: Marca;

    @Column({ length: 50, nullable: true })
    @IsOptional()
    @MaxLength(50, { message: 'El modelo no puede exceder los 50 caracteres' })
    modelo: string;

    @Column()
    @IsNotEmpty({ message: 'La categoría es requerida' })
    id_categoria: number;

    @ManyToOne(() => Categoria)
    @JoinColumn({ name: 'id_categoria' })
    categoria: Categoria;

    @Column()
    @IsNotEmpty({ message: 'La unidad de medida es requerida' })
    id_unidad_medida: number;

    @ManyToOne(() => UnidadMedida)
    @JoinColumn({ name: 'id_unidad_medida' })
    unidad_medida: UnidadMedida;

    @Column({ type: 'decimal', precision: 12, scale: 2 })
    @IsNumber({}, { message: 'El precio de costo debe ser un número' })
    @Min(0, { message: 'El precio de costo no puede ser negativo' })
    precio_costo: number;

    @Column({ type: 'decimal', precision: 12, scale: 2 })
    @IsNumber({}, { message: 'El precio de venta debe ser un número' })
    @Min(0, { message: 'El precio de venta no puede ser negativo' })
    precio_venta: number;

    @Column({ default: 0 })
    @IsNumber({}, { message: 'El stock debe ser un número' })
    @Min(0, { message: 'El stock no puede ser negativo' })
    stock: number;

    @Column({ default: 0 })
    @IsNumber({}, { message: 'El stock mínimo debe ser un número' })
    @Min(0, { message: 'El stock mínimo no puede ser negativo' })
    stock_minimo: number;

    @Column({ type: 'jsonb', nullable: true })
    @IsOptional()
    especificaciones: Record<string, any>;

    @Column({ nullable: true })
    @IsOptional()
    url_imagen: string; // compatibilidad: imagen principal

    @OneToMany(() => ProductoImagen, (img) => img.producto, { cascade: true })
    imagenes?: ProductoImagen[];

    @Column({ default: true })
    activo: boolean;

    @CreateDateColumn()
    fecha_creacion: Date;

    @UpdateDateColumn()
    fecha_actualizacion: Date;

    // Métodos de utilidad
    getIdentificador(): string {
        return `${this.codigo} - ${this.nombre}`;
    }

    getDescripcionCompleta(): string {
        const partes = [
            this.nombre,
            this.marca?.nombre,
            this.modelo,
            this.categoria?.nombre
        ];
        return partes.filter(Boolean).join(' | ');
    }

    tieneStockCritico(): boolean {
        return this.stock <= this.stock_minimo;
    }

    calcularMargenGanancia(): number {
        if (this.precio_costo === 0) return 0;
        return ((this.precio_venta - this.precio_costo) / this.precio_costo) * 100;
    }
}