import 'reflect-metadata';
import 'dotenv/config';
import express, { Request, Response, NextFunction } from 'express';
import path from 'path';
import cors from 'cors';
import { AppDataSource } from './config/database';
import authRoutes from './routes/auth.routes';
import usuarioRoutes from './routes/usuario.routes';
import productoRoutes from './routes/producto.routes';
import clienteRoutes from './routes/cliente.routes';
import roleRoutes from './routes/role.routes';
import catalogoRoutes from './routes/catalogo.routes';
import localidadRoutes from './routes/localidad.routes';
import barrioRoutes from './routes/barrio.routes';
import stockRoutes from './routes/stock.routes';
import proveedorRoutes from './routes/proveedor.routes';
import pedidoRoutes from './routes/pedido.routes';
import presupuestoRoutes from './routes/presupuesto.routes';
import cobranzaRoutes from './routes/cobranza.routes';
import dashboardRoutes from './routes/dashboard.routes';

const app = express();

// Middlewares
app.use(cors());
app.use(express.json());
// Servir archivos estáticos subidos
app.use('/uploads', express.static(path.join(__dirname, '../uploads')));

// Error handling middleware
app.use((err: Error, _req: Request, res: Response, _next: NextFunction) => {
  console.error(err.stack);
  res.status(500).json({
    message: 'Ha ocurrido un error interno en el servidor'
  });
});

// Health check endpoint
app.get('/health', (_req: Request, res: Response) => {
  res.json({ status: 'OK' });
});

// Routes
app.use('/api/auth', authRoutes);
app.use('/api/dashboard', dashboardRoutes);
app.use('/api/usuarios', usuarioRoutes);
app.use('/api/productos', productoRoutes);
app.use('/api/clientes', clienteRoutes);
app.use('/api/roles', roleRoutes);
// Catálogos y ABMs auxiliares
app.use('/api/catalogo', catalogoRoutes);
app.use('/api/localidades', localidadRoutes);
app.use('/api/barrios', barrioRoutes);
app.use('/api/stock', stockRoutes);
app.use('/api/proveedores', proveedorRoutes);
app.use('/api/pedidos', pedidoRoutes);
app.use('/api/presupuestos', presupuestoRoutes);
app.use('/api/cobranzas', cobranzaRoutes);

const PORT = process.env.PORT || 3000;

const startServer = async () => {
  try {
    await AppDataSource.initialize();
    console.log('✅ Base de datos conectada correctamente');

    app.listen(PORT, () => {
      console.log(`🚀 Servidor corriendo en el puerto ${PORT}`);
    });
  } catch (error) {
    console.error('❌ Error al iniciar el servidor:', error);
    process.exit(1);
  }
};

startServer();