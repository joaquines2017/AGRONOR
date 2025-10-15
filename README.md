# 🌾 Sistema AgroNor

Sistema de gestión integral para empresa agrícola desarrollado con React + TypeScript + Node.js + PostgreSQL.

## 📋 Descripción

Sistema completo de gestión empresarial que incluye:
- **Gestión de Clientes** con direcciones estructuradas y condición IVA
- **Gestión de Productos** con stock y movimientos
- **Gestión de Proveedores**
- **Pedidos y Presupuestos**
- **Control de Stock** con reservas automáticas
- **Cobranzas** con vencimientos y recargos
- **Dashboard** con métricas y estadísticas en tiempo real

## 🚀 Tecnologías Utilizadas

### Backend
- **Node.js** 18+
- **TypeScript** 5.x
- **Express** - Framework web
- **TypeORM** - ORM para PostgreSQL
- **PostgreSQL** 14+ - Base de datos
- **JWT** - Autenticación
- **bcrypt** - Encriptación de contraseñas
- **class-validator** - Validación de datos

### Frontend
- **React** 18+
- **TypeScript** 5.x
- **Material-UI (MUI)** - Componentes UI
- **React Router** - Navegación
- **Axios** - Cliente HTTP
- **Recharts** - Gráficos y visualizaciones
- **jsPDF + html2canvas** - Generación de PDFs

## 📦 Instalación

### Prerrequisitos
- Node.js 18 o superior
- PostgreSQL 14 o superior
- npm o yarn

### 1. Clonar el repositorio
```bash
git clone https://github.com/tu-usuario/Sistema-AgroNor.git
cd Sistema-AgroNor
```

### 2. Configurar la base de datos

#### Crear la base de datos
```sql
CREATE DATABASE agronor_db;
CREATE USER agronor_user WITH PASSWORD 'tu_password';
GRANT ALL PRIVILEGES ON DATABASE agronor_db TO agronor_user;
```

### 3. Configurar el Backend

```bash
cd backend
npm install
```

Crear archivo `.env` en la carpeta `backend/`:
```env
# Base de datos
DB_HOST=localhost
DB_PORT=5432
DB_NAME=agronor_db
DB_USER=agronor_user
DB_PASSWORD=tu_password

# JWT
JWT_SECRET=tu_clave_secreta_muy_segura_aqui

# Servidor
PORT=3001
NODE_ENV=development
```

Ejecutar migraciones:
```bash
npm run migration:run
```

### 4. Configurar el Frontend

```bash
cd ../frontend
npm install
```

Crear archivo `.env` en la carpeta `frontend/`:
```env
VITE_API_URL=http://localhost:3001/api
```

## 🏃‍♂️ Ejecutar el Proyecto

### Modo Desarrollo

#### Backend
```bash
cd backend
npm run dev
```
El servidor estará corriendo en `http://localhost:3001`

#### Frontend
```bash
cd frontend
npm run dev
```
La aplicación estará disponible en `http://localhost:5173`

### Modo Producción

#### Backend
```bash
cd backend
npm run build
npm start
```

#### Frontend
```bash
cd frontend
npm run build
npm run preview
```

## 💾 Backup de Base de Datos

### Crear backup
```bash
cd backend
npm run backup
```
Los backups se guardan en `backend/backups/` con timestamp.

### Restaurar backup
```bash
cd backend
npm run backup:restore -- ruta/al/archivo/backup.sql
```

## 📁 Estructura del Proyecto

```
Sistema-AgroNor/
├── backend/
│   ├── src/
│   │   ├── config/          # Configuraciones
│   │   ├── controllers/     # Controladores HTTP
│   │   ├── entities/        # Entidades TypeORM
│   │   ├── services/        # Lógica de negocio
│   │   ├── routes/          # Rutas de la API
│   │   ├── dtos/            # Data Transfer Objects
│   │   └── middleware/      # Middlewares
│   ├── scripts/             # Scripts de utilidad
│   └── backups/             # Backups de BD (ignorado en git)
├── frontend/
│   ├── src/
│   │   ├── features/        # Módulos por funcionalidad
│   │   │   ├── clientes/
│   │   │   ├── productos/
│   │   │   ├── pedidos/
│   │   │   ├── cobranzas/
│   │   │   └── dashboard/
│   │   ├── components/      # Componentes compartidos
│   │   ├── services/        # Servicios API
│   │   └── App.tsx
│   └── public/
└── README.md
```

## 🔑 Características Principales

### 1. Dashboard Analítico
- Métricas de ventas mensuales y anuales
- Gráficos de tendencias (30 días)
- Top 5 productos y clientes
- Alertas de stock bajo
- Actividad reciente

### 2. Gestión de Clientes
- Datos completos con validación de CUIT/CUIL
- Direcciones estructuradas (calle, número, piso, depto, barrio, localidad, provincia)
- Condición frente al IVA
- Filtros avanzados por barrios

### 3. Control de Stock
- Movimientos automáticos (ENTRADA, SALIDA, AJUSTE)
- Reserva automática al confirmar pedidos
- Alertas de stock bajo/crítico
- Historial completo de movimientos

### 4. Cobranzas Inteligentes
- Detección automática de vencimientos
- Sistema de recargos por demora (configurable)
- Registro de pagos con fecha automática
- Múltiples métodos de pago

### 5. Generación de PDFs
- Presupuestos profesionales
- Pedidos con detalle
- Diseño personalizado con logo

## 🔐 Autenticación

El sistema utiliza JWT (JSON Web Tokens) para autenticación.

### Usuario por defecto
```
Email: admin@agronor.com
Password: admin123
```

⚠️ **Importante**: Cambiar las credenciales en producción.

## 🛠️ Scripts Disponibles

### Backend
```json
{
  "dev": "Ejecutar en modo desarrollo con hot-reload",
  "build": "Compilar TypeScript a JavaScript",
  "start": "Ejecutar servidor en producción",
  "migration:run": "Ejecutar migraciones pendientes",
  "migration:revert": "Revertir última migración",
  "backup": "Crear backup de la base de datos",
  "backup:restore": "Restaurar backup"
}
```

### Frontend
```json
{
  "dev": "Ejecutar en modo desarrollo",
  "build": "Compilar para producción",
  "preview": "Previsualizar build de producción",
  "lint": "Ejecutar ESLint"
}
```

## 📊 API Endpoints

### Autenticación
- `POST /api/auth/login` - Iniciar sesión
- `POST /api/auth/register` - Registrar usuario

### Clientes
- `GET /api/clientes` - Listar clientes
- `POST /api/clientes` - Crear cliente
- `GET /api/clientes/:id` - Obtener cliente
- `PATCH /api/clientes/:id` - Actualizar cliente
- `DELETE /api/clientes/:id` - Eliminar cliente

### Productos
- `GET /api/productos` - Listar productos
- `POST /api/productos` - Crear producto
- `GET /api/productos/:id` - Obtener producto
- `PATCH /api/productos/:id` - Actualizar producto
- `DELETE /api/productos/:id` - Eliminar producto

### Pedidos
- `GET /api/pedidos` - Listar pedidos
- `POST /api/pedidos` - Crear pedido
- `GET /api/pedidos/:id` - Obtener pedido
- `PATCH /api/pedidos/:id` - Actualizar pedido

### Cobranzas
- `GET /api/cobranzas` - Listar cobranzas
- `GET /api/cobranzas/vencidas/lista` - Listar vencidas
- `GET /api/cobranzas/:id` - Obtener cobranza
- `POST /api/cobranzas/:id/pagos` - Registrar pago
- `POST /api/cobranzas/:id/recargo` - Aplicar recargo
- `GET /api/cobranzas/:id/vencimiento` - Verificar vencimiento

### Dashboard
- `GET /api/dashboard/estadisticas` - Obtener estadísticas
- `GET /api/dashboard/actividad` - Actividad reciente

## 🤝 Contribuir

1. Fork el proyecto
2. Crear una rama para tu feature (`git checkout -b feature/AmazingFeature`)
3. Commit tus cambios (`git commit -m 'Add some AmazingFeature'`)
4. Push a la rama (`git push origin feature/AmazingFeature`)
5. Abrir un Pull Request

## 📝 Licencia

Este proyecto es privado y propietario de AgroNor.

## 👥 Autor

- **Sistema AgroNor Development Team**

## 📞 Contacto

Para consultas y soporte: soporte@agronor.com

---

**Versión**: 1.0.0  
**Última actualización**: Octubre 2025
