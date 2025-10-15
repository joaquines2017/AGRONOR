# Dashboard - Sistema AgroNor

## Descripción

Dashboard moderno e interactivo que muestra métricas clave y estadísticas del negocio en tiempo real.

## Características

### 📊 Métricas Principales
- **Ventas del Mes**: Total de ventas y cantidad de pedidos del mes actual
- **Ventas del Año**: Acumulado anual de ventas
- **Total de Clientes**: Cantidad de clientes registrados
- **Total de Productos**: Inventario total con alertas de stock bajo

### 📈 Gráficos y Visualizaciones
1. **Ventas por Mes**: Gráfico de barras con los últimos 6 meses
2. **Pedidos por Estado**: Gráfico circular mostrando distribución de estados (Pendiente, En Proceso, Entregado, Cancelado)
3. **Tendencia de Ventas**: Gráfico de líneas con ventas diarias de los últimos 30 días

### 🏆 Rankings
- **Top 5 Productos Más Vendidos**: Lista con cantidad vendida y total en pesos
- **Top 5 Clientes del Mes**: Clientes con mayor volumen de compra

### 📋 Actividad Reciente
- **Últimos 10 Pedidos**: Con número, cliente, fecha, total y estado
- **Últimos 10 Presupuestos**: Con número, cliente, fecha, total y estado

### ⚠️ Alertas
- **Presupuestos Pendientes**: Contador de presupuestos que requieren atención
- **Pedidos en Proceso**: Pedidos actualmente en preparación
- **Stock Bajo**: Productos con menos de 10 unidades

## Tecnologías Utilizadas

### Frontend
- **React 18** + **TypeScript**
- **Material-UI (MUI)**: Componentes y diseño
- **Recharts**: Librería de gráficos responsive
- **Axios**: Llamadas HTTP

### Backend
- **Node.js** + **Express** + **TypeScript**
- **TypeORM**: ORM para consultas a la base de datos
- **PostgreSQL**: Base de datos

## Estructura de Archivos

```
frontend/src/features/dashboard/
├── components/
│   └── Dashboard.tsx          # Componente principal del dashboard
├── services/
│   └── dashboardService.ts    # Servicio para consumir APIs
└── index.ts                   # Exportaciones

backend/src/
├── services/
│   └── dashboardService.ts    # Lógica de negocio y consultas
├── controllers/
│   └── dashboardController.ts # Controladores de rutas
└── routes/
    └── dashboard.routes.ts    # Definición de endpoints
```

## Endpoints API

### GET /api/dashboard/estadisticas
Obtiene todas las estadísticas y métricas del dashboard.

**Respuesta:**
```json
{
  "totales": {
    "productos": 150,
    "clientes": 85,
    "pedidos": 320,
    "presupuestos": 45,
    "ventasMes": 450000.50,
    "ventasAnio": 5250000.00,
    "pedidosMes": 28,
    "presupuestosPendientes": 12,
    "productosStockBajo": 8
  },
  "pedidosPorEstado": {
    "pendientes": 5,
    "enProceso": 12,
    "entregados": 280,
    "cancelados": 23
  },
  "ventasUltimos30Dias": [
    { "fecha": "2025-10-01", "total": 15000.00 },
    ...
  ],
  "ventasPorMes": [
    { "mes": "may. 2025", "ventas": 75000.00, "pedidos": 22 },
    ...
  ],
  "topProductos": [
    {
      "id": 1,
      "codigo": "PRD-000001",
      "nombre": "Fertilizante NPK",
      "cantidad": 50,
      "total": 125000.00
    },
    ...
  ],
  "topClientes": [
    {
      "id": 1,
      "nombre": "Agropecuaria del Sur S.A.",
      "totalCompras": 85000.00,
      "cantidadPedidos": 8
    },
    ...
  ]
}
```

### GET /api/dashboard/actividad
Obtiene la actividad reciente (últimos pedidos y presupuestos).

**Respuesta:**
```json
{
  "pedidos": [
    {
      "id": 150,
      "numero": "PED-2025-0150",
      "fecha": "2025-10-12",
      "cliente": "Juan Pérez",
      "total": 12500.00,
      "estado": "entregado"
    },
    ...
  ],
  "presupuestos": [
    {
      "id": 45,
      "numero": "PRES-2025-0045",
      "fecha": "2025-10-11",
      "cliente": "María González",
      "total": 8500.00,
      "estado": "pendiente"
    },
    ...
  ]
}
```

## Diseño y UX

### Características de Diseño
- **Responsive**: Se adapta a diferentes tamaños de pantalla
- **Tarjetas Interactivas**: Efectos hover con elevación y sombras
- **Gradientes de Color**: Fondos sutiles para cada métrica
- **Iconos Descriptivos**: Material Design Icons para cada sección
- **Paleta de Colores**: Código de colores consistente
  - Verde (#10b981): Ventas y éxitos
  - Azul (#3b82f6): Tendencias y análisis
  - Púrpura (#8b5cf6): Clientes
  - Naranja (#f59e0b): Productos
  - Rojo (#ef4444): Alertas
  - Rosa (#ec4899): Presupuestos

### Animaciones
- Transiciones suaves al hacer hover
- Elevación de tarjetas en interacción
- Loading spinners durante carga de datos

## Uso

1. Acceder a la ruta principal `/` estando autenticado
2. El dashboard se carga automáticamente con datos en tiempo real
3. Los gráficos son interactivos (hover para ver detalles)
4. Las métricas se actualizan cada vez que se accede a la página

## Permisos

El acceso al dashboard requiere:
- Usuario autenticado (middleware `auth`)
- Permisos configurados en el rol del usuario

## Futuras Mejoras

- [ ] Auto-refresh de datos cada X minutos
- [ ] Filtros por rango de fechas personalizados
- [ ] Exportación de reportes a PDF
- [ ] Comparativas mes vs mes anterior
- [ ] Predicciones y proyecciones con IA
- [ ] Notificaciones push para alertas críticas
- [ ] Dashboard personalizable por usuario
- [ ] Más opciones de gráficos (área, radar, etc.)
