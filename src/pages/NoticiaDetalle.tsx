import {
  IonBackButton, IonButton, IonButtons, IonContent, IonHeader, IonPage, IonSpinner, IonText,
  IonTitle, IonToolbar
} from '@ionic/react';
import { useEffect, useState } from 'react';
import { useParams } from 'react-router-dom';
import { api } from '../api/cliente';

const NoticiaDetalle: React.FC = () => {
  const { id } = useParams();
  const [n, setN] = useState<any>(null);
  const [cargando, setCargando] = useState(true);
  const [error, setError] = useState('');

  useEffect(() => {
    (async () => {
      try {
        const r = await api(`/noticias/${id}`);
        setN(r.noticia ?? r);
      } catch (e: any) {
        setError(e.message);
      } finally {
        setCargando(false);
      }
    })();
  }, [id]);

  const cuerpo = n?.contenido ?? n?.texto ?? n?.cuerpo ?? n?.descripcion ?? '';
  const enlace = n?.url ?? n?.enlace ?? n?.link;

  return (
    <IonPage>
      <IonHeader>
        <IonToolbar>
          <IonButtons slot="start"><IonBackButton defaultHref="/noticias" /></IonButtons>
          <IonTitle>Noticia</IonTitle>
        </IonToolbar>
      </IonHeader>
      <IonContent className="ion-padding">
        {cargando && <div className="ion-text-center"><IonSpinner /></div>}
        {error && <IonText color="danger"><p>{error}</p></IonText>}
        {n && (
          <>
            {n.imagen && <img src={n.imagen} alt="" style={{ width: '100%', borderRadius: 8 }} />}
            <h2>{n.titulo}</h2>
            {n.fecha && <small>{String(n.fecha).slice(0, 10)}</small>}
            <p style={{ whiteSpace: 'pre-line' }}>{cuerpo}</p>
            {enlace && (
              <IonButton expand="block" fill="outline" onClick={() => window.open(enlace, '_blank')}>
                Leer en el sitio original
              </IonButton>
            )}
          </>
        )}
      </IonContent>
    </IonPage>
  );
};

export default NoticiaDetalle;