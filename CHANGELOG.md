# Changelog

Todos los cambios notables en este proyecto serán documentados en este archivo.

El formato está basado en [Keep a Changelog](https://keepachangelog.com/es-ES/1.0.0/),
y este proyecto adhiere a [Semantic Versioning](https://semver.org/lang/es/).

## [1.0.0] - 2025-10-13

### ✨ Agregado

#### Dashboard
- Dashboard analítico con métricas en tiempo real
- Gráficos de ventas por mes (últimos 6 meses)
- Gráfico de tendencia de ventas (últimos 30 días)
- Gráfico de pedidos por estado (pie chart)
- Top 5 productos más vendidos
- Top 5 clientes con mayor facturación
- Alertas de stock bajo y crítico
- Actividad reciente de pedidos y presupuestos

#### Gestión de Clientes
- CRUD completo de clientes
- Campo de condición frente al IVA (Responsable Inscripto, Monotributista, etc.)
- Direcciones estructuradas (calle, número, piso, depto, barrio, localidad, provincia)
- Autocompletado con filtro para barrios (no texto libre)
- Validación de CUIT/CUIL con formato
- Tipos de documento configurables
- Filtros avanzados por estado, provincia, localidad

#### Gestión de Productos
- CRUD completo de productos
- Código de producto no editable en modo edición
- Código autogenerado en formato PRD-XXXXXX
- Control de stock con alertas
- Categorías y marcas
- Unidades de medida
- Precios de costo y venta
- Imágenes de productos

#### Gestión de Pedidos
- Crear y editar pedidos
- Estados: pendiente, confirmado, en_preparacion, listo, entregado, cancelado
- Descuento automático de stock al confirmar pedido
- Reserva de stock con movimientos automáticos
- Generación de PDF profesional
- Conversión de presupuesto a pedido

#### Gestión de Presupuestos
- Crear y editar presupuestos
- Estados: borrador, enviado, aceptado, rechazado, vencido
- Generación de PDF profesional
- Conversión a pedido con un click
- Validez configurable

#### Sistema de Cobranzas
- Gestión de cobranzas por pedido
- Detección automática de cobranzas vencidas
- Sistema de recargos por demora configurable
- Registro de pagos múltiples por cobranza
- Fecha de pago automática (fecha actual del servidor)
- Múltiples métodos de pago (efectivo, transferencia, tarjetas, cheque)
- Estados: pendiente, parcial, completado
- Historial completo de pagos
- Alertas de vencimientos próximos (2 días)

#### Control de Stock
- Movimientos de stock: ENTRADA, SALIDA, AJUSTE
- Registro automático al confirmar pedidos
- Historial completo de movimientos
- Stock anterior y nuevo registrado
- Motivo y referencia por movimiento
- Validación de stock disponible

#### Autenticación y Seguridad
- Login con JWT
- Middleware de autenticación
- Encriptación de contraseñas con bcrypt
- Protección de rutas

#### Catálogos de Argentina
- 24 provincias argentinas
- Departamentos/Localidades por provincia
- Barrios por localidad
- Códigos postales
- Tipos de documento (DNI, CUIL, CUIT, etc.)

### 🔧 Técnico
- Backend con Node.js + Express + TypeScript
- Frontend con React + TypeScript + Material-UI
- Base de datos PostgreSQL con TypeORM
- Validación con class-validator
- Sistema de backup de base de datos
- Scripts de migración y seed
- API RESTful completa
- Cliente HTTP con Axios
- Generación de PDFs con jsPDF + html2canvas
- Gráficos con Recharts

### 📚 Documentación
- README.md completo con instrucciones
- CONTRIBUTING.md con guías de contribución
- Archivo .env.example para configuración
- Comentarios en código
- JSDoc en funciones principales

### 🐛 Corregido
- Error 404 en rutas del dashboard
- Error 500 por import incorrecto de AppDataSource
- Problemas de zona horaria en fechas
- Validación de stock en movimientos
- Cálculo de subtotales en pedidos

### 🔄 Cambiado
- Fecha de pago en cobranzas ahora es automática
- Código de producto no editable en modo edición
- Barrios ahora son selección con filtro, no texto libre
- Stock se descuenta automáticamente al confirmar pedido

## [0.1.0] - 2025-09-15

### Agregado
- Estructura inicial del proyecto
- Configuración de TypeScript
- Configuración de base de datos
- Entidades básicas

---

## Tipos de Cambios

- **✨ Agregado**: Para nuevas funcionalidades
- **🔄 Cambiado**: Para cambios en funcionalidades existentes
- **❌ Deprecado**: Para funcionalidades que serán removidas
- **🗑️ Removido**: Para funcionalidades removidas
- **🐛 Corregido**: Para corrección de bugs
- **🔒 Seguridad**: Para correcciones de vulnerabilidades
- **🔧 Técnico**: Para cambios técnicos sin impacto en usuario
- **📚 Documentación**: Para cambios en documentación
