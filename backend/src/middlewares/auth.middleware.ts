import { Request, Response, NextFunction } from 'express';
import jwt from 'jsonwebtoken';

export interface UserPayload {
  id: number;
  nombre_usuario: string;
  id_rol: number;
}

export interface AuthRequest extends Request {
  usuario?: UserPayload;
}

export const auth = (req: AuthRequest, res: Response, next: NextFunction): void => {
  try {
    const authHeader = req.headers.authorization;
    const token = authHeader?.startsWith('Bearer ') ? authHeader.substring(7) : null;

    if (!token) {
      res.status(401).json({ message: 'No se proporcionó token de autenticación' });
      return;
    }

    try {
      const decoded = jwt.verify(token, process.env.JWT_SECRET || 'default_secret') as UserPayload;
      req.usuario = decoded;
      next();
    } catch (jwtError) {
      res.status(401).json({ message: 'Token inválido' });
    }
  } catch (error) {
    res.status(500).json({ message: 'Error en la autenticación' });
  }
};