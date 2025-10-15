import { useEffect, useMemo, useState } from 'react';
import {
  Box,
  Paper,
  Table,
  TableBody,
  TableCell,
  TableContainer,
  TableHead,
  TableRow,
  TablePagination,
  IconButton,
  Button,
  Typography,
  Chip,
  Tooltip,
  TextField,
  Alert,
} from '@mui/material';
import { Edit as EditIcon, Delete as DeleteIcon, Add as AddIcon, FileDownload as FileDownloadIcon, TableChart as TableChartIcon, PictureAsPdf as PictureAsPdfIcon } from '@mui/icons-material';
import { exportToCSV, exportToPDF, exportToXLSX } from '@/utils/exportUtils';
import { clienteService } from '../services/clienteService';
import { Cliente } from '../types';
import ClienteFormDialog from './ClienteFormDialog';
import DeleteConfirmDialog from '../../../components/DeleteConfirmDialog';

const formatClienteNombre = (c: Cliente) => {
  if (c.razon_social) return c.razon_social;
  const nombres = [c.nombres, c.apellidos].filter(Boolean).join(' ').trim();
  return nombres || `Cliente #${c.id}`;
};

const formatDocumento = (c: Cliente) => {
  const tipo = c.tipo_documento?.abreviatura || c.tipo_documento?.nombre || '';
  return [tipo, c.numero_documento].filter(Boolean).join(' ');
};

const getDireccionCorta = (c: Cliente) => {
  const linea = c.calle ? `${c.calle} ${c.numero ?? ''}`.trim() : c.direccion;
  return [linea, c.localidad?.nombre, c.provincia?.nombre].filter(Boolean).join(', ');
};

const getDireccionCompleta = (c: Cliente) => {
  const linea = c.calle ? `${c.calle} ${c.numero ?? ''}`.trim() : c.direccion;
  const pisoDepto = c.piso && c.depto ? `Piso ${c.piso} Depto ${c.depto}` : c.piso ? `Piso ${c.piso}` : c.depto ? `Depto ${c.depto}` : '';
  const partes = [
    linea,
    pisoDepto,
    c.barrio?.nombre,
    c.localidad?.nombre,
    c.provincia?.nombre,
    c.pais?.nombre,
    c.codigo_postal,
  ];
  return partes.filter(Boolean).join(', ');
};

const normalize = (v: unknown) =>
  (v ?? '')
    .toString()
    .toLowerCase()
    .normalize('NFD')
    .replace(/[\u0300-\u036f]/g, '');

const ClienteList = () => {
  const [clientes, setClientes] = useState<Cliente[]>([]);
  const [loading, setLoading] = useState(true);
  const [page, setPage] = useState(0);
  const [rowsPerPage, setRowsPerPage] = useState(10);
  const [searchTerm, setSearchTerm] = useState('');
  const [error, setError] = useState<string | null>(null);
  const [isFormOpen, setIsFormOpen] = useState(false);
  const [selected, setSelected] = useState<Cliente | null>(null);
  const [isDeleteOpen, setIsDeleteOpen] = useState(false);

  useEffect(() => {
    const load = async () => {
      try {
        setLoading(true);
        const data = await clienteService.getAll();
        setClientes(data);
        setError(null);
      } catch (err) {
        console.error('Error loading clientes:', err);
        setError('Error al cargar los clientes');
      } finally {
        setLoading(false);
      }
    };
    load();
  }, []);

  const filtered = useMemo(() => {
    const q = normalize(searchTerm);
    if (!q) return clientes;
    return clientes.filter((c) => {
      const nombre = normalize(formatClienteNombre(c));
      const doc = normalize(formatDocumento(c));
      const cuit = normalize(c.cuit_cuil);
      const contacto = normalize([c.correo, c.telefono].filter(Boolean).join(' '));
      const domicilio = normalize([c.direccion, c.calle, c.codigo_postal, c.localidad?.nombre, c.provincia?.nombre].filter(Boolean).join(' '));
      return (
        nombre.includes(q) ||
        doc.includes(q) ||
        cuit.includes(q) ||
        contacto.includes(q) ||
        domicilio.includes(q)
      );
    });
  }, [clientes, searchTerm]);

  const displayed = filtered.slice(page * rowsPerPage, page * rowsPerPage + rowsPerPage);

  const handlePageChange = (_: unknown, newPage: number) => setPage(newPage);
  const handleRowsPerPageChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    setRowsPerPage(parseInt(e.target.value, 10));
    setPage(0);
  };

  const openCreate = () => { setSelected(null); setIsFormOpen(true); };
  const openEdit = (c: Cliente) => { setSelected(c); setIsFormOpen(true); };
  const onFormClose = async (updated?: boolean) => {
    setIsFormOpen(false);
    setSelected(null);
    if (updated) {
      try {
        setLoading(true);
        const data = await clienteService.getAll();
        setClientes(data);
      } finally {
        setLoading(false);
      }
    }
  };

  const onDelete = (c: Cliente) => { setSelected(c); setIsDeleteOpen(true); };
  const onDeleteConfirm = async () => {
    if (!selected) return;
    try {
      await clienteService.delete(selected.id);
      const data = await clienteService.getAll();
      setClientes(data);
    } catch (e) {
      setError('Error al eliminar el cliente');
    } finally {
      setIsDeleteOpen(false);
      setSelected(null);
    }
  };

  return (
    <Box sx={{ p: 3, width: '100%', overflow: 'hidden' }}>
      <Box sx={{ display: 'flex', alignItems: 'center', mb: 2, gap: 1.5 }}>
        <Typography variant="h5" component="h2" sx={{ fontWeight: 600, color: 'text.primary', mr: 1 }}>
          Clientes
        </Typography>
        <Box sx={{ flex: 1 }} />
        <TextField
          value={searchTerm}
          onChange={(e) => { setSearchTerm(e.target.value); setPage(0); }}
          size="small"
          placeholder="Buscar nombre, documento, CUIT/CUIL, correo, teléfono o domicilio"
          variant="outlined"
          sx={{ width: 360 }}
        />
        <Tooltip title="Exportar CSV" arrow>
          <span>
            <IconButton size="small" sx={{ color:'primary.main' }} onClick={()=>{
              const headers = ['ID','Nombre','Documento','CUIT/CUIL','Correo','Teléfono','Domicilio','Estado'];
              const rows = filtered.map(c=> ({
                ID: c.id,
                'Nombre': formatClienteNombre(c),
                'Documento': formatDocumento(c),
                'CUIT/CUIL': c.cuit_cuil || '',
                'Correo': c.correo || '',
                'Teléfono': c.telefono || '',
                'Domicilio': getDireccionCompleta(c),
                'Estado': c.activo ? 'Activo' : 'Inactivo'
              }));
              exportToCSV(rows, { headers, fileName: 'clientes.csv' });
            }}>
              <FileDownloadIcon />
            </IconButton>
          </span>
        </Tooltip>
        <Tooltip title="Exportar Excel (.xlsx)" arrow>
          <span>
            <IconButton size="small" sx={{ color:'success.main' }} onClick={()=>{
              const headers = ['ID','Nombre','Documento','CUIT/CUIL','Correo','Teléfono','Domicilio','Estado'];
              const rows = filtered.map(c=> ({
                ID: c.id,
                'Nombre': formatClienteNombre(c),
                'Documento': formatDocumento(c),
                'CUIT/CUIL': c.cuit_cuil || '',
                'Correo': c.correo || '',
                'Teléfono': c.telefono || '',
                'Domicilio': getDireccionCompleta(c),
                'Estado': c.activo ? 'Activo' : 'Inactivo'
              }));
              exportToXLSX(rows, { headers, sheetName: 'Clientes', fileName: 'clientes.xlsx' });
            }}>
              <TableChartIcon />
            </IconButton>
          </span>
        </Tooltip>
        <Tooltip title="Exportar PDF" arrow>
          <span>
            <IconButton size="small" sx={{ color:'error.main' }} onClick={()=>{
              const headerRow = ['ID','Nombre','Documento','CUIT/CUIL','Correo','Teléfono','Domicilio','Estado'];
              const body = filtered.map(c=> [
                c.id,
                formatClienteNombre(c),
                formatDocumento(c),
                c.cuit_cuil || '',
                c.correo || '',
                c.telefono || '',
                getDireccionCompleta(c),
                c.activo ? 'Activo' : 'Inactivo'
              ]);
              exportToPDF(body, { headerRow, title: 'Clientes', fileName: 'clientes.pdf', landscape: true });
            }}>
              <PictureAsPdfIcon />
            </IconButton>
          </span>
        </Tooltip>
        <Button
          variant="contained"
          color="primary"
          startIcon={<AddIcon />}
          onClick={openCreate}
          sx={{ boxShadow: 'none', minHeight: 32, px: 1.5, '& .MuiButton-startIcon': { mr: 0.5 }, '&:hover': { boxShadow: 'none' } }}
          size="small"
        >
          Nuevo Cliente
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
                <TableCell sx={{ bgcolor: 'primary.main', color: '#fff', fontWeight: 700, minWidth: 220 }}>Cliente</TableCell>
                <TableCell sx={{ bgcolor: 'primary.main', color: '#fff', fontWeight: 700, width: 180 }}>Documento</TableCell>
                <TableCell sx={{ bgcolor: 'primary.main', color: '#fff', fontWeight: 700, width: 140 }}>CUIT/CUIL</TableCell>
                <TableCell sx={{ bgcolor: 'primary.main', color: '#fff', fontWeight: 700, minWidth: 220 }}>Correo</TableCell>
                <TableCell sx={{ bgcolor: 'primary.main', color: '#fff', fontWeight: 700, width: 140 }}>Teléfono</TableCell>
                <TableCell sx={{ bgcolor: 'primary.main', color: '#fff', fontWeight: 700, minWidth: 260 }}>Domicilio</TableCell>
                <TableCell sx={{ bgcolor: 'primary.main', color: '#fff', fontWeight: 700, width: 110 }}>Estado</TableCell>
                <TableCell align="right" sx={{ bgcolor: 'primary.main', color: '#fff', fontWeight: 700, width: 110 }}>Acciones</TableCell>
              </TableRow>
            </TableHead>
            <TableBody>
              {loading ? (
                <TableRow>
                  <TableCell colSpan={8} align="center" sx={{ py: 6 }}>
                    Cargando...
                  </TableCell>
                </TableRow>
              ) : displayed.length === 0 ? (
                <TableRow>
                  <TableCell colSpan={8} align="center" sx={{ py: 6 }}>
                    No se encontraron clientes
                  </TableCell>
                </TableRow>
              ) : (
                displayed.map((c) => (
                  <TableRow
                    key={c.id}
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
                        {formatClienteNombre(c)}
                      </Typography>
                    </TableCell>
                    <TableCell sx={{ width: 180 }}>
                      <Typography noWrap sx={{ color: 'text.primary' }}>{formatDocumento(c)}</Typography>
                    </TableCell>
                    <TableCell sx={{ width: 140 }}>
                      <Typography noWrap sx={{ color: 'text.primary' }}>{c.cuit_cuil || '-'}</Typography>
                    </TableCell>
                    <TableCell sx={{ minWidth: 220 }}>
                      <Typography noWrap sx={{ color: 'text.primary' }}>
                        {c.correo || '-'}
                      </Typography>
                    </TableCell>
                    <TableCell sx={{ width: 140 }}>
                      <Typography noWrap sx={{ color: 'text.primary' }}>
                        {c.telefono || '-'}
                      </Typography>
                    </TableCell>
                    <TableCell sx={{ minWidth: 260 }}>
                      <Tooltip title={getDireccionCompleta(c)} arrow>
                        <Typography noWrap sx={{ color: 'text.primary' }}>{getDireccionCorta(c)}</Typography>
                      </Tooltip>
                    </TableCell>
                    <TableCell sx={{ width: 110 }}>
                      <Chip label={c.activo ? 'Activo' : 'Inactivo'} color={c.activo ? 'success' : 'error'} size="small" sx={{ fontWeight: 500, minWidth: 68 }} />
                    </TableCell>
                    <TableCell align="right" sx={{ width: 110 }}>
                      <Box sx={{ display: 'flex', gap: 0.25, justifyContent: 'flex-end' }}>
                        <Tooltip title="Editar" arrow>
                          <IconButton onClick={() => openEdit(c)} size="small" sx={{ color: 'primary.dark' }}>
                            <EditIcon fontSize="small" />
                          </IconButton>
                        </Tooltip>
                        <Tooltip title="Eliminar" arrow>
                          <IconButton onClick={() => onDelete(c)} size="small" sx={{ color: 'error.main' }}>
                            <DeleteIcon fontSize="small" />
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
          onPageChange={handlePageChange}
          rowsPerPage={rowsPerPage}
          onRowsPerPageChange={handleRowsPerPageChange}
          rowsPerPageOptions={[5, 10, 25]}
          labelRowsPerPage="Filas por página"
        />
      </Paper>

      <ClienteFormDialog open={isFormOpen} onClose={onFormClose} cliente={selected} />
      <DeleteConfirmDialog
        open={isDeleteOpen}
        onClose={() => setIsDeleteOpen(false)}
        onConfirm={onDeleteConfirm}
        title="Eliminar Cliente"
        content={`¿Está seguro que desea eliminar al cliente ${selected ? (selected.razon_social || `${selected.nombres || ''} ${selected.apellidos || ''}`.trim() || `#${selected.id}`) : ''}?`}
      />
    </Box>
  );
};

export default ClienteList;
