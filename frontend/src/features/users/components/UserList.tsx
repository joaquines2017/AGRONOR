import { useState, useEffect } from 'react';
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
import {
  Edit as EditIcon,
  Delete as DeleteIcon,
  Add as AddIcon,
  FileDownload as FileDownloadIcon,
  TableChart as TableChartIcon,
  PictureAsPdf as PictureAsPdfIcon,
} from '@mui/icons-material';
import { exportToCSVUrl, exportToPDF, exportToXLSX } from '@/utils/exportUtils';
import { User, Role } from '../types';
import { userService } from '../services/userService';
import { roleService } from '../services/roleService';
import UserFormDialog from './UserFormDialog';
import DeleteConfirmDialog from '../../../components/DeleteConfirmDialog';

const UserList = () => {
  const [users, setUsers] = useState<User[]>([]);
  const [loading, setLoading] = useState(true);
  const [rolesMap, setRolesMap] = useState<Record<number, string>>({});
  const [page, setPage] = useState(0);
  const [rowsPerPage, setRowsPerPage] = useState(10);
  const [searchTerm, setSearchTerm] = useState('');
  const [selectedUser, setSelectedUser] = useState<User | null>(null);
  const [isFormOpen, setIsFormOpen] = useState(false);
  const [isDeleteDialogOpen, setIsDeleteDialogOpen] = useState(false);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    const init = async () => {
      await Promise.all([loadUsers(), loadRoles()]);
    };
    init();
  }, []);

  const loadUsers = async () => {
    try {
      setLoading(true);
      const data = await userService.getAll();
      setUsers(data);
      setError(null);
    } catch (err) {
      setError('Error al cargar los usuarios');
      console.error('Error loading users:', err);
    } finally {
      setLoading(false);
    }
  };

  const loadRoles = async () => {
    try {
      const data: Role[] = await roleService.getAll();
      const map = data.reduce((acc, r) => {
        acc[(r as any).id as number] = (r as any).nombre ?? (r as any).name ?? String((r as any).id);
        return acc;
      }, {} as Record<number, string>);
      setRolesMap(map);
    } catch (err) {
      console.error('Error loading roles for users list:', err);
    }
  };

  const handlePageChange = (_event: unknown, newPage: number) => {
    setPage(newPage);
  };

  const handleRowsPerPageChange = (event: React.ChangeEvent<HTMLInputElement>) => {
    setRowsPerPage(parseInt(event.target.value, 10));
    setPage(0);
  };

  const handleSearchChange = (event: React.ChangeEvent<HTMLInputElement>) => {
    setSearchTerm(event.target.value);
    setPage(0);
  };

  const handleEdit = (user: User) => {
    setSelectedUser(user);
    setIsFormOpen(true);
  };

  const handleDelete = (user: User) => {
    setSelectedUser(user);
    setIsDeleteDialogOpen(true);
  };

  const handleDeleteConfirm = async () => {
    if (!selectedUser) return;
    
    try {
      await userService.delete(selectedUser.id);
      await loadUsers();
      setIsDeleteDialogOpen(false);
      setSelectedUser(null);
    } catch (err) {
      setError('Error al eliminar el usuario');
      console.error('Error deleting user:', err);
    }
  };

  const handleFormClose = (updated?: boolean) => {
    setIsFormOpen(false);
    setSelectedUser(null);
    if (updated) {
      loadUsers();
    }
  };

  const normalize = (v: unknown) =>
    (v ?? '')
      .toString()
      .toLowerCase()
      .normalize('NFD')
      .replace(/[\u0300-\u036f]/g, '');

  const filteredUsers = users.filter((user) => {
    const q = normalize(searchTerm);
    if (!q) return true;
    const usuario = normalize(user.nombre_usuario);
    const nombre = normalize(user.nombres);
    const apellidos = normalize(user.apellidos);
    const fullName = `${nombre} ${apellidos}`.trim();
    const correo = normalize(user.correo);
    const rol = normalize(String((user as any)?.id_rol ?? ''));
    return (
      usuario.includes(q) ||
      fullName.includes(q) ||
      correo.includes(q) ||
      rol.includes(q)
    );
  });

  const displayedUsers = filteredUsers
    .slice(page * rowsPerPage, page * rowsPerPage + rowsPerPage);

  return (
    <Box sx={{ p: 3, width: '100%', overflow: 'hidden' }}>
      <Box sx={{ display: 'flex', alignItems: 'center', mb: 2, gap: 1.5 }}>
        <Typography variant="h5" component="h2" sx={{ fontWeight: 600, color: 'text.primary', mr: 1 }}>
          Usuarios
        </Typography>
        <Box sx={{ flex: 1 }} />
        <TextField
          value={searchTerm}
          onChange={handleSearchChange}
          size="small"
          placeholder="Buscar usuario, correo o rol"
          variant="outlined"
          sx={{ width: 320 }}
        />
        <Tooltip title="Exportar CSV" arrow>
          <span>
            <IconButton size="small" sx={{ color:'primary.main' }} onClick={()=> exportToCSVUrl('/api/usuarios/export/csv', { q: searchTerm })}>
              <FileDownloadIcon />
            </IconButton>
          </span>
        </Tooltip>
        <Tooltip title="Exportar Excel (.xlsx)" arrow>
          <span>
            <IconButton size="small" sx={{ color:'success.main' }} onClick={()=>{
              const headers = ['ID','Usuario','Nombre Completo','Correo','Rol','Estado'];
              const rows = filteredUsers.map(u=> ({
                ID: u.id,
                'Usuario': u.nombre_usuario,
                'Nombre Completo': `${u.nombres} ${u.apellidos}`,
                'Correo': u.correo,
                'Rol': rolesMap[(u as any)?.id_rol as number] ?? String((u as any)?.id_rol ?? ''),
                'Estado': u.activo ? 'Activo' : 'Inactivo'
              }));
              exportToXLSX(rows, { headers, sheetName:'Usuarios', fileName:'usuarios.xlsx' });
            }}>
              <TableChartIcon />
            </IconButton>
          </span>
        </Tooltip>
        <Tooltip title="Exportar PDF" arrow>
          <span>
            <IconButton size="small" sx={{ color:'error.main' }} onClick={()=>{
              const headerRow = ['ID','Usuario','Nombre Completo','Correo','Rol','Estado'];
              const body = filteredUsers.map(u=> [u.id, u.nombre_usuario, `${u.nombres} ${u.apellidos}`, u.correo, (rolesMap[(u as any)?.id_rol as number] ?? String((u as any)?.id_rol ?? '')), u.activo?'Activo':'Inactivo']);
              exportToPDF(body, { headerRow, title:'Usuarios', fileName:'usuarios.pdf', landscape:true });
            }}>
              <PictureAsPdfIcon />
            </IconButton>
          </span>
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
          Nuevo Usuario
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
                <TableCell sx={{ bgcolor: 'primary.main', color: '#fff', fontWeight: 700, width: 200 }}>Usuario</TableCell>
                <TableCell sx={{ bgcolor: 'primary.main', color: '#fff', fontWeight: 700, minWidth: 240 }}>Nombre Completo</TableCell>
                <TableCell sx={{ bgcolor: 'primary.main', color: '#fff', fontWeight: 700, minWidth: 240 }}>Correo</TableCell>
                <TableCell sx={{ bgcolor: 'primary.main', color: '#fff', fontWeight: 700, width: 140 }}>Rol</TableCell>
                <TableCell sx={{ bgcolor: 'primary.main', color: '#fff', fontWeight: 700, width: 110 }}>Estado</TableCell>
                <TableCell align="right" sx={{ bgcolor: 'primary.main', color: '#fff', fontWeight: 700, width: 110 }}>Acciones</TableCell>
              </TableRow>
            </TableHead>
            <TableBody>
            {loading ? (
              <TableRow>
                <TableCell colSpan={6} align="center" sx={{ py: 6 }}>
                  Cargando...
                </TableCell>
              </TableRow>
            ) : displayedUsers.length === 0 ? (
              <TableRow>
                <TableCell colSpan={6} align="center" sx={{ py: 6 }}>
                  No se encontraron usuarios
                </TableCell>
              </TableRow>
            ) : (
              displayedUsers.map((user) => (
                <TableRow
                  key={user.id}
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
                  <TableCell sx={{ width: 200 }}>
                    <Typography noWrap sx={{ fontWeight: 700, color: 'text.primary', lineHeight: 1.1 }}>
                      {user.nombre_usuario}
                    </Typography>
                  </TableCell>
                  <TableCell sx={{ minWidth: 240 }}>
                    <Typography noWrap sx={{ color: 'text.primary' }}>{`${user.nombres} ${user.apellidos}`}</Typography>
                  </TableCell>
                  <TableCell sx={{ minWidth: 240 }}>
                    <Typography noWrap sx={{ color: 'text.primary' }}>{user.correo}</Typography>
                  </TableCell>
                  <TableCell sx={{ width: 140 }}>
                    <Typography noWrap sx={{ color: 'text.secondary' }}>
                      {rolesMap[(user as any)?.id_rol as number] ?? String((user as any)?.id_rol ?? '')}
                    </Typography>
                  </TableCell>
                  <TableCell sx={{ width: 110 }}>
                    <Chip label={user.activo ? 'Activo' : 'Inactivo'} color={user.activo ? 'success' : 'error'} size="small" sx={{ fontWeight: 500, minWidth: 68 }} />
                  </TableCell>
                  <TableCell align="right" sx={{ width: 110 }}>
                    <Box sx={{ display: 'flex', gap: 0.25, justifyContent: 'flex-end' }}>
                      <Tooltip title="Editar" arrow>
                        <IconButton onClick={() => handleEdit(user)} size="small" sx={{ color: 'primary.dark' }}>
                          <EditIcon fontSize="small" />
                        </IconButton>
                      </Tooltip>
                      <Tooltip title="Eliminar" arrow>
                        <IconButton onClick={() => handleDelete(user)} size="small" sx={{ color: 'error.main' }}>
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
          count={filteredUsers.length}
          page={page}
          onPageChange={handlePageChange}
          rowsPerPage={rowsPerPage}
          onRowsPerPageChange={handleRowsPerPageChange}
          rowsPerPageOptions={[5, 10, 25]}
          labelRowsPerPage="Filas por página"
        />
      </Paper>

      <UserFormDialog
        open={isFormOpen}
        onClose={handleFormClose}
        user={selectedUser}
      />

      <DeleteConfirmDialog
        open={isDeleteDialogOpen}
        onClose={() => setIsDeleteDialogOpen(false)}
        onConfirm={handleDeleteConfirm}
        title="Eliminar Usuario"
        content={`¿Está seguro que desea eliminar al usuario ${selectedUser?.nombre_usuario}?`}
      />
    </Box>
  );
};

export default UserList;