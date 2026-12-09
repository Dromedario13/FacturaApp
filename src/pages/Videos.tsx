import {
  IonBackButton, IonButton, IonButtons, IonCard, IonCardContent, IonContent, IonHeader, IonModal,
  IonPage, IonSpinner, IonText, IonTitle, IonToolbar
} from '@ionic/react';
import { useEffect, useState } from 'react';
import { api } from '../api/cliente';

const Videos: React.FC = () => {
  const [lista, setLista] = useState<any[]>([]);
  const [cargando, setCargando] = useState(true);
  const [error, setError] = useState('');
  const [activo, setActivo] = useState<any>(null);

  useEffect(() => {
    (async () => {
      try {
        const r = await api('/videos');
        setLista(r.videos ?? []);
      } catch (e: any) {
        setError(e.message);
      } finally {
        setCargando(false);
      }
    })();
  }, []);

  return (
    <IonPage>
      <IonHeader>
        <IonToolbar>
          <IonButtons slot="start"><IonBackButton defaultHref="/inicio" /></IonButtons>
          <IonTitle>Videos</IonTitle>
        </IonToolbar>
      </IonHeader>
      <IonContent>
        {cargando && <div className="ion-text-center ion-padding"><IonSpinner /></div>}
        {error && <IonText color="danger"><p className="ion-padding">{error}</p></IonText>}
        {lista.map((v) => (
          <IonCard key={v.id} button onClick={() => setActivo(v)}>
            <img src={v.miniatura} alt={v.nombre} style={{ width: '100%' }} />
            <IonCardContent><b>{v.nombre}</b></IonCardContent>
          </IonCard>
        ))}

        <IonModal isOpen={!!activo} onDidDismiss={() => setActivo(null)}>
          <IonHeader>
            <IonToolbar>
              <IonTitle>{activo?.nombre}</IonTitle>
              <IonButtons slot="end"><IonButton onClick={() => setActivo(null)}>Cerrar</IonButton></IonButtons>
            </IonToolbar>
          </IonHeader>
          <IonContent>
            {activo && (
              <iframe
                title={activo.nombre}
                src={`${activo.embed}?autoplay=1&playsinline=1`}
                style={{ width: '100%', height: 260, border: 0 }}
                allow="autoplay; encrypted-media; picture-in-picture"
                allowFullScreen
              />
            )}
            {activo && (
              <IonButton expand="block" fill="outline" className="ion-margin" onClick={() => window.open(activo.url, '_blank')}>
                Abrir en YouTube
              </IonButton>
            )}
          </IonContent>
        </IonModal>
      </IonContent>
    </IonPage>
  );
};

export default Videos;