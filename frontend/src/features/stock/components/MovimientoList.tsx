import { useEffect, useMemo, useState } from 'react';
import { Box, Paper, Table, TableBody, TableCell, TableContainer, TableHead, TableRow, TextField, Typography, Alert, Button, MenuItem, Dialog, DialogTitle, DialogContent, DialogActions, Grid, IconButton, Tooltip, Stack, TablePagination } from '@mui/material';
import { FileDownload as FileDownloadIcon, TableChart as TableChartIcon, PictureAsPdf as PictureAsPdfIcon } from '@mui/icons-material';
import { stockService, TipoMovimiento, MovimientoStockDTO } from '../services/stockService';
import { productoService, ProductoDTO } from '../../productos/services/productoService';
import { exportToCSV, exportToPDF, exportToXLSX } from '@/utils/exportUtils';

export default function MovimientoList(){
  const [items, setItems] = useState<MovimientoStockDTO[]>([]);
  const [loading, setLoading] = useState(true);
  const [q, setQ] = useState('');
  const [fDesde, setFDesde] = useState<string>('');
  const [fHasta, setFHasta] = useState<string>('');
  const [error, setError] = useState<string|null>(null);
  const [open, setOpen] = useState(false);
  const [productos, setProductos] = useState<ProductoDTO[]>([]);
  const [page, setPage] = useState(0);
  const [rowsPerPage, setRowsPerPage] = useState(25);
  const [total, setTotal] = useState(0);
  const [form, setForm] = useState<{ id_producto: number; tipo: TipoMovimiento; cantidad: number; motivo?: string; referencia?: string }>({ id_producto: 0, tipo: 'ENTRADA', cantidad: 0 });
  const currentProduct = useMemo(()=> productos.find(p=> p.id === form.id_producto), [productos, form.id_producto]);
  const exceedsStock = useMemo(()=> form.tipo === 'SALIDA' && currentProduct ? Number(form.cantidad) > Number(currentProduct.stock||0) : false, [form.tipo, form.cantidad, currentProduct]);
  const decimalsNotAllowed = useMemo(()=>{
    if (!currentProduct) return false;
    const allows = (currentProduct.unidad_medida as any)?.permite_decimales;
    if (allows === false) {
      return !Number.isInteger(Number(form.cantidad));
    }
    return false;
  }, [currentProduct, form.cantidad]);

  const load = async()=>{
    setLoading(true);
    try{
      const resp = await stockService.listar({
        q: q || undefined,
        desde: fDesde || undefined,
        hasta: fHasta || undefined,
        page,
        pageSize: rowsPerPage,
      });
      setItems(resp.data);
      setTotal(resp.total);
      setError(null);
    }catch(e){ setError('Error al cargar movimientos'); console.error(e);} finally { setLoading(false);} }

  useEffect(()=>{ (async()=>{ try{ const prods = await productoService.list(); setProductos(prods);} catch(e){ console.error(e);} })(); },[]);
  useEffect(()=>{ setPage(0); },[q,fDesde,fHasta]);
  useEffect(()=>{ load(); },[q,fDesde,fHasta,page,rowsPerPage]);

  const crear = async()=>{
    await stockService.crear(form);
    setOpen(false);
    setForm({ id_producto: 0, tipo: 'ENTRADA', cantidad: 0 });
    await load();
  };

  return (
    <Box sx={{ p: 3, width: '100%', overflow: 'hidden' }}>
      <Box sx={{ display: 'flex', alignItems: 'center', mb: 2, gap: 1.5, flexWrap: 'wrap' }}>
        <Typography variant="h5" component="h2" sx={{ fontWeight: 600, color: 'text.primary', mr: 1 }}>
          Movimientos de Stock
        </Typography>
        <Box sx={{ flex: 1, minWidth: 12 }} />
        <Stack direction="row" spacing={1} alignItems="center" sx={{ flexWrap:'wrap' }}>
          <TextField size="small" placeholder="Buscar por producto, tipo, motivo, referencia..." value={q} onChange={e=> setQ(e.target.value)} sx={{ width: 420 }} />
          <TextField type="date" size="small" label="Desde" InputLabelProps={{ shrink: true }} value={fDesde} onChange={e=> setFDesde(e.target.value)} />
          <TextField type="date" size="small" label="Hasta" InputLabelProps={{ shrink: true }} value={fHasta} onChange={e=> setFHasta(e.target.value)} />
          <Button size="small" onClick={()=>{ setQ(''); setFDesde(''); setFHasta(''); }}>Limpiar</Button>
        </Stack>
        <Tooltip title="Exportar CSV" arrow>
          <span><IconButton size="small" sx={{ color:'primary.main' }} onClick={()=>{
            const headers = ['Fecha','Producto','Tipo','Cantidad','Stock Ant.','Stock Nue.','Motivo','Referencia'];
            (async()=>{
              const respAll = await stockService.listar({ q: q||undefined, desde: fDesde||undefined, hasta: fHasta||undefined, all: true });
              const rows = respAll.data.map(m=> ({
                'Fecha': new Date(m.fecha_creacion).toLocaleString(),
                'Producto': m.producto ? `${m.producto.codigo} - ${m.producto.nombre}` : m.id_producto,
                'Tipo': m.tipo,
                'Cantidad': Number(m.cantidad ?? 0),
                'Stock Ant.': Number(m.stock_anterior ?? 0),
                'Stock Nue.': Number(m.stock_nuevo ?? 0),
                'Motivo': m.motivo || '',
                'Referencia': m.referencia || ''
              }));
              exportToCSV(rows, { headers, fileName: 'movimientos_stock.csv' });
            })();
          }}><FileDownloadIcon/></IconButton></span>
        </Tooltip>
        <Tooltip title="Exportar Excel (.xlsx)" arrow>
          <span><IconButton size="small" sx={{ color:'success.main' }} onClick={()=>{
            const headers = ['Fecha','Producto','Tipo','Cantidad','Stock Ant.','Stock Nue.','Motivo','Referencia'];
            (async()=>{
              const respAll = await stockService.listar({ q: q||undefined, desde: fDesde||undefined, hasta: fHasta||undefined, all: true });
              const rows = respAll.data.map(m=> ({
                'Fecha': new Date(m.fecha_creacion).toLocaleString(),
                'Producto': m.producto ? `${m.producto.codigo} - ${m.producto.nombre}` : m.id_producto,
                'Tipo': m.tipo,
                'Cantidad': Number(m.cantidad ?? 0),
                'Stock Ant.': Number(m.stock_anterior ?? 0),
                'Stock Nue.': Number(m.stock_nuevo ?? 0),
                'Motivo': m.motivo || '',
                'Referencia': m.referencia || ''
              }));
              exportToXLSX(rows, { headers, sheetName:'Movimientos', fileName:'movimientos_stock.xlsx' });
            })();
          }}><TableChartIcon/></IconButton></span>
        </Tooltip>
        <Tooltip title="Exportar PDF" arrow>
          <span><IconButton size="small" sx={{ color:'error.main' }} onClick={()=>{
            const headerRow = ['Fecha','Producto','Tipo','Cantidad','Stock Ant.','Stock Nue.','Motivo','Referencia'];
            (async()=>{
              const respAll = await stockService.listar({ q: q||undefined, desde: fDesde||undefined, hasta: fHasta||undefined, all: true });
              const body = respAll.data.map(m=> [
                new Date(m.fecha_creacion).toLocaleString(),
                (m.producto ? `${m.producto.codigo} - ${m.producto.nombre}` : m.id_producto),
                m.tipo,
                Number(m.cantidad ?? 0).toFixed(2),
                Number(m.stock_anterior ?? 0).toFixed(2),
                Number(m.stock_nuevo ?? 0).toFixed(2),
                m.motivo || '',
                m.referencia || ''
              ]);
              exportToPDF(body, { headerRow, title:'Movimientos de Stock', fileName:'movimientos_stock.pdf', landscape:true });
            })();
          }}><PictureAsPdfIcon/></IconButton></span>
        </Tooltip>
        <Button variant="contained" onClick={()=>setOpen(true)}>Nuevo movimiento</Button>
      </Box>

      {error && (<Alert severity="error" sx={{ mb:2 }}>{error}</Alert>)}

      <Paper elevation={1} sx={{ borderRadius: 2 }}>
        <TableContainer sx={{ maxHeight: 'calc(100vh - 220px)' }}>
          <Table stickyHeader size="small">
            <TableHead>
              <TableRow>
                <TableCell sx={{ bgcolor: 'primary.main', color: '#fff', fontWeight: 700 }}>Fecha</TableCell>
                <TableCell sx={{ bgcolor: 'primary.main', color: '#fff', fontWeight: 700 }}>Producto</TableCell>
                <TableCell sx={{ bgcolor: 'primary.main', color: '#fff', fontWeight: 700, width: 100 }}>Tipo</TableCell>
                <TableCell sx={{ bgcolor: 'primary.main', color: '#fff', fontWeight: 700, width: 120 }} align="right">Cantidad</TableCell>
                <TableCell sx={{ bgcolor: 'primary.main', color: '#fff', fontWeight: 700, width: 120 }} align="right">Stock Ant.</TableCell>
                <TableCell sx={{ bgcolor: 'primary.main', color: '#fff', fontWeight: 700, width: 120 }} align="right">Stock Nue.</TableCell>
                <TableCell sx={{ bgcolor: 'primary.main', color: '#fff', fontWeight: 700 }}>Motivo</TableCell>
                <TableCell sx={{ bgcolor: 'primary.main', color: '#fff', fontWeight: 700 }}>Ref.</TableCell>
              </TableRow>
            </TableHead>
            <TableBody>
              {loading ? (
                <TableRow><TableCell colSpan={8} align="center" sx={{ py:6 }}>Cargando...</TableCell></TableRow>
              ) : items.length === 0 ? (
                <TableRow><TableCell colSpan={8} align="center" sx={{ py:6 }}>No se encontraron movimientos</TableCell></TableRow>
              ) : (
                items.map((m: MovimientoStockDTO) => (
                  <TableRow key={m.id} hover>
                    <TableCell>{new Date(m.fecha_creacion).toLocaleString()}</TableCell>
                    <TableCell>{m.producto ? `${m.producto.codigo} - ${m.producto.nombre}` : m.id_producto}</TableCell>
                    <TableCell>{m.tipo}</TableCell>
                    <TableCell align="right">{m.tipo === 'SALIDA' ? '-' : ''}{Number(m.cantidad).toFixed(2)}</TableCell>
                    <TableCell align="right">{Number(m.stock_anterior).toFixed(2)}</TableCell>
                    <TableCell align="right">{Number(m.stock_nuevo).toFixed(2)}</TableCell>
                    <TableCell>{m.motivo || ''}</TableCell>
                    <TableCell>{m.referencia || ''}</TableCell>
                  </TableRow>
                ))
              )}
            </TableBody>
          </Table>
        </TableContainer>
        <TablePagination
          component="div"
          count={total}
          page={page}
          onPageChange={(_e, n)=> setPage(n)}
          rowsPerPage={rowsPerPage}
          onRowsPerPageChange={(e)=>{ setRowsPerPage(parseInt(e.target.value,10)); setPage(0); }}
          rowsPerPageOptions={[10,25,50,100]}
          labelRowsPerPage="Filas por página"
        />
      </Paper>

      <Dialog open={open} onClose={()=>setOpen(false)} maxWidth="sm" fullWidth>
        <DialogTitle>Nuevo movimiento</DialogTitle>
        <DialogContent dividers>
          <Grid container spacing={2}>
            <Grid item xs={12}>
              <TextField select label="Producto" value={form.id_producto} onChange={e=> setForm(prev=> ({...prev, id_producto: Number(e.target.value)}))} fullWidth size="small">
                <MenuItem value={0} disabled>Seleccione...</MenuItem>
                {productos.map(p=> <MenuItem key={p.id} value={p.id}>{p.codigo} - {p.nombre}</MenuItem>)}
              </TextField>
            </Grid>
            {currentProduct && (
              <Grid item xs={12}>
                <Typography variant="body2" color="text.secondary">
                  {`Unidad: ${currentProduct.unidad_medida?.abreviatura || '-'}`}  •  
                  Stock actual: {Number(currentProduct.stock||0).toFixed(2)}{typeof currentProduct.stock_minimo === 'number' ? `  •  Stock mínimo: ${Number(currentProduct.stock_minimo).toFixed(2)}` : ''}
                </Typography>
              </Grid>
            )}
            <Grid item xs={12} sm={4}>
              <TextField select label="Tipo" value={form.tipo} onChange={e=> setForm(prev=> ({...prev, tipo: e.target.value as TipoMovimiento}))} fullWidth size="small">
                <MenuItem value="ENTRADA">ENTRADA</MenuItem>
                <MenuItem value="SALIDA">SALIDA</MenuItem>
                <MenuItem value="AJUSTE">AJUSTE</MenuItem>
              </TextField>
            </Grid>
            <Grid item xs={12} sm={4}>
              <TextField 
                label={form.tipo === 'AJUSTE' ? 'Stock final' : 'Cantidad'} 
                type="number" 
                value={form.cantidad} 
                onChange={e=> setForm(prev=> ({...prev, cantidad: Number(e.target.value)}))} 
                fullWidth 
                size="small" 
                error={exceedsStock || decimalsNotAllowed} 
                helperText={exceedsStock ? 'No puede retirar más que el stock disponible' : (decimalsNotAllowed ? 'Esta unidad no permite decimales' : undefined)} 
                inputProps={{ step: (currentProduct?.unidad_medida?.permite_decimales === false ? 1 : 0.01) }}
              />
            </Grid>
            <Grid item xs={12} sm={4}>
              <TextField label="Referencia" value={form.referencia||''} onChange={e=> setForm(prev=> ({...prev, referencia: e.target.value}))} fullWidth size="small" />
            </Grid>
            <Grid item xs={12}>
              <TextField label="Motivo" value={form.motivo||''} onChange={e=> setForm(prev=> ({...prev, motivo: e.target.value}))} fullWidth size="small" multiline minRows={2} />
            </Grid>
          </Grid>
        </DialogContent>
        <DialogActions>
          <Button onClick={()=>setOpen(false)}>Cancelar</Button>
          <Button onClick={crear} variant="contained" disabled={form.id_producto===0 || form.cantidad<=0 || exceedsStock || decimalsNotAllowed}>Guardar</Button>
        </DialogActions>
      </Dialog>
    </Box>
  );
}
