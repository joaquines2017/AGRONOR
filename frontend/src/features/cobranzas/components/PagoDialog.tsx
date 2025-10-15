import { useState } from 'react';
import {
  Dialog, DialogTitle, DialogContent, DialogActions,
  Button, TextField, MenuItem, Box, Alert
} from '@mui/material';
import { CreatePagoDto } from '../types';

interface PagoDialogProps {
  open: boolean;
  onClose: () => void;
  onSubmit: (pago: CreatePagoDto) => Promise<void>;
  montoPendiente: number;
}

const PagoDialog = ({ open, onClose, onSubmit, montoPendiente }: PagoDialogProps) => {
  const [formData, setFormData] = useState<CreatePagoDto>({
    monto: 0,
    metodo_pago: 'efectivo',
    referencia: '',
    notas: '',
  });
  const [montoDisplay, setMontoDisplay] = useState<string>('');
  const [error, setError] = useState<string | null>(null);
  const [loading, setLoading] = useState(false);

  const handleChange = (field: keyof CreatePagoDto, value: any) => {
    setFormData(prev => ({ ...prev, [field]: value }));
    setError(null);
  };

  // Formatear número con punto para miles y coma para decimal
  const formatNumberInput = (value: string): string => {
    // Remover todo excepto números y coma
    let cleaned = value.replace(/[^\d,]/g, '');
    
    // Asegurar solo una coma decimal
    const parts = cleaned.split(',');
    if (parts.length > 2) {
      cleaned = parts[0] + ',' + parts.slice(1).join('');
    }
    
    // Separar parte entera y decimal
    const [integer, decimal] = cleaned.split(',');
    
    // Formatear parte entera con puntos cada 3 dígitos
    const formattedInteger = integer.replace(/\B(?=(\d{3})+(?!\d))/g, '.');
    
    // Retornar con decimal si existe
    return decimal !== undefined ? `${formattedInteger},${decimal}` : formattedInteger;
  };

  // Convertir string formateado a número
  const parseFormattedNumber = (value: string): number => {
    // Remover puntos (separador de miles) y reemplazar coma por punto (decimal)
    const cleaned = value.replace(/\./g, '').replace(',', '.');
    return parseFloat(cleaned) || 0;
  };

  const handleMontoChange = (value: string) => {
    const formatted = formatNumberInput(value);
    setMontoDisplay(formatted);
    const numericValue = parseFormattedNumber(formatted);
    handleChange('monto', numericValue);
  };

  const handleSubmit = async () => {
    // Validaciones
    if (!formData.monto || formData.monto <= 0) {
      setError('El monto debe ser mayor a 0');
      return;
    }

    if (formData.monto > montoPendiente) {
      setError('El monto no puede ser mayor al saldo pendiente');
      return;
    }

    if (!formData.metodo_pago) {
      setError('El método de pago es requerido');
      return;
    }

    setLoading(true);
    setError(null);

    try {
      await onSubmit(formData);
      handleClose();
    } catch (e: any) {
      setError(e.response?.data?.message || 'Error al registrar el pago');
    } finally {
      setLoading(false);
    }
  };

  const handleClose = () => {
    setFormData({
      monto: 0,
      metodo_pago: 'efectivo',
      referencia: '',
      notas: '',
    });
    setMontoDisplay('');
    setError(null);
    onClose();
  };

  const formatMoney = (n: number) => new Intl.NumberFormat('es-AR', {
    style: 'currency',
    currency: 'ARS',
    minimumFractionDigits: 2
  }).format(n);

  return (
    <Dialog open={open} onClose={handleClose} maxWidth="sm" fullWidth>
      <DialogTitle>Registrar Pago</DialogTitle>
      <DialogContent>
        {error && <Alert severity="error" sx={{ mb: 2 }}>{error}</Alert>}

        <Box sx={{ mt: 2 }}>
          <Alert severity="info" sx={{ mb: 3 }}>
            Saldo Pendiente: <strong>{formatMoney(montoPendiente)}</strong>
          </Alert>

          <TextField
            label="Monto"
            type="text"
            value={montoDisplay}
            onChange={(e) => handleMontoChange(e.target.value)}
            fullWidth
            required
            margin="normal"
            placeholder="0,00"
            helperText={`Máximo: ${formatMoney(montoPendiente)}`}
            InputProps={{
              startAdornment: <Box component="span" sx={{ mr: 1, color: 'text.secondary' }}>$</Box>,
            }}
          />

          <Alert severity="info" sx={{ mt: 2, mb: 1 }}>
            La fecha de pago se registrará automáticamente con la fecha actual
          </Alert>

          <TextField
            select
            label="Método de Pago"
            value={formData.metodo_pago}
            onChange={(e) => handleChange('metodo_pago', e.target.value)}
            fullWidth
            required
            margin="normal"
          >
            <MenuItem value="efectivo">Efectivo</MenuItem>
            <MenuItem value="transferencia">Transferencia</MenuItem>
            <MenuItem value="tarjeta_debito">Tarjeta de Débito</MenuItem>
            <MenuItem value="tarjeta_credito">Tarjeta de Crédito</MenuItem>
            <MenuItem value="cheque">Cheque</MenuItem>
          </TextField>

          <TextField
            label="Referencia"
            value={formData.referencia}
            onChange={(e) => handleChange('referencia', e.target.value)}
            fullWidth
            margin="normal"
            placeholder="Nº de transacción, cheque, etc."
            helperText="Opcional: número de transacción, cheque, comprobante, etc."
          />

          <TextField
            label="Notas"
            value={formData.notas}
            onChange={(e) => handleChange('notas', e.target.value)}
            fullWidth
            margin="normal"
            multiline
            rows={3}
            placeholder="Observaciones adicionales..."
          />
        </Box>
      </DialogContent>
      <DialogActions>
        <Button onClick={handleClose} disabled={loading}>
          Cancelar
        </Button>
        <Button 
          onClick={handleSubmit} 
          variant="contained" 
          disabled={loading}
        >
          {loading ? 'Registrando...' : 'Registrar Pago'}
        </Button>
      </DialogActions>
    </Dialog>
  );
};

export default PagoDialog;
