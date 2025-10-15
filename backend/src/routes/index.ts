import { Router } from 'express';
import usuarioRoutes from './usuario.routes';
import roleRoutes from './role.routes';
import authRoutes from './auth.routes';
import clienteRoutes from './cliente.routes';
import catalogoRoutes from './catalogo.routes';
import localidadRoutes from './localidad.routes';
import barrioRoutes from './barrio.routes';
import proveedorRoutes from './proveedor.routes';
import dashboardRoutes from './dashboard.routes';

const router = Router();

// Rutas de autenticación
router.use('/auth', authRoutes);

// Rutas de dashboard
router.use('/dashboard', dashboardRoutes);

// Rutas de usuarios
router.use('/usuarios', usuarioRoutes);

// Rutas de roles
router.use('/roles', roleRoutes);

// Rutas de clientes
router.use('/clientes', clienteRoutes);

// Rutas de catálogos (paises, provincias, localidades, barrios)
router.use('/catalogo', catalogoRoutes);

// Rutas de ABM Localidades y Barrios
router.use('/localidades', localidadRoutes);
router.use('/barrios', barrioRoutes);
// Rutas de proveedores
router.use('/proveedores', proveedorRoutes);

export default router;