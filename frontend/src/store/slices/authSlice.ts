import { createSlice, PayloadAction } from '@reduxjs/toolkit';

interface AuthState {
  token: string | null;
  user: {
    id: number;
    nombre_usuario: string;
    nombres: string;
    apellidos: string;
    correo: string;
    id_rol: number;
  } | null;
  isAuthenticated: boolean;
}

const getInitialState = (): AuthState => {
  try {
    const token = localStorage.getItem('token');
    const userStr = localStorage.getItem('user');
    
    // Verificar que userStr no sea null, undefined o el string "undefined"
    let user = null;
    if (userStr && userStr !== 'undefined' && userStr !== 'null') {
      try {
        user = JSON.parse(userStr);
      } catch (e) {
        console.error('Error al parsear usuario:', e);
        localStorage.removeItem('user');
      }
    }
    
    return {
      token,
      user,
      isAuthenticated: !!token,
    };
  } catch (error) {
    // Si hay algún error al parsear el JSON, retornamos el estado inicial por defecto
    console.error('Error al parsear el estado de autenticación:', error);
    localStorage.removeItem('token');
    localStorage.removeItem('user');
    return {
      token: null,
      user: null,
      isAuthenticated: false,
    };
  }
};

const initialState: AuthState = getInitialState();

const authSlice = createSlice({
  name: 'auth',
  initialState,
  reducers: {
    setCredentials: (
      state,
      action: PayloadAction<{ token: string; user: AuthState['user'] }>
    ) => {
      state.token = action.payload.token;
      state.user = action.payload.user;
      state.isAuthenticated = true;
      try {
        localStorage.setItem('token', action.payload.token);
        localStorage.setItem('user', JSON.stringify(action.payload.user));
      } catch (error) {
        console.error('Error al guardar las credenciales:', error);
      }
    },
    logout: (state) => {
      state.token = null;
      state.user = null;
      state.isAuthenticated = false;
      try {
        localStorage.removeItem('token');
        localStorage.removeItem('user');
      } catch (error) {
        console.error('Error al eliminar las credenciales:', error);
      }
    },
  },
});

export const { setCredentials, logout } = authSlice.actions;
export default authSlice.reducer;