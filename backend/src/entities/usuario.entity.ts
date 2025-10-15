import { Entity, PrimaryGeneratedColumn, Column, CreateDateColumn, UpdateDateColumn, ManyToOne, JoinColumn, BeforeInsert, BeforeUpdate } from 'typeorm';
import { IsNotEmpty, IsEmail, MinLength, MaxLength, Matches } from 'class-validator';
import { Rol } from './rol.entity';
import * as bcrypt from 'bcryptjs';

@Entity('usuarios')
export class Usuario {
    @PrimaryGeneratedColumn()
    id: number;

    @Column({ length: 50, unique: true })
    @IsNotEmpty({ message: 'El nombre de usuario es requerido' })
    @MinLength(4, { message: 'El nombre de usuario debe tener al menos 4 caracteres' })
    @MaxLength(50, { message: 'El nombre de usuario no puede exceder los 50 caracteres' })
    @Matches(/^[a-zA-Z0-9._-]+$/, { message: 'El nombre de usuario solo puede contener letras, números, puntos, guiones y guiones bajos' })
    nombre_usuario: string;

    @Column({ length: 100, unique: true })
    @IsNotEmpty({ message: 'El correo electrónico es requerido' })
    @IsEmail({}, { message: 'El correo electrónico no es válido' })
    correo: string;

    @Column({ length: 255 })
    @IsNotEmpty({ message: 'La contraseña es requerida' })
    @MinLength(8, { message: 'La contraseña debe tener al menos 8 caracteres' })
    @Matches(
        /^(?=.*[a-z])(?=.*[A-Z])(?=.*\d)(?=.*[@$!%*?&])[A-Za-z\d@$!%*?&]/,
        { message: 'La contraseña debe contener al menos una letra mayúscula, una minúscula, un número y un carácter especial' }
    )
    clave_hash: string;

    @Column({ length: 50 })
    @IsNotEmpty({ message: 'Los nombres son requeridos' })
    @MaxLength(50, { message: 'Los nombres no pueden exceder los 50 caracteres' })
    nombres: string;

    @Column({ length: 50 })
    @IsNotEmpty({ message: 'Los apellidos son requeridos' })
    @MaxLength(50, { message: 'Los apellidos no pueden exceder los 50 caracteres' })
    apellidos: string;

    @Column()
    @IsNotEmpty({ message: 'El rol es requerido' })
    id_rol: number;

    @ManyToOne(() => Rol)
    @JoinColumn({ name: 'id_rol' })
    rol: Rol;

    @Column({ default: true })
    activo: boolean;

    @CreateDateColumn()
    fecha_creacion: Date;

    @UpdateDateColumn()
    fecha_actualizacion: Date;

    @BeforeInsert()
    @BeforeUpdate()
    async hashClave() {
        if (this.clave_hash && this.clave_hash.length < 60) {
            const salt = await bcrypt.genSalt();
            this.clave_hash = await bcrypt.hash(this.clave_hash, salt);
        }
    }

    // Métodos de utilidad
    getNombreCompleto(): string {
        return `${this.nombres} ${this.apellidos}`;
    }

    async validarClave(clave: string): Promise<boolean> {
        return bcrypt.compare(clave, this.clave_hash);
    }
}