import { useState, useEffect } from 'react';
import {
  Box, Card, Typography, Button, TextField, MenuItem, Chip,
  Table, TableBody, TableCell, TableContainer, TableHead, TableRow,
  Paper, CircularProgress, Alert, InputAdornment, Grid
} from '@mui/material';
import SearchIcon from '@mui/icons-material/Search';
import PaymentIcon from '@mui/icons-material/Payment';
import VisibilityIcon from '@mui/icons-material/Visibility';
import WarningIcon from '@mui/icons-material/Warning';
import { cobranzaService } from '../services/cobranzaService';
import { Cobranza } from '../types';
import { useNavigate } from 'react-router-dom';

const CobranzaList = () => {
  const navigate = useNavigate();
  const [items, setItems] = useState<Cobranza[]>([]);
  const [filteredItems, setFilteredItems] = useState<Cobranza[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [searchTerm, setSearchTerm] = useState('');
  const [estadoFilter, setEstadoFilter] = useState<string>('todos');
  const [fechaCobroFilter, setFechaCobroFilter] = useState<string>('');

  useEffect(() => {
    loadData();
  }, []);

  useEffect(() => {
    filterData();
  }, [searchTerm, estadoFilter, fechaCobroFilter, items]);

  const loadData = async () => {
    setLoading(true);
    try {
      const data = await cobranzaService.list();
      setItems(data);
      setError(null);
    } catch (e) {
      setError('Error al cargar cobranzas');
      console.error(e);
    } finally {
      setLoading(false);
    }
  };

  const filterData = () => {
    let filtered = [...items];

    // Filtrar por estado
    if (estadoFilter !== 'todos') {
      filtered = filtered.filter(item => item.estado === estadoFilter);
    }

    // Filtrar por fecha de cobro específica
    if (fechaCobroFilter) {
      filtered = filtered.filter(item => item.fecha_cobro === fechaCobroFilter);
    }

    // Filtrar por búsqueda
    if (searchTerm) {
      const term = searchTerm.toLowerCase();
      filtered = filtered.filter(item => {
        const pedidoNumero = item.pedido?.numero?.toLowerCase() || '';
        const clienteNombre = item.pedido?.cliente?.razon_social?.toLowerCase() || 
          `${item.pedido?.cliente?.nombres || ''} ${item.pedido?.cliente?.apellidos || ''}`.toLowerCase();
        return pedidoNumero.includes(term) || clienteNombre.includes(term);
      });
    }

    setFilteredItems(filtered);
  };

  const formatMoney = (n: number) => new Intl.NumberFormat('es-AR', {
    style: 'currency',
    currency: 'ARS',
    minimumFractionDigits: 2
  }).format(n);

  const getEstadoColor = (estado: string) => {
    switch (estado) {
      case 'completado': return 'success';
      case 'parcial': return 'warning';
      case 'pendiente': return 'error';
      default: return 'default';
    }
  };

  const getClienteName = (cobranza: Cobranza) => {
    const cliente = cobranza.pedido?.cliente;
    if (!cliente) return 'N/A';
    return cliente.razon_social || `${cliente.nombres || ''} ${cliente.apellidos || ''}`.trim();
  };

  // Formatear fecha local sin problemas de zona horaria
  const formatearFechaLocal = (fechaString: string): string => {
    const [year, month, day] = fechaString.split('-');
    return new Date(parseInt(year), parseInt(month) - 1, parseInt(day)).toLocaleDateString('es-AR');
  };

  // Comparar fechas sin considerar hora
  const esFechaVencida = (fechaString: string): boolean => {
    const [year, month, day] = fechaString.split('-');
    const fecha = new Date(parseInt(year), parseInt(month) - 1, parseInt(day));
    const hoy = new Date();
    hoy.setHours(0, 0, 0, 0);
    return fecha < hoy;
  };

  const handleVerDetalle = (id: number) => {
    navigate(`/cobranzas/${id}`);
  };

  // Contar cobranzas por proximidad de fecha
  const getCobrosCercanos = () => {
    const hoy = new Date();
    hoy.setHours(0, 0, 0, 0);
    const dosDias = new Date(hoy);
    dosDias.setDate(dosDias.getDate() + 2);

    return items.filter(item => {
      if (!item.fecha_cobro || item.estado === 'completado') return false;
      const [year, month, day] = item.fecha_cobro.split('-');
      const fechaCobro = new Date(parseInt(year), parseInt(month) - 1, parseInt(day));
      return fechaCobro >= hoy && fechaCobro <= dosDias;
    });
  };

  const getCobrosVencidos = () => {
    const hoy = new Date();
    hoy.setHours(0, 0, 0, 0);

    return items.filter(item => {
      if (!item.fecha_cobro || item.estado === 'completado') return false;
      const [year, month, day] = item.fecha_cobro.split('-');
      const fechaCobro = new Date(parseInt(year), parseInt(month) - 1, parseInt(day));
      return fechaCobro < hoy;
    });
  };

  const cobrosCercanos = getCobrosCercanos();
  const cobrosVencidos = getCobrosVencidos();

  if (loading) {
    return (
      <Box display="flex" justifyContent="center" alignItems="center" minHeight="400px">
        <CircularProgress />
      </Box>
    );
  }

  return (
    <Box sx={{ p: 3 }}>
      <Card sx={{ p: 3, mb: 3 }}>
        <Box display="flex" justifyContent="space-between" alignItems="center" mb={3}>
          <Typography variant="h5" component="h1">
            <PaymentIcon sx={{ mr: 1, verticalAlign: 'middle' }} />
            Gestión de Cobranzas
          </Typography>
        </Box>

        {error && <Alert severity="error" sx={{ mb: 2 }}>{error}</Alert>}

        {/* Alertas de cobros vencidos y próximos */}
        {cobrosVencidos.length > 0 && (
          <Alert severity="error" icon={<WarningIcon />} sx={{ mb: 2 }}>
            <strong>Atención:</strong> Tienes {cobrosVencidos.length} cobranza{cobrosVencidos.length > 1 ? 's' : ''} vencida{cobrosVencidos.length > 1 ? 's' : ''}.{' '}
            <Button 
              size="small" 
              color="inherit" 
              onClick={() => {
                setFechaCobroFilter('');
                setEstadoFilter('pendiente');
              }}
              sx={{ textDecoration: 'underline', p: 0, minWidth: 'auto' }}
            >
              Ver pendientes
            </Button>
          </Alert>
        )}

        {cobrosCercanos.length > 0 && (
          <Alert severity="warning" icon={<WarningIcon />} sx={{ mb: 2 }}>
            <strong>Recordatorio:</strong> Tienes {cobrosCercanos.length} cobranza{cobrosCercanos.length > 1 ? 's' : ''} para cobrar en los próximos 2 días.{' '}
            <Button 
              size="small" 
              color="inherit" 
              onClick={() => {
                setFechaCobroFilter('');
                setEstadoFilter('pendiente');
              }}
              sx={{ textDecoration: 'underline', p: 0, minWidth: 'auto' }}
            >
              Ver pendientes
            </Button>
          </Alert>
        )}

        {/* Filtros */}
        <Grid container spacing={2} mb={3}>
          <Grid item xs={12} md={6}>
            <TextField
              placeholder="Buscar por pedido o cliente..."
              value={searchTerm}
              onChange={(e) => setSearchTerm(e.target.value)}
              size="small"
              fullWidth
              InputProps={{
                startAdornment: (
                  <InputAdornment position="start">
                    <SearchIcon />
                  </InputAdornment>
                ),
              }}
            />
          </Grid>
          <Grid item xs={12} sm={6} md={3}>
            <TextField
              select
              label="Estado"
              value={estadoFilter}
              onChange={(e) => setEstadoFilter(e.target.value)}
              size="small"
              fullWidth
            >
              <MenuItem value="todos">Todos</MenuItem>
              <MenuItem value="pendiente">Pendiente</MenuItem>
              <MenuItem value="parcial">Parcial</MenuItem>
              <MenuItem value="completado">Completado</MenuItem>
            </TextField>
          </Grid>
          <Grid item xs={12} sm={6} md={3}>
            <TextField
              type="date"
              label="Fecha de Cobro"
              value={fechaCobroFilter}
              onChange={(e) => setFechaCobroFilter(e.target.value)}
              size="small"
              fullWidth
              InputLabelProps={{ shrink: true }}
              helperText={fechaCobroFilter ? 'Filtrado por fecha' : 'Seleccionar fecha'}
            />
          </Grid>
        </Grid>

        {/* Tabla */}
        <TableContainer component={Paper} variant="outlined">
          <Table>
            <TableHead>
              <TableRow sx={{ bgcolor: '#f5f5f5' }}>
                <TableCell><strong>Pedido</strong></TableCell>
                <TableCell><strong>Cliente</strong></TableCell>
                <TableCell><strong>Fecha de Alta</strong></TableCell>
                <TableCell><strong>Fecha Cobro</strong></TableCell>
                <TableCell align="right"><strong>Monto Total</strong></TableCell>
                <TableCell align="right"><strong>Pagado</strong></TableCell>
                <TableCell align="right"><strong>Pendiente</strong></TableCell>
                <TableCell align="center"><strong>Estado</strong></TableCell>
                <TableCell align="center"><strong>Acciones</strong></TableCell>
              </TableRow>
            </TableHead>
            <TableBody>
              {filteredItems.length === 0 ? (
                <TableRow>
                  <TableCell colSpan={9} align="center">
                    <Typography color="text.secondary" py={3}>
                      No hay cobranzas para mostrar
                    </Typography>
                  </TableCell>
                </TableRow>
              ) : (
                filteredItems.map((item) => (
                  <TableRow key={item.id} hover>
                    <TableCell>{item.pedido?.numero || 'N/A'}</TableCell>
                    <TableCell>{getClienteName(item)}</TableCell>
                    <TableCell>{new Date(item.fecha_creacion).toLocaleDateString('es-AR')}</TableCell>
                    <TableCell>
                      {item.fecha_cobro ? (
                        <Box>
                          <Typography color={esFechaVencida(item.fecha_cobro) && item.estado !== 'completado' ? 'error' : 'text.primary'}>
                            {formatearFechaLocal(item.fecha_cobro)}
                          </Typography>
                          {esFechaVencida(item.fecha_cobro) && item.estado !== 'completado' && (
                            <Chip 
                              label="VENCIDO" 
                              color="error" 
                              size="small" 
                              sx={{ mt: 0.5, fontSize: '0.7rem', height: '20px' }}
                            />
                          )}
                        </Box>
                      ) : (
                        <Typography color="text.secondary" fontSize="0.875rem">Sin fecha</Typography>
                      )}
                    </TableCell>
                    <TableCell align="right">{formatMoney(item.monto_total)}</TableCell>
                    <TableCell align="right">{formatMoney(item.monto_pagado)}</TableCell>
                    <TableCell align="right">
                      <Typography color={item.monto_pendiente > 0 ? 'error' : 'success'}>
                        {formatMoney(item.monto_pendiente)}
                      </Typography>
                    </TableCell>
                    <TableCell align="center">
                      <Chip
                        label={item.estado.toUpperCase()}
                        color={getEstadoColor(item.estado)}
                        size="small"
                      />
                    </TableCell>
                    <TableCell align="center">
                      <Button
                        size="small"
                        variant="outlined"
                        startIcon={<VisibilityIcon />}
                        onClick={() => handleVerDetalle(item.id)}
                      >
                        Ver
                      </Button>
                    </TableCell>
                  </TableRow>
                ))
              )}
            </TableBody>
          </Table>
        </TableContainer>

        {/* Resumen */}
        <Box display="flex" justifyContent="flex-end" mt={3} gap={3}>
          <Box>
            <Typography variant="caption" color="text.secondary">Total Pendiente</Typography>
            <Typography variant="h6" color="error">
              {formatMoney(filteredItems.reduce((acc, item) => acc + Number(item.monto_pendiente), 0))}
            </Typography>
          </Box>
          <Box>
            <Typography variant="caption" color="text.secondary">Total Cobrado</Typography>
            <Typography variant="h6" color="success.main">
              {formatMoney(filteredItems.reduce((acc, item) => acc + Number(item.monto_pagado), 0))}
            </Typography>
          </Box>
        </Box>
      </Card>
    </Box>
  );
};

export default CobranzaList;
