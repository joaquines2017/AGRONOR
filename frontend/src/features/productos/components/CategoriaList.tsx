import { useEffect, useMemo, useState } from 'react';
import { Box, Paper, Table, TableBody, TableCell, TableContainer, TableHead, TableRow, TextField, Typography, Alert, Button, Dialog, DialogTitle, DialogContent, DialogActions, Grid, IconButton, Tooltip, TablePagination } from '@mui/material';
import { catalogoProductoService, Categoria } from '../services/catalogoProductoService';
import { Add as AddIcon, Edit as EditIcon, Delete as DeleteIcon, FileDownload as FileDownloadIcon, TableChart as TableChartIcon, PictureAsPdf as PictureAsPdfIcon } from '@mui/icons-material';
import { exportToCSV, exportToPDF, exportToXLSX } from '@/utils/exportUtils';

function normalize(s: string){return (s||'').toLowerCase().normalize('NFD').replace(/\p{Diacritic}/gu,'');}

export default function CategoriaList(){
  const [items, setItems] = useState<Categoria[]>([]);
  const [loading, setLoading] = useState(true);
  const [q, setQ] = useState('');
  const [page, setPage] = useState(0);
  const [rowsPerPage, setRowsPerPage] = useState(10);
  const [error, setError] = useState<string|null>(null);
  const [open, setOpen] = useState(false);
  const [editing, setEditing] = useState<Categoria|null>(null);
  const [form, setForm] = useState<{ nombre: string; descripcion?: string }>({ nombre: ''});

  const load = async()=>{ setLoading(true); try{ const data = await catalogoProductoService.categorias(); setItems(data); setError(null);} catch(e){ setError('Error al cargar categorías'); console.error(e);} finally{ setLoading(false);} };
  useEffect(()=>{ load(); },[]);

  const filtered = useMemo(()=>{
    const nq = normalize(q);
    return items.filter(p=> normalize(p.nombre).includes(nq));
  },[items,q]);

  const displayed = filtered.slice(page * rowsPerPage, page * rowsPerPage + rowsPerPage);
  const handlePageChange = (_: unknown, newPage: number) => setPage(newPage);
  const handleRowsPerPageChange = (e: React.ChangeEvent<HTMLInputElement>) => { setRowsPerPage(parseInt(e.target.value, 10)); setPage(0); };

  return (
    <Box sx={{ p: 3, width: '100%', overflow: 'hidden' }}>
      <Box sx={{ display: 'flex', alignItems: 'center', mb: 2, gap: 1.5 }}>
        <Typography variant="h5" component="h2" sx={{ fontWeight: 600, color: 'text.primary', mr: 1 }}>
          Categorías
        </Typography>
        <Box sx={{ flex: 1 }} />
        <TextField size="small" placeholder="Buscar" value={q} onChange={e=> setQ(e.target.value)} sx={{ width: 280 }} />
        <Tooltip title="Exportar CSV" arrow>
          <span><IconButton size="small" sx={{ color:'primary.main' }} onClick={()=>{
            const headers = ['ID','Nombre'];
            const rows = filtered.map(m=> ({ ID: m.id, 'Nombre': m.nombre }));
            exportToCSV(rows, { headers, fileName: 'categorias.csv' });
          }}><FileDownloadIcon/></IconButton></span>
        </Tooltip>
        <Tooltip title="Exportar Excel (.xlsx)" arrow>
          <span><IconButton size="small" sx={{ color:'success.main' }} onClick={()=>{
            const headers = ['ID','Nombre'];
            const rows = filtered.map(m=> ({ ID: m.id, 'Nombre': m.nombre }));
            exportToXLSX(rows, { headers, sheetName:'Categorías', fileName:'categorias.xlsx' });
          }}><TableChartIcon/></IconButton></span>
        </Tooltip>
        <Tooltip title="Exportar PDF" arrow>
          <span><IconButton size="small" sx={{ color:'error.main' }} onClick={()=>{
            const headerRow = ['ID','Nombre'];
            const body = filtered.map(m=> [m.id, m.nombre]);
            exportToPDF(body, { headerRow, title:'Categorías', fileName:'categorias.pdf', landscape:false });
          }}><PictureAsPdfIcon/></IconButton></span>
        </Tooltip>
        <Button variant="contained" startIcon={<AddIcon />} onClick={()=>{ setEditing(null); setForm({ nombre: ''}); setOpen(true); }}>Nueva</Button>
      </Box>

      {error && (<Alert severity="error" sx={{ mb:2 }}>{error}</Alert>)}

      <Paper elevation={1} sx={{ borderRadius: 2 }}>
        <TableContainer sx={{ maxHeight: 'calc(100vh - 220px)' }}>
          <Table stickyHeader size="small">
            <TableHead>
              <TableRow>
                <TableCell sx={{ bgcolor: 'primary.main', color: '#fff', fontWeight: 700 }}>Nombre</TableCell>
                <TableCell sx={{ bgcolor: 'primary.main', color: '#fff', fontWeight: 700, width: 120 }} align="right">Acciones</TableCell>
              </TableRow>
            </TableHead>
            <TableBody>
              {loading ? (
                <TableRow><TableCell align="center" sx={{ py:6 }}>Cargando...</TableCell></TableRow>
              ) : filtered.length === 0 ? (
                <TableRow><TableCell align="center" sx={{ py:6 }}>No se encontraron categorías</TableCell></TableRow>
              ) : (
                displayed.map(m=> (
                  <TableRow key={m.id} hover sx={{
                    transition: 'background-color .15s ease',
                    '&:hover': {
                      backgroundColor: (theme) => theme.palette.grey[300],
                      '& > td': { backgroundColor: (theme) => theme.palette.grey[300], transition: 'background-color .15s ease' },
                      '& > th': { backgroundColor: (theme) => theme.palette.grey[300], transition: 'background-color .15s ease' },
                    },
                  }}>
                    <TableCell>{m.nombre}</TableCell>
                    <TableCell align="right" sx={{ width: 120 }}>
                      <Tooltip title="Editar"><IconButton size="small" onClick={()=>{ setEditing(m); setForm({ nombre: m.nombre }); setOpen(true); }}><EditIcon fontSize="small" /></IconButton></Tooltip>
                      <Tooltip title="Eliminar"><IconButton size="small" color="error" onClick={async()=>{ if (window.confirm('¿Eliminar categoría?')) { await catalogoProductoService.eliminarCategoria(m.id); await load(); } }}><DeleteIcon fontSize="small" /></IconButton></Tooltip>
                    </TableCell>
                  </TableRow>
                ))
              )}
            </TableBody>
          </Table>
        </TableContainer>
        <TablePagination
          component="div"
          count={filtered.length}
          page={page}
          onPageChange={handlePageChange}
          rowsPerPage={rowsPerPage}
          onRowsPerPageChange={handleRowsPerPageChange}
          rowsPerPageOptions={[5,10,25]}
          labelRowsPerPage="Filas por página"
        />
      </Paper>

      <Dialog open={open} onClose={()=>setOpen(false)} maxWidth="sm" fullWidth>
        <DialogTitle>{editing ? 'Editar categoría' : 'Nueva categoría'}</DialogTitle>
        <DialogContent dividers>
          <Grid container spacing={2}>
            <Grid item xs={12}>
              <TextField label="Nombre" value={form.nombre} onChange={e=> setForm(prev=> ({...prev, nombre: e.target.value}))} fullWidth size="small" />
            </Grid>
            <Grid item xs={12}>
              <TextField label="Descripción" value={form.descripcion||''} onChange={e=> setForm(prev=> ({...prev, descripcion: e.target.value}))} fullWidth size="small" multiline minRows={2} />
            </Grid>
          </Grid>
        </DialogContent>
        <DialogActions>
          <Button onClick={()=>setOpen(false)}>Cancelar</Button>
          <Button variant="contained" onClick={async()=>{ if (editing) { await catalogoProductoService.actualizarCategoria(editing.id, form); } else { await catalogoProductoService.crearCategoria(form); } setOpen(false); await load(); }} disabled={!form.nombre?.trim()}>Guardar</Button>
        </DialogActions>
      </Dialog>
    </Box>
  );
}
