import { Request, Response, NextFunction } from 'express';
import jwt from 'jsonwebtoken';

interface TokenPayload {
    id: number;
    nombre: string;
    email: string;
    rol: string;
}

export const verificarToken = (req: Request, res: Response, next: NextFunction): void | Response => {
    try {
        const token = req.headers.authorization?.split(' ')[1];

        if (!token) {
            return res.status(401).json({ message: 'No se proporcionó token de autenticación' });
        }

        const secretKey = process.env.JWT_SECRET || 'tu_clave_secreta';
        const decoded = jwt.verify(token, secretKey) as TokenPayload;

        // Agregar información del usuario decodificada a la request
        req.user = decoded;

        next();
    } catch (error) {
        if (error instanceof jwt.JsonWebTokenError) {
            return res.status(401).json({ message: 'Token inválido' });
        }
        return res.status(500).json({ message: 'Error al verificar el token' });
    }
};

// Augmentar el tipo Request de Express para incluir el usuario
declare global {
    namespace Express {
        interface Request {
            user?: TokenPayload;
        }
    }
}