import { useState, useEffect } from 'react';
import { useParams, useNavigate } from 'react-router-dom';
import {
  Box, Card, Typography, Button, Chip, CircularProgress, Alert,
  Table, TableBody, TableCell, TableContainer, TableHead, TableRow,
  Paper, Grid, Divider, TextField, IconButton, Dialog, DialogTitle,
  DialogContent, DialogActions
} from '@mui/material';
import ArrowBackIcon from '@mui/icons-material/ArrowBack';
import AddIcon from '@mui/icons-material/Add';
import PaymentIcon from '@mui/icons-material/Payment';
import ReceiptIcon from '@mui/icons-material/Receipt';
import EditIcon from '@mui/icons-material/Edit';
import SaveIcon from '@mui/icons-material/Save';
import CancelIcon from '@mui/icons-material/Cancel';
import WarningIcon from '@mui/icons-material/Warning';
import { cobranzaService } from '../services/cobranzaService';
import { Cobranza, CreatePagoDto } from '../types';
import PagoDialog from './PagoDialog';

const CobranzaDetail = () => {
  const { id } = useParams<{ id: string }>();
  const navigate = useNavigate();
  const [cobranza, setCobranza] = useState<Cobranza | null>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [pagoDialogOpen, setPagoDialogOpen] = useState(false);
  const [successMessage, setSuccessMessage] = useState<string | null>(null);
  const [editandoFecha, setEditandoFecha] = useState(false);
  const [nuevaFechaCobro, setNuevaFechaCobro] = useState<string>('');
  const [recargoDialogOpen, setRecargoDialogOpen] = useState(false);
  const [porcentajeRecargo, setPorcentajeRecargo] = useState<string>('10');
  const [aplicandoRecargo, setAplicandoRecargo] = useState(false);

  useEffect(() => {
    loadData();
  }, [id]);

  const loadData = async () => {
    if (!id) return;
    setLoading(true);
    try {
      const data = await cobranzaService.getById(parseInt(id));
      setCobranza(data);
      setError(null);
    } catch (e) {
      setError('Error al cargar la cobranza');
      console.error(e);
    } finally {
      setLoading(false);
    }
  };

  const handleRegistrarPago = async (pago: CreatePagoDto) => {
    if (!id) return;
    await cobranzaService.registrarPago(parseInt(id), pago);
    setSuccessMessage('Pago registrado exitosamente');
    setTimeout(() => setSuccessMessage(null), 3000);
    await loadData();
  };

  const handleEditarFecha = () => {
    // Si hay fecha, usar esa; si no, usar fecha actual en formato local
    const fechaAUsar = cobranza?.fecha_cobro || new Date().toISOString().split('T')[0];
    setNuevaFechaCobro(fechaAUsar);
    setEditandoFecha(true);
  };

  const handleGuardarFecha = async () => {
    if (!id) return;
    try {
      await cobranzaService.actualizarFechaCobro(parseInt(id), nuevaFechaCobro);
      setSuccessMessage('Fecha de cobro actualizada');
      setTimeout(() => setSuccessMessage(null), 3000);
      setEditandoFecha(false);
      await loadData();
    } catch (e) {
      setError('Error al actualizar la fecha de cobro');
    }
  };

  const handleCancelarEdicion = () => {
    setEditandoFecha(false);
    setNuevaFechaCobro('');
  };

  const handleAplicarRecargo = async () => {
    if (!id) return;
    setAplicandoRecargo(true);
    try {
      await cobranzaService.aplicarRecargo(parseInt(id), Number(porcentajeRecargo));
      setSuccessMessage(`Recargo del ${porcentajeRecargo}% aplicado exitosamente`);
      setTimeout(() => setSuccessMessage(null), 3000);
      setRecargoDialogOpen(false);
      await loadData();
    } catch (e: any) {
      setError(e.response?.data?.message || 'Error al aplicar el recargo');
      setTimeout(() => setError(null), 5000);
    } finally {
      setAplicandoRecargo(false);
    }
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

  const esVencida = cobranza?.fecha_cobro && esFechaVencida(cobranza.fecha_cobro) && cobranza.estado !== 'completado';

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

  const getMetodoPagoLabel = (metodo: string) => {
    const labels: Record<string, string> = {
      efectivo: 'Efectivo',
      transferencia: 'Transferencia',
      tarjeta_debito: 'Tarjeta de Débito',
      tarjeta_credito: 'Tarjeta de Crédito',
      cheque: 'Cheque',
    };
    return labels[metodo] || metodo;
  };

  const getClienteName = () => {
    const cliente = cobranza?.pedido?.cliente;
    if (!cliente) return 'N/A';
    return cliente.razon_social || `${cliente.nombres || ''} ${cliente.apellidos || ''}`.trim();
  };

  if (loading) {
    return (
      <Box display="flex" justifyContent="center" alignItems="center" minHeight="400px">
        <CircularProgress />
      </Box>
    );
  }

  if (error || !cobranza) {
    return (
      <Box sx={{ p: 3 }}>
        <Alert severity="error">{error || 'Cobranza no encontrada'}</Alert>
        <Button 
          startIcon={<ArrowBackIcon />} 
          onClick={() => navigate('/cobranzas')}
          sx={{ mt: 2 }}
        >
          Volver
        </Button>
      </Box>
    );
  }

  return (
    <Box sx={{ p: 3 }}>
      <Button 
        startIcon={<ArrowBackIcon />} 
        onClick={() => navigate('/cobranzas')}
        sx={{ mb: 2 }}
      >
        Volver a Cobranzas
      </Button>

      {successMessage && (
        <Alert severity="success" sx={{ mb: 2 }}>{successMessage}</Alert>
      )}

      {/* Información Principal */}
      <Card sx={{ p: 3, mb: 3 }}>
        <Box display="flex" justifyContent="space-between" alignItems="center" mb={3}>
          <Typography variant="h5">
            <ReceiptIcon sx={{ mr: 1, verticalAlign: 'middle' }} />
            Cobranza #{cobranza.id}
          </Typography>
          <Chip
            label={cobranza.estado.toUpperCase()}
            color={getEstadoColor(cobranza.estado)}
            size="medium"
          />
        </Box>

        <Grid container spacing={3}>
          <Grid item xs={12} md={6}>
            <Typography variant="body2" color="text.secondary">Pedido</Typography>
            <Typography variant="h6">{cobranza.pedido?.numero || 'N/A'}</Typography>
          </Grid>
          <Grid item xs={12} md={6}>
            <Typography variant="body2" color="text.secondary">Cliente</Typography>
            <Typography variant="h6">{getClienteName()}</Typography>
          </Grid>
          <Grid item xs={12} md={6}>
            <Typography variant="body2" color="text.secondary">Fecha de Alta</Typography>
            <Typography variant="body1">
              {new Date(cobranza.fecha_creacion).toLocaleDateString('es-AR')}
            </Typography>
          </Grid>
          <Grid item xs={12} md={6}>
            <Typography variant="body2" color="text.secondary">Fecha de Pedido</Typography>
            <Typography variant="body1">
              {cobranza.pedido?.fecha ? new Date(cobranza.pedido.fecha).toLocaleDateString('es-AR') : 'N/A'}
            </Typography>
          </Grid>
          <Grid item xs={12} md={6}>
            <Typography variant="body2" color="text.secondary" gutterBottom>
              Fecha de Cobro Estimada
            </Typography>
            {editandoFecha ? (
              <Box display="flex" gap={1} alignItems="center">
                <TextField
                  type="date"
                  value={nuevaFechaCobro}
                  onChange={(e) => setNuevaFechaCobro(e.target.value)}
                  size="small"
                  InputLabelProps={{ shrink: true }}
                />
                <IconButton color="primary" size="small" onClick={handleGuardarFecha}>
                  <SaveIcon />
                </IconButton>
                <IconButton color="default" size="small" onClick={handleCancelarEdicion}>
                  <CancelIcon />
                </IconButton>
              </Box>
            ) : (
              <Box display="flex" alignItems="center" gap={1}>
                <Typography variant="body1">
                  {cobranza.fecha_cobro ? (
                    <span style={{ 
                      color: esFechaVencida(cobranza.fecha_cobro) ? '#d32f2f' : 'inherit' 
                    }}>
                      {formatearFechaLocal(cobranza.fecha_cobro)}
                    </span>
                  ) : (
                    <span style={{ color: '#757575' }}>No definida</span>
                  )}
                </Typography>
                <IconButton size="small" onClick={handleEditarFecha}>
                  <EditIcon fontSize="small" />
                </IconButton>
              </Box>
            )}
          </Grid>
        </Grid>

        <Divider sx={{ my: 3 }} />

        <Grid container spacing={3}>
          <Grid item xs={12} md={4}>
            <Box sx={{ textAlign: 'center', p: 2, bgcolor: '#f5f5f5', borderRadius: 1 }}>
              <Typography variant="body2" color="text.secondary">Monto Total</Typography>
              <Typography variant="h5">{formatMoney(cobranza.monto_total)}</Typography>
            </Box>
          </Grid>
          <Grid item xs={12} md={4}>
            <Box sx={{ textAlign: 'center', p: 2, bgcolor: '#e8f5e9', borderRadius: 1 }}>
              <Typography variant="body2" color="text.secondary">Pagado</Typography>
              <Typography variant="h5" color="success.main">
                {formatMoney(cobranza.monto_pagado)}
              </Typography>
            </Box>
          </Grid>
          <Grid item xs={12} md={4}>
            <Box sx={{ textAlign: 'center', p: 2, bgcolor: '#ffebee', borderRadius: 1 }}>
              <Typography variant="body2" color="text.secondary">Pendiente</Typography>
              <Typography variant="h5" color="error.main">
                {formatMoney(cobranza.monto_pendiente)}
              </Typography>
            </Box>
          </Grid>
        </Grid>

        {/* Alerta de vencimiento y recargo */}
        {esVencida && !cobranza.recargo_aplicado && (
          <Box mt={3}>
            <Alert 
              severity="warning" 
              icon={<WarningIcon />}
              action={
                <Button 
                  color="inherit" 
                  size="small"
                  onClick={() => setRecargoDialogOpen(true)}
                  variant="outlined"
                >
                  Aplicar Recargo
                </Button>
              }
            >
              <strong>Cobranza Vencida</strong> - La fecha de cobro estimada ha pasado. 
              Puedes aplicar un recargo por demora.
            </Alert>
          </Box>
        )}

        {cobranza.recargo_aplicado && (
          <Box mt={3}>
            <Alert severity="info">
              <strong>Recargo Aplicado:</strong> {cobranza.recargo_porcentaje}% - 
              Monto: {formatMoney(cobranza.recargo_monto)}
            </Alert>
          </Box>
        )}

        {cobranza.estado !== 'completado' && (
          <Box display="flex" justifyContent="center" mt={3}>
            <Button
              variant="contained"
              startIcon={<AddIcon />}
              onClick={() => setPagoDialogOpen(true)}
              size="large"
            >
              Registrar Pago
            </Button>
          </Box>
        )}
      </Card>

      {/* Historial de Pagos */}
      <Card sx={{ p: 3 }}>
        <Typography variant="h6" mb={2}>
          <PaymentIcon sx={{ mr: 1, verticalAlign: 'middle' }} />
          Historial de Pagos
        </Typography>

        {!cobranza.pagos || cobranza.pagos.length === 0 ? (
          <Alert severity="info">No hay pagos registrados para esta cobranza</Alert>
        ) : (
          <TableContainer component={Paper} variant="outlined">
            <Table>
              <TableHead>
                <TableRow sx={{ bgcolor: '#f5f5f5' }}>
                  <TableCell><strong>Fecha de Pago</strong></TableCell>
                  <TableCell><strong>Método</strong></TableCell>
                  <TableCell align="right"><strong>Monto</strong></TableCell>
                  <TableCell><strong>Referencia</strong></TableCell>
                  <TableCell><strong>Notas</strong></TableCell>
                </TableRow>
              </TableHead>
              <TableBody>
                {cobranza.pagos.map((pago) => (
                  <TableRow key={pago.id} hover>
                    <TableCell>
                      {new Date(pago.fecha_pago).toLocaleDateString('es-AR')}
                    </TableCell>
                    <TableCell>
                      <Chip 
                        label={getMetodoPagoLabel(pago.metodo_pago)} 
                        size="small"
                        variant="outlined"
                      />
                    </TableCell>
                    <TableCell align="right">
                      <Typography color="success.main" fontWeight="bold">
                        {formatMoney(pago.monto)}
                      </Typography>
                    </TableCell>
                    <TableCell>{pago.referencia || '-'}</TableCell>
                    <TableCell>{pago.notas || '-'}</TableCell>
                  </TableRow>
                ))}
                <TableRow sx={{ bgcolor: '#f9f9f9' }}>
                  <TableCell colSpan={2}><strong>TOTAL PAGADO</strong></TableCell>
                  <TableCell align="right">
                    <Typography variant="h6" color="success.main">
                      {formatMoney(cobranza.monto_pagado)}
                    </Typography>
                  </TableCell>
                  <TableCell colSpan={2}></TableCell>
                </TableRow>
              </TableBody>
            </Table>
          </TableContainer>
        )}
      </Card>

      {/* Diálogo de Pago */}
      <PagoDialog
        open={pagoDialogOpen}
        onClose={() => setPagoDialogOpen(false)}
        onSubmit={handleRegistrarPago}
        montoPendiente={cobranza.monto_pendiente}
      />

      {/* Diálogo de Recargo */}
      <Dialog open={recargoDialogOpen} onClose={() => setRecargoDialogOpen(false)} maxWidth="sm" fullWidth>
        <DialogTitle>Aplicar Recargo por Demora</DialogTitle>
        <DialogContent>
          <Box mt={2}>
            <Alert severity="warning" sx={{ mb: 3 }}>
              Esta cobranza está vencida. Puedes aplicar un recargo sobre el monto pendiente.
            </Alert>
            
            <Grid container spacing={2}>
              <Grid item xs={12}>
                <Typography variant="body2" color="text.secondary" gutterBottom>
                  Monto Pendiente Actual
                </Typography>
                <Typography variant="h5">
                  {formatMoney(cobranza.monto_pendiente)}
                </Typography>
              </Grid>
              
              <Grid item xs={12}>
                <TextField
                  fullWidth
                  label="Porcentaje de Recargo (%)"
                  type="number"
                  value={porcentajeRecargo}
                  onChange={(e) => setPorcentajeRecargo(e.target.value)}
                  inputProps={{ min: 0, max: 100, step: 0.5 }}
                  helperText="Ingrese el porcentaje de recargo a aplicar"
                />
              </Grid>

              {porcentajeRecargo && Number(porcentajeRecargo) > 0 && (
                <Grid item xs={12}>
                  <Box sx={{ p: 2, bgcolor: '#fff3e0', borderRadius: 1 }}>
                    <Typography variant="body2" color="text.secondary">
                      Recargo a Aplicar ({porcentajeRecargo}%)
                    </Typography>
                    <Typography variant="h6" color="warning.dark">
                      {formatMoney(cobranza.monto_pendiente * (Number(porcentajeRecargo) / 100))}
                    </Typography>
                    <Divider sx={{ my: 1 }} />
                    <Typography variant="body2" color="text.secondary">
                      Nuevo Monto Total
                    </Typography>
                    <Typography variant="h5" color="error.main">
                      {formatMoney(cobranza.monto_total + (cobranza.monto_pendiente * (Number(porcentajeRecargo) / 100)))}
                    </Typography>
                  </Box>
                </Grid>
              )}
            </Grid>
          </Box>
        </DialogContent>
        <DialogActions>
          <Button onClick={() => setRecargoDialogOpen(false)}>
            Cancelar
          </Button>
          <Button 
            variant="contained" 
            color="warning"
            onClick={handleAplicarRecargo}
            disabled={aplicandoRecargo || !porcentajeRecargo || Number(porcentajeRecargo) <= 0}
          >
            {aplicandoRecargo ? 'Aplicando...' : 'Aplicar Recargo'}
          </Button>
        </DialogActions>
      </Dialog>
    </Box>
  );
};

export default CobranzaDetail;

