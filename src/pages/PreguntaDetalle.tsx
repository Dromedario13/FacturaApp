import {
  IonBackButton, IonButton, IonButtons, IonCard, IonCardContent, IonContent, IonHeader, IonItem,
  IonLabel, IonList, IonPage, IonSpinner, IonText, IonTextarea, IonTitle, IonToolbar
} from '@ionic/react';
import { useEffect, useState } from 'react';
import { useParams } from 'react-router-dom';
import { api } from '../api/cliente';

const PreguntaDetalle: React.FC = () => {
  const { id } = useParams();
  const [p, setP] = useState<any>(null);
  const [respuestas, setRespuestas] = useState<any[]>([]);
  const [cargando, setCargando] = useState(true);
  const [error, setError] = useState('');
  const [texto, setTexto] = useState('');
  const [enviando, setEnviando] = useState(false);

  const cargar = async () => {
    try {
      const r = await api(`/foro/preguntas/${id}`);
      const pregunta = r.pregunta ?? r;
      setP(pregunta);
      setRespuestas(r.respuestas ?? pregunta.respuestas ?? []);
    } catch (e: any) {
      setError(e.message);
    } finally {
      setCargando(false);
    }
  };

  useEffect(() => { cargar(); }, [id]);

  const responder = async () => {
    if (!texto.trim()) return setError('Escribe tu respuesta');
    setError('');
    setEnviando(true);
    try {
      await api(`/foro/preguntas/${id}/respuestas`, { metodo: 'POST', cuerpo: { contenido: texto.trim() } });
      setTexto('');
      await cargar();
    } catch (e: any) {
      setError(e.message);
    } finally {
      setEnviando(false);
    }
  };

  return (
    <IonPage>
      <IonHeader>
        <IonToolbar>
          <IonButtons slot="start"><IonBackButton defaultHref="/foro" /></IonButtons>
          <IonTitle>Pregunta</IonTitle>
        </IonToolbar>
      </IonHeader>
      <IonContent className="ion-padding">
        {cargando && <div className="ion-text-center"><IonSpinner /></div>}
        {p && (
          <IonCard>
            <IonCardContent>
              <h2>{p.titulo}</h2>
              <p style={{ whiteSpace: 'pre-line' }}>{p.contenido}</p>
              <small>{p.autor} · {String(p.creado ?? '').slice(0, 10)}</small>
            </IonCardContent>
          </IonCard>
        )}

        <h3>Respuestas ({respuestas.length})</h3>
        <IonList>
          {respuestas.map((r, i) => (
            <IonItem key={r.id ?? i}>
              <IonLabel className="ion-text-wrap">
                <p style={{ whiteSpace: 'pre-line', color: 'inherit' }}>{r.contenido}</p>
                <small>{r.autor} · {String(r.creado ?? '').slice(0, 10)}</small>
              </IonLabel>
            </IonItem>
          ))}
          {!cargando && respuestas.length === 0 && <IonItem><IonLabel>Aún no hay respuestas.</IonLabel></IonItem>}
        </IonList>

        <IonTextarea className="ion-margin-top" label="Tu respuesta" labelPlacement="floating" fill="outline" rows={3}
          value={texto} onIonInput={(e) => setTexto(String(e.detail.value ?? ''))} />
        {error && <IonText color="danger"><p>{error}</p></IonText>}
        <IonButton expand="block" className="ion-margin-top" onClick={responder} disabled={enviando}>
          {enviando ? <IonSpinner name="dots" /> : 'Responder'}
        </IonButton>
      </IonContent>
    </IonPage>
  );
};

export default PreguntaDetalle;