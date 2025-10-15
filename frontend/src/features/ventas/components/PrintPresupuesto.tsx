import { Box, Typography, Table, TableBody, TableCell, TableContainer, TableHead, TableRow, Paper } from '@mui/material';
import { Presupuesto } from '../types';
import logo from '../../../assets/logo-transparente.png';

interface PrintPresupuestoProps {
  presupuesto: Presupuesto & { 
    items?: Array<any>;
    validez_hasta?: string;
    descuento_tipo?: 'porcentaje' | 'monto';
    descuento_valor?: number;
    condiciones_pago?: string;
    cliente?: { 
      id: number; 
      razon_social?: string; 
      nombres?: string; 
      apellidos?: string;
      cuit_cuil?: string;
      direccion?: string;
      telefono?: string;
    };
  };
}

const PrintPresupuesto = ({ presupuesto }: PrintPresupuestoProps) => {
  const formatMoney = (n: number) => new Intl.NumberFormat('es-AR', { minimumFractionDigits: 2, maximumFractionDigits: 2 }).format(n);
  const clienteName = presupuesto.cliente?.razon_social || `${presupuesto.cliente?.nombres ?? ''} ${presupuesto.cliente?.apellidos ?? ''}`.trim();

  return (
    <Box id="print-presupuesto-content" sx={{ p: 0.5, maxWidth: '210mm', mx: 'auto', bgcolor: '#fff', color: '#000', '@media print': { p: 0.5 } }}>
      {/* Company Header with Logo and Document Info */}
      <Box sx={{ 
        display: 'flex', 
        alignItems: 'flex-start', 
        justifyContent: 'space-between', 
        mb: 1,
        p: 2,
        border: '2px solid #000',
        borderRadius: 2
      }}>
        {/* Left Side: Large Logo and Address */}
        <Box sx={{ mt: -3 }}>
          <Box 
            component="img" 
            src={logo} 
            alt="AgronorDeal Logo" 
            sx={{ 
              height: 140, 
              width: 'auto',
              mb: -2,
              display: 'block',
              '@media print': { height: 120, mb: -1.5 }
            }} 
          />
          <Typography variant="body2" sx={{ fontSize: '0.8rem', lineHeight: 1.3, color: '#000', fontWeight: 500 }}>
            Maipu 2646 - CP.4000 San Miguel de Tucumán
          </Typography>
          <Typography variant="body2" sx={{ fontSize: '0.8rem', color: '#000', fontWeight: 500, lineHeight: 1.3 }}>
            Tel. (0381) 989693 - (0381) 6419292
          </Typography>
        </Box>

        {/* Center: Warning */}
        <Box sx={{ textAlign: 'center', alignSelf: 'flex-start', mt: 0, ml: -8 }}>
          <Typography variant="body2" sx={{ fontSize: '0.75rem', fontStyle: 'italic', color: '#d32f2f', fontWeight: 700 }}>
            COMPROBANTE NO VÁLIDO COMO FACTURA
          </Typography>
          <Box sx={{ 
            display: 'inline-block',
            border: '2px solid #000',
            borderRadius: 1,
            px: 1,
            py: 0.3,
            mt: 0.5
          }}>
            <Typography variant="h6" sx={{ fontSize: '1.2rem', fontWeight: 700, color: '#000', lineHeight: 1 }}>
              X
            </Typography>
          </Box>
        </Box>

        {/* Right Side: Document Info and Fiscal Info */}
        <Box sx={{ textAlign: 'right' }}>
          {/* Document Type Text */}
          <Box sx={{ mb: 1 }}>
            <div style={{ fontWeight: 700, fontSize: '18px', color: '#000', marginBottom: '4px', fontFamily: 'Arial, sans-serif' }}>
              PRESUPUESTO
            </div>
            <div style={{ fontSize: '14px', color: '#000', marginBottom: '2px', fontFamily: 'Arial, sans-serif' }}>
              Nº: {presupuesto.numero}
            </div>
            <div style={{ fontSize: '14px', color: '#000', fontFamily: 'Arial, sans-serif' }}>
              Fecha: {presupuesto.fecha}
            </div>
          </Box>
          
          {/* CUIT and Fiscal Info */}
          <Typography variant="body2" sx={{ fontSize: '0.75rem', fontWeight: 600, mb: 0.2 }}>
            CUIT: 27-27961630-3
          </Typography>
          <Typography variant="body2" sx={{ fontSize: '0.75rem', fontWeight: 600 }}>
            INGRESOS BRUTOS: 27-27961630-3
          </Typography>
        </Box>
      </Box>

      {/* Client Info */}
      <Box sx={{ mb: 1, p: 1, bgcolor: '#f5f5f5', borderRadius: 1, border: '2px solid #000' }}>
        <Typography variant="body2" sx={{ fontSize: '0.85rem', mb: 0.5 }}>
          <strong>Razón Social:</strong> {clienteName}
        </Typography>
        <Typography variant="body2" sx={{ fontSize: '0.85rem', mb: 0.5 }}>
          <strong>Domicilio:</strong> {presupuesto.cliente?.direccion || 'No especificado'}
        </Typography>
        <Box sx={{ display: 'flex', gap: 3 }}>
          <Typography variant="body2" sx={{ fontSize: '0.85rem' }}>
            <strong>IVA:</strong> Responsable Inscripto
          </Typography>
          <Typography variant="body2" sx={{ fontSize: '0.85rem' }}>
            <strong>CUIT:</strong> {presupuesto.cliente?.cuit_cuil || 'N/A'}
          </Typography>
          <Typography variant="body2" sx={{ fontSize: '0.85rem' }}>
            <strong>Celular:</strong> {presupuesto.cliente?.telefono || 'N/A'}
          </Typography>
        </Box>
      </Box>

      {/* Sales Conditions */}
      <Box sx={{ mb: 1, p: 1, bgcolor: '#fff8e1', borderRadius: 1, border: '2px solid #000' }}>
        <Box sx={{ display: 'flex', gap: 3, alignItems: 'center' }}>
          <Typography variant="body2" sx={{ fontSize: '0.85rem' }}>
            <strong>Condiciones de Venta:</strong> {presupuesto.condiciones_pago || 'Contado'}
          </Typography>
          {presupuesto.validez_hasta && (
            <Typography variant="body2" sx={{ fontSize: '0.85rem' }}>
              <strong>Fecha de Vencimiento:</strong> {presupuesto.validez_hasta}
            </Typography>
          )}
        </Box>
      </Box>

      {/* Items Table */}
      <TableContainer component={Paper} variant="outlined" sx={{ mb: 3, border: '2px solid #1976d2' }}>
        <Table size="small">
          <TableHead>
            <TableRow sx={{ bgcolor: '#1976d2' }}>
              <TableCell sx={{ fontWeight: 700, width: '5%', fontSize: '0.8rem', color: '#fff', border: '1px solid #1976d2' }}>Item</TableCell>
              <TableCell sx={{ fontWeight: 700, width: '15%', fontSize: '0.8rem', color: '#fff', border: '1px solid #1976d2' }}>Código</TableCell>
              <TableCell sx={{ fontWeight: 700, width: '40%', fontSize: '0.8rem', color: '#fff', border: '1px solid #1976d2' }}>Detalle</TableCell>
              <TableCell align="center" sx={{ fontWeight: 700, width: '10%', fontSize: '0.8rem', color: '#fff', border: '1px solid #1976d2' }}>Cantidad</TableCell>
              <TableCell align="right" sx={{ fontWeight: 700, width: '15%', fontSize: '0.8rem', color: '#fff', border: '1px solid #1976d2' }}>P.U.</TableCell>
              <TableCell align="right" sx={{ fontWeight: 700, width: '15%', fontSize: '0.8rem', color: '#fff', border: '1px solid #1976d2' }}>Subtotal</TableCell>
            </TableRow>
          </TableHead>
          <TableBody>
            {(presupuesto.items || []).map((item, idx) => {
              const itemData = item as any; // Type casting to access extended properties
              return (
                <TableRow key={idx} sx={{ '&:nth-of-type(even)': { bgcolor: '#f9f9f9' } }}>
                  <TableCell sx={{ fontSize: '0.75rem', border: '1px solid #ddd' }}>{idx + 1}</TableCell>
                  <TableCell sx={{ fontSize: '0.75rem', border: '1px solid #ddd' }}>
                    {itemData.producto?.codigo || 'N/A'}
                  </TableCell>
                  <TableCell sx={{ fontSize: '0.75rem', border: '1px solid #ddd' }}>
                    {itemData.producto?.nombre || 'Producto'}
                  </TableCell>
                  <TableCell align="center" sx={{ fontSize: '0.75rem', border: '1px solid #ddd' }}>{item.cantidad}</TableCell>
                  <TableCell align="right" sx={{ fontSize: '0.75rem', border: '1px solid #ddd' }}>
                    $ {formatMoney(Number(item.precio_unitario))}
                  </TableCell>
                  <TableCell align="right" sx={{ fontSize: '0.75rem', border: '1px solid #ddd', fontWeight: 600 }}>
                    $ {formatMoney(Number(item.subtotal))}
                  </TableCell>
                </TableRow>
              );
            })}
          </TableBody>
        </Table>
      </TableContainer>

      {/* Totals Section */}
      <Box sx={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start', mb: 3 }}>
        <Box sx={{ width: '58%' }}>
          {presupuesto.notas && (
            <Box sx={{ p: 2, bgcolor: '#fff8e1', borderRadius: 1, border: '1px solid #ffd54f' }}>
              <Typography variant="body2" sx={{ fontSize: '0.8rem', fontWeight: 700, mb: 0.5, color: '#f57c00' }}>
                📝 Observaciones:
              </Typography>
              <Typography variant="body2" sx={{ fontSize: '0.75rem', whiteSpace: 'pre-wrap', color: '#555' }}>
                {presupuesto.notas}
              </Typography>
            </Box>
          )}
        </Box>
        <Box sx={{ width: '38%', bgcolor: '#f5f5f5', p: 2, borderRadius: 1, border: '2px solid #1976d2' }}>
          <Box sx={{ mb: 1, display: 'flex', justifyContent: 'space-between', pb: 0.5 }}>
            <Typography variant="body2" sx={{ fontSize: '0.8rem' }}>Subtotal:</Typography>
            <Typography variant="body2" sx={{ fontSize: '0.8rem', fontWeight: 600 }}>
              $ {formatMoney(Number(presupuesto.subtotal))}
            </Typography>
          </Box>
          <Box sx={{ mb: 1, display: 'flex', justifyContent: 'space-between', pb: 0.5 }}>
            <Typography variant="body2" sx={{ fontSize: '0.8rem' }}>IVA (21%):</Typography>
            <Typography variant="body2" sx={{ fontSize: '0.8rem', fontWeight: 600 }}>
              $ {formatMoney(Number(presupuesto.impuesto))}
            </Typography>
          </Box>
          {presupuesto.descuento_valor && Number(presupuesto.descuento_valor) > 0 && (
            <Box sx={{ mb: 1, display: 'flex', justifyContent: 'space-between', pb: 0.5 }}>
              <Typography variant="body2" sx={{ fontSize: '0.8rem' }}>Descuento:</Typography>
              <Typography variant="body2" sx={{ fontSize: '0.8rem', fontWeight: 600, color: 'error.main' }}>
                -$ {formatMoney(Number(presupuesto.descuento_valor))}
              </Typography>
            </Box>
          )}
          <Box sx={{ mt: 1.5, pt: 1.5, borderTop: '3px solid #1976d2', display: 'flex', justifyContent: 'space-between', bgcolor: '#e3f2fd', p: 1, borderRadius: 1 }}>
            <Typography variant="body1" sx={{ fontWeight: 700, fontSize: '1rem', color: '#1976d2' }}>TOTAL $:</Typography>
            <Typography variant="body1" sx={{ fontWeight: 700, fontSize: '1rem', color: '#1976d2' }}>
              $ {formatMoney(Number(presupuesto.total))}
            </Typography>
          </Box>
        </Box>
      </Box>

      {/* Footer Note */}
      <Box sx={{ mt: 4, pt: 2, borderTop: '2px solid #1976d2', textAlign: 'center', bgcolor: '#f5f5f5', p: 1.5, borderRadius: 1 }}>
        <Typography variant="caption" sx={{ fontSize: '0.7rem', color: '#555', fontWeight: 500 }}>
          LA COTIZACIÓN NO INCLUYE IMPUESTOS. Entrega inmediata salvo ventas.
        </Typography>
        <Typography variant="caption" sx={{ fontSize: '0.65rem', color: '#777', display: 'block', mt: 0.5 }}>
          Documento generado por Sistema AgronorDeal
        </Typography>
      </Box>

      {/* Print Styles */}
      <style>
        {`
          @media print {
            body {
              margin: 0;
              padding: 0;
              -webkit-print-color-adjust: exact;
              print-color-adjust: exact;
            }
            @page {
              size: A4;
              margin: 15mm;
            }
          }
        `}
      </style>
    </Box>
  );
};

export default PrintPresupuesto;
