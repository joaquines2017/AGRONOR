import { createTheme } from '@mui/material/styles';

// Paleta de colores moderna y suave con verde y celeste
export const theme = createTheme({
  palette: {
    primary: {
      main: '#3c8d62', // un poco más sobrio
      light: '#69b88f',
      dark: '#2b6b4a',
      contrastText: '#fff',
    },
    secondary: {
      main: '#4da3d4', // Celeste
      light: '#7bbfe3',
      dark: '#2f81b3',
      contrastText: '#fff',
    },
    success: {
      main: '#26de81',
      light: '#5eeaa0',
      dark: '#1bab65',
    },
    error: {
      main: '#fc5c65',
      light: '#fd8389',
      dark: '#eb3b5a',
    },
    warning: {
      main: '#f8b739',
      light: '#ffd166',
      dark: '#f39c12',
    },
    info: {
      main: '#85c1e9', // Celeste más claro
      light: '#aed6f1',
      dark: '#5dade2',
    },
    background: {
      default: '#f8f9fa',
      paper: '#ffffff',
    },
    text: {
      primary: '#2d3436',
      secondary: '#636e72',
    },
    divider: '#dfe6e9',
  },
  typography: {
    fontFamily: [
      '-apple-system',
      'BlinkMacSystemFont',
      'Segoe UI',
      'Roboto',
      'Oxygen',
      'Ubuntu',
      'Cantarell',
      'Fira Sans',
      'Droid Sans',
      'Helvetica Neue',
      'sans-serif',
    ].join(','),
    h1: {
      fontWeight: 600,
      fontSize: '2.5rem',
      color: '#2d3436',
    },
    h2: {
      fontWeight: 600,
      fontSize: '2rem',
      color: '#2d3436',
    },
    h3: {
      fontWeight: 600,
      fontSize: '1.75rem',
      color: '#2d3436',
    },
    h4: {
      fontWeight: 600,
      fontSize: '1.5rem',
      color: '#2d3436',
    },
    h5: {
      fontWeight: 600,
      fontSize: '1.25rem',
      color: '#2d3436',
    },
    h6: {
      fontWeight: 600,
      fontSize: '1rem',
      color: '#2d3436',
    },
  },
  shape: {
    borderRadius: 10,
  },
  shadows: [
    'none',
    '0px 2px 4px rgba(45, 52, 54, 0.04)',
    '0px 4px 8px rgba(45, 52, 54, 0.06)',
    '0px 6px 12px rgba(45, 52, 54, 0.08)',
    '0px 8px 16px rgba(45, 52, 54, 0.10)',
    '0px 10px 20px rgba(45, 52, 54, 0.12)',
    '0px 12px 24px rgba(45, 52, 54, 0.14)',
    '0px 14px 28px rgba(45, 52, 54, 0.16)',
    '0px 16px 32px rgba(45, 52, 54, 0.18)',
    '0px 18px 36px rgba(45, 52, 54, 0.20)',
    '0px 20px 40px rgba(45, 52, 54, 0.22)',
    '0px 22px 44px rgba(45, 52, 54, 0.24)',
    '0px 24px 48px rgba(45, 52, 54, 0.26)',
    '0px 26px 52px rgba(45, 52, 54, 0.28)',
    '0px 28px 56px rgba(45, 52, 54, 0.30)',
    '0px 30px 60px rgba(45, 52, 54, 0.32)',
    '0px 32px 64px rgba(45, 52, 54, 0.34)',
    '0px 34px 68px rgba(45, 52, 54, 0.36)',
    '0px 36px 72px rgba(45, 52, 54, 0.38)',
    '0px 38px 76px rgba(45, 52, 54, 0.40)',
    '0px 40px 80px rgba(45, 52, 54, 0.42)',
    '0px 42px 84px rgba(45, 52, 54, 0.44)',
    '0px 44px 88px rgba(45, 52, 54, 0.46)',
    '0px 46px 92px rgba(45, 52, 54, 0.48)',
    '0px 48px 96px rgba(45, 52, 54, 0.50)',
  ],
  components: {
    MuiAppBar: {
      defaultProps: {
        color: 'default',
      },
      styleOverrides: {
        root: {
          minHeight: 56,
        },
      },
    },
    MuiButton: {
      styleOverrides: {
        root: {
          textTransform: 'none',
          fontWeight: 600,
          borderRadius: 8,
          padding: '6px 14px',
          boxShadow: 'none',
          '&:hover': {
            boxShadow: '0px 4px 12px rgba(60, 141, 98, 0.24)',
          },
        },
        sizeSmall: {
          padding: '4px 10px',
          fontSize: '0.85rem',
        },
        contained: {
          '&:hover': {
            boxShadow: '0px 6px 16px rgba(60, 141, 98, 0.28)',
          },
        },
      },
    },
    MuiPaper: {
      styleOverrides: {
        root: {
          boxShadow: '0px 2px 8px rgba(45, 52, 54, 0.06)',
        },
        elevation1: {
          boxShadow: '0px 2px 4px rgba(45, 52, 54, 0.04)',
        },
        elevation2: {
          boxShadow: '0px 4px 8px rgba(45, 52, 54, 0.06)',
        },
        elevation3: {
          boxShadow: '0px 6px 12px rgba(45, 52, 54, 0.08)',
        },
      },
    },
    MuiCard: {
      styleOverrides: {
        root: {
          borderRadius: 16,
          boxShadow: '0px 4px 12px rgba(45, 52, 54, 0.08)',
          border: '1px solid rgba(223, 230, 233, 0.5)',
        },
      },
    },
    MuiTableHead: {
      styleOverrides: {
        root: {
          '& .MuiTableCell-root': {
            fontWeight: 600,
            fontSize: '0.82rem',
            textTransform: 'uppercase',
            letterSpacing: '0.5px',
          },
        },
      },
    },
    MuiTableCell: {
      styleOverrides: {
        root: {
          borderBottom: '1px solid rgba(223, 230, 233, 0.8)',
          paddingTop: 8,
          paddingBottom: 8,
        },
      },
    },
    MuiChip: {
      styleOverrides: {
        root: {
          fontWeight: 600,
          borderRadius: 8,
          height: 26,
          fontSize: '0.75rem',
        },
        outlined: {
          borderWidth: 1.5,
        },
        sizeSmall: {
          height: 22,
          fontSize: '0.7rem',
        },
      },
    },
    MuiIconButton: {
      styleOverrides: {
        root: {
          transition: 'all 0.15s ease',
          '&:hover': {
            transform: 'scale(1.05)',
          },
        },
      },
    },
  },
});