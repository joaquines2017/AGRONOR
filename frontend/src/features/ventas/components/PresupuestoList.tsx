import { useEffect, useMemo, useState } from 'react';
import { Box, Paper, Typography, Table, TableBody, TableCell, TableContainer, TableHead, TableRow, IconButton, Tooltip, Chip, TablePagination, TextField, Alert, Button, Snackbar, Dialog, DialogContent, DialogActions } from '@mui/material';
import SwapHorizIcon from '@mui/icons-material/SwapHoriz';
import PrintIcon from '@mui/icons-material/Print';
import { useNavigate } from 'react-router-dom';
import { ventasService } from '../services/ventasService';
import { Presupuesto } from '../types';
import VisibilityIcon from '@mui/icons-material/Visibility';
import EditIcon from '@mui/icons-material/Edit';
import DeleteIcon from '@mui/icons-material/Delete';
import { FileDownload as FileDownloadIcon, TableChart as TableChartIcon, PictureAsPdf as PictureAsPdfIcon } from '@mui/icons-material';
import { exportToCSV, exportToPDF, exportToXLSX } from '../../../utils/exportUtils';
import PresupuestoFormDialog from './PresupuestoFormDialog';
import PrintPresupuesto from './PrintPresupuesto';
import { previewPDF } from '../../../utils/pdfGenerator';

const PresupuestoList = () => {
  const [rows, setRows] = useState<Presupuesto[]>([]);
  const [q, setQ] = useState('');
  const [page, setPage] = useState(0);
  const [rowsPerPage, setRowsPerPage] = useState(10);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [success, setSuccess] = useState<string | null>(null);
  const [openForm, setOpenForm] = useState(false);
  const navigate = useNavigate();
  const [editing, setEditing] = useState<Presupuesto | null>(null);
  const [convertingId, setConvertingId] = useState<number | null>(null);
  const [printData, setPrintData] = useState<Presupuesto | null>(null);
  const [openPrintDialog, setOpenPrintDialog] = useState(false);

  const handlePrint = async (id: number) => {
    try {
      const full = await ventasService.obtenerPresupuesto(id);
      setPrintData(full);
      setOpenPrintDialog(true);
      // No auto-print, user will click the print button manually
    } catch (e) {
      setError('Error al cargar presupuesto para imprimir');
    }
  };

  const handlePreviewPDF = async () => {
    if (!printData) return;
    try {
      await previewPDF('print-presupuesto-content', `Presupuesto-${printData.numero}`);
    } catch (e) {
      setError('Error al generar vista previa del PDF');
      console.error(e);
    }
  };

  useEffect(() => {
    const load = async () => {
      setLoading(true);
      try {
        const data = await ventasService.listarPresupuestos();
        setRows(data);
        setError(null);
      } catch (e) {
        setError('Error al cargar presupuestos');
      } finally {
        setLoading(false);
      }
    };
    load();
  }, []);

  const filtered = useMemo(() => {
    const nq = q.toLowerCase();
    return rows.filter(r =>
      r.numero.toLowerCase().includes(nq) ||
      (r.cliente?.razon_social || `${r.cliente?.nombres ?? ''} ${r.cliente?.apellidos ?? ''}`)
        .toLowerCase()
        .includes(nq) ||
      r.estado.toLowerCase().includes(nq)
    );
  }, [rows, q]);

  const paged = useMemo(() => filtered.slice(page * rowsPerPage, page * rowsPerPage + rowsPerPage), [filtered, page, rowsPerPage]);

  const formatMoney = (n:number)=> new Intl.NumberFormat('es-AR', { minimumFractionDigits: 2, maximumFractionDigits: 2 }).format(n);
  const headers = ['Número', 'Fecha', 'Cliente', 'Estado', 'Total'];
  const csvRows = filtered.map(r => ({
    'Número': r.numero,
    'Fecha': r.fecha,
    'Cliente': (r.cliente?.razon_social || `${r.cliente?.nombres ?? ''} ${r.cliente?.apellidos ?? ''}`).trim(),
    'Estado': r.estado,
    'Total': `$ ${formatMoney(Number(r.total ?? 0))}`,
  }));
  const pdfBody = filtered.map(r => [r.numero, r.fecha, (r.cliente?.razon_social || `${r.cliente?.nombres ?? ''} ${r.cliente?.apellidos ?? ''}`).trim(), r.estado, `$ ${formatMoney(Number(r.total ?? 0))}`]);

  return (
    <Box sx={{ p: 3, width: '100%', overflow: 'hidden' }}>
      <Box sx={{ display: 'flex', alignItems: 'center', mb: 2, gap: 1.5 }}>
        <Typography variant="h5" component="h2" sx={{ fontWeight: 600, color: 'text.primary', mr: 1 }}>
          Presupuestos
        </Typography>
        <Box sx={{ flex: 1 }} />
        <TextField size="small" placeholder="Buscar por número, cliente, estado" value={q} onChange={e=>{ setQ(e.target.value); setPage(0); }} sx={{ width: 360 }} />
        <Tooltip title="Exportar CSV" arrow>
          <span>
            <IconButton size="small" sx={{ color:'primary.main' }} onClick={()=> exportToCSV(csvRows, { headers, fileName: 'presupuestos.csv' })}>
              <FileDownloadIcon />
            </IconButton>
          </span>
        </Tooltip>
        <Tooltip title="Exportar Excel (.xlsx)" arrow>
          <span>
            <IconButton size="small" sx={{ color:'success.main' }} onClick={()=> exportToXLSX(csvRows, { headers, sheetName: 'Presupuestos', fileName: 'presupuestos.xlsx' })}>
              <TableChartIcon />
            </IconButton>
          </span>
        </Tooltip>
        <Tooltip title="Exportar PDF" arrow>
          <span>
            <IconButton size="small" sx={{ color:'error.main' }} onClick={()=> exportToPDF(pdfBody, { headerRow: headers, title: 'Presupuestos', fileName: 'presupuestos.pdf', landscape: false })}>
              <PictureAsPdfIcon />
            </IconButton>
          </span>
        </Tooltip>
  <Button variant="contained" size="small" onClick={()=>{ setEditing(null); setOpenForm(true); }}>Nuevo Presupuesto</Button>
      </Box>

      {error && (<Alert severity="error" sx={{ mb:2 }}>{error}</Alert>)}

      <Paper elevation={1} sx={{ borderRadius: 2 }}>
        <TableContainer sx={{ maxHeight: 'calc(100vh - 220px)' }}>
          <Table stickyHeader size="small">
            <TableHead>
              <TableRow>
                <TableCell sx={{ bgcolor: 'primary.main', color: '#fff', fontWeight: 700 }}>Número</TableCell>
                <TableCell sx={{ bgcolor: 'primary.main', color: '#fff', fontWeight: 700 }}>Fecha</TableCell>
                <TableCell sx={{ bgcolor: 'primary.main', color: '#fff', fontWeight: 700 }}>Cliente</TableCell>
                <TableCell sx={{ bgcolor: 'primary.main', color: '#fff', fontWeight: 700 }}>Estado</TableCell>
                <TableCell align="right" sx={{ bgcolor: 'primary.main', color: '#fff', fontWeight: 700 }}>Total</TableCell>
                <TableCell align="right" sx={{ bgcolor: 'primary.main', color: '#fff', fontWeight: 700, width: 160 }}>Acciones</TableCell>
              </TableRow>
            </TableHead>
            <TableBody>
              {loading ? (
                <TableRow><TableCell colSpan={6} align="center" sx={{ py:6 }}>Cargando...</TableCell></TableRow>
              ) : paged.length === 0 ? (
                <TableRow><TableCell colSpan={6} align="center" sx={{ py:6 }}>No se encontraron presupuestos</TableCell></TableRow>
              ) : (
                paged.map(r => (
                  <TableRow key={r.id} hover>
                    <TableCell>{r.numero}</TableCell>
                    <TableCell>{r.fecha}</TableCell>
                    <TableCell>{r.cliente?.razon_social || `${r.cliente?.nombres ?? ''} ${r.cliente?.apellidos ?? ''}`.trim()}</TableCell>
                    <TableCell><Chip size="small" label={r.estado} color={r.estado === 'aceptado' ? 'success' : r.estado === 'rechazado' ? 'error' : 'default'} /></TableCell>
                    <TableCell align="right">$ {formatMoney(Number(r.total ?? 0))}</TableCell>
                    <TableCell align="right">
                      <Box sx={{ display:'flex', gap:0.25, justifyContent:'flex-end' }}>
                        <Tooltip title="Ver" arrow><IconButton size="small" sx={{ color:'secondary.dark' }}><VisibilityIcon fontSize="small" /></IconButton></Tooltip>
                        <Tooltip title="Editar" arrow>
                          <IconButton
                            size="small"
                            sx={{ color:'primary.dark' }}
                            onClick={async()=>{
                              try{
                                const full = await ventasService.obtenerPresupuesto(r.id);
                                setEditing(full);
                                setOpenForm(true);
                              } catch {}
                            }}
                          >
                            <EditIcon fontSize="small"/>
                          </IconButton>
                        </Tooltip>
                        <Tooltip title="Imprimir" arrow>
                          <IconButton
                            size="small"
                            sx={{ color:'info.main' }}
                            onClick={() => handlePrint(r.id)}
                          >
                            <PrintIcon fontSize="small"/>
                          </IconButton>
                        </Tooltip>
                        <Tooltip title="Convertir a pedido" arrow>
                          <span>
                            <IconButton
                              size="small"
                              sx={{ color:'success.dark' }}
                              disabled={convertingId === r.id}
                              onClick={async()=>{
                                if (!window.confirm('¿Convertir este presupuesto a pedido?')) return;
                                try{
                                  setConvertingId(r.id);
                                  const data = await ventasService.convertirPresupuesto(r.id);
                                  const pedidoLabel = (data?.numero || data?.pedido?.numero || data?.id || data?.pedidoId) ? ` (Pedido ${data?.numero || data?.pedido?.numero || data?.id || data?.pedidoId})` : '';
                                  setSuccess(`Convertido a pedido${pedidoLabel}`);
                                  const list = await ventasService.listarPresupuestos();
                                  setRows(list);
                                  navigate('/ventas/pedidos');
                                } catch {
                                  setSuccess('No se pudo convertir');
                                } finally {
                                  setConvertingId(null);
                                }
                              }}
                            >
                              <SwapHorizIcon fontSize="small"/>
                            </IconButton>
                          </span>
                        </Tooltip>
                        <Tooltip title="Eliminar" arrow><IconButton size="small" sx={{ color:'error.main' }} onClick={async()=>{ if (window.confirm('¿Eliminar presupuesto?')) { await ventasService.eliminarPresupuesto(r.id); const data = await ventasService.listarPresupuestos(); setRows(data); setSuccess('Presupuesto eliminado'); } }}><DeleteIcon fontSize="small"/></IconButton></Tooltip>
                      </Box>
                    </TableCell>
                  </TableRow>
                ))
              )}
            </TableBody>
          </Table>
        </TableContainer>
        <TablePagination component="div" count={filtered.length} page={page} onPageChange={(_e,n)=>setPage(n)} rowsPerPage={rowsPerPage} onRowsPerPageChange={(e)=>{ setRowsPerPage(parseInt(e.target.value,10)); setPage(0); }} rowsPerPageOptions={[5,10,25]} labelRowsPerPage="Filas por página" />
      </Paper>
      <PresupuestoFormDialog
        open={openForm}
        onClose={()=> setOpenForm(false)}
        presupuesto={editing}
  onSaved={async()=>{ const data = await ventasService.listarPresupuestos(); setRows(data); setSuccess(editing? 'Presupuesto actualizado' : 'Presupuesto creado'); setEditing(null);} }
        save={async(dto, id)=>{
          if (editing && id){
            return await ventasService.actualizarPresupuesto(id, dto as any);
          } else {
            return await ventasService.crearPresupuesto(dto as any);
          }
        }}
      />
      <Dialog open={openPrintDialog} onClose={() => setOpenPrintDialog(false)} maxWidth="md" fullWidth>
        <DialogContent>
          {printData && <PrintPresupuesto presupuesto={printData} />}
        </DialogContent>
        <DialogActions>
          <Button onClick={() => setOpenPrintDialog(false)}>Cerrar</Button>
          <Button variant="contained" onClick={handlePreviewPDF}>Imprimir</Button>
        </DialogActions>
      </Dialog>
      <Snackbar open={Boolean(success)} autoHideDuration={3000} onClose={()=> setSuccess(null)} message={success||''} />
    </Box>
  );
};

export default PresupuestoList;
