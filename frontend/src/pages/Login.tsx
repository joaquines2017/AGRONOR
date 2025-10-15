import { useState } from 'react';
import { useNavigate, useLocation } from 'react-router-dom';
import { useDispatch } from 'react-redux';
import { useFormik } from 'formik';
import * as Yup from 'yup';
import {
  Container,
  Box,
  TextField,
  Button,
  Typography,
  Paper,
  Alert,
  InputAdornment,
  IconButton,
  useTheme,
  useMediaQuery,
} from '@mui/material';
import { styled } from '@mui/material/styles';
import { Person, Visibility, VisibilityOff } from '@mui/icons-material';
import { green } from '@mui/material/colors';
import { authService } from '../services/auth.service';
import { setCredentials } from '../store/slices/authSlice';
import logoImage from '../assets/logo.png';
// Temporary logo replacement until the actual logo is added
//const logoImage = 'data:image/svg+xml;base64,PHN2ZyB4bWxucz0iaHR0cDovL3d3dy53My5vcmcvMjAwMC9zdmciIHdpZHRoPSIyNDAiIGhlaWdodD0iNjAiIHZpZXdCb3g9IjAgMCAyNDAgNjAiPjx0ZXh0IHg9IjUwJSIgeT0iNTAlIiBkb21pbmFudC1iYXNlbGluZT0ibWlkZGxlIiB0ZXh0LWFuY2hvcj0ibWlkZGxlIiBmb250LWZhbWlseT0ic2Fucy1zZXJpZiIgZm9udC1zaXplPSIyNCIgZmlsbD0iIzFiNWUyMCI+QWdyb05vckRFQUw8L3RleHQ+PC9zdmc+';

const loginSchema = Yup.object().shape({
  nombre_usuario: Yup.string()
    .required('El nombre de usuario es requerido')
    .min(4, 'El nombre de usuario debe tener al menos 4 caracteres'),
  clave: Yup.string()
    .required('La contraseña es requerida')
    .min(8, 'La contraseña debe tener al menos 8 caracteres'),
});

// Styled Components
const StyledPaper = styled(Paper)(({ theme }) => ({
  padding: theme.spacing(4),
  display: 'flex',
  flexDirection: 'column',
  alignItems: 'center',
  background: '#ffffff',
  borderRadius: '20px',
  boxShadow: '0 8px 40px rgba(0, 0, 0, 0.12)',
  position: 'relative',
  overflow: 'hidden',
  '&::before': {
    content: '""',
    position: 'absolute',
    top: 0,
    left: 0,
    right: 0,
    height: '200px',
    background: `linear-gradient(135deg, ${green[50]} 0%, #ffffff 100%)`,
    zIndex: 0,
  },
}));

const StyledTextField = styled(TextField)(() => ({
  '& .MuiOutlinedInput-root': {
    borderRadius: '12px',
    backgroundColor: '#ffffff',
    transition: 'all 0.2s ease-in-out',
    '&:hover': {
      transform: 'translateY(-2px)',
      boxShadow: '0 4px 8px rgba(0,0,0,0.1)',
    },
    '&.Mui-focused': {
      transform: 'translateY(-2px)',
      boxShadow: '0 4px 12px rgba(0,0,0,0.15)',
    },
  },
}));

const Login = () => {
  const navigate = useNavigate();
  const location = useLocation();
  const dispatch = useDispatch();
  const theme = useTheme();
  const isMobile = useMediaQuery(theme.breakpoints.down('sm'));
  const [error, setError] = useState('');
  const [showPassword, setShowPassword] = useState(false);

  const from = location.state?.from?.pathname || '/';

  const formik = useFormik({
    initialValues: {
      nombre_usuario: '',
      clave: '',
    },
    validationSchema: loginSchema,
    onSubmit: async (values) => {
      try {
        setError('');
        const data = await authService.login(values);
        dispatch(setCredentials(data));
        navigate(from, { replace: true });
      } catch (err) {
        setError('Credenciales inválidas');
      }
    },
  });

  return (
    <Box
      sx={{
        minHeight: '100vh',
        display: 'flex',
        alignItems: 'center',
        background: 'linear-gradient(135deg, #f5f7fa 0%, #e4e9ed 100%)',
        padding: isMobile ? 2 : 4,
      }}
    >
      <Container maxWidth="sm">
        <StyledPaper elevation={0}>
          <Box
            sx={{
              width: '100%',
              display: 'flex',
              flexDirection: 'column',
              alignItems: 'center',
              position: 'relative',
              zIndex: 1,
            }}
          >
            <Box
              component="img"
              src={logoImage}
              alt="AgroNorDEAL Logo"
              sx={{
                width: isMobile ? '180px' : '240px',
                height: 'auto',
                mb: 4,
                filter: 'drop-shadow(0px 4px 8px rgba(0, 0, 0, 0.1))',
              }}
            />

            {error && (
              <Alert 
                severity="error" 
                sx={{ 
                  width: '100%', 
                  mb: 3,
                  borderRadius: '12px',
                  boxShadow: '0 2px 8px rgba(0,0,0,0.1)',
                }}
              >
                {error}
              </Alert>
            )}

            <Box
              component="form"
              onSubmit={formik.handleSubmit}
              sx={{ width: '100%' }}
            >
              <StyledTextField
                fullWidth
                margin="normal"
                id="nombre_usuario"
                name="nombre_usuario"
                label="Nombre de usuario"
                value={formik.values.nombre_usuario}
                onChange={formik.handleChange}
                error={formik.touched.nombre_usuario && Boolean(formik.errors.nombre_usuario)}
                helperText={formik.touched.nombre_usuario && formik.errors.nombre_usuario}
                InputProps={{
                  startAdornment: (
                    <InputAdornment position="start">
                      <Person sx={{ color: 'text.secondary' }} />
                    </InputAdornment>
                  ),
                }}
              />

              <StyledTextField
                fullWidth
                margin="normal"
                id="clave"
                name="clave"
                label="Contraseña"
                type={showPassword ? 'text' : 'password'}
                value={formik.values.clave}
                onChange={formik.handleChange}
                error={formik.touched.clave && Boolean(formik.errors.clave)}
                helperText={formik.touched.clave && formik.errors.clave}
                InputProps={{
                  endAdornment: (
                    <InputAdornment position="end">
                      <IconButton
                        aria-label="toggle password visibility"
                        onClick={() => setShowPassword(!showPassword)}
                        edge="end"
                      >
                        {showPassword ? <VisibilityOff /> : <Visibility />}
                      </IconButton>
                    </InputAdornment>
                  ),
                }}
              />

              <Button
                fullWidth
                type="submit"
                variant="contained"
                disabled={formik.isSubmitting}
                sx={{
                  mt: 4,
                  mb: 2,
                  borderRadius: '12px',
                  padding: '12px',
                  backgroundColor: green[700],
                  fontSize: '1.1rem',
                  textTransform: 'none',
                  boxShadow: '0 4px 12px rgba(0,0,0,0.15)',
                  transition: 'all 0.3s ease',
                  '&:hover': {
                    backgroundColor: green[800],
                    transform: 'translateY(-2px)',
                    boxShadow: '0 6px 16px rgba(0,0,0,0.2)',
                  },
                  '&:active': {
                    transform: 'translateY(0)',
                  },
                }}
              >
                {formik.isSubmitting ? 'Iniciando sesión...' : 'Iniciar sesión'}
              </Button>
            </Box>
          </Box>
        </StyledPaper>

        <Typography
          variant="body2"
          align="center"
          sx={{
            mt: 4,
            color: 'text.secondary',
            textShadow: '0 1px 2px rgba(0,0,0,0.1)',
          }}
        >
          © {new Date().getFullYear()} AgroNorDEAL. Todos los derechos reservados.
        </Typography>
      </Container>
    </Box>
  );
};

export default Login;