import { Entity, PrimaryGeneratedColumn, Column, CreateDateColumn, UpdateDateColumn, ManyToOne, JoinColumn } from 'typeorm';
import { IsNotEmpty, IsEmail, IsOptional, MaxLength } from 'class-validator';
import { TipoDocumento } from './tipo-documento.entity';
import { Pais } from './pais.entity';
import { Provincia } from './provincia.entity';
import { Localidad } from './localidad.entity';
import { Barrio } from './barrio.entity';

@Entity('clientes')
export class Cliente {
    @PrimaryGeneratedColumn()
    id: number;

    @Column({ length: 100, nullable: true })
    @IsOptional()
    @MaxLength(100, { message: 'La razón social no puede exceder los 100 caracteres' })
    razon_social: string;

    @Column()
    @IsNotEmpty({ message: 'El tipo de documento es requerido' })
    id_tipo_documento: number;

    @ManyToOne(() => TipoDocumento)
    @JoinColumn({ name: 'id_tipo_documento' })
    tipo_documento: TipoDocumento;

    @Column({ length: 20 })
    @IsNotEmpty({ message: 'El número de documento es requerido' })
    numero_documento: string;

    @Column({ length: 50, nullable: true })
    @IsOptional()
    @MaxLength(50, { message: 'Los nombres no pueden exceder los 50 caracteres' })
    nombres: string;

    @Column({ length: 50, nullable: true })
    @IsOptional()
    @MaxLength(50, { message: 'Los apellidos no pueden exceder los 50 caracteres' })
    apellidos: string;

    @Column({ length: 100, nullable: true })
    @IsOptional()
    @IsEmail({}, { message: 'El correo electrónico no es válido' })
    correo: string;

    @Column({ length: 20, nullable: true })
    telefono: string;

    @Column({ length: 13, nullable: true, unique: true })
    @IsOptional()
    @MaxLength(13, { message: 'El CUIT/CUIL no puede exceder los 13 caracteres (XX-XXXXXXXX-X)' })
    cuit_cuil: string;

    @Column({ length: 30, nullable: true })
    @IsOptional()
    condicion_iva: string; // 'Responsable Inscripto', 'Monotributista', 'Exento', 'Consumidor Final', etc.

    @Column()
    @IsNotEmpty({ message: 'El país es requerido' })
    id_pais: number;

    @ManyToOne(() => Pais)
    @JoinColumn({ name: 'id_pais' })
    pais: Pais;

    @Column()
    @IsNotEmpty({ message: 'La provincia es requerida' })
    id_provincia: number;

    @ManyToOne(() => Provincia)
    @JoinColumn({ name: 'id_provincia' })
    provincia: Provincia;

    @Column()
    @IsNotEmpty({ message: 'La localidad es requerida' })
    id_localidad: number;

    @ManyToOne(() => Localidad)
    @JoinColumn({ name: 'id_localidad' })
    localidad: Localidad;

    @Column({ nullable: true })
    id_barrio: number;

    @ManyToOne(() => Barrio)
    @JoinColumn({ name: 'id_barrio' })
    barrio: Barrio;

    @Column('text', { nullable: true })
    direccion: string; // Línea libre (lo construiremos desde calle/número si no se envía)

    // Domicilio estructurado (opcionales)
    @Column({ length: 120, nullable: true })
    calle: string;

    @Column({ length: 20, nullable: true })
    numero: string;

    @Column({ length: 20, nullable: true })
    piso: string;

    @Column({ length: 20, nullable: true })
    depto: string;

    @Column({ length: 160, nullable: true })
    entre_calles: string;

    @Column({ type: 'text', nullable: true })
    referencia: string;

    // Permitir barrio libre en texto cuando no exista en catálogo
    @Column({ length: 120, nullable: true })
    barrio_texto: string;

    @Column({ length: 10, nullable: true })
    codigo_postal: string;

    // Tipo de domicilio: 'personal' o 'comercial'
    @Column({ length: 20, nullable: true })
    tipo_domicilio: string;

    @Column({ type: 'decimal', precision: 10, scale: 7, nullable: true })
    latitud: number | null;

    @Column({ type: 'decimal', precision: 10, scale: 7, nullable: true })
    longitud: number | null;

    @Column({ type: 'decimal', precision: 12, scale: 2, default: 0 })
    limite_credito: number;

    @Column({ default: true })
    activo: boolean;

    @CreateDateColumn()
    fecha_creacion: Date;

    @UpdateDateColumn()
    fecha_actualizacion: Date;

    // Métodos de utilidad
    getNombreCompleto(): string {
        if (this.razon_social) return this.razon_social;
        return `${this.nombres} ${this.apellidos}`.trim();
    }

    getDireccionCompleta(): string {
        const linea = this.calle ? `${this.calle} ${this.numero ?? ''}`.trim() : this.direccion;
        const partes = [
            linea,
            this.piso && this.depto ? `Piso ${this.piso} Depto ${this.depto}` : this.piso ? `Piso ${this.piso}` : this.depto ? `Depto ${this.depto}` : '',
            this.barrio?.nombre,
            this.localidad?.nombre,
            this.provincia?.nombre,
            this.pais?.nombre,
            this.codigo_postal
        ];
        return partes.filter(Boolean).join(', ');
    }

    getDireccionCorta(): string {
        const linea = this.calle ? `${this.calle} ${this.numero ?? ''}`.trim() : this.direccion;
        const partes = [
            linea,
            this.localidad?.nombre,
            this.provincia?.nombre,
        ];
        return partes.filter(Boolean).join(', ');
    }
}