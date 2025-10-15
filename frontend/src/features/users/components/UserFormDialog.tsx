import { useState, useEffect } from 'react';
import {
  Dialog,
  DialogTitle,
  DialogContent,
  DialogActions,
  Button,
  TextField,
  FormControl,
  InputLabel,
  Select,
  MenuItem,
  FormHelperText,
  Box,
  Switch,
  FormControlLabel,
  Typography,
  Alert,
} from '@mui/material';
import { useFormik } from 'formik';
import * as Yup from 'yup';
import { User, Role, CreateUserDto, UpdateUserDto } from '../types';
import { userService } from '../services/userService';

interface UserFormDialogProps {
  open: boolean;
  onClose: (updated?: boolean) => void;
  user?: User | null;
}

const validationSchema = Yup.object({
  nombre_usuario: Yup.string()
    .required('El nombre de usuario es requerido')
    .min(4, 'El nombre de usuario debe tener al menos 4 caracteres')
    .matches(
      /^[a-zA-Z0-9._-]+$/,
      'El nombre de usuario solo puede contener letras, números, puntos, guiones y guiones bajos'
    ),
  correo: Yup.string()
    .required('El correo electrónico es requerido')
    .email('Correo electrónico inválido'),
  clave: Yup.string().when(['isNew'], {
      is: (isNew: boolean) => isNew,
      then: (schema) => schema
        .required('La contraseña es requerida')
        .min(8, 'La contraseña debe tener al menos 8 caracteres')
        .matches(
          /^(?=.*[a-z])(?=.*[A-Z])(?=.*\d)(?=.*[@$!%*?&])[A-Za-z\d@$!%*?&]/,
          'La contraseña debe contener al menos una letra mayúscula, una minúscula, un número y un carácter especial'
        ),
      otherwise: (schema) => schema
        .optional()
        .min(8, 'La contraseña debe tener al menos 8 caracteres')
        .matches(
          /^(?=.*[a-z])(?=.*[A-Z])(?=.*\d)(?=.*[@$!%*?&])[A-Za-z\d@$!%*?&]/,
          'La contraseña debe contener al menos una letra mayúscula, una minúscula, un número y un carácter especial'
        ),
    }),
  nombres: Yup.string()
    .required('Los nombres son requeridos')
    .max(50, 'Los nombres no pueden exceder los 50 caracteres'),
  apellidos: Yup.string()
    .required('Los apellidos son requeridos')
    .max(50, 'Los apellidos no pueden exceder los 50 caracteres'),
  id_rol: Yup.number().required('El rol es requerido'),
});

const UserFormDialog = ({ open, onClose, user }: UserFormDialogProps) => {
  const [roles, setRoles] = useState<Role[]>([]);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    if (open) {
      loadRoles();
    }
  }, [open]);

  const loadRoles = async () => {
    try {
      const data = await userService.getRoles();
      setRoles(data);
    } catch (err) {
      console.error('Error loading roles:', err);
      setError('Error al cargar los roles');
    }
  };

  const formik = useFormik({
    initialValues: {
      nombre_usuario: user?.nombre_usuario || '',
      correo: user?.correo || '',
      clave: '',
      nombres: user?.nombres || '',
      apellidos: user?.apellidos || '',
      id_rol: user?.id_rol || '',
      activo: user?.activo ?? true,
      isNew: !user,
    },
    validationSchema,
    onSubmit: async (values) => {
      try {
        const userData: CreateUserDto | UpdateUserDto = {
          nombre_usuario: values.nombre_usuario,
          correo: values.correo,
          nombres: values.nombres,
          apellidos: values.apellidos,
          id_rol: values.id_rol as number,
          activo: values.activo,
        };

        if (values.clave) {
          userData.clave = values.clave;
        }

        if (user) {
          await userService.update(user.id, userData as UpdateUserDto);
        } else {
          await userService.create(userData as CreateUserDto);
        }

        onClose(true);
      } catch (err: any) {
        setError(err.response?.data?.message || 'Error al guardar el usuario');
      }
    },
  });

  const handleClose = () => {
    formik.resetForm();
    setError(null);
    onClose();
  };

  return (
    <Dialog open={open} onClose={handleClose} maxWidth="sm" fullWidth>
      <DialogTitle>
        {user ? 'Editar Usuario' : 'Nuevo Usuario'}
      </DialogTitle>
      <DialogContent>
        <Box component="form" onSubmit={formik.handleSubmit} sx={{ mt: 2 }}>
          {error && (
            <Alert severity="error" sx={{ mb: 2 }}>
              {error}
            </Alert>
          )}

          <TextField
            fullWidth
            margin="normal"
            id="nombre_usuario"
            name="nombre_usuario"
            label="Nombre de usuario"
            value={formik.values.nombre_usuario}
            onChange={formik.handleChange}
            error={formik.touched.nombre_usuario && Boolean(formik.errors.nombre_usuario)}
            helperText={formik.touched.nombre_usuario && formik.errors.nombre_usuario}
          />

          <TextField
            fullWidth
            margin="normal"
            id="correo"
            name="correo"
            label="Correo electrónico"
            type="email"
            value={formik.values.correo}
            onChange={formik.handleChange}
            error={formik.touched.correo && Boolean(formik.errors.correo)}
            helperText={formik.touched.correo && formik.errors.correo}
          />

          <TextField
            fullWidth
            margin="normal"
            id="clave"
            name="clave"
            label={user ? 'Nueva contraseña (opcional)' : 'Contraseña'}
            type="password"
            value={formik.values.clave}
            onChange={formik.handleChange}
            error={formik.touched.clave && Boolean(formik.errors.clave)}
            helperText={formik.touched.clave && formik.errors.clave}
          />

          <TextField
            fullWidth
            margin="normal"
            id="nombres"
            name="nombres"
            label="Nombres"
            value={formik.values.nombres}
            onChange={formik.handleChange}
            error={formik.touched.nombres && Boolean(formik.errors.nombres)}
            helperText={formik.touched.nombres && formik.errors.nombres}
          />

          <TextField
            fullWidth
            margin="normal"
            id="apellidos"
            name="apellidos"
            label="Apellidos"
            value={formik.values.apellidos}
            onChange={formik.handleChange}
            error={formik.touched.apellidos && Boolean(formik.errors.apellidos)}
            helperText={formik.touched.apellidos && formik.errors.apellidos}
          />

          <FormControl 
            fullWidth 
            margin="normal"
            error={formik.touched.id_rol && Boolean(formik.errors.id_rol)}
          >
            <InputLabel id="rol-label">Rol</InputLabel>
            <Select
              labelId="rol-label"
              id="id_rol"
              name="id_rol"
              value={formik.values.id_rol}
              onChange={formik.handleChange}
              label="Rol"
            >
              {roles.map((rol) => (
                <MenuItem key={rol.id} value={rol.id}>
                  {rol.nombre}
                </MenuItem>
              ))}
            </Select>
            {formik.touched.id_rol && formik.errors.id_rol && (
              <FormHelperText>{formik.errors.id_rol}</FormHelperText>
            )}
          </FormControl>

          <Box sx={{ mt: 2 }}>
            <FormControlLabel
              control={
                <Switch
                  name="activo"
                  checked={formik.values.activo}
                  onChange={formik.handleChange}
                  color="primary"
                />
              }
              label={
                <Typography variant="body2" color="textSecondary">
                  Usuario activo
                </Typography>
              }
            />
          </Box>
        </Box>
      </DialogContent>
      <DialogActions>
        <Button onClick={handleClose}>Cancelar</Button>
        <Button 
          type="submit"
          variant="contained"
          onClick={() => formik.handleSubmit()}
          disabled={formik.isSubmitting}
        >
          {user ? 'Actualizar' : 'Crear'}
        </Button>
      </DialogActions>
    </Dialog>
  );
};

export default UserFormDialog;