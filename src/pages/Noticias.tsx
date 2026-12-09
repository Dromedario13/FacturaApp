import {
  IonBackButton, IonButton, IonButtons, IonContent, IonHeader, IonItem, IonLabel, IonList,
  IonPage, IonSpinner, IonText, IonThumbnail, IonTitle, IonToolbar
} from '@ionic/react';
import { useEffect, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { api } from '../api/cliente';

const Noticias: React.FC = () => {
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
      const r = await api(`/noticias?pagina=${p}`);
      setLista((prev) => (p === 1 ? r.noticias ?? [] : [...prev, ...(r.noticias ?? [])]));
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
          <IonTitle>Noticias</IonTitle>
        </IonToolbar>
      </IonHeader>
      <IonContent>
        {error && <IonText color="danger"><p className="ion-padding">{error}</p></IonText>}
        <IonList>
          {lista.map((n) => (
            <IonItem key={n.id} button onClick={() => navigate(`/noticias/${n.id}`)}>
              {n.imagen && (
                <IonThumbnail slot="start" style={{ width: 72, height: 72 }}>
                  <img src={n.imagen} alt="" style={{ objectFit: 'cover' }} />
                </IonThumbnail>
              )}
              <IonLabel className="ion-text-wrap">
                <h2>{n.titulo}</h2>
                <p>{n.descripcion}</p>
              </IonLabel>
            </IonItem>
          ))}
        </IonList>
        {cargando && <div className="ion-text-center ion-padding"><IonSpinner /></div>}
        {!cargando && lista.length < total && (
          <IonButton expand="block" fill="outline" className="ion-margin" onClick={() => cargar(pagina + 1)}>
            Cargar más
          </IonButton>
        )}
      </IonContent>
    </IonPage>
  );
};

export default Noticias;