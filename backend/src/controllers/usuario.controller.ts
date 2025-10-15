import { Request, Response } from 'express';
import { validate } from 'class-validator';
import { plainToClass } from 'class-transformer';
import jwt from 'jsonwebtoken';
import { CreateUsuarioDto, UpdateUsuarioDto } from '../dtos/usuario.dto';
import { UsuarioService } from '../services/usuario.service';

export class UsuarioController {
    private usuarioService: UsuarioService;

    constructor() {
        this.usuarioService = new UsuarioService();
    }

    async login(req: Request, res: Response): Promise<void> {
        try {
            const { nombre_usuario, clave } = req.body;

            if (!nombre_usuario || !clave) {
                res.status(400).json({ message: 'Se requiere nombre de usuario y contraseña' });
                return;
            }

            const usuario = await this.usuarioService.validarCredenciales(nombre_usuario, clave);

            if (!usuario) {
                res.status(401).json({ message: 'Credenciales inválidas' });
                return;
            }

            // Generar token JWT
            const token = jwt.sign(
                {
                    id: usuario.id,
                    nombre_usuario: usuario.nombre_usuario,
                    id_rol: usuario.id_rol
                },
                process.env.JWT_SECRET || 'default_secret',
                { expiresIn: process.env.JWT_EXPIRES_IN || '1d' } as jwt.SignOptions
            );

            res.json({
                token,
                usuario: {
                    id: usuario.id,
                    nombre_usuario: usuario.nombre_usuario,
                    nombres: usuario.nombres,
                    apellidos: usuario.apellidos,
                    correo: usuario.correo,
                    id_rol: usuario.id_rol
                }
            });
        } catch (error) {
            res.status(500).json({ message: 'Error al iniciar sesión' });
        }
    }

    async crear(req: Request, res: Response): Promise<void> {
        try {
            const createUsuarioDto = plainToClass(CreateUsuarioDto, req.body);
            const errores = await validate(createUsuarioDto);

            if (errores.length > 0) {
                res.status(400).json({ errores: errores.map(error => error.constraints) });
                return;
            }

            const usuario = await this.usuarioService.crear(createUsuarioDto);
            res.status(201).json(usuario);
        } catch (error) {
            if (error.message.includes('Ya existe')) {
                res.status(409).json({ message: error.message });
                return;
            }
            res.status(500).json({ message: 'Error al crear el usuario' });
        }
    }

    async obtenerTodos(_req: Request, res: Response): Promise<void> {
        try {
            const usuarios = await this.usuarioService.encontrarTodos();
            res.json(usuarios);
        } catch (error) {
            res.status(500).json({ message: 'Error al obtener los usuarios' });
        }
    }

    async obtenerPorId(req: Request, res: Response): Promise<void> {
        try {
            const id = parseInt(req.params.id);
            const usuario = await this.usuarioService.encontrarPorId(id);
            res.json(usuario);
        } catch (error) {
            if (error.message === 'Usuario no encontrado') {
                res.status(404).json({ message: error.message });
                return;
            }
            res.status(500).json({ message: 'Error al obtener el usuario' });
        }
    }

    async actualizar(req: Request, res: Response): Promise<void> {
        try {
            const id = parseInt(req.params.id);
            const updateUsuarioDto = plainToClass(UpdateUsuarioDto, req.body);
            const errores = await validate(updateUsuarioDto);

            if (errores.length > 0) {
                res.status(400).json({ errores: errores.map(error => error.constraints) });
                return;
            }

            const usuario = await this.usuarioService.actualizar(id, updateUsuarioDto);
            res.json(usuario);
        } catch (error) {
            if (error.message === 'Usuario no encontrado') {
                res.status(404).json({ message: error.message });
                return;
            }
            if (error.message.includes('Ya existe')) {
                res.status(409).json({ message: error.message });
                return;
            }
            res.status(500).json({ message: 'Error al actualizar el usuario' });
        }
    }

    async eliminar(req: Request, res: Response): Promise<void> {
        try {
            const id = parseInt(req.params.id);
            await this.usuarioService.eliminar(id);
            res.status(204).send();
        } catch (error) {
            if (error.message === 'Usuario no encontrado') {
                res.status(404).json({ message: error.message });
                return;
            }
            res.status(500).json({ message: 'Error al eliminar el usuario' });
        }
    }
}