import { Request, Response } from 'express';
import { AppDataSource } from '../config/database';
import { Usuario } from '../entities/usuario.entity';
import * as bcrypt from 'bcrypt';
import jwt from 'jsonwebtoken';
import { Repository } from 'typeorm';

interface LoginRequest {
  nombre_usuario: string;
  clave: string;
}

interface TokenPayload {
  id: number;
  nombre_usuario: string;
  id_rol: number;
}

export class AuthController {
  private usuarioRepository: Repository<Usuario>;

  constructor() {
    this.usuarioRepository = AppDataSource.getRepository(Usuario);
  }

  async login(req: Request, res: Response): Promise<void> {
    try {
      console.log('Request body:', req.body);
      const { nombre_usuario, clave } = req.body as LoginRequest;
      
      console.log('Intento de login para usuario:', nombre_usuario);

      // Validar entrada
      if (!nombre_usuario || !clave) {
        console.log('Error: Faltan campos requeridos');
        res.status(400).json({
          message: 'Usuario y contraseña son requeridos'
        });
        return;
      }

      // Buscar usuario
      console.log('Buscando usuario en la base de datos...');
      const usuario = await this.usuarioRepository.findOne({
        where: { nombre_usuario, activo: true }
      });

      if (!usuario) {
        console.log('Error: Usuario no encontrado');
        res.status(401).json({
          message: 'Credenciales inválidas'
        });
        return;
      }
      
      console.log('Usuario encontrado:', { id: usuario.id, nombre_usuario: usuario.nombre_usuario });

      // Verificar contraseña
      console.log('Verificando contraseña...');
      console.log('Hash almacenado:', usuario.clave_hash);
      console.log('Contraseña recibida:', clave);
      const claveValida = await bcrypt.compare(clave, usuario.clave_hash);
      console.log('¿Contraseña válida?:', claveValida);
      
      if (!claveValida) {
        console.log('Error: Contraseña inválida');
        res.status(401).json({
          message: 'Credenciales inválidas'
        });
        return;
      }
      
      console.log('Contraseña verificada correctamente');

      // Generar token
      console.log('Generando token JWT...');
      const payload: TokenPayload = {
        id: usuario.id,
        nombre_usuario: usuario.nombre_usuario,
        id_rol: usuario.id_rol
      };
      
      const token = jwt.sign(
        payload,
        process.env.JWT_SECRET ?? 'default_secret',
        {
          expiresIn: process.env.JWT_EXPIRES_IN ?? '1d',
          algorithm: 'HS256'
        } as jwt.SignOptions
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
      // Use a proper logger in production
      if (process.env.NODE_ENV === 'development') {
        console.error('Error en login:', error);
      }
      
      res.status(500).json({
        message: 'Error al iniciar sesión'
      });
    }
  }
}