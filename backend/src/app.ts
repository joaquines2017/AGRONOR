import express from 'express';
import cors from 'cors';
import morgan from 'morgan';
import { AppDataSource } from './config/database';
import routes from './routes';

const app = express();

// Middlewares
app.use(cors());
app.use(morgan('dev'));
app.use(express.json());

// Rutas
app.use('/api', routes);

// Inicializar base de datos
AppDataSource.initialize()
    .then(() => {
        console.log('✅ Base de datos conectada');
        const PORT = 3001;
        app.listen(PORT, '0.0.0.0', () => {
            console.log(`🚀 Servidor corriendo en puerto ${PORT}`);
        });
    })
    .catch((error) => {
        console.error('Error al iniciar el servidor:', error);
    });

export default app;