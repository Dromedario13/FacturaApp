import { IonApp, IonRouterOutlet, IonSpinner, setupIonicReact } from '@ionic/react';
import { IonReactRouter } from '@ionic/react-router';
import { useEffect, useState } from 'react';
import { Navigate, Route } from 'react-router-dom';

import '@ionic/react/css/core.css';
import '@ionic/react/css/normalize.css';
import '@ionic/react/css/structure.css';
import '@ionic/react/css/typography.css';
import '@ionic/react/css/padding.css';
import './theme/variables.css';

import { cargarToken, haySesion, registrarAlExpirar } from './api/cliente';
import CambiarClave from './pages/CambiarClave';
import Clientes from './pages/Clientes';
import Perfil from './pages/Perfil';
import Foro from './pages/Foro';
import NoticiaDetalle from './pages/NoticiaDetalle';
import Noticias from './pages/Noticias';
import PreguntaDetalle from './pages/PreguntaDetalle';
import Videos from './pages/Videos';
import DetalleFactura from './pages/DetalleFactura';
import ListaFacturas from './pages/ListaFacturas';
import MapaFacturas from './pages/MapaFacturas';
import EmitirFactura from './pages/EmitirFactura';
import Productos from './pages/Productos';
import Inicio from './pages/Inicio';
import Login from './pages/Login';
import Recuperar from './pages/Recuperar';
import Registro from './pages/Registro';

setupIonicReact();

const App: React.FC = () => {
  const [listo, setListo] = useState(false);

  useEffect(() => {
    // Si el token expira (401), volver al login
    registrarAlExpirar(() => {
      window.location.href = '/login';
    });
    // Cargar la sesiÃƒÆ’Ã†â€™Ãƒâ€ Ã¢â‚¬â„¢ÃƒÆ’Ã¢â‚¬Å¡Ãƒâ€šÃ‚Â³n guardada en el telÃƒÆ’Ã†â€™Ãƒâ€ Ã¢â‚¬â„¢ÃƒÆ’Ã¢â‚¬Å¡Ãƒâ€šÃ‚Â©fono
    cargarToken().finally(() => setListo(true));
  }, []);

  if (!listo) return <IonApp><IonSpinner /></IonApp>;

  return (
    <IonApp>
      <IonReactRouter>
        <IonRouterOutlet>
          <Route path="/login" element={<Login />} />
          <Route path="/registro" element={<Registro />} />
          <Route path="/recuperar" element={<Recuperar />} />
          <Route path="/cambiar-clave" element={<CambiarClave />} />
          <Route path="/inicio" element={<Inicio />} />
          <Route path="/clientes" element={<Clientes />} />
          <Route path="/perfil" element={<Perfil />} />
          <Route path="/noticias" element={<Noticias />} />
          <Route path="/noticias/:id" element={<NoticiaDetalle />} />
          <Route path="/videos" element={<Videos />} />
          <Route path="/foro" element={<Foro />} />
          <Route path="/foro/:id" element={<PreguntaDetalle />} />
          <Route path="/facturas" element={<ListaFacturas />} />
          <Route path="/facturas/:id" element={<DetalleFactura />} />
          <Route path="/mapa" element={<MapaFacturas />} />
          <Route path="/emitir" element={<EmitirFactura />} />
          <Route path="/productos" element={<Productos />} />
          <Route path="/" element={<Navigate to={haySesion() ? '/inicio' : '/login'} replace />} />
        </IonRouterOutlet>
      </IonReactRouter>
    </IonApp>
  );
};

export default App;