import React, { useEffect } from "react";
import { Routes, Route, useLocation, Navigate } from "react-router-dom";
import "./css/style.css";
import "./charts/ChartjsConfig";
import Login from "./pages/login/Login";
import Dashboard from "./pages/Dashboard";
import Ramos from "./pages/Ramos/Ramos";
import PrivateRoute from "./routes/PrivateRoute";
import MainLayout from "./pages/MainLayout";
import Roles from "./pages/Roles/Roles";
import Usuarios from "./pages/Usuarios/Usuarios";
import Permisos from "./pages/Permisos/Permisos";
import Acciones from "./pages/Acciones/Acciones";
import Opciones from "./pages/Opciones/Opciones";
import RolPermisos from "./pages/RolPermisos/RolPermisos";
import RolOpciones from "./pages/RolOpciones/RolOpciones";
import TipoDocumento from "./pages/TipoDocumento/TipoDocumento";
import Departamentos from "./pages/Departamento/Departamentos";
import Provincias from "./pages/Provincia/Provincias";
import Distritos from "./pages/Distrito/Distritos";
import Clientes from "./pages/Clientes/Clientes";
import Companias from "./pages/Companias/Companias";
import Productos from "./pages/Productos/Productos";
import CompaniaComision from "./pages/CompaniaComision/CompaniaComision";
import NuevaPolizaPasoCliente from "./pages/Polizas/Registro/Create";
import RegistroPdf from "./pages/Polizas/RegistroPdf";
import RepartoGeneralComision from "./pages/RepartoGeneralComisiones/RepartoGeneralComisiones";
import PolizaList from "./pages/Polizas/Polizas/PolizaList";
import DetallePrimas from "./pages/Polizas/Primas/DetallePrimas";
import DetalleCupones from "./pages/Polizas/Primas/DetalleCupones";
import Cupones from "./pages/Polizas/Primas/Cupones";
import Documentos from "./pages/Documentos/Documentos";
import PreliquidacionComision from "./pages/PreliquidacionComision/PreliquidacionComision";
import DetalleAvisos from "./pages/PreliquidacionComision/DetalleAvisos";
import RenovarPoliza from "./pages/Polizas/Renovacion/RenovarPoliza";
import ExtractoView from "./pages/Polizas/Extractos/ExtractoView";
import Formatos from "./pages/Formatos/Formatos";
import Versiones from "./pages/FormatoVersion/Versiones";
import Settings from "./pages/Settings";
import Avisos from "./pages/Avisos/Avisos";
import SoatMasivo from "./pages/Soat/SoatMasivo";
import Siniestros from "./pages/Siniestros/Siniestros";
import SiniestroDetalle from "./pages/Siniestros/Detalle";
import EstadosCatalogo from "./pages/Siniestros/subresources/Estados";
import TiposCatalogo from "./pages/Siniestros/subresources/Tipos";
import CausasCatalogo from "./pages/Siniestros/subresources/Causas";
import TiposDeducibleCatalogo from "./pages/Siniestros/subresources/TiposDeducible";
import TiposProveedorCatalogo from "./pages/Siniestros/subresources/TiposProveedor";
import TiposNotificacionCatalogo from "./pages/Siniestros/subresources/TiposNotificacion";


function App() {
  const location = useLocation();

  useEffect(() => {
    document.querySelector("html").style.scrollBehavior = "auto";
    window.scroll({ top: 0 });
    document.querySelector("html").style.scrollBehavior = "";
  }, [location.pathname]);

  return (
    <Routes>
      <Route path="/" element={<Login />} />
      <Route
        element={
          <PrivateRoute>
            <MainLayout />
          </PrivateRoute>
        }>
        <Route path="/dashboard" element={<Dashboard />} />
        <Route path="/cia/ramos" element={<Ramos />} />
        <Route path="/cia/compania" element={<Companias />} />
        <Route path="/cia/productos" element={<Productos />} />
        <Route path="/cia/ciacomisiones" element={<CompaniaComision />} />
        <Route
          path="/cia/repartocomisiones"
          element={<RepartoGeneralComision />}
        />
        <Route path="/usuario/roles" element={<Roles />} />
        <Route path="/sistema/permisos" element={<Permisos />} />
        <Route path="/sistema/acciones" element={<Acciones />} />
        <Route path="/sistema/opciones" element={<Opciones />} />
        <Route path="/usuario/rol-permisos" element={<RolPermisos />} />
        <Route path="/sistema/rol-opciones" element={<RolOpciones />} />
        <Route path="/usuario/gestion" element={<Usuarios />} />
        <Route path="/gestion/tipodocumento" element={<TipoDocumento />} />
        <Route path="/gestion/departamentos" element={<Departamentos />} />
        <Route path="/gestion/provincias" element={<Provincias />} />
        <Route path="/gestion/distrito" element={<Distritos />} />
        <Route path="/gestion/cliente" element={<Clientes />} />
        <Route path="/poliza/registro" element={<NuevaPolizaPasoCliente />} />
        <Route path="/poliza/registro-pdf" element={<RegistroPdf />} />
        <Route path="/polizas/:id/primas" element={<DetallePrimas />} />
        <Route path="/polizas/:id/extractos" element={<ExtractoView />} />
        <Route path="/polizas/:id/renovacion" element={<RenovarPoliza />} />
        <Route path="/cupones/lista" element={<Cupones />} />
        <Route path="/cupones/:idAviso" element={<DetalleCupones />} />
        <Route
          path="/documentos/:modulo/:referenciaId"
          element={<Documentos />}
        />
        <Route path="/poliza/lista" element={<PolizaList />} />
        <Route path="/soat/masivo" element={<SoatMasivo />} />
        <Route
          path="/preliquidacion/lista"
          element={<PreliquidacionComision />}
        />
        <Route path="/preliquidacion/:id/avisos" element={<DetalleAvisos />} />
        <Route path="/avisos/lista" element={<Avisos />} />
        <Route path="/siniestros/lista" element={<Siniestros />} />
        <Route path="/siniestros/:id" element={<SiniestroDetalle />} />
        <Route
          path="/siniestros/catalogos/estados"
          element={<EstadosCatalogo />}
        />
        <Route
          path="/siniestros/catalogos/tipos"
          element={<TiposCatalogo />}
        />
        <Route
          path="/siniestros/catalogos/causas"
          element={<CausasCatalogo />}
        />
        <Route
          path="/siniestros/catalogos/tipos-deducible"
          element={<TiposDeducibleCatalogo />}
        />
        <Route
          path="/siniestros/catalogos/tipos-proveedor"
          element={<TiposProveedorCatalogo />}
        />
        <Route
          path="/siniestros/catalogos/tipos-notificacion"
          element={<TiposNotificacionCatalogo />}
        />
        <Route path="/formatos" element={<Formatos />} />
        <Route path="/formatos/:idFormato/versiones" element={<Versiones />} />
        <Route path="/settings" element={<Settings />} />
      </Route>
      <Route path="*" element={<Navigate to="/" />} />
    </Routes>
  );
}

export default App;
