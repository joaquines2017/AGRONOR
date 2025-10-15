import { useEffect, useMemo, useState } from 'react';
import { Box, Paper, Table, TableBody, TableCell, TableContainer, TableHead, TableRow, TablePagination, IconButton, Button, Typography, TextField, Alert, Tooltip, Chip } from '@mui/material';
import { Add as AddIcon, Edit as EditIcon, Delete as DeleteIcon, FileDownload as FileDownloadIcon, TableChart as TableChartIcon, PictureAsPdf as PictureAsPdfIcon } from '@mui/icons-material';
import * as XLSX from 'xlsx';
import jsPDF from 'jspdf';
import autoTable from 'jspdf-autotable';
import { proveedorService, ProveedorDTO } from '../services/proveedorService';
import ProveedorFormDialog from './ProveedorFormDialog';
import DeleteConfirmDialog from '../../../components/DeleteConfirmDialog';

const normalize = (v: unknown) => (v ?? '').toString().toLowerCase();

export default function ProveedorList(){
  const [items, setItems] = useState<ProveedorDTO[]>([]);
  const [loading, setLoading] = useState(true);
  const [page, setPage] = useState(0);
  const [rowsPerPage, setRowsPerPage] = useState(10);
  const [q, setQ] = useState('');
  const [error, setError] = useState<string|null>(null);
  const [openForm, setOpenForm] = useState(false);
  const [selected, setSelected] = useState<ProveedorDTO|null>(null);
  const [openDelete, setOpenDelete] = useState(false);

  const load = async()=>{ try{ setLoading(true); const data = await proveedorService.list('all'); setItems(data); setError(null);} catch{ setError('Error al cargar'); } finally{ setLoading(false);} };
  useEffect(()=>{ load(); },[]);

  const filtered = useMemo(()=>{
    const n = normalize(q);
    const arr0 = !n ? items : items.filter(p=> [p.razon_social,p.cuit,p.contacto,p.correo,p.telefono,p.direccion]
      .filter(Boolean).map(normalize).some(s=> s.includes(n)));
    // Interpretar estado dentro del texto: 'inactivo' tiene prioridad sobre 'activo'
    const hasInactivo = /\b(inactivo|inactivos)\b/i.test(q);
    const hasActivo = /\b(activo|activos)\b/i.test(q) && !hasInactivo;
    if (hasInactivo) return arr0.filter(p=> !p.activo);
    if (hasActivo) return arr0.filter(p=> p.activo);
    return arr0;
  },[items,q]);
  const displayed = filtered.slice(page*rowsPerPage, page*rowsPerPage+rowsPerPage);

  const onFormClose = async (ok?: boolean)=>{ setOpenForm(false); setSelected(null); if(ok) await load(); };
  const onDeleteConfirm = async ()=>{ if(!selected) return; try{ await proveedorService.remove(selected.id); await load(); } finally { setOpenDelete(false); setSelected(null);} };

  return (
    <Box sx={{ p:3, width:'100%', overflow:'hidden' }}>
      <Box sx={{ display:'flex', alignItems:'center', mb:2, gap:1.5 }}>
        <Typography variant="h5" sx={{ fontWeight:600 }}>Proveedores</Typography>
        <Box sx={{ flex:1 }} />
        <TextField size="small" value={q} onChange={e=>{ setQ(e.target.value); setPage(0);} } placeholder="Buscar por razón social, contacto, correo, CUIT, estado (activo/inactivo)" sx={{ width:420 }} />
  <Tooltip title="Exportar CSV"><span><IconButton sx={{ color:'primary.main' }} onClick={()=>{
          const params = new URLSearchParams();
          // Derivar estado desde el texto
          const hasInactivo = /\b(inactivo|inactivos)\b/i.test(q);
          const hasActivo = /\b(activo|activos)\b/i.test(q) && !hasInactivo;
          const estado = hasInactivo ? 'inactivos' : hasActivo ? 'activos' : 'all';
          if (estado) params.set('estado', estado);
          if (q) params.set('q', q);
          const url = `/api/proveedores/export/csv?${params.toString()}`;
          window.open(url, '_blank');
  }}><FileDownloadIcon /></IconButton></span></Tooltip>
  <Tooltip title="Exportar Excel (.xlsx)"><span><IconButton sx={{ color:'success.main' }} onClick={()=>{
          const header = ['ID','Razón Social','CUIT','Contacto','Correo','Teléfono','Dirección','Estado'];
          const rows = filtered.map(p=> ({
            ID: p.id,
            'Razón Social': p.razon_social,
            CUIT: p.cuit||'',
            Contacto: p.contacto||'',
            Correo: p.correo||'',
            Teléfono: p.telefono||'',
            Dirección: p.direccion||'',
            Estado: p.activo?'Activo':'Inactivo'
          }));
          const ws = XLSX.utils.json_to_sheet(rows, { header: header as any });
          const wb = XLSX.utils.book_new();
          XLSX.utils.book_append_sheet(wb, ws, 'Proveedores');
          XLSX.writeFile(wb, 'proveedores.xlsx');
  }}><TableChartIcon /></IconButton></span></Tooltip>
  <Tooltip title="Exportar PDF"><span><IconButton sx={{ color:'error.main' }} onClick={()=>{
          const doc = new jsPDF({ orientation: 'landscape' });
          const head = [['ID','Razón Social','CUIT','Contacto','Correo','Teléfono','Dirección','Estado']];
          const body = filtered.map(p=> [p.id, p.razon_social, p.cuit||'', p.contacto||'', p.correo||'', p.telefono||'', p.direccion||'', p.activo?'Activo':'Inactivo']);
          autoTable(doc, {
            head,
            body,
            styles: { fontSize: 8 },
            headStyles: { fillColor: [25,118,210] },
            margin: { top: 14 },
            didDrawPage: (data)=> { doc.setFontSize(12); doc.text('Proveedores', data.settings.margin.left, 10); }
          });
          doc.save('proveedores.pdf');
        }}><PictureAsPdfIcon /></IconButton></span></Tooltip>
        <Button variant="contained" startIcon={<AddIcon />} onClick={()=>{ setSelected(null); setOpenForm(true);} } size="small">Nuevo Proveedor</Button>
      </Box>
      {error && <Alert severity="error" sx={{ mb:2 }}>{error}</Alert>}
      <Paper elevation={1} sx={{ borderRadius:2 }}>
        <TableContainer sx={{ maxHeight:'calc(100vh - 220px)' }}>
          <Table stickyHeader size="small">
            <TableHead>
              <TableRow>
                <TableCell sx={{ bgcolor:'primary.main', color:'#fff', fontWeight:700, minWidth:220 }}>Proveedor</TableCell>
                <TableCell sx={{ bgcolor:'primary.main', color:'#fff', fontWeight:700, width:140 }}>CUIT</TableCell>
                <TableCell sx={{ bgcolor:'primary.main', color:'#fff', fontWeight:700, width:220 }}>Contacto</TableCell>
                <TableCell sx={{ bgcolor:'primary.main', color:'#fff', fontWeight:700, width:220 }}>Correo</TableCell>
                <TableCell sx={{ bgcolor:'primary.main', color:'#fff', fontWeight:700, width:140 }}>Teléfono</TableCell>
                <TableCell sx={{ bgcolor:'primary.main', color:'#fff', fontWeight:700, minWidth:260 }}>Dirección</TableCell>
                <TableCell sx={{ bgcolor:'primary.main', color:'#fff', fontWeight:700, width:110 }}>Estado</TableCell>
                <TableCell align="right" sx={{ bgcolor:'primary.main', color:'#fff', fontWeight:700, width:110 }}>Acciones</TableCell>
              </TableRow>
            </TableHead>
            <TableBody>
              {loading ? (
                <TableRow><TableCell colSpan={7} align="center" sx={{ py:6 }}>Cargando...</TableCell></TableRow>
              ): displayed.length===0 ? (
                <TableRow><TableCell colSpan={7} align="center" sx={{ py:6 }}>No se encontraron proveedores</TableCell></TableRow>
              ) : (
                displayed.map(p=> (
                  <TableRow key={p.id} hover sx={{
                    transition: 'background-color .15s ease',
                    '&:hover': {
                      backgroundColor: (theme) => theme.palette.grey[300],
                      '& > td': { backgroundColor: (theme) => theme.palette.grey[300] },
                      '& > th': { backgroundColor: (theme) => theme.palette.grey[300] },
                    },
                  }}>
                    <TableCell sx={{ minWidth: 220 }}>
                      <Typography noWrap sx={{ fontWeight: 700, color: 'text.primary', lineHeight: 1.1 }}>{p.razon_social}</Typography>
                    </TableCell>
                    <TableCell sx={{ width:140 }}>{p.cuit || '-'}</TableCell>
                    <TableCell sx={{ width:220 }}>{p.contacto || '-'}</TableCell>
                    <TableCell sx={{ width:220 }}>{p.correo || '-'}</TableCell>
                    <TableCell sx={{ width:140 }}>{p.telefono || '-'}</TableCell>
                    <TableCell sx={{ minWidth:260 }}>{p.direccion || '-'}</TableCell>
                    <TableCell sx={{ width:110 }}>
                      <Chip label={p.activo ? 'Activo':'Inactivo'} color={p.activo ? 'success':'error'} size="small" sx={{ fontWeight: 500, minWidth: 68 }} />
                    </TableCell>
                    <TableCell align="right" sx={{ width:110 }}>
                      <Box sx={{ display:'flex', gap:0.25, justifyContent:'flex-end' }}>
                        <Tooltip title="Editar"><IconButton size="small" onClick={()=>{ setSelected(p); setOpenForm(true);} }><EditIcon fontSize="small" /></IconButton></Tooltip>
                        <Tooltip title="Eliminar"><IconButton size="small" color="error" onClick={()=>{ setSelected(p); setOpenDelete(true);} }><DeleteIcon fontSize="small" /></IconButton></Tooltip>
                      </Box>
                    </TableCell>
                  </TableRow>
                ))
              )}
            </TableBody>
          </Table>
        </TableContainer>
        <TablePagination component="div" count={filtered.length} page={page} onPageChange={(_,p)=>setPage(p)} rowsPerPage={rowsPerPage} onRowsPerPageChange={e=>{ setRowsPerPage(parseInt(e.target.value,10)); setPage(0);} } rowsPerPageOptions={[5,10,25]} labelRowsPerPage="Filas por página" />
      </Paper>
      <ProveedorFormDialog open={openForm} onClose={onFormClose} proveedor={selected} />
      <DeleteConfirmDialog open={openDelete} onClose={()=>setOpenDelete(false)} onConfirm={onDeleteConfirm} title="Eliminar Proveedor" content={`¿Eliminar al proveedor ${selected?.razon_social || ''}?`} />
    </Box>
  );
}
