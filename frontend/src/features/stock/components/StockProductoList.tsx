import { useEffect, useMemo, useState } from 'react';
import { Box, Paper, Typography, Table, TableBody, TableCell, TableContainer, TableHead, TableRow, IconButton, Tooltip, TextField, Chip, TablePagination, Avatar } from '@mui/material';
import { productoService, ProductoDTO } from '../../productos/services/productoService';
import { FileDownload as FileDownloadIcon, TableChart as TableChartIcon, PictureAsPdf as PictureAsPdfIcon } from '@mui/icons-material';
import { exportToCSV, exportToPDF, exportToXLSX } from '../../../utils/exportUtils';

const StockProductoList = () => {
  const [rows, setRows] = useState<ProductoDTO[]>([]);
  const [q, setQ] = useState('');
  const [page, setPage] = useState(0);
  const [rowsPerPage, setRowsPerPage] = useState(10);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    const load = async () => {
      setLoading(true);
      try {
        const data = await productoService.list();
        setRows(data);
        setError(null);
      } catch (e) {
        setError('Error al cargar productos');
      } finally {
        setLoading(false);
      }
    };
    load();
  }, []);

  const filtered = useMemo(() => {
    const nq = q.toLowerCase();
    return rows.filter(r =>
      (r.codigo || '').toLowerCase().includes(nq) ||
      (r.nombre || '').toLowerCase().includes(nq) ||
      (r.marca?.nombre || '').toLowerCase().includes(nq) ||
      (r.categoria?.nombre || '').toLowerCase().includes(nq)
    );
  }, [rows, q]);

  const paged = useMemo(() => filtered.slice(page * rowsPerPage, page * rowsPerPage + rowsPerPage), [filtered, page, rowsPerPage]);

  const formatMoney = (n:number)=> new Intl.NumberFormat('es-AR', { minimumFractionDigits: 2, maximumFractionDigits: 2 }).format(n);
  const headers = ['Código', 'Producto', 'Marca', 'Categoría', 'Stock', 'Mínimo', 'Precio Venta'];
  const csvRows = filtered.map(r => ({
    'Código': r.codigo,
    'Producto': r.nombre,
    'Marca': r.marca?.nombre || '',
    'Categoría': r.categoria?.nombre || '',
    'Stock': r.stock,
    'Mínimo': r.stock_minimo,
    'Precio Venta': `$ ${formatMoney(Number(r.precio_venta || 0))}`,
  }));
  const pdfBody = filtered.map(r => [r.codigo, r.nombre, r.marca?.nombre || '', r.categoria?.nombre || '', String(r.stock), String(r.stock_minimo), `$ ${formatMoney(Number(r.precio_venta || 0))}`]);

  return (
    <Box sx={{ p: 3, width: '100%', overflow: 'hidden' }}>
      <Box sx={{ display: 'flex', alignItems: 'center', mb: 2, gap: 1.5 }}>
        <Typography variant="h5" component="h2" sx={{ fontWeight: 600, color: 'text.primary', mr: 1 }}>
          Stock por producto
        </Typography>
        <Box sx={{ flex: 1 }} />
        <TextField size="small" placeholder="Buscar por código, nombre, marca, categoría" value={q} onChange={e=>{ setQ(e.target.value); setPage(0); }} sx={{ width: 420 }} />
        <Tooltip title="Exportar CSV" arrow>
          <span>
            <IconButton size="small" sx={{ color:'primary.main' }} onClick={()=> exportToCSV(csvRows, { headers, fileName: 'stock-productos.csv' })}>
              <FileDownloadIcon />
            </IconButton>
          </span>
        </Tooltip>
        <Tooltip title="Exportar Excel (.xlsx)" arrow>
          <span>
            <IconButton size="small" sx={{ color:'success.main' }} onClick={()=> exportToXLSX(csvRows, { headers, sheetName: 'Stock', fileName: 'stock-productos.xlsx' })}>
              <TableChartIcon />
            </IconButton>
          </span>
        </Tooltip>
        <Tooltip title="Exportar PDF" arrow>
          <span>
            <IconButton size="small" sx={{ color:'error.main' }} onClick={()=> exportToPDF(pdfBody, { headerRow: headers, title: 'Stock por producto', fileName: 'stock-productos.pdf', landscape: false })}>
              <PictureAsPdfIcon />
            </IconButton>
          </span>
        </Tooltip>
      </Box>

      {error && (<Box sx={{ mb:2, color:'error.main' }}>{error}</Box>)}

      <Paper elevation={1} sx={{ borderRadius: 2 }}>
        <TableContainer sx={{ maxHeight: 'calc(100vh - 220px)' }}>
          <Table stickyHeader size="small">
            <TableHead>
              <TableRow>
                <TableCell sx={{ bgcolor: 'primary.main', color: '#fff', fontWeight: 700 }}>Código</TableCell>
                <TableCell sx={{ bgcolor: 'primary.main', color: '#fff', fontWeight: 700 }}>Producto</TableCell>
                <TableCell sx={{ bgcolor: 'primary.main', color: '#fff', fontWeight: 700 }}>Marca</TableCell>
                <TableCell sx={{ bgcolor: 'primary.main', color: '#fff', fontWeight: 700 }}>Categoría</TableCell>
                <TableCell align="right" sx={{ bgcolor: 'primary.main', color: '#fff', fontWeight: 700 }}>Stock</TableCell>
                <TableCell align="right" sx={{ bgcolor: 'primary.main', color: '#fff', fontWeight: 700 }}>Mínimo</TableCell>
                <TableCell align="right" sx={{ bgcolor: 'primary.main', color: '#fff', fontWeight: 700 }}>Precio Venta</TableCell>
              </TableRow>
            </TableHead>
            <TableBody>
              {loading ? (
                <TableRow><TableCell colSpan={7} align="center" sx={{ py:6 }}>Cargando...</TableCell></TableRow>
              ) : paged.length === 0 ? (
                <TableRow><TableCell colSpan={7} align="center" sx={{ py:6 }}>No se encontraron productos</TableCell></TableRow>
              ) : (
                paged.map(r => (
                  <TableRow key={r.id} hover>
                    <TableCell>
                      <Box sx={{ display:'flex', alignItems:'center', gap:1 }}>
                        {r.url_imagen ? (
                          <Avatar variant="rounded" src={r.url_imagen} sx={{ width: 32, height: 32 }} />
                        ) : (
                          <Avatar variant="rounded" sx={{ width: 32, height: 32, bgcolor:'grey.200', color:'text.secondary', fontSize: 14 }}>{(r.nombre||'').slice(0,1).toUpperCase()}</Avatar>
                        )}
                        <Box>
                          <Typography variant="body2" sx={{ fontWeight: 600 }}>{r.codigo}</Typography>
                        </Box>
                      </Box>
                    </TableCell>
                    <TableCell>{r.nombre}</TableCell>
                    <TableCell>{r.marca?.nombre || '-'}</TableCell>
                    <TableCell>{r.categoria?.nombre || '-'}</TableCell>
                    <TableCell align="right">
                      <Chip size="small" label={r.stock} color={r.stock <= (r.stock_minimo||0) ? 'error' : 'default'} variant={r.stock <= (r.stock_minimo||0) ? 'filled' : 'outlined'} />
                    </TableCell>
                    <TableCell align="right">{r.stock_minimo}</TableCell>
                    <TableCell align="right">$ {formatMoney(Number(r.precio_venta || 0))}</TableCell>
                  </TableRow>
                ))
              )}
            </TableBody>
          </Table>
        </TableContainer>
        <TablePagination component="div" count={filtered.length} page={page} onPageChange={(_e,n)=>setPage(n)} rowsPerPage={rowsPerPage} onRowsPerPageChange={(e)=>{ setRowsPerPage(parseInt(e.target.value,10)); setPage(0); }} rowsPerPageOptions={[5,10,25,50]} labelRowsPerPage="Filas por página" />
      </Paper>
    </Box>
  );
};

export default StockProductoList;
