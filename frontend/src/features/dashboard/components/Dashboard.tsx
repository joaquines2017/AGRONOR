import { useEffect, useState } from 'react';
import {
  Box,
  Grid,
  Paper,
  Typography,
  Card,
  CardContent,
  Table,
  TableBody,
  TableCell,
  TableContainer,
  TableHead,
  TableRow,
  Chip,
  CircularProgress,
  Alert,
  useTheme,
  alpha
} from '@mui/material';
import {
  TrendingUp,
  People,
  ShoppingCart,
  Inventory,
  Warning,
  Assignment,
  AttachMoney,
  ShowChart
} from '@mui/icons-material';
import {
  LineChart,
  Line,
  BarChart,
  Bar,
  PieChart,
  Pie,
  Cell,
  XAxis,
  YAxis,
  CartesianGrid,
  Tooltip,
  Legend,
  ResponsiveContainer
} from 'recharts';
import { dashboardService, DashboardStats, ActividadReciente } from '../services/dashboardService';

const Dashboard = () => {
  const theme = useTheme();
  const [stats, setStats] = useState<DashboardStats | null>(null);
  const [actividad, setActividad] = useState<ActividadReciente | null>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    cargarDatos();
  }, []);

  const cargarDatos = async () => {
    try {
      setLoading(true);
      const [statsData, actividadData] = await Promise.all([
        dashboardService.obtenerEstadisticas(),
        dashboardService.obtenerActividadReciente()
      ]);
      setStats(statsData);
      setActividad(actividadData);
      setError(null);
    } catch (e) {
      setError('Error al cargar datos del dashboard');
      console.error(e);
    } finally {
      setLoading(false);
    }
  };

  const formatMoney = (n: number) =>
    new Intl.NumberFormat('es-AR', {
      style: 'currency',
      currency: 'ARS',
      minimumFractionDigits: 2
    }).format(n);

  const COLORS = ['#0088FE', '#00C49F', '#FFBB28', '#FF8042'];

  if (loading) {
    return (
      <Box sx={{ display: 'flex', justifyContent: 'center', alignItems: 'center', height: '80vh' }}>
        <CircularProgress size={60} />
      </Box>
    );
  }

  if (error || !stats) {
    return (
      <Box sx={{ p: 3 }}>
        <Alert severity="error">{error || 'No se pudieron cargar los datos'}</Alert>
      </Box>
    );
  }

  const pedidosEstadoData = [
    { name: 'Pendientes', value: stats.pedidosPorEstado.pendientes },
    { name: 'En Proceso', value: stats.pedidosPorEstado.enProceso },
    { name: 'Entregados', value: stats.pedidosPorEstado.entregados },
    { name: 'Cancelados', value: stats.pedidosPorEstado.cancelados }
  ];

  // Tarjeta de métrica reutilizable
  const MetricCard = ({
    title,
    value,
    icon: Icon,
    color,
    subtitle
  }: {
    title: string;
    value: string | number;
    icon: typeof TrendingUp;
    color: string;
    subtitle?: string;
  }) => (
    <Card
      elevation={0}
      sx={{
        height: '100%',
        background: `linear-gradient(135deg, ${alpha(color, 0.1)} 0%, ${alpha(color, 0.05)} 100%)`,
        border: `1px solid ${alpha(color, 0.2)}`,
        transition: 'all 0.3s ease',
        '&:hover': {
          transform: 'translateY(-4px)',
          boxShadow: `0 8px 24px ${alpha(color, 0.25)}`
        }
      }}
    >
      <CardContent>
        <Box sx={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start', mb: 2 }}>
          <Typography variant="body2" sx={{ color: 'text.secondary', fontWeight: 500 }}>
            {title}
          </Typography>
          <Box
            sx={{
              p: 1,
              borderRadius: 2,
              bgcolor: alpha(color, 0.1),
              display: 'flex',
              alignItems: 'center',
              justifyContent: 'center'
            }}
          >
            <Icon sx={{ color, fontSize: 24 }} />
          </Box>
        </Box>
        <Typography variant="h4" sx={{ fontWeight: 700, color, mb: 0.5 }}>
          {value}
        </Typography>
        {subtitle && (
          <Typography variant="caption" sx={{ color: 'text.secondary' }}>
            {subtitle}
          </Typography>
        )}
      </CardContent>
    </Card>
  );

  return (
    <Box sx={{ p: 3, bgcolor: '#f5f7fa', minHeight: '100vh' }}>
      {/* Header */}
      <Box sx={{ mb: 4 }}>
        <Typography variant="h4" sx={{ fontWeight: 700, color: 'text.primary', mb: 0.5 }}>
          Dashboard
        </Typography>
        <Typography variant="body1" sx={{ color: 'text.secondary' }}>
          Resumen general de tu negocio
        </Typography>
      </Box>

      {/* Métricas principales */}
      <Grid container spacing={3} sx={{ mb: 4 }}>
        <Grid item xs={12} sm={6} md={3}>
          <MetricCard
            title="Ventas del Mes"
            value={formatMoney(stats.totales.ventasMes)}
            icon={AttachMoney}
            color="#10b981"
            subtitle={`${stats.totales.pedidosMes} pedidos`}
          />
        </Grid>
        <Grid item xs={12} sm={6} md={3}>
          <MetricCard
            title="Ventas del Año"
            value={formatMoney(stats.totales.ventasAnio)}
            icon={TrendingUp}
            color="#3b82f6"
            subtitle="Acumulado anual"
          />
        </Grid>
        <Grid item xs={12} sm={6} md={3}>
          <MetricCard
            title="Total Clientes"
            value={stats.totales.clientes}
            icon={People}
            color="#8b5cf6"
            subtitle="Registrados"
          />
        </Grid>
        <Grid item xs={12} sm={6} md={3}>
          <MetricCard
            title="Total Productos"
            value={stats.totales.productos}
            icon={Inventory}
            color="#f59e0b"
            subtitle={`${stats.totales.productosStockBajo} con stock bajo`}
          />
        </Grid>
      </Grid>

      {/* Alertas y métricas secundarias */}
      <Grid container spacing={3} sx={{ mb: 4 }}>
        <Grid item xs={12} sm={6} md={4}>
          <MetricCard
            title="Presupuestos Pendientes"
            value={stats.totales.presupuestosPendientes}
            icon={Assignment}
            color="#ec4899"
            subtitle="Requieren atención"
          />
        </Grid>
        <Grid item xs={12} sm={6} md={4}>
          <MetricCard
            title="Pedidos en Proceso"
            value={stats.pedidosPorEstado.enProceso}
            icon={ShoppingCart}
            color="#0ea5e9"
            subtitle="En preparación"
          />
        </Grid>
        <Grid item xs={12} sm={6} md={4}>
          <MetricCard
            title="Stock Bajo"
            value={stats.totales.productosStockBajo}
            icon={Warning}
            color="#ef4444"
            subtitle="Menos de 10 unidades"
          />
        </Grid>
      </Grid>

      {/* Gráficos */}
      <Grid container spacing={3} sx={{ mb: 4 }}>
        {/* Ventas por Mes */}
        <Grid item xs={12} lg={8}>
          <Paper elevation={0} sx={{ p: 3, borderRadius: 2, border: '1px solid #e5e7eb' }}>
            <Box sx={{ display: 'flex', alignItems: 'center', mb: 3 }}>
              <ShowChart sx={{ color: theme.palette.primary.main, mr: 1 }} />
              <Typography variant="h6" sx={{ fontWeight: 600 }}>
                Ventas de los Últimos 6 Meses
              </Typography>
            </Box>
            <ResponsiveContainer width="100%" height={300}>
              <BarChart data={stats.ventasPorMes}>
                <CartesianGrid strokeDasharray="3 3" stroke="#e5e7eb" />
                <XAxis dataKey="mes" style={{ fontSize: 12 }} />
                <YAxis style={{ fontSize: 12 }} />
                <Tooltip
                  contentStyle={{
                    backgroundColor: '#fff',
                    border: '1px solid #e5e7eb',
                    borderRadius: 8
                  }}
                  formatter={(value: number) => formatMoney(value)}
                />
                <Legend />
                <Bar dataKey="ventas" fill="#3b82f6" name="Ventas" radius={[8, 8, 0, 0]} />
              </BarChart>
            </ResponsiveContainer>
          </Paper>
        </Grid>

        {/* Pedidos por Estado */}
        <Grid item xs={12} lg={4}>
          <Paper elevation={0} sx={{ p: 3, borderRadius: 2, border: '1px solid #e5e7eb', height: '100%' }}>
            <Typography variant="h6" sx={{ fontWeight: 600, mb: 3 }}>
              Pedidos por Estado
            </Typography>
            <ResponsiveContainer width="100%" height={300}>
              <PieChart>
                <Pie
                  data={pedidosEstadoData}
                  cx="50%"
                  cy="50%"
                  labelLine={false}
                  outerRadius={80}
                  fill="#8884d8"
                  dataKey="value"
                  label
                >
                  {pedidosEstadoData.map((_entry, index) => (
                    <Cell key={`cell-${index}`} fill={COLORS[index % COLORS.length]} />
                  ))}
                </Pie>
                <Tooltip />
                <Legend />
              </PieChart>
            </ResponsiveContainer>
          </Paper>
        </Grid>

        {/* Tendencia de Ventas (últimos 30 días) */}
        <Grid item xs={12}>
          <Paper elevation={0} sx={{ p: 3, borderRadius: 2, border: '1px solid #e5e7eb' }}>
            <Typography variant="h6" sx={{ fontWeight: 600, mb: 3 }}>
              Tendencia de Ventas - Últimos 30 Días
            </Typography>
            <ResponsiveContainer width="100%" height={250}>
              <LineChart data={stats.ventasUltimos30Dias}>
                <CartesianGrid strokeDasharray="3 3" stroke="#e5e7eb" />
                <XAxis
                  dataKey="fecha"
                  style={{ fontSize: 11 }}
                  tickFormatter={(value) => {
                    const date = new Date(value);
                    return `${date.getDate()}/${date.getMonth() + 1}`;
                  }}
                />
                <YAxis style={{ fontSize: 12 }} />
                <Tooltip
                  contentStyle={{
                    backgroundColor: '#fff',
                    border: '1px solid #e5e7eb',
                    borderRadius: 8
                  }}
                  formatter={(value: number) => formatMoney(value)}
                  labelFormatter={(label) => {
                    const date = new Date(label);
                    return date.toLocaleDateString('es-AR');
                  }}
                />
                <Line
                  type="monotone"
                  dataKey="total"
                  stroke="#10b981"
                  strokeWidth={3}
                  dot={{ fill: '#10b981', r: 4 }}
                  activeDot={{ r: 6 }}
                  name="Ventas"
                />
              </LineChart>
            </ResponsiveContainer>
          </Paper>
        </Grid>
      </Grid>

      {/* Tablas de Top 5 */}
      <Grid container spacing={3}>
        {/* Top Productos */}
        <Grid item xs={12} lg={6}>
          <Paper elevation={0} sx={{ p: 3, borderRadius: 2, border: '1px solid #e5e7eb' }}>
            <Typography variant="h6" sx={{ fontWeight: 600, mb: 2 }}>
              Top 5 Productos Más Vendidos
            </Typography>
            <TableContainer>
              <Table size="small">
                <TableHead>
                  <TableRow>
                    <TableCell sx={{ fontWeight: 600, bgcolor: '#f9fafb' }}>Producto</TableCell>
                    <TableCell align="right" sx={{ fontWeight: 600, bgcolor: '#f9fafb' }}>
                      Cantidad
                    </TableCell>
                    <TableCell align="right" sx={{ fontWeight: 600, bgcolor: '#f9fafb' }}>
                      Total
                    </TableCell>
                  </TableRow>
                </TableHead>
                <TableBody>
                  {stats.topProductos.length === 0 ? (
                    <TableRow>
                      <TableCell colSpan={3} align="center" sx={{ py: 3, color: 'text.secondary' }}>
                        No hay datos disponibles
                      </TableCell>
                    </TableRow>
                  ) : (
                    stats.topProductos.map((producto, index) => (
                      <TableRow key={producto.id} hover>
                        <TableCell>
                          <Box>
                            <Typography variant="body2" sx={{ fontWeight: 500 }}>
                              {producto.nombre}
                            </Typography>
                            <Typography variant="caption" sx={{ color: 'text.secondary' }}>
                              {producto.codigo}
                            </Typography>
                          </Box>
                        </TableCell>
                        <TableCell align="right">
                          <Chip
                            label={producto.cantidad}
                            size="small"
                            sx={{
                              bgcolor: alpha(COLORS[index % COLORS.length], 0.1),
                              color: COLORS[index % COLORS.length],
                              fontWeight: 600
                            }}
                          />
                        </TableCell>
                        <TableCell align="right" sx={{ fontWeight: 600 }}>
                          {formatMoney(producto.total)}
                        </TableCell>
                      </TableRow>
                    ))
                  )}
                </TableBody>
              </Table>
            </TableContainer>
          </Paper>
        </Grid>

        {/* Top Clientes */}
        <Grid item xs={12} lg={6}>
          <Paper elevation={0} sx={{ p: 3, borderRadius: 2, border: '1px solid #e5e7eb' }}>
            <Typography variant="h6" sx={{ fontWeight: 600, mb: 2 }}>
              Top 5 Clientes del Mes
            </Typography>
            <TableContainer>
              <Table size="small">
                <TableHead>
                  <TableRow>
                    <TableCell sx={{ fontWeight: 600, bgcolor: '#f9fafb' }}>Cliente</TableCell>
                    <TableCell align="right" sx={{ fontWeight: 600, bgcolor: '#f9fafb' }}>
                      Pedidos
                    </TableCell>
                    <TableCell align="right" sx={{ fontWeight: 600, bgcolor: '#f9fafb' }}>
                      Total
                    </TableCell>
                  </TableRow>
                </TableHead>
                <TableBody>
                  {stats.topClientes.length === 0 ? (
                    <TableRow>
                      <TableCell colSpan={3} align="center" sx={{ py: 3, color: 'text.secondary' }}>
                        No hay datos disponibles
                      </TableCell>
                    </TableRow>
                  ) : (
                    stats.topClientes.map((cliente, index) => (
                      <TableRow key={cliente.id} hover>
                        <TableCell>
                          <Typography variant="body2" sx={{ fontWeight: 500 }}>
                            {cliente.nombre}
                          </Typography>
                        </TableCell>
                        <TableCell align="right">
                          <Chip
                            label={cliente.cantidadPedidos}
                            size="small"
                            sx={{
                              bgcolor: alpha(COLORS[index % COLORS.length], 0.1),
                              color: COLORS[index % COLORS.length],
                              fontWeight: 600
                            }}
                          />
                        </TableCell>
                        <TableCell align="right" sx={{ fontWeight: 600 }}>
                          {formatMoney(cliente.totalCompras)}
                        </TableCell>
                      </TableRow>
                    ))
                  )}
                </TableBody>
              </Table>
            </TableContainer>
          </Paper>
        </Grid>
      </Grid>

      {/* Actividad Reciente */}
      {actividad && (
        <Grid container spacing={3} sx={{ mt: 1 }}>
          {/* Últimos Pedidos */}
          <Grid item xs={12} lg={6}>
            <Paper elevation={0} sx={{ p: 3, borderRadius: 2, border: '1px solid #e5e7eb' }}>
              <Typography variant="h6" sx={{ fontWeight: 600, mb: 2 }}>
                Últimos Pedidos
              </Typography>
              <TableContainer sx={{ maxHeight: 400 }}>
                <Table size="small" stickyHeader>
                  <TableHead>
                    <TableRow>
                      <TableCell sx={{ fontWeight: 600, bgcolor: '#f9fafb' }}>Nº</TableCell>
                      <TableCell sx={{ fontWeight: 600, bgcolor: '#f9fafb' }}>Cliente</TableCell>
                      <TableCell sx={{ fontWeight: 600, bgcolor: '#f9fafb' }}>Fecha</TableCell>
                      <TableCell align="right" sx={{ fontWeight: 600, bgcolor: '#f9fafb' }}>
                        Total
                      </TableCell>
                      <TableCell sx={{ fontWeight: 600, bgcolor: '#f9fafb' }}>Estado</TableCell>
                    </TableRow>
                  </TableHead>
                  <TableBody>
                    {actividad.pedidos.map((pedido) => (
                      <TableRow key={pedido.id} hover>
                        <TableCell>{pedido.numero}</TableCell>
                        <TableCell>
                          <Typography variant="body2" noWrap sx={{ maxWidth: 150 }}>
                            {pedido.cliente}
                          </Typography>
                        </TableCell>
                        <TableCell>{pedido.fecha}</TableCell>
                        <TableCell align="right">{formatMoney(pedido.total)}</TableCell>
                        <TableCell>
                          <Chip
                            label={pedido.estado}
                            size="small"
                            color={
                              pedido.estado === 'entregado'
                                ? 'success'
                                : pedido.estado === 'cancelado'
                                ? 'error'
                                : 'default'
                            }
                          />
                        </TableCell>
                      </TableRow>
                    ))}
                  </TableBody>
                </Table>
              </TableContainer>
            </Paper>
          </Grid>

          {/* Últimos Presupuestos */}
          <Grid item xs={12} lg={6}>
            <Paper elevation={0} sx={{ p: 3, borderRadius: 2, border: '1px solid #e5e7eb' }}>
              <Typography variant="h6" sx={{ fontWeight: 600, mb: 2 }}>
                Últimos Presupuestos
              </Typography>
              <TableContainer sx={{ maxHeight: 400 }}>
                <Table size="small" stickyHeader>
                  <TableHead>
                    <TableRow>
                      <TableCell sx={{ fontWeight: 600, bgcolor: '#f9fafb' }}>Nº</TableCell>
                      <TableCell sx={{ fontWeight: 600, bgcolor: '#f9fafb' }}>Cliente</TableCell>
                      <TableCell sx={{ fontWeight: 600, bgcolor: '#f9fafb' }}>Fecha</TableCell>
                      <TableCell align="right" sx={{ fontWeight: 600, bgcolor: '#f9fafb' }}>
                        Total
                      </TableCell>
                      <TableCell sx={{ fontWeight: 600, bgcolor: '#f9fafb' }}>Estado</TableCell>
                    </TableRow>
                  </TableHead>
                  <TableBody>
                    {actividad.presupuestos.map((presupuesto) => (
                      <TableRow key={presupuesto.id} hover>
                        <TableCell>{presupuesto.numero}</TableCell>
                        <TableCell>
                          <Typography variant="body2" noWrap sx={{ maxWidth: 150 }}>
                            {presupuesto.cliente}
                          </Typography>
                        </TableCell>
                        <TableCell>{presupuesto.fecha}</TableCell>
                        <TableCell align="right">{formatMoney(presupuesto.total)}</TableCell>
                        <TableCell>
                          <Chip
                            label={presupuesto.estado}
                            size="small"
                            color={
                              presupuesto.estado === 'aprobado'
                                ? 'success'
                                : presupuesto.estado === 'rechazado'
                                ? 'error'
                                : 'default'
                            }
                          />
                        </TableCell>
                      </TableRow>
                    ))}
                  </TableBody>
                </Table>
              </TableContainer>
            </Paper>
          </Grid>
        </Grid>
      )}
    </Box>
  );
};

export default Dashboard;
