import { useState, useEffect } from 'react';
import { Box, Paper, IconButton, Button, Typography, Tooltip, Chip, Alert, Table, TableBody, TableCell, TableContainer, TableHead, TableRow, TextField, TablePagination } from '@mui/material';
import {
  EditOutlined as EditIcon,
  DeleteOutline as DeleteIcon,
  Add as AddIcon,
  FileDownload as FileDownloadIcon,
  TableChart as TableChartIcon,
  PictureAsPdf as PictureAsPdfIcon,
  ShieldOutlined as ShieldIcon,
} from '@mui/icons-material';
import { exportToCSVUrl, exportToPDF, exportToXLSX } from '@/utils/exportUtils';
import { Role } from '../types';
import { roleService } from '../services/roleService';
import RoleFormDialog from './RoleFormDialog'
import DeleteConfirmDialog from '../../../components/DeleteConfirmDialog';

const RoleList = () => {
  const [roles, setRoles] = useState<Role[]>([]);
  const [loading, setLoading] = useState(true);
  const [selectedRole, setSelectedRole] = useState<Role | null>(null);
  const [isFormOpen, setIsFormOpen] = useState(false);
  const [isDeleteDialogOpen, setIsDeleteDialogOpen] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [search, setSearch] = useState('');
  const [page, setPage] = useState(0);
  const [rowsPerPage, setRowsPerPage] = useState(10);

  useEffect(() => {
    loadRoles();
  }, []);

  const loadRoles = async () => {
    try {
      setLoading(true);
      const data = await roleService.getAll();
      setRoles(data);
      setError(null);
    } catch (err) {
      setError('Error al cargar los roles');
      console.error('Error loading roles:', err);
    } finally {
      setLoading(false);
    }
  };

  const handleEdit = (role: Role) => {
    setSelectedRole(role);
    setIsFormOpen(true);
  };

  const handleDelete = (role: Role) => {
    setSelectedRole(role);
    setIsDeleteDialogOpen(true);
  };

  const handleDeleteConfirm = async () => {
    if (!selectedRole) return;

    try {
      await roleService.delete(selectedRole.id);
      await loadRoles();
      setIsDeleteDialogOpen(false);
      setSelectedRole(null);
    } catch (err) {
      setError('Error al eliminar el rol');
      console.error('Error deleting role:', err);
    }
  };

  const handleFormClose = (updated?: boolean) => {
    setIsFormOpen(false);
    setSelectedRole(null);
    if (updated) {
      loadRoles();
    }
  };

  const normalize = (v: unknown) =>
    (v ?? '')
      .toString()
      .toLowerCase()
      .normalize('NFD')
      .replace(/[\u0300-\u036f]/g, '');

  const filteredRoles = roles.filter((r) => {
    const q = normalize(search);
    if (!q) return true;
    const any: any = r as any;
    const name = normalize(any?.nombre ?? any?.nombre_rol ?? any?.name ?? '');
    const desc = normalize(any?.descripcion ?? '');
    const permisoText = (() => {
      if (!any?.permisos) return '';
      try {
        const entries = Object.entries(any.permisos as Record<string, string[] | unknown>)
          .map(([cat, val]) => `${cat} ${(Array.isArray(val) ? val.join(' ') : '')}`)
          .join(' ');
        return normalize(entries);
      } catch {
        return '';
      }
    })();
    return name.includes(q) || desc.includes(q) || permisoText.includes(q);
  });

  const paginatedRoles = filteredRoles.slice(page * rowsPerPage, page * rowsPerPage + rowsPerPage);

  const handleChangePage = (_: unknown, newPage: number) => setPage(newPage);
  const handleChangeRowsPerPage = (e: React.ChangeEvent<HTMLInputElement>) => {
    setRowsPerPage(parseInt(e.target.value, 10));
    setPage(0);
  };

  return (
    <Box sx={{ p: 3, width: '100%', overflow: 'hidden' }}>
      <Box sx={{ display: 'flex', alignItems: 'center', mb: 2, gap: 1.5 }}>
        <Typography variant="h5" component="h2" sx={{ fontWeight: 600, color: 'text.primary', mr: 1 }}>
          Gestión de Roles
        </Typography>
        <Box sx={{ flex: 1 }} />
        <TextField
          value={search}
          onChange={(e) => { setSearch(e.target.value); setPage(0); }}
          size="small"
          placeholder="Buscar rol, descripción o permiso"
          variant="outlined"
          sx={{ width: 320 }}
        />
        <Tooltip title="Exportar CSV" arrow>
          <span><IconButton size="small" sx={{ color:'primary.main' }} onClick={()=> exportToCSVUrl('/api/roles/export/csv', { q: search })}><FileDownloadIcon/></IconButton></span>
        </Tooltip>
        <Tooltip title="Exportar Excel (.xlsx)" arrow>
          <span><IconButton size="small" sx={{ color:'success.main' }} onClick={()=>{
            const headers = ['ID','Rol','Descripción','Permisos'];
            const rows = filteredRoles.map((r:any)=> ({
              ID: r.id,
              'Rol': (r?.nombre ?? r?.nombre_rol ?? r?.name ?? ''),
              'Descripción': r?.descripcion || '',
              'Permisos': r?.permisos ? Object.entries(r.permisos).map(([c,p])=> `${c}: ${Array.isArray(p)?p.join(', '):''}`).join(' | ') : ''
            }));
            exportToXLSX(rows, { headers, sheetName:'Roles', fileName:'roles.xlsx' });
          }}><TableChartIcon/></IconButton></span>
        </Tooltip>
        <Tooltip title="Exportar PDF" arrow>
          <span><IconButton size="small" sx={{ color:'error.main' }} onClick={()=>{
            const headerRow = ['ID','Rol','Descripción','Permisos'];
            const body = filteredRoles.map((r:any)=> [
              r.id,
              (r?.nombre ?? r?.nombre_rol ?? r?.name ?? ''),
              r?.descripcion || '',
              r?.permisos ? Object.entries(r.permisos).map(([c,p])=> `${c}: ${Array.isArray(p)?p.join(', '):''}`).join(' | ') : ''
            ]);
            exportToPDF(body, { headerRow, title:'Roles', fileName:'roles.pdf', landscape:true });
          }}><PictureAsPdfIcon/></IconButton></span>
        </Tooltip>
        <Button
          variant="contained"
          color="primary"
          startIcon={<AddIcon />}
          onClick={() => setIsFormOpen(true)}
          sx={{ 
            boxShadow: 'none',
            minHeight: 32,
            px: 1.5,
            '& .MuiButton-startIcon': { mr: 0.5 },
            '&:hover': { boxShadow: 'none' }
          }}
          size="small"
        >
          Nuevo Rol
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
              <TableCell sx={{ bgcolor: 'primary.main', color: '#fff', fontWeight: 700, width: 260 }}>Rol</TableCell>
              <TableCell sx={{ bgcolor: 'primary.main', color: '#fff', fontWeight: 700, minWidth: 280 }}>Permisos</TableCell>
              <TableCell sx={{ bgcolor: 'primary.main', color: '#fff', fontWeight: 700, width: 110 }}>Estado</TableCell>
              <TableCell align="right" sx={{ bgcolor: 'primary.main', color: '#fff', fontWeight: 700, width: 110 }}>Acciones</TableCell>
            </TableRow>
          </TableHead>
          <TableBody>
            {loading ? (
              <TableRow>
                <TableCell colSpan={4} align="center" sx={{ py: 6 }}>
                  Cargando...
                </TableCell>
              </TableRow>
            ) : roles.length === 0 ? (
              <TableRow>
                <TableCell colSpan={4} align="center" sx={{ py: 6 }}>
                  No se encontraron roles
                </TableCell>
              </TableRow>
            ) : (
              (paginatedRoles.length > 0 ? paginatedRoles : []).map((role) => (
                <TableRow
                  key={role.id}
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
                  <TableCell sx={{ width: 260 }}>
                    <Typography noWrap sx={{ fontWeight: 700, color: 'text.primary', lineHeight: 1.1 }}>
                      {(() => {
                        const r: any = role as any;
                        const name = r?.nombre ?? r?.nombre_rol ?? r?.name ?? '';
                        return name && String(name).trim().length > 0 ? String(name) : '—';
                      })()}
                    </Typography>
                    {role.descripcion && (
                      <Typography noWrap variant="caption" sx={{ color: 'text.secondary', display: 'block', mt: 0.25, lineHeight: 1.2 }}>
                        {role.descripcion}
                      </Typography>
                    )}
                  </TableCell>
                  <TableCell sx={{ minWidth: 280 }}>
                    <Box sx={{ display: 'flex', flexWrap: 'wrap', gap: 0.5, overflow: 'hidden' }}>
                      {(() => {
                        const entries = role.permisos ? Object.entries(role.permisos).filter(([_, v]) => Array.isArray(v) && v.length > 0) : [];
                        const visible = entries.slice(0, 3);
                        const hidden = entries.slice(3);
                        return (
                          <>
                            {visible.map(([categoria, permisos]) => (
                              <Tooltip key={categoria} title={`${categoria}: ${Array.isArray(permisos) ? permisos.join(', ') : ''}`} arrow placement="top">
                                <Chip
                                  icon={<ShieldIcon sx={{ fontSize: '0.8rem' }} />}
                                  label={`${categoria} (${Array.isArray(permisos) ? permisos.length : 0})`}
                                  size="small"
                                  variant="outlined"
                                  sx={{ borderRadius: 1.5, fontSize: '0.675rem', height: 20, borderColor: 'secondary.light', color: 'secondary.dark' }}
                                />
                              </Tooltip>
                            ))}
                            {hidden.length > 0 && (
                              <Tooltip title={hidden.map(([c, p]) => `${c}: ${Array.isArray(p) ? p.join(', ') : ''}`).join('  •  ')} arrow placement="top">
                                <Chip label={`+${hidden.length}`} size="small" variant="outlined" sx={{ borderRadius: 1.5, fontSize: '0.675rem', height: 20, px: 0.75, borderColor: 'primary.light', color: 'primary.dark' }} />
                              </Tooltip>
                            )}
                          </>
                        );
                      })()}
                    </Box>
                  </TableCell>
                  <TableCell sx={{ width: 110 }}>
                    <Chip label={role.activo ? 'Activo' : 'Inactivo'} color={role.activo ? 'success' : 'error'} size="small" sx={{ fontWeight: 500, minWidth: 68 }} />
                  </TableCell>
                  <TableCell align="right" sx={{ width: 110 }}>
                    <Box sx={{ display: 'flex', gap: 0.25, justifyContent: 'flex-end' }}>
                      <Tooltip title="Editar" arrow>
                        <IconButton size="small" sx={{ color: 'primary.dark' }} onClick={() => handleEdit(role)}>
                          <EditIcon fontSize="small" />
                        </IconButton>
                      </Tooltip>
                      <Tooltip title="Eliminar" arrow>
                        <IconButton size="small" sx={{ color: 'error.main' }} onClick={() => handleDelete(role)}>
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
          count={filteredRoles.length}
          page={page}
          onPageChange={handleChangePage}
          rowsPerPage={rowsPerPage}
          onRowsPerPageChange={handleChangeRowsPerPage}
          rowsPerPageOptions={[5, 10, 25]}
          labelRowsPerPage="Filas por página"
        />
      </Paper>

      <RoleFormDialog
        open={isFormOpen}
        onClose={handleFormClose}
        role={selectedRole}
      />

      <DeleteConfirmDialog
        open={isDeleteDialogOpen}
        onClose={() => setIsDeleteDialogOpen(false)}
        onConfirm={handleDeleteConfirm}
        title="Eliminar Rol"
        content={`¿Está seguro que desea eliminar el rol ${selectedRole?.nombre}?`}
      />
    </Box>
  );
};

export default RoleList;