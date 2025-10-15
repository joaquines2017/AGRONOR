import { Routes, Route } from 'react-router-dom';
import Layout from './components/Layout/Layout';
import ProtectedRoute from './components/ProtectedRoute';
import Login from './pages/Login';
import NotFound from './pages/NotFound';
import UserList from './features/users/components/UserList';
import RoleList from './features/users/components/RoleList';
import ClienteList from './features/clientes/components/ClienteList';
import LocalidadList from './features/clientes/components/LocalidadList';
import BarrioList from './features/clientes/components/BarrioList';
import ProductoList from './features/productos/components/ProductoList';
import MarcaList from './features/productos/components/MarcaList';
import CategoriaList from './features/productos/components/CategoriaList';
import UnidadMedidaList from './features/productos/components/UnidadMedidaList';
import MovimientoList from './features/stock/components/MovimientoList';
import StockProductoList from './features/stock/components/StockProductoList';
import ProveedorList from './features/proveedores/components/ProveedorList';
import Perfil from './pages/Perfil';
import PedidoList from './features/ventas/components/PedidoList';
import PresupuestoList from './features/ventas/components/PresupuestoList';
import CobranzaList from './features/cobranzas/components/CobranzaList';
import CobranzaDetail from './features/cobranzas/components/CobranzaDetail';
import Dashboard from './features/dashboard/components/Dashboard';

function App() {
  return (
    <Routes>
      <Route path="/login" element={<Login />} />
      
      <Route element={<ProtectedRoute />}>
        <Route element={<Layout />}>
          <Route path="/" element={<Dashboard />} />
          <Route path="/usuarios" element={<UserList />} />
          <Route path="/usuarios/roles" element={<RoleList />} />
          <Route path="/productos" element={<ProductoList />} />
          <Route path="/productos/marcas" element={<MarcaList />} />
          <Route path="/productos/categorias" element={<CategoriaList />} />
          <Route path="/productos/unidades" element={<UnidadMedidaList />} />
          <Route path="/clientes" element={<ClienteList />} />
          <Route path="/clientes/localidades" element={<LocalidadList />} />
          <Route path="/clientes/barrios" element={<BarrioList />} />
          <Route path="/proveedores" element={<ProveedorList />} />
          <Route path="/ventas/pedidos" element={<PedidoList />} />
          <Route path="/ventas/presupuestos" element={<PresupuestoList />} />
          <Route path="/cobranzas" element={<CobranzaList />} />
          <Route path="/cobranzas/:id" element={<CobranzaDetail />} />
          <Route path="/stock/movimientos" element={<MovimientoList />} />
          <Route path="/stock/productos" element={<StockProductoList />} />
          <Route path="/perfil" element={<Perfil />} />
        </Route>
      </Route>

      <Route path="*" element={<NotFound />} />
    </Routes>
  );
}

export default App;