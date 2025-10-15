import { useEffect, useMemo, useState } from 'react';
import { useDispatch, useSelector } from 'react-redux';
import { Box, Paper, Typography, Grid, TextField, Button, Alert, Snackbar, CircularProgress } from '@mui/material';
import { RootState } from '../store/store';
import { userService } from '../features/users/services/userService';
import { setCredentials } from '../store/slices/authSlice';

const Perfil = () => {
  const dispatch = useDispatch();
  const auth = useSelector((s: RootState) => s.auth);
  const token = auth.token ?? '';
  const user = auth.user;

  const [loading, setLoading] = useState<boolean>(true);
  const [saving, setSaving] = useState<boolean>(false);
  const [error, setError] = useState<string | null>(null);
  const [success, setSuccess] = useState<string | null>(null);

  const [form, setForm] = useState({
    nombre_usuario: '',
    nombres: '',
    apellidos: '',
    correo: '',
    claveNueva: '',
    claveConfirmar: '',
  });

  const hasUser = useMemo(() => !!user, [user]);

  useEffect(() => {
    const init = async () => {
      try {
        if (!user) return;
        // Fetch fresh user data
        const fresh = await userService.getById(user.id);
        setForm((prev) => ({
          ...prev,
          nombre_usuario: fresh.nombre_usuario ?? '',
          nombres: fresh.nombres ?? '',
          apellidos: fresh.apellidos ?? '',
          correo: fresh.correo ?? '',
          claveNueva: '',
          claveConfirmar: '',
        }));
      } catch (e: any) {
        setError(e?.response?.data?.message || 'No se pudo cargar el perfil');
      } finally {
        setLoading(false);
      }
    };
    init();
  }, [user]);

  const handleChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const { name, value } = e.target;
    setForm((f) => ({ ...f, [name]: value }));
  };

  const validate = () => {
    if (!form.nombre_usuario.trim()) return 'El usuario es requerido';
    if (!form.nombres.trim()) return 'Los nombres son requeridos';
    if (!form.correo.trim()) return 'El correo es requerido';
    // Email regex simple
    const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
    if (!emailRegex.test(form.correo)) return 'El correo no es válido';
    if (form.claveNueva || form.claveConfirmar) {
      if (form.claveNueva.length < 6) return 'La nueva clave debe tener al menos 6 caracteres';
      if (form.claveNueva !== form.claveConfirmar) return 'Las claves no coinciden';
    }
    return null;
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setError(null);
    const validation = validate();
    if (validation) {
      setError(validation);
      return;
    }
    if (!user) return;
    try {
      setSaving(true);
      const payload: any = {
        nombre_usuario: form.nombre_usuario.trim(),
        nombres: form.nombres.trim(),
        apellidos: form.apellidos.trim(),
        correo: form.correo.trim(),
      };
      if (form.claveNueva) {
        payload.clave = form.claveNueva;
      }
      const updated = await userService.update(user.id, payload);
      // Update Redux auth user but preserve token
      dispatch(
        setCredentials({
          token,
          user: {
            id: updated.id,
            nombre_usuario: updated.nombre_usuario,
            nombres: updated.nombres,
            apellidos: updated.apellidos,
            correo: updated.correo,
            id_rol: updated.id_rol,
          },
        })
      );
      setSuccess('Perfil actualizado correctamente');
      setForm((f) => ({ ...f, claveNueva: '', claveConfirmar: '' }));
    } catch (e: any) {
      const msg = e?.response?.data?.message || 'No se pudo actualizar el perfil';
      setError(msg);
    } finally {
      setSaving(false);
    }
  };

  if (!hasUser) {
    return (
      <Box>
        <Alert severity="warning">No hay usuario autenticado</Alert>
      </Box>
    );
  }

  return (
    <Box>
      <Typography variant="h5" sx={{ fontWeight: 700, mb: 2 }}>
        Editar perfil
      </Typography>
      <Paper sx={{ p: 3 }}>
        {loading ? (
          <Box sx={{ display: 'flex', alignItems: 'center', gap: 1 }}>
            <CircularProgress size={20} />
            <Typography variant="body2">Cargando perfil...</Typography>
          </Box>
        ) : (
          <Box component="form" onSubmit={handleSubmit}>
            {error && (
              <Alert severity="error" sx={{ mb: 2 }}>
                {error}
              </Alert>
            )}
            <Grid container spacing={2}>
              <Grid item xs={12} md={6}>
                <TextField
                  label="Usuario"
                  name="nombre_usuario"
                  value={form.nombre_usuario}
                  onChange={handleChange}
                  fullWidth
                />
              </Grid>
              <Grid item xs={12} md={6}>
                <TextField
                  label="Correo"
                  name="correo"
                  value={form.correo}
                  onChange={handleChange}
                  type="email"
                  fullWidth
                />
              </Grid>
              <Grid item xs={12} md={6}>
                <TextField
                  label="Nombres"
                  name="nombres"
                  value={form.nombres}
                  onChange={handleChange}
                  fullWidth
                />
              </Grid>
              <Grid item xs={12} md={6}>
                <TextField
                  label="Apellidos"
                  name="apellidos"
                  value={form.apellidos}
                  onChange={handleChange}
                  fullWidth
                />
              </Grid>
              <Grid item xs={12} md={6}>
                <TextField
                  label="Nueva clave"
                  name="claveNueva"
                  value={form.claveNueva}
                  onChange={handleChange}
                  type="password"
                  fullWidth
                  placeholder="Dejar en blanco para mantener"
                />
              </Grid>
              <Grid item xs={12} md={6}>
                <TextField
                  label="Confirmar clave"
                  name="claveConfirmar"
                  value={form.claveConfirmar}
                  onChange={handleChange}
                  type="password"
                  fullWidth
                />
              </Grid>
            </Grid>
            <Box sx={{ display: 'flex', gap: 1.5, mt: 3 }}>
              <Button type="submit" variant="contained" disabled={saving}>
                {saving ? 'Guardando...' : 'Guardar cambios'}
              </Button>
            </Box>
          </Box>
        )}
      </Paper>

      <Snackbar
        open={!!success}
        autoHideDuration={3000}
        onClose={() => setSuccess(null)}
        anchorOrigin={{ vertical: 'bottom', horizontal: 'right' }}
      >
        <Alert onClose={() => setSuccess(null)} severity="success" variant="filled" sx={{ width: '100%' }}>
          {success}
        </Alert>
      </Snackbar>
    </Box>
  );
};

export default Perfil;
