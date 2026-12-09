import {
  IonCard, IonCardContent, IonCol, IonContent, IonGrid, IonHeader, IonItem, IonLabel, IonList,
  IonPage, IonRefresher, IonRefresherContent, IonRow, IonSpinner, IonText, IonTitle, IonToolbar
} from '@ionic/react';
import { useEffect, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { api, borrarToken } from '../api/cliente';

const dinero = (n: any) => 'RD$ ' + Number(n ?? 0).toLocaleString('es-DO', { minimumFractionDigits: 2, maximumFractionDigits: 2 });

// GrÃƒÂ¡fico de barras simple en SVG (total facturado por dÃƒÂ­a)
const GraficoBarras: React.FC<{ datos: { etiqueta: string; valor: number }[] }> = ({ datos }) => {
  const ancho = 340;
  const alto = 160;
  const margen = 24;
  const max = Math.max(1, ...datos.map((d) => d.valor));
  const w = (ancho - margen * 2) / Math.max(1, datos.length);

  return (
    <svg viewBox={`0 0 ${ancho} ${alto + 24}`} width="100%" role="img" aria-label="Total facturado por dÃƒÂ­a">
      {datos.map((d, i) => {
        const h = (d.valor / max) * alto;
        const x = margen + i * w;
        return (
          <g key={i}>
            <rect x={x + 2} y={alto - h} width={Math.max(2, w - 4)} height={h} rx={3} fill="#0054e9" />
            {(i % 3 === 0 || datos.length <= 7) && (
              <text x={x + w / 2} y={alto + 14} fontSize="9" textAnchor="middle" fill="currentColor">
                {d.etiqueta}
              </text>
            )}
          </g>
        );
      })}
      <line x1={margen} y1={alto} x2={ancho - margen} y2={alto} stroke="currentColor" strokeOpacity="0.3" />
    </svg>
  );
};

const Inicio: React.FC = () => {
  const navigate = useNavigate();
  const [stats, setStats] = useState<any>(null);
  const [cargando, setCargando] = useState(true);
  const [error, setError] = useState('');

  const cargar = async () => {
    setError('');
    try {
      const r = await api('/estadisticas');
      setStats(r);
    } catch (e: any) {
      setError(e.message);
    } finally {
      setCargando(false);
    }
  };

  useEffect(() => { cargar(); }, []);

  const salir = async () => {
    try {
      await api('/auth/logout', { metodo: 'POST' });
    } catch {
      // aunque falle el API, cerramos la sesiÃƒÂ³n local
    }
    await borrarToken();
    navigate('/login', { replace: true });
  };

  const resumen = stats?.resumen;
  const porDia: any[] = stats?.por_dia ?? [];
  const datos = porDia.slice(-14).map((d) => ({
    etiqueta: String(d.periodo ?? '').slice(5),
    valor: Number(d.total ?? 0)
  }));

  return (
    <IonPage>
      <IonHeader>
        <IonToolbar>
          <IonTitle>Inicio</IonTitle>
        </IonToolbar>
      </IonHeader>
      <IonContent>
        <IonRefresher slot="fixed" onIonRefresh={async (e) => { await cargar(); e.detail.complete(); }}>
          <IonRefresherContent />
        </IonRefresher>

        {cargando && <div className="ion-text-center ion-padding"><IonSpinner /></div>}
        {error && <IonText color="danger"><p className="ion-padding">{error}</p></IonText>}

        {resumen && (
          <>
            <IonGrid>
              <IonRow>
                <IonCol size="12">
                  <IonCard style={{ margin: 4 }}>
                    <IonCardContent>
                      <small>Total facturado</small>
                      <h1 style={{ margin: 0 }}>{dinero(resumen.total)}</h1>
                    </IonCardContent>
                  </IonCard>
                </IonCol>
              </IonRow>
              <IonRow>
                <IonCol size="6">
                  <IonCard style={{ margin: 4 }}>
                    <IonCardContent>
                      <small>ITBIS</small>
                      <h2 style={{ margin: 0 }}>{dinero(resumen.itbis)}</h2>
                    </IonCardContent>
                  </IonCard>
                </IonCol>
                <IonCol size="6">
                  <IonCard style={{ margin: 4 }}>
                    <IonCardContent>
                      <small>Facturas</small>
                      <h2 style={{ margin: 0 }}>{resumen.facturas}</h2>
                    </IonCardContent>
                  </IonCard>
                </IonCol>
              </IonRow>
            </IonGrid>

            <IonCard>
              <IonCardContent>
                <b>Facturado por dÃƒÂ­a (ÃƒÂºltimos 14)</b>
                <GraficoBarras datos={datos} />
              </IonCardContent>
            </IonCard>
          </>
        )}

        <IonList>
          <IonItem button onClick={() => navigate('/facturas')}><IonLabel>Mis facturas</IonLabel></IonItem>
          <IonItem button onClick={() => navigate('/mapa')}><IonLabel>Mapa de facturas</IonLabel></IonItem>
          <IonItem button onClick={() => navigate('/emitir')}><IonLabel>Emitir factura</IonLabel></IonItem>
          <IonItem button onClick={() => navigate('/clientes')}><IonLabel>Clientes</IonLabel></IonItem>
          <IonItem button onClick={() => navigate('/productos')}><IonLabel>Productos</IonLabel></IonItem>
          <IonItem button onClick={() => navigate('/noticias')}><IonLabel>Noticias</IonLabel></IonItem>
          <IonItem button onClick={() => navigate('/videos')}><IonLabel>Videos</IonLabel></IonItem>
          <IonItem button onClick={() => navigate('/foro')}><IonLabel>Foro</IonLabel></IonItem>
          <IonItem button onClick={() => navigate('/perfil')}><IonLabel>Mi perfil y foto</IonLabel></IonItem>
          <IonItem button onClick={() => navigate('/cambiar-clave')}><IonLabel>Cambiar clave</IonLabel></IonItem>
          <IonItem button onClick={salir}><IonLabel color="danger">Cerrar sesiÃƒÂ³n</IonLabel></IonItem>
        </IonList>
      </IonContent>
    </IonPage>
  );
};

export default Inicio;