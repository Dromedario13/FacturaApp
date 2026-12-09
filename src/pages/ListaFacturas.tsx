import {
  IonBackButton, IonBadge, IonButton, IonButtons, IonContent, IonHeader, IonItem, IonLabel,
  IonList, IonPage, IonSpinner, IonText, IonTitle, IonToolbar
} from '@ionic/react';
import { useEffect, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { api } from '../api/cliente';

const dinero = (n: any) => 'RD$ ' + Number(n ?? 0).toLocaleString('es-DO', { minimumFractionDigits: 2, maximumFractionDigits: 2 });

const colorEstado = (e: string) =>
  e === 'aceptado' || e === 'aceptado_obs' ? 'success' : e === 'rechazado' ? 'danger' : 'warning';

const ListaFacturas: React.FC = () => {
  const navigate = useNavigate();
  const [lista, setLista] = useState<any[]>([]);
  const [total, setTotal] = useState(0);
  const [pagina, setPagina] = useState(1);
  const [cargando, setCargando] = useState(true);
  const [error, setError] = useState('');

  const cargar = async (p: number) => {
    setCargando(true);
    setError('');
    try {
      const r = await api(`/facturas?pagina=${p}`);
      setLista((prev) => (p === 1 ? r.facturas ?? [] : [...prev, ...(r.facturas ?? [])]));
      setTotal(r.total ?? 0);
      setPagina(p);
    } catch (e: any) {
      setError(e.message);
    } finally {
      setCargando(false);
    }
  };

  useEffect(() => { cargar(1); }, []);

  return (
    <IonPage>
      <IonHeader>
        <IonToolbar>
          <IonButtons slot="start"><IonBackButton defaultHref="/inicio" /></IonButtons>
          <IonTitle>Mis facturas</IonTitle>
          <IonButtons slot="end">
            <IonButton onClick={() => navigate('/mapa')}>Mapa</IonButton>
          </IonButtons>
        </IonToolbar>
      </IonHeader>
      <IonContent>
        {error && <IonText color="danger"><p className="ion-padding">{error}</p></IonText>}
        {!cargando && !error && lista.length === 0 && (
          <p className="ion-padding ion-text-center">Aún no hay facturas.</p>
        )}
        <IonList>
          {lista.map((f) => (
            <IonItem key={f.id} button onClick={() => navigate(`/facturas/${f.id}`)}>
              <IonLabel>
                <h2>{f.ncf ?? f.tipo_nombre}</h2>
                <p>{f.receptor?.razon_social || 'Consumidor final'} · {f.fecha_emision}</p>
                <p>{dinero(f.total)}</p>
              </IonLabel>
              <IonBadge slot="end" color={colorEstado(f.estado_dgii)}>{f.estado_dgii}</IonBadge>
            </IonItem>
          ))}
        </IonList>
        {cargando && <div className="ion-text-center ion-padding"><IonSpinner /></div>}
        {!cargando && lista.length < total && (
          <IonButton expand="block" fill="outline" className="ion-margin" onClick={() => cargar(pagina + 1)}>
            Cargar más ({lista.length} de {total})
          </IonButton>
        )}
      </IonContent>
    </IonPage>
  );
};

export default ListaFacturas;