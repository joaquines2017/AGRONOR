import { useEffect, useMemo, useState } from 'react';
import { Box, Button, Chip, IconButton, Paper, Table, TableBody, TableCell, TableContainer, TableHead, TableRow, TextField, Tooltip, Typography, Alert, TablePagination } from '@mui/material';
import { Edit, Delete, Add as AddIcon, FileDownload as FileDownloadIcon, TableChart as TableChartIcon, PictureAsPdf as PictureAsPdfIcon } from '@mui/icons-material';
import { exportToCSV, exportToPDF, exportToXLSX } from '@/utils/exportUtils';
import { Barrio } from '../types';
import { barrioService } from '../services/barrioService';
import BarrioFormDialog from './BarrioFormDialog';

function normalize(s: string){return (s||'').toLowerCase().normalize('NFD').replace(/\p{Diacritic}/gu,'');}

export default function BarrioList(){
  const [items, setItems] = useState<Barrio[]>([]);
  const [loading, setLoading] = useState(true);
  const [q, setQ] = useState('');
  const [openForm, setOpenForm] = useState<{open:boolean; item: Barrio|null}>({open:false, item:null});
  const [error, setError] = useState<string|null>(null);
  const [page, setPage] = useState(0);
  const [rowsPerPage, setRowsPerPage] = useState(10);

  const load = async()=>{
    setLoading(true);
    try{
      const data = await barrioService.list();
      setItems(data);
      setError(null);
    } catch (e) {
      console.error('Error al cargar barrios', e);
      setError('Error al cargar los barrios');
    } finally{ setLoading(false);} };
  useEffect(()=>{ load(); },[]);

  const filtered = useMemo(()=>{
    const nq = normalize(q);
    return items.filter(it=> normalize(it.nombre).includes(nq) || normalize(it.localidad?.nombre||'').includes(nq) || normalize(it.localidad?.provincia?.nombre||'').includes(nq));
  },[items,q]);

  const remove = async(id:number)=>{ await barrioService.remove(id); await load(); };
  const displayed = filtered.slice(page * rowsPerPage, page * rowsPerPage + rowsPerPage);

  return (
    <Box sx={{ p: 3, width: '100%', overflow: 'hidden' }}>
      <Box sx={{ display: 'flex', alignItems: 'center', mb: 2, gap: 1.5 }}>
        <Typography variant="h5" component="h2" sx={{ fontWeight: 600, color: 'text.primary', mr: 1 }}>
          Barrios
        </Typography>
        <Box sx={{ flex: 1 }} />
        <TextField
          size="small"
          placeholder="Buscar barrio, localidad, provincia"
          value={q}
          onChange={e=>{ setQ(e.target.value); setPage(0); }}
          variant="outlined"
          sx={{ width: 320 }}
        />
        <Tooltip title="Exportar CSV" arrow>
          <span><IconButton size="small" sx={{ color:'primary.main' }} onClick={()=>{
            const headers = ['ID','Barrio','Localidad','Provincia','Estado'];
            const rows = filtered.map(b=> ({ ID: b.id, 'Barrio': b.nombre, 'Localidad': b.localidad?.nombre || '', 'Provincia': b.localidad?.provincia?.nombre || '', 'Estado': (b as any).activo ? 'Activo' : 'Inactivo' }));
            exportToCSV(rows, { headers, fileName: 'barrios.csv' });
          }}><FileDownloadIcon/></IconButton></span>
        </Tooltip>
        <Tooltip title="Exportar Excel (.xlsx)" arrow>
          <span><IconButton size="small" sx={{ color:'success.main' }} onClick={()=>{
            const headers = ['ID','Barrio','Localidad','Provincia','Estado'];
            const rows = filtered.map(b=> ({
              ID: b.id,
              'Barrio': b.nombre,
              'Localidad': b.localidad?.nombre || '',
              'Provincia': b.localidad?.provincia?.nombre || '',
              'Estado': (b as any).activo ? 'Activo' : 'Inactivo'
            }));
            exportToXLSX(rows, { headers, sheetName:'Barrios', fileName:'barrios.xlsx' });
          }}><TableChartIcon/></IconButton></span>
        </Tooltip>
        <Tooltip title="Exportar PDF" arrow>
          <span><IconButton size="small" sx={{ color:'error.main' }} onClick={()=>{
            const headerRow = ['ID','Barrio','Localidad','Provincia','Estado'];
            const body = filtered.map(b=> [b.id, b.nombre, b.localidad?.nombre || '', b.localidad?.provincia?.nombre || '', (b as any).activo ? 'Activo' : 'Inactivo']);
            exportToPDF(body, { headerRow, title:'Barrios', fileName:'barrios.pdf', landscape:false });
          }}><PictureAsPdfIcon/></IconButton></span>
        </Tooltip>
        <Button
          variant="contained"
          startIcon={<AddIcon />}
          onClick={()=>setOpenForm({open:true,item:null})}
          sx={{
            boxShadow: 'none',
            minHeight: 32,
            px: 1.5,
            '& .MuiButton-startIcon': { mr: 0.5 },
            '&:hover': { boxShadow: 'none' }
          }}
          size="small"
        >
          Nuevo Barrio
        </Button>
      </Box>

      {error && (
        <Alert severity="error" sx={{ mb: 2 }}>
          {error}
        </Alert>
      )}

      <Paper elevation={1} sx={{ borderRadius: 2 }}>
        <TableContainer sx={{ maxHeight: 'calc(100vh - 220px)' }}>
          <Table stickyHeader size="small">
            <TableHead>
              <TableRow>
                <TableCell sx={{ bgcolor: 'primary.main', color: '#fff', fontWeight: 700, minWidth: 220 }}>Barrio</TableCell>
                <TableCell sx={{ bgcolor: 'primary.main', color: '#fff', fontWeight: 700, minWidth: 220 }}>Localidad</TableCell>
                <TableCell sx={{ bgcolor: 'primary.main', color: '#fff', fontWeight: 700, minWidth: 220 }}>Provincia</TableCell>
                <TableCell sx={{ bgcolor: 'primary.main', color: '#fff', fontWeight: 700, width: 110 }}>Estado</TableCell>
                <TableCell align="right" sx={{ bgcolor: 'primary.main', color: '#fff', fontWeight: 700, width: 110 }}>Acciones</TableCell>
              </TableRow>
            </TableHead>
            <TableBody>
              {loading ? (
                <TableRow>
                  <TableCell colSpan={5} align="center" sx={{ py: 6 }}>
                    Cargando...
                  </TableCell>
                </TableRow>
              ) : displayed.length === 0 ? (
                <TableRow>
                  <TableCell colSpan={5} align="center" sx={{ py: 6 }}>
                    No se encontraron barrios
                  </TableCell>
                </TableRow>
              ) : (
                displayed.map(row=> (
                  <TableRow
                    key={row.id}
                    hover
                    sx={{
                      transition: 'background-color .15s ease',
                      '&:hover': {
                        backgroundColor: (theme) => theme.palette.grey[300],
                        '& > td': {
                          backgroundColor: (theme) => theme.palette.grey[300],
                          transition: 'background-color .15s ease',
                        },
                        '& > th': {
                          backgroundColor: (theme) => theme.palette.grey[300],
                          transition: 'background-color .15s ease',
                        },
                      },
                    }}
                  >
                    <TableCell sx={{ minWidth: 220 }}>
                      <Typography noWrap sx={{ fontWeight: 700, color: 'text.primary', lineHeight: 1.1 }}>
                        {row.nombre}
                      </Typography>
                    </TableCell>
                    <TableCell sx={{ minWidth: 220 }}>
                      <Typography noWrap sx={{ color: 'text.primary' }}>
                        {row.localidad?.nombre}
                      </Typography>
                    </TableCell>
                    <TableCell sx={{ minWidth: 220 }}>
                      <Typography noWrap sx={{ color: 'text.secondary' }}>
                        {row.localidad?.provincia?.nombre}
                      </Typography>
                    </TableCell>
                    <TableCell sx={{ width: 110 }}>
                      <Chip size="small" color={(row as any).activo? 'success':'error'} label={(row as any).activo? 'Activo':'Inactivo'} sx={{ fontWeight: 500, minWidth: 68 }} />
                    </TableCell>
                    <TableCell align="right" sx={{ width: 110 }}>
                      <Box sx={{ display: 'flex', gap: 0.25, justifyContent: 'flex-end' }}>
                        <Tooltip title="Editar" arrow>
                          <IconButton size="small" sx={{ color: 'primary.dark' }} onClick={()=>setOpenForm({open:true,item:row})}>
                            <Edit fontSize="small"/>
                          </IconButton>
                        </Tooltip>
                        <Tooltip title="Eliminar" arrow>
                          <IconButton size="small" sx={{ color: 'error.main' }} onClick={()=>remove(row.id)}>
                            <Delete fontSize="small"/>
                          </IconButton>
                        </Tooltip>
                      </Box>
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
          onPageChange={(_e, newPage) => setPage(newPage)}
          rowsPerPage={rowsPerPage}
          onRowsPerPageChange={(e: React.ChangeEvent<HTMLInputElement>) => { setRowsPerPage(parseInt(e.target.value,10)); setPage(0); }}
          rowsPerPageOptions={[5, 10, 25]}
          labelRowsPerPage="Filas por página"
        />
      </Paper>

      {openForm.open && (
        <BarrioFormDialog open={openForm.open} barrio={openForm.item} onClose={(ok)=>{ setOpenForm({open:false,item:null}); if(ok) load(); }} />
      )}
    </Box>
  );
}
