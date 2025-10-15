import dotenv from 'dotenv';
import { join } from 'path';

// Cargar .env desde la raíz del backend de forma explícita
dotenv.config({ path: join(__dirname, '../../.env') });

export const config = {
  PORT: process.env.PORT || 3001,
  JWT_SECRET: process.env.JWT_SECRET || 'your-secret-key',
  DB_HOST: process.env.DB_HOST || '192.168.100.100',
  DB_PORT: parseInt(process.env.DB_PORT || '5432'),
  DB_USERNAME: process.env.DB_USERNAME || 'agrodb',
  DB_PASSWORD: process.env.DB_PASSWORD || 'Kdmf8394A..',
  DB_DATABASE: process.env.DB_DATABASE || 'agronor',
}