import { useState, useEffect } from 'react';
import {
  Dialog,
  DialogTitle,
  DialogContent,
  DialogActions,
  Button,
  TextField,
  FormControlLabel,
  Switch,
  Box,
  Alert,
  Chip,
  Typography,
  Paper,
} from '@mui/material';
import { useFormik } from 'formik';
import * as Yup from 'yup';
import { Role } from '../types';
import { roleService } from '../services/roleService';

interface RoleFormDialogProps {
  open: boolean;
  onClose: (updated?: boolean) => void;
  role?: Role | null;
}

// Lista de permisos disponibles organizados por categoría
const availablePermissions = {
  usuarios: {
    label: 'Usuarios',
    permissions: ['ver', 'crear', 'editar', 'eliminar']
  },
  roles: {
    label: 'Roles',
    permissions: ['ver', 'crear', 'editar', 'eliminar']
  },
  productos: {
    label: 'Productos',
    permissions: ['ver', 'crear', 'editar', 'eliminar']
  },
  clientes: {
    label: 'Clientes',
    permissions: ['ver', 'crear', 'editar', 'eliminar']
  },
  dashboard: {
    label: 'Dashboard',
    permissions: ['ver', 'exportar']
  }
};

const validationSchema = Yup.object({
  nombre: Yup.string()
    .required('El nombre es requerido')
    .max(50, 'El nombre no puede exceder los 50 caracteres'),
  descripcion: Yup.string()
    .max(200, 'La descripción no puede exceder los 200 caracteres'),
});

const RoleFormDialog = ({ open, onClose, role }: RoleFormDialogProps) => {
  const [error, setError] = useState<string | null>(null);

  const formik = useFormik({
    initialValues: {
      nombre: '',
      descripcion: '',
      permisos: {} as any,
      activo: true,
    },
    validationSchema,
    enableReinitialize: true,
    onSubmit: async (values) => {
      try {
        if (role) {
          await roleService.update(role.id, values);
        } else {
          await roleService.create(values);
        }
        formik.resetForm();
        setError(null);
        onClose(true);
      } catch (err: any) {
        setError(err.response?.data?.message || 'Error al guardar el rol');
      }
    },
  });

  // Actualizar el formulario cuando cambia el rol
  useEffect(() => {
    if (role && open) {
      formik.setValues({
        nombre: role.nombre || '',
        descripcion: role.descripcion || '',
        permisos: role.permisos || {},
        activo: role.activo ?? true,
      });
    } else if (!role && open) {
      formik.resetForm();
    }
  }, [role, open]);

  const handleClose = () => {
    formik.resetForm();
    setError(null);
    onClose();
  };

  const handlePermissionToggle = (categoria: string, permiso: string) => {
    const permisos = { ...formik.values.permisos };
    
    if (!permisos[categoria]) {
      permisos[categoria] = [];
    }
    
    if (Array.isArray(permisos[categoria])) {
      const index = permisos[categoria].indexOf(permiso);
      if (index > -1) {
        permisos[categoria] = permisos[categoria].filter((p: string) => p !== permiso);
      } else {
        permisos[categoria] = [...permisos[categoria], permiso];
      }
    }
    
    formik.setFieldValue('permisos', permisos);
  };

  const hasPermission = (categoria: string, permiso: string): boolean => {
    const permisos = formik.values.permisos;
    return permisos[categoria] && Array.isArray(permisos[categoria]) && permisos[categoria].includes(permiso);
  };

  return (
    <Dialog open={open} onClose={handleClose} maxWidth="md" fullWidth>
      <DialogTitle sx={{ 
        bgcolor: 'primary.main', 
        color: 'white',
        fontWeight: 600
      }}>
        {role ? 'Editar Rol' : 'Crear Nuevo Rol'}
      </DialogTitle>
      <DialogContent sx={{ mt: 2 }}>
        <Box component="form" onSubmit={formik.handleSubmit} sx={{ mt: 1 }}>
          {error && (
            <Alert severity="error" sx={{ mb: 2 }}>
              {error}
            </Alert>
          )}

          <TextField
            fullWidth
            margin="normal"
            id="nombre"
            name="nombre"
            label="Nombre del rol"
            placeholder="Ej: Vendedor, Supervisor..."
            value={formik.values.nombre}
            onChange={formik.handleChange}
            error={formik.touched.nombre && Boolean(formik.errors.nombre)}
            helperText={formik.touched.nombre && formik.errors.nombre}
            sx={{ mb: 2 }}
          />

          <TextField
            fullWidth
            margin="normal"
            id="descripcion"
            name="descripcion"
            label="Descripción"
            placeholder="Describe las responsabilidades de este rol..."
            multiline
            rows={3}
            value={formik.values.descripcion}
            onChange={formik.handleChange}
            error={formik.touched.descripcion && Boolean(formik.errors.descripcion)}
            helperText={formik.touched.descripcion && formik.errors.descripcion}
            sx={{ mb: 3 }}
          />

          <Box sx={{ mt: 3 }}>
            <Typography variant="subtitle1" gutterBottom sx={{ fontWeight: 600, mb: 2, color: 'text.primary' }}>
              Permisos por Categoría
            </Typography>
            {Object.entries(availablePermissions).map(([categoria, config]) => (
              <Paper 
                key={categoria} 
                variant="outlined" 
                sx={{ 
                  p: 2.5, 
                  mb: 2,
                  bgcolor: 'background.paper',
                  borderRadius: 2,
                  border: '1px solid',
                  borderColor: 'divider',
                  '&:hover': {
                    borderColor: 'primary.light',
                    boxShadow: 1
                  }
                }}
              >
                <Typography 
                  variant="subtitle2" 
                  gutterBottom 
                  sx={{ 
                    fontWeight: 600, 
                    mb: 1.5,
                    color: 'primary.main',
                    textTransform: 'uppercase',
                    fontSize: '0.875rem',
                    letterSpacing: '0.5px'
                  }}
                >
                  {config.label}
                </Typography>
                <Box sx={{ display: 'flex', flexWrap: 'wrap', gap: 1 }}>
                  {config.permissions.map((permiso) => (
                    <Chip
                      key={`${categoria}.${permiso}`}
                      label={permiso}
                      onClick={() => handlePermissionToggle(categoria, permiso)}
                      color={hasPermission(categoria, permiso) ? 'primary' : 'default'}
                      variant={hasPermission(categoria, permiso) ? 'filled' : 'outlined'}
                      sx={{
                        fontWeight: 500,
                        cursor: 'pointer',
                        transition: 'all 0.2s',
                        '&:hover': {
                          transform: 'translateY(-2px)',
                          boxShadow: 2
                        }
                      }}
                    />
                  ))}
                </Box>
              </Paper>
            ))}
          </Box>

          <Box sx={{ mt: 3, display: 'flex', alignItems: 'center', p: 2, bgcolor: 'background.default', borderRadius: 2 }}>
            <FormControlLabel
              control={
                <Switch
                  name="activo"
                  checked={formik.values.activo}
                  onChange={formik.handleChange}
                  color="success"
                />
              }
              label={
                <Typography variant="body2" color="textSecondary" sx={{ fontWeight: 500 }}>
                  Rol activo
                </Typography>
              }
            />
          </Box>
        </Box>
      </DialogContent>
      <DialogActions sx={{ p: 2.5, gap: 1 }}>
        <Button 
          onClick={handleClose}
          variant="outlined"
          color="inherit"
        >
          Cancelar
        </Button>
        <Button
          type="submit"
          variant="contained"
          onClick={() => formik.handleSubmit()}
          disabled={formik.isSubmitting}
          sx={{
            minWidth: 120,
            boxShadow: 2,
            '&:hover': {
              boxShadow: 4
            }
          }}
        >
          {role ? 'Actualizar' : 'Crear Rol'}
        </Button>
      </DialogActions>
    </Dialog>
  );
};

export default RoleFormDialog;
