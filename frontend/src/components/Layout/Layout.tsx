import { useEffect, useState } from 'react';
import { Outlet, useNavigate, Link, useLocation } from 'react-router-dom';
import { useDispatch, useSelector } from 'react-redux';
import {
  AppBar,
  Box,
  CssBaseline,
  Drawer,
  IconButton,
  List,
  ListItem,
  ListItemButton,
  ListItemIcon,
  ListItemText,
  Toolbar,
  Typography,
  Divider,
  Collapse,
  Avatar,
  Menu,
  MenuItem,
  Button,
} from '@mui/material';
import { styled } from '@mui/material/styles';
import {
  Menu as MenuIcon,
  Dashboard as DashboardIcon,
  ExpandLess,
  ExpandMore,
} from '@mui/icons-material';
import StorefrontIcon from '@mui/icons-material/Storefront';
import LocalShippingIcon from '@mui/icons-material/LocalShipping';
import GroupIcon from '@mui/icons-material/Group';
import LocationCityIcon from '@mui/icons-material/LocationCity';
import HolidayVillageIcon from '@mui/icons-material/HolidayVillage';
import CategoryIcon from '@mui/icons-material/Category';
import StraightenIcon from '@mui/icons-material/Straighten';
import BadgeIcon from '@mui/icons-material/Badge';
import AdminPanelSettingsIcon from '@mui/icons-material/AdminPanelSettings';
import LocalOfferIcon from '@mui/icons-material/LocalOffer';
import ListAltIcon from '@mui/icons-material/ListAlt';
import ReceiptLongIcon from '@mui/icons-material/ReceiptLong';
import DescriptionIcon from '@mui/icons-material/Description';
import AccountBalanceWalletIcon from '@mui/icons-material/AccountBalanceWallet';
import { logout, setCredentials } from '../../store/slices/authSlice';
import { RootState } from '../../store/store';
import logo from '../../assets/logo.png';
import { userService } from '../../features/users/services/userService';

const drawerWidth = 200;
const collapsedWidth = 72;
const APP_BAR_HEIGHT = 64;

interface NavItem {
  text: string;
  path: string;
  icon: React.ReactNode;
}

const otherNavItems: NavItem[] = [
  { text: 'Dashboard', path: '/', icon: <DashboardIcon sx={{ color: 'primary.main' }} /> },
];

// Styled Components
const StyledDrawer = styled(Drawer)(({ theme }) => ({
  '& .MuiDrawer-paper': {
    backgroundColor: '#ffffff',
    color: theme.palette.text.primary,
    borderRight: 'none',
    boxShadow: '2px 0 8px rgba(0,0,0,0.1)',
  },
}));

// removed subtitle in compact header

const StyledAppBar = styled(AppBar)(({ theme }) => ({
  backgroundColor: theme.palette.primary.main,
  color: '#ffffff',
  boxShadow: '0 2px 8px rgba(0,0,0,0.08)',
  borderBottom: `3px solid ${theme.palette.secondary.main}`,
  zIndex: theme.zIndex.drawer + 1,
}));

const StyledListItem = styled(ListItem)({
  margin: '4px 8px',
  borderRadius: '12px',
  overflow: 'hidden',
  '&:hover': {
    backgroundColor: 'rgba(0, 0, 0, 0.04)',
  },
});

const StyledListItemButton = styled(ListItemButton)(({ theme }) => ({
  borderRadius: '12px',
  '&.Mui-selected': {
    backgroundColor: theme.palette.primary.light + '20', // 20 es opacidad en hex
    color: theme.palette.primary.main,
    '& .MuiListItemIcon-root': {
      color: theme.palette.primary.main,
    },
    '&:hover': {
      backgroundColor: theme.palette.primary.light + '30',
    },
  },
}));

const Layout = () => {
  const [mobileOpen, setMobileOpen] = useState(false);
  const [sidebarOpen, setSidebarOpen] = useState(true);
  const navigate = useNavigate();
  const dispatch = useDispatch();
  const location = useLocation();
  const user = useSelector((s: RootState)=> s.auth.user);
  const token = useSelector((s: RootState)=> s.auth.token);
  const isAuthenticated = useSelector((s: RootState)=> s.auth.isAuthenticated);
  const [userMenuAnchor, setUserMenuAnchor] = useState<null | HTMLElement>(null);
  const isUserMgmtActive = location.pathname.startsWith('/usuarios');
  const [userMgmtOpen, setUserMgmtOpen] = useState<boolean>(isUserMgmtActive);
  const isClientMgmtActive = location.pathname.startsWith('/clientes');
  const [clientMgmtOpen, setClientMgmtOpen] = useState<boolean>(isClientMgmtActive);
  const isProveedorMgmtActive = location.pathname.startsWith('/proveedores');
  const [proveedorMgmtOpen, setProveedorMgmtOpen] = useState<boolean>(isProveedorMgmtActive);
  const isProductMgmtActive = location.pathname.startsWith('/productos');
  const [productMgmtOpen, setProductMgmtOpen] = useState<boolean>(isProductMgmtActive);
  const isStockMgmtActive = location.pathname.startsWith('/stock');
  const [stockMgmtOpen, setStockMgmtOpen] = useState<boolean>(isStockMgmtActive);
  const isVentasActive = location.pathname.startsWith('/ventas');
  const [ventasOpen, setVentasOpen] = useState<boolean>(isVentasActive);
  const isCobranzasActive = location.pathname.startsWith('/cobranzas');

  const handleDrawerToggle = () => {
    setMobileOpen(!mobileOpen);
  };

  const handleLogout = () => {
    dispatch(logout());
    navigate('/login');
  };
  const handleOpenUserMenu = (e: React.MouseEvent<HTMLElement>)=> setUserMenuAnchor(e.currentTarget);
  const handleCloseUserMenu = ()=> setUserMenuAnchor(null);

  // Hydrate user if token exists but user is null (e.g., older sessions)
  useEffect(() => {
    const hydrate = async () => {
      if (!isAuthenticated || user || !token) return;
      try {
        const base64Url = token.split('.')[1];
        if (!base64Url) return;
        const base64 = base64Url.replace(/-/g, '+').replace(/_/g, '/');
        const jsonPayload = decodeURIComponent(atob(base64).split('')
          .map((c) => '%' + ('00' + c.charCodeAt(0).toString(16)).slice(-2))
          .join(''));
        const payload = JSON.parse(jsonPayload) as { id?: number };
        if (!payload?.id) return;
        const fresh = await userService.getById(payload.id);
        dispatch(setCredentials({
          token,
          user: {
            id: fresh.id,
            nombre_usuario: fresh.nombre_usuario,
            nombres: fresh.nombres,
            apellidos: fresh.apellidos,
            correo: fresh.correo,
            id_rol: fresh.id_rol,
          },
        }));
      } catch {
        // swallow errors silently; user can re-login if needed
      }
    };
    hydrate();
  }, [isAuthenticated, user, token, dispatch]);

  const drawer = (
    <Box sx={{ height: '100%', display: 'flex', flexDirection: 'column' }}>
      <List sx={{ flex: 1, px: 1, pt: 1 }}>
        {/* Other top-level items */}
        {otherNavItems.map((item) => (
          <StyledListItem key={item.text} disablePadding>
            <Link
              to={item.path}
              style={{ textDecoration: 'none', color: 'inherit', width: '100%' }}
            >
              <StyledListItemButton selected={location.pathname === item.path}>
                <ListItemIcon sx={{ minWidth: 32, '& svg': { fontSize: 20 } }}>{item.icon}</ListItemIcon>
                <Box sx={{ display: { xs: 'none', sm: sidebarOpen ? 'block' : 'none' } }}>
                  <ListItemText
                    primary={item.text}
                    primaryTypographyProps={{
                      fontSize: '0.9rem',
                      fontWeight: location.pathname === item.path ? 600 : 400,
                    }}
                  />
                </Box>
              </StyledListItemButton>
            </Link>
          </StyledListItem>
        ))}

        {/* Gestión de Usuarios group */}
        <StyledListItem disablePadding>
          <StyledListItemButton
            onClick={() => setUserMgmtOpen((v) => !v)}
            selected={isUserMgmtActive}
          >
            <ListItemIcon sx={{ minWidth: 32, '& svg': { fontSize: 20 } }}>
              <GroupIcon sx={{ color: 'info.main' }} />
            </ListItemIcon>
            <Box sx={{ display: { xs: 'none', sm: sidebarOpen ? 'block' : 'none' }, flex: 1 }}>
              <ListItemText
                primary="Gestión de Usuarios"
                primaryTypographyProps={{
                  fontSize: '0.9rem',
                  fontWeight: isUserMgmtActive ? 600 : 400,
                }}
              />
            </Box>
            <Box sx={{ display: { xs: 'none', sm: sidebarOpen ? 'block' : 'none' } }}>
              {userMgmtOpen ? <ExpandLess /> : <ExpandMore />}
            </Box>
          </StyledListItemButton>
        </StyledListItem>
        <Collapse in={userMgmtOpen} timeout="auto" unmountOnExit>
          <List component="div" disablePadding>
            <StyledListItem disablePadding>
              <Link
                to="/usuarios"
                style={{ textDecoration: 'none', color: 'inherit', width: '100%' }}
              >
                <StyledListItemButton
                  selected={location.pathname === '/usuarios' || (location.pathname.startsWith('/usuarios') && !location.pathname.startsWith('/usuarios/roles'))}
                  sx={{ pl: sidebarOpen ? 5 : 2 }}
                >
                  <ListItemIcon sx={{ minWidth: 32, '& svg': { fontSize: 20 } }}>
                    <BadgeIcon sx={{ color: 'info.main' }} />
                  </ListItemIcon>
                  <Box sx={{ display: { xs: 'none', sm: sidebarOpen ? 'block' : 'none' } }}>
                    <ListItemText primary="Usuarios" primaryTypographyProps={{ fontSize: '0.9rem', fontWeight: location.pathname.startsWith('/usuarios') && !location.pathname.startsWith('/usuarios/roles') ? 600 : 400 }} />
                  </Box>
                </StyledListItemButton>
              </Link>
            </StyledListItem>
            <StyledListItem disablePadding>
              <Link
                to="/usuarios/roles"
                style={{ textDecoration: 'none', color: 'inherit', width: '100%' }}
              >
                <StyledListItemButton
                  selected={location.pathname === '/usuarios/roles' || location.pathname.startsWith('/usuarios/roles')}
                  sx={{ pl: sidebarOpen ? 5 : 2 }}
                >
                  <ListItemIcon sx={{ minWidth: 32, '& svg': { fontSize: 20 } }}>
                    <AdminPanelSettingsIcon sx={{ color: 'warning.main' }} />
                  </ListItemIcon>
                  <Box sx={{ display: { xs: 'none', sm: sidebarOpen ? 'block' : 'none' } }}>
                    <ListItemText primary="Roles" primaryTypographyProps={{ fontSize: '0.9rem', fontWeight: location.pathname.startsWith('/usuarios/roles') ? 600 : 400 }} />
                  </Box>
                </StyledListItemButton>
              </Link>
            </StyledListItem>
          </List>
        </Collapse>

        {/* Gestión de Proveedores group */}
        <StyledListItem disablePadding>
          <StyledListItemButton onClick={() => setProveedorMgmtOpen(v=>!v)} selected={isProveedorMgmtActive}>
            <ListItemIcon sx={{ minWidth: 32, '& svg': { fontSize: 20 } }}>
              <LocalShippingIcon sx={{ color: 'secondary.main' }} />
            </ListItemIcon>
            <Box sx={{ display: { xs: 'none', sm: sidebarOpen ? 'block' : 'none' }, flex: 1 }}>
              <ListItemText primary="Gestión de Proveedores" primaryTypographyProps={{ fontSize: '0.9rem', fontWeight: isProveedorMgmtActive ? 600 : 400 }} />
            </Box>
            <Box sx={{ display: { xs: 'none', sm: sidebarOpen ? 'block' : 'none' } }}>
              {proveedorMgmtOpen ? <ExpandLess /> : <ExpandMore />}
            </Box>
          </StyledListItemButton>
        </StyledListItem>
        <Collapse in={proveedorMgmtOpen} timeout="auto" unmountOnExit>
          <List component="div" disablePadding>
            <StyledListItem disablePadding>
              <Link to="/proveedores" style={{ textDecoration: 'none', color: 'inherit', width: '100%' }}>
                <StyledListItemButton selected={location.pathname === '/proveedores'} sx={{ pl: sidebarOpen ? 5 : 2 }}>
                  <ListItemIcon sx={{ minWidth: 32, '& svg': { fontSize: 20 } }}>
                    <LocalShippingIcon sx={{ color: 'secondary.main' }} />
                  </ListItemIcon>
                  <Box sx={{ display: { xs: 'none', sm: sidebarOpen ? 'block' : 'none' } }}>
                    <ListItemText primary="Proveedores" primaryTypographyProps={{ fontSize: '0.9rem', fontWeight: location.pathname === '/proveedores' ? 600 : 400 }} />
                  </Box>
                </StyledListItemButton>
              </Link>
            </StyledListItem>
          </List>
        </Collapse>

        

        {/* Gestión de Clientes group */}
        <StyledListItem disablePadding>
          <StyledListItemButton
            onClick={() => setClientMgmtOpen((v) => !v)}
            selected={isClientMgmtActive}
          >
            <ListItemIcon sx={{ minWidth: 32, '& svg': { fontSize: 20 } }}>
              <GroupIcon sx={{ color: 'success.main' }} />
            </ListItemIcon>
            <Box sx={{ display: { xs: 'none', sm: sidebarOpen ? 'block' : 'none' }, flex: 1 }}>
              <ListItemText
                primary="Gestión de Clientes"
                primaryTypographyProps={{
                  fontSize: '0.9rem',
                  fontWeight: isClientMgmtActive ? 600 : 400,
                }}
              />
            </Box>
            <Box sx={{ display: { xs: 'none', sm: sidebarOpen ? 'block' : 'none' } }}>
              {clientMgmtOpen ? <ExpandLess /> : <ExpandMore />}
            </Box>
          </StyledListItemButton>
        </StyledListItem>
        <Collapse in={clientMgmtOpen} timeout="auto" unmountOnExit>
          <List component="div" disablePadding>
            <StyledListItem disablePadding>
              <Link
                to="/clientes"
                style={{ textDecoration: 'none', color: 'inherit', width: '100%' }}
              >
                <StyledListItemButton
                  selected={location.pathname === '/clientes' || location.pathname.startsWith('/clientes')}
                  sx={{ pl: sidebarOpen ? 5 : 2 }}
                >
                  <ListItemIcon sx={{ minWidth: 32, '& svg': { fontSize: 20 } }}>
                    <GroupIcon sx={{ color: 'success.main' }} />
                  </ListItemIcon>
                  <Box sx={{ display: { xs: 'none', sm: sidebarOpen ? 'block' : 'none' } }}>
                    <ListItemText primary="Clientes" primaryTypographyProps={{ fontSize: '0.9rem', fontWeight: location.pathname.startsWith('/clientes') ? 600 : 400 }} />
                  </Box>
                </StyledListItemButton>
              </Link>
            </StyledListItem>
            <StyledListItem disablePadding>
              <Link
                to="/clientes/localidades"
                style={{ textDecoration: 'none', color: 'inherit', width: '100%' }}
              >
                <StyledListItemButton
                  selected={location.pathname === '/clientes/localidades'}
                  sx={{ pl: sidebarOpen ? 5 : 2 }}
                >
                  <ListItemIcon sx={{ minWidth: 32, '& svg': { fontSize: 20 } }}>
                    <LocationCityIcon sx={{ color: 'success.dark' }} />
                  </ListItemIcon>
                  <Box sx={{ display: { xs: 'none', sm: sidebarOpen ? 'block' : 'none' } }}>
                    <ListItemText primary="Localidades" primaryTypographyProps={{ fontSize: '0.9rem', fontWeight: location.pathname === '/clientes/localidades' ? 600 : 400 }} />
                  </Box>
                </StyledListItemButton>
              </Link>
            </StyledListItem>
            <StyledListItem disablePadding>
              <Link
                to="/clientes/barrios"
                style={{ textDecoration: 'none', color: 'inherit', width: '100%' }}
              >
                <StyledListItemButton
                  selected={location.pathname === '/clientes/barrios'}
                  sx={{ pl: sidebarOpen ? 5 : 2 }}
                >
                  <ListItemIcon sx={{ minWidth: 32, '& svg': { fontSize: 20 } }}>
                    <HolidayVillageIcon sx={{ color: 'success.light' }} />
                  </ListItemIcon>
                  <Box sx={{ display: { xs: 'none', sm: sidebarOpen ? 'block' : 'none' } }}>
                    <ListItemText primary="Barrios" primaryTypographyProps={{ fontSize: '0.9rem', fontWeight: location.pathname === '/clientes/barrios' ? 600 : 400 }} />
                  </Box>
                </StyledListItemButton>
              </Link>
            </StyledListItem>
          </List>
        </Collapse>

        {/* Gestión de Productos group */}
        <StyledListItem disablePadding>
          <StyledListItemButton
            onClick={() => setProductMgmtOpen((v) => !v)}
            selected={isProductMgmtActive}
          >
            <ListItemIcon sx={{ minWidth: 32, '& svg': { fontSize: 20 } }}>
              <StorefrontIcon sx={{ color: 'primary.dark' }} />
            </ListItemIcon>
            <Box sx={{ display: { xs: 'none', sm: sidebarOpen ? 'block' : 'none' }, flex: 1 }}>
              <ListItemText
                primary="Gestión de Productos"
                primaryTypographyProps={{
                  fontSize: '0.9rem',
                  fontWeight: isProductMgmtActive ? 600 : 400,
                }}
              />
            </Box>
            <Box sx={{ display: { xs: 'none', sm: sidebarOpen ? 'block' : 'none' } }}>
              {productMgmtOpen ? <ExpandLess /> : <ExpandMore />}
            </Box>
          </StyledListItemButton>
        </StyledListItem>
        <Collapse in={productMgmtOpen} timeout="auto" unmountOnExit>
          <List component="div" disablePadding>
            <StyledListItem disablePadding>
              <Link to="/productos" style={{ textDecoration: 'none', color: 'inherit', width: '100%' }}>
                <StyledListItemButton selected={location.pathname === '/productos'} sx={{ pl: sidebarOpen ? 5 : 2 }}>
                  <ListItemIcon sx={{ minWidth: 32, '& svg': { fontSize: 20 } }}>
                    <StorefrontIcon sx={{ color: 'primary.dark' }} />
                  </ListItemIcon>
                  <Box sx={{ display: { xs: 'none', sm: sidebarOpen ? 'block' : 'none' } }}>
                    <ListItemText primary="Catálogo" primaryTypographyProps={{ fontSize: '0.9rem', fontWeight: location.pathname === '/productos' ? 600 : 400 }} />
                  </Box>
                </StyledListItemButton>
              </Link>
            </StyledListItem>
            <StyledListItem disablePadding>
              <Link to="/productos/marcas" style={{ textDecoration: 'none', color: 'inherit', width: '100%' }}>
                <StyledListItemButton selected={location.pathname === '/productos/marcas'} sx={{ pl: sidebarOpen ? 5 : 2 }}>
                  <ListItemIcon sx={{ minWidth: 32, '& svg': { fontSize: 20 } }}>
                    <LocalOfferIcon sx={{ color: 'secondary.dark' }} />
                  </ListItemIcon>
                  <Box sx={{ display: { xs: 'none', sm: sidebarOpen ? 'block' : 'none' } }}>
                    <ListItemText primary="Marcas" primaryTypographyProps={{ fontSize: '0.9rem', fontWeight: location.pathname === '/productos/marcas' ? 600 : 400 }} />
                  </Box>
                </StyledListItemButton>
              </Link>
            </StyledListItem>
            <StyledListItem disablePadding>
              <Link to="/productos/categorias" style={{ textDecoration: 'none', color: 'inherit', width: '100%' }}>
                <StyledListItemButton selected={location.pathname === '/productos/categorias'} sx={{ pl: sidebarOpen ? 5 : 2 }}>
                  <ListItemIcon sx={{ minWidth: 32, '& svg': { fontSize: 20 } }}>
                    <CategoryIcon sx={{ color: 'secondary.main' }} />
                  </ListItemIcon>
                  <Box sx={{ display: { xs: 'none', sm: sidebarOpen ? 'block' : 'none' } }}>
                    <ListItemText primary="Categorías" primaryTypographyProps={{ fontSize: '0.9rem', fontWeight: location.pathname === '/productos/categorias' ? 600 : 400 }} />
                  </Box>
                </StyledListItemButton>
              </Link>
            </StyledListItem>
            <StyledListItem disablePadding>
              <Link to="/productos/unidades" style={{ textDecoration: 'none', color: 'inherit', width: '100%' }}>
                <StyledListItemButton selected={location.pathname === '/productos/unidades'} sx={{ pl: sidebarOpen ? 5 : 2 }}>
                  <ListItemIcon sx={{ minWidth: 32, '& svg': { fontSize: 20 } }}>
                    <StraightenIcon sx={{ color: 'secondary.light' }} />
                  </ListItemIcon>
                  <Box sx={{ display: { xs: 'none', sm: sidebarOpen ? 'block' : 'none' } }}>
                    <ListItemText primary="Unidades" primaryTypographyProps={{ fontSize: '0.9rem', fontWeight: location.pathname === '/productos/unidades' ? 600 : 400 }} />
                  </Box>
                </StyledListItemButton>
              </Link>
            </StyledListItem>
          </List>
        </Collapse>

        {/* Gestión de Stock group (debajo de Gestión de Productos) */}
        <StyledListItem disablePadding>
          <StyledListItemButton
            onClick={() => setStockMgmtOpen((v) => !v)}
            selected={isStockMgmtActive}
          >
            <ListItemIcon sx={{ minWidth: 32, '& svg': { fontSize: 20 } }}>
              <ListAltIcon sx={{ color: 'warning.main' }} />
            </ListItemIcon>
            <Box sx={{ display: { xs: 'none', sm: sidebarOpen ? 'block' : 'none' }, flex: 1 }}>
              <ListItemText
                primary="Gestión de movimientos"
                primaryTypographyProps={{
                  fontSize: '0.9rem',
                  fontWeight: isStockMgmtActive ? 600 : 400,
                }}
              />
            </Box>
            <Box sx={{ display: { xs: 'none', sm: sidebarOpen ? 'block' : 'none' } }}>
              {stockMgmtOpen ? <ExpandLess /> : <ExpandMore />}
            </Box>
          </StyledListItemButton>
        </StyledListItem>
        <Collapse in={stockMgmtOpen} timeout="auto" unmountOnExit>
          <List component="div" disablePadding>
            <StyledListItem disablePadding>
              <Link to="/stock/productos" style={{ textDecoration: 'none', color: 'inherit', width: '100%' }}>
                <StyledListItemButton selected={location.pathname === '/stock/productos'} sx={{ pl: sidebarOpen ? 5 : 2 }}>
                  <ListItemIcon sx={{ minWidth: 32, '& svg': { fontSize: 20 } }}>
                    <StorefrontIcon sx={{ color: 'primary.main' }} />
                  </ListItemIcon>
                  <Box sx={{ display: { xs: 'none', sm: sidebarOpen ? 'block' : 'none' } }}>
                    <ListItemText primary="Stock por producto" primaryTypographyProps={{ fontSize: '0.9rem', fontWeight: location.pathname === '/stock/productos' ? 600 : 400 }} />
                  </Box>
                </StyledListItemButton>
              </Link>
            </StyledListItem>
            <StyledListItem disablePadding>
              <Link to="/stock/movimientos" style={{ textDecoration: 'none', color: 'inherit', width: '100%' }}>
                <StyledListItemButton selected={location.pathname === '/stock/movimientos'} sx={{ pl: sidebarOpen ? 5 : 2 }}>
                  <ListItemIcon sx={{ minWidth: 32, '& svg': { fontSize: 20 } }}>
                    <ListAltIcon sx={{ color: 'warning.main' }} />
                  </ListItemIcon>
                  <Box sx={{ display: { xs: 'none', sm: sidebarOpen ? 'block' : 'none' } }}>
                    <ListItemText primary="Movimientos" primaryTypographyProps={{ fontSize: '0.9rem', fontWeight: location.pathname === '/stock/movimientos' ? 600 : 400 }} />
                  </Box>
                </StyledListItemButton>
              </Link>
            </StyledListItem>
          </List>
        </Collapse>

        {/* Ventas: Pedidos y Presupuestos */}
        <StyledListItem disablePadding>
          <StyledListItemButton
            onClick={() => setVentasOpen((v) => !v)}
            selected={isVentasActive}
          >
            <ListItemIcon sx={{ minWidth: 32, '& svg': { fontSize: 20 } }}>
              <ReceiptLongIcon sx={{ color: 'info.main' }} />
            </ListItemIcon>
            <Box sx={{ display: { xs: 'none', sm: sidebarOpen ? 'block' : 'none' }, flex: 1 }}>
              <ListItemText
                primary="Ventas"
                primaryTypographyProps={{ fontSize: '0.9rem', fontWeight: isVentasActive ? 600 : 400 }}
              />
            </Box>
            <Box sx={{ display: { xs: 'none', sm: sidebarOpen ? 'block' : 'none' } }}>
              {ventasOpen ? <ExpandLess /> : <ExpandMore />}
            </Box>
          </StyledListItemButton>
        </StyledListItem>
        <Collapse in={ventasOpen} timeout="auto" unmountOnExit>
          <List component="div" disablePadding>
            <StyledListItem disablePadding>
              <Link to="/ventas/pedidos" style={{ textDecoration: 'none', color: 'inherit', width: '100%' }}>
                <StyledListItemButton selected={location.pathname === '/ventas/pedidos'} sx={{ pl: sidebarOpen ? 5 : 2 }}>
                  <ListItemIcon sx={{ minWidth: 32, '& svg': { fontSize: 20 } }}>
                    <ReceiptLongIcon sx={{ color: 'info.dark' }} />
                  </ListItemIcon>
                  <Box sx={{ display: { xs: 'none', sm: sidebarOpen ? 'block' : 'none' } }}>
                    <ListItemText primary="Pedidos" primaryTypographyProps={{ fontSize: '0.9rem', fontWeight: location.pathname === '/ventas/pedidos' ? 600 : 400 }} />
                  </Box>
                </StyledListItemButton>
              </Link>
            </StyledListItem>
            <StyledListItem disablePadding>
              <Link to="/ventas/presupuestos" style={{ textDecoration: 'none', color: 'inherit', width: '100%' }}>
                <StyledListItemButton selected={location.pathname === '/ventas/presupuestos'} sx={{ pl: sidebarOpen ? 5 : 2 }}>
                  <ListItemIcon sx={{ minWidth: 32, '& svg': { fontSize: 20 } }}>
                    <DescriptionIcon sx={{ color: 'secondary.main' }} />
                  </ListItemIcon>
                  <Box sx={{ display: { xs: 'none', sm: sidebarOpen ? 'block' : 'none' } }}>
                    <ListItemText primary="Presupuestos" primaryTypographyProps={{ fontSize: '0.9rem', fontWeight: location.pathname === '/ventas/presupuestos' ? 600 : 400 }} />
                  </Box>
                </StyledListItemButton>
              </Link>
            </StyledListItem>
          </List>
        </Collapse>

        {/* Cobranzas */}
        <StyledListItem disablePadding>
          <Link to="/cobranzas" style={{ textDecoration: 'none', color: 'inherit', width: '100%' }}>
            <StyledListItemButton selected={isCobranzasActive}>
              <ListItemIcon sx={{ minWidth: 32, '& svg': { fontSize: 20 } }}>
                <AccountBalanceWalletIcon sx={{ color: 'success.main' }} />
              </ListItemIcon>
              <Box sx={{ display: { xs: 'none', sm: sidebarOpen ? 'block' : 'none' } }}>
                <ListItemText
                  primary="Cobranzas"
                  primaryTypographyProps={{ fontSize: '0.9rem', fontWeight: isCobranzasActive ? 600 : 400 }}
                />
              </Box>
            </StyledListItemButton>
          </Link>
        </StyledListItem>

        
      </List>
      {/* Bottom actions removed: logout moved to AppBar user menu */}
    </Box>
  );

  return (
    <Box sx={{ display: 'flex', minHeight: '100vh', bgcolor: '#f5f5f5' }}>
      <CssBaseline />
      <StyledAppBar
        position="fixed"
        sx={{
          width: '100%',
          ml: 0,
          height: `${APP_BAR_HEIGHT}px`,
        }}
      >
        <Toolbar sx={{ justifyContent: 'space-between', minHeight: `${APP_BAR_HEIGHT}px !important`, height: `${APP_BAR_HEIGHT}px` }}>
          <Box sx={{ display: 'flex', alignItems: 'center', gap: 1.25 }}>
            {/* Toggle mobile drawer */}
            <IconButton
              color="inherit"
              aria-label="open drawer"
              edge="start"
              onClick={handleDrawerToggle}
              sx={{ display: { sm: 'none' } }}
              size="small"
            >
              <MenuIcon fontSize="small" />
            </IconButton>
            {/* Logo + Brand + Collapse toggle (desktop) */}
            <Box sx={{ display: 'flex', alignItems: 'center', gap: 1.25 }}>
              <Box sx={{ width: 48, height: 48, borderRadius: '50%', overflow: 'hidden', border: '1px solid rgba(255,255,255,0.6)' }}>
                <img src={logo} alt="Agronor" style={{ width: '100%', height: '100%', objectFit: 'cover' }} />
              </Box>
              <Typography variant="h6" noWrap component="div" sx={{ color: '#ffffff', fontWeight: 800, fontSize: '1.1rem' }}>
                AGRONOR DEAL
              </Typography>
              <IconButton
                color="inherit"
                aria-label="toggle sidebar"
                onClick={() => setSidebarOpen(v => !v)}
                sx={{ display: { xs: 'none', sm: 'inline-flex' }, ml: 0.25 }}
                size="small"
              >
                <MenuIcon fontSize="small" />
              </IconButton>
            </Box>
          </Box>
          {/* Right: user quick menu */}
          <Box sx={{ display:'flex', alignItems:'center', gap: 1 }}>
            {isAuthenticated && user ? (
              <>
                <IconButton onClick={handleOpenUserMenu} size="small" sx={{ p: 0.25, display:'flex', alignItems:'center', gap: 0.75 }} aria-label="menú de usuario">
                  <Avatar sx={{ width: 34, height: 34, bgcolor: 'secondary.light', color: 'secondary.contrastText', fontSize: 14 }}>
                    {((user.nombres || user.nombre_usuario || '?')[0] || '?').toUpperCase()}
                  </Avatar>
                  <Typography sx={{ color:'#fff', fontWeight:600, fontSize:'0.9rem', display:{ xs:'none', sm:'block' } }}>
                    {(user.nombres || user.apellidos) ? `${user.nombres ?? ''} ${user.apellidos ?? ''}`.trim() : user.nombre_usuario}
                  </Typography>
                  <ExpandMore sx={{ color:'#fff' }} />
                </IconButton>
                <Menu anchorEl={userMenuAnchor} open={Boolean(userMenuAnchor)} onClose={handleCloseUserMenu} anchorOrigin={{ vertical: 'bottom', horizontal: 'right' }} transformOrigin={{ vertical: 'top', horizontal: 'right' }}>
                  <MenuItem disabled>
                    <Box>
                      <Typography variant="body2" sx={{ fontWeight: 700 }}>{user.nombres ? `${user.nombres} ${user.apellidos ?? ''}`.trim() : user.nombre_usuario}</Typography>
                      <Typography variant="caption" sx={{ color:'text.secondary' }}>{user.correo}</Typography>
                    </Box>
                  </MenuItem>
                  <Divider sx={{ my: 0.5 }} />
                  <MenuItem onClick={() => { handleCloseUserMenu(); navigate('/perfil'); }}>Editar perfil</MenuItem>
                  <MenuItem onClick={() => { handleCloseUserMenu(); handleLogout(); }}>Cerrar sesión</MenuItem>
                </Menu>
              </>
            ) : (
              <Button color="inherit" size="small" onClick={() => navigate('/login')}>Iniciar sesión</Button>
            )}
          </Box>
        </Toolbar>
      </StyledAppBar>
      <Box component="nav">
        <StyledDrawer
          variant="temporary"
          open={mobileOpen}
          onClose={handleDrawerToggle}
          ModalProps={{
            keepMounted: true,
          }}
          sx={{
            display: { xs: 'block', sm: 'none' },
            '& .MuiDrawer-paper': {
              boxSizing: 'border-box',
              width: drawerWidth,
              top: `${APP_BAR_HEIGHT}px`,
              height: `calc(100% - ${APP_BAR_HEIGHT}px)`,
            },
          }}
        >
          {drawer}
        </StyledDrawer>
        <StyledDrawer
          variant="permanent"
          sx={{
            display: { xs: 'none', sm: 'block' },
            '& .MuiDrawer-paper': {
              boxSizing: 'border-box',
              width: sidebarOpen ? drawerWidth : collapsedWidth,
              top: `${APP_BAR_HEIGHT}px`,
              height: `calc(100% - ${APP_BAR_HEIGHT}px)`,
            },
          }}
          open
        >
          {drawer}
        </StyledDrawer>
      </Box>
      <Box
        component="main"
        sx={{
          flexGrow: 1,
          p: 3,
          ml: { sm: `${sidebarOpen ? drawerWidth : collapsedWidth}px` },
          mt: `${APP_BAR_HEIGHT}px`,
          position: 'relative',
          '&::before': {
            content: '""',
            position: 'absolute',
            top: 0,
            left: 0,
            right: 0,
            height: '200px',
            background: 'linear-gradient(180deg, rgba(93, 173, 226, 0.05) 0%, transparent 100%)',
            zIndex: 0,
          },
        }}
      >
        <Box sx={{ position: 'relative', zIndex: 1 }}>
          <Outlet />
        </Box>
      </Box>
    </Box>
  );
};

export default Layout;