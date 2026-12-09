import {
  IonBackButton, IonButton, IonButtons, IonContent, IonFab, IonFabButton, IonHeader, IonIcon,
  IonInput, IonItem, IonLabel, IonList, IonModal, IonPage, IonSpinner, IonText, IonTextarea,
  IonTitle, IonToolbar
} from '@ionic/react';
import { add } from 'ionicons/icons';
import { useEffect, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { api } from '../api/cliente';

const Foro: React.FC = () => {
  const navigate = useNavigate();
  const [lista, setLista] = useState<any[]>([]);
  const [cargando, setCargando] = useState(true);
  const [error, setError] = useState('');

  const [abierto, setAbierto] = useState(false);
  const [titulo, setTitulo] = useState('');
  const [contenido, setContenido] = useState('');
  const [enviando, setEnviando] = useState(false);
  const [errorForm, setErrorForm] = useState('');

  const cargar = async () => {
    setCargando(true);
    setError('');
    try {
      const r = await api('/foro/preguntas');
      setLista(r.preguntas ?? []);
    } catch (e: any) {
      setError(e.message);
    } finally {
      setCargando(false);
    }
  };

  useEffect(() => { cargar(); }, []);

  const preguntar = async () => {
    if (!titulo.trim()) return setErrorForm('Escribe un título');
    if (!contenido.trim()) return setErrorForm('Escribe tu pregunta');
    setErrorForm('');
    setEnviando(true);
    try {
      await api('/foro/preguntas', { metodo: 'POST', cuerpo: { titulo: titulo.trim(), contenido: contenido.trim() } });
      setAbierto(false);
      setTitulo('');
      setContenido('');
      cargar();
    } catch (e: any) {
      setErrorForm(e.message);
    } finally {
      setEnviando(false);
    }
  };

  return (
    <IonPage>
      <IonHeader>
        <IonToolbar>
          <IonButtons slot="start"><IonBackButton defaultHref="/inicio" /></IonButtons>
          <IonTitle>Foro</IonTitle>
        </IonToolbar>
      </IonHeader>
      <IonContent>
        {cargando && <div className="ion-text-center ion-padding"><IonSpinner /></div>}
        {error && <IonText color="danger"><p className="ion-padding">{error}</p></IonText>}
        <IonList>
          {lista.map((p) => (
            <IonItem key={p.id} button onClick={() => navigate(`/foro/${p.id}`)}>
              <IonLabel className="ion-text-wrap">
                <h2>{p.titulo}</h2>
                <p>{p.autor} · {String(p.creado ?? '').slice(0, 10)} · {p.total_respuestas} respuestas</p>
              </IonLabel>
            </IonItem>
          ))}
        </IonList>

        <IonFab slot="fixed" vertical="bottom" horizontal="end">
          <IonFabButton onClick={() => setAbierto(true)}><IonIcon icon={add} /></IonFabButton>
        </IonFab>

        <IonModal isOpen={abierto} onDidDismiss={() => setAbierto(false)}>
          <IonHeader>
            <IonToolbar>
              <IonTitle>Nueva pregunta</IonTitle>
              <IonButtons slot="end"><IonButton onClick={() => setAbierto(false)}>Cerrar</IonButton></IonButtons>
            </IonToolbar>
          </IonHeader>
          <IonContent className="ion-padding">
            <IonInput label="Título" labelPlacement="floating" fill="outline"
              value={titulo} onIonInput={(e) => setTitulo(String(e.detail.value ?? ''))} />
            <IonTextarea className="ion-margin-top" label="Tu pregunta" labelPlacement="floating" fill="outline" rows={5}
              value={contenido} onIonInput={(e) => setContenido(String(e.detail.value ?? ''))} />
            {errorForm && <IonText color="danger"><p>{errorForm}</p></IonText>}
            <IonButton expand="block" className="ion-margin-top" onClick={preguntar} disabled={enviando}>
              {enviando ? <IonSpinner name="dots" /> : 'Publicar'}
            </IonButton>
          </IonContent>
        </IonModal>
      </IonContent>
    </IonPage>
  );
};

export default Foro;