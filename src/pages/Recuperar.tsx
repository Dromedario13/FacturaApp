import {
  IonBackButton, IonButton, IonButtons, IonCard, IonCardContent, IonContent, IonHeader,
  IonInput, IonPage, IonSpinner, IonText, IonTitle, IonToolbar
} from '@ionic/react';
import { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { api } from '../api/cliente';

const Recuperar: React.FC = () => {
  const navigate = useNavigate();
  const [correo, setCorreo] = useState('');
  const [cargando, setCargando] = useState(false);
  const [error, setError] = useState('');
  const [temporal, setTemporal] = useState('');
  const [respuesta, setRespuesta] = useState('');

  const recuperar = async () => {
    if (!correo.includes('@')) return setError('Escribe un correo válido');

    setError('');
    setCargando(true);
    try {
      const r = await api('/auth/reset', { metodo: 'POST', cuerpo: { correo } });
      // Mostrar la clave temporal que devuelve el API
      const t = r.clave_temporal ?? r.clave ?? r.temporal ?? r.nueva_clave ?? '';
      setTemporal(String(t));
      setRespuesta(r.mensaje ?? '');
      if (!t) setRespuesta(JSON.stringify(r));
    } catch (e: any) {
      setError(e.message);
    } finally {
      setCargando(false);
    }
  };

  return (
    <IonPage>
      <IonHeader>
        <IonToolbar>
          <IonButtons slot="start"><IonBackButton defaultHref="/login" /></IonButtons>
          <IonTitle>Recuperar clave</IonTitle>
        </IonToolbar>
      </IonHeader>
      <IonContent className="ion-padding">
        <IonInput label="Correo" labelPlacement="floating" fill="outline" type="email"
          value={correo} onIonInput={(e) => setCorreo(String(e.detail.value ?? ''))} />
        {error && <IonText color="danger"><p>{error}</p></IonText>}
        <IonButton expand="block" className="ion-margin-top" onClick={recuperar} disabled={cargando}>
          {cargando ? <IonSpinner name="dots" /> : 'Generar clave temporal'}
        </IonButton>

        {(temporal || respuesta) && (
          <IonCard>
            <IonCardContent>
              {temporal && (
                <>
                  <p>Tu clave temporal es:</p>
                  <h2 style={{ fontFamily: 'monospace', userSelect: 'all' }}>{temporal}</h2>
                  <p>Inicia sesión con ella; te pediremos cambiarla.</p>
                </>
              )}
              {!temporal && <p>{respuesta}</p>}
              <IonButton expand="block" onClick={() => navigate('/login', { replace: true })}>
                Ir a iniciar sesión
              </IonButton>
            </IonCardContent>
          </IonCard>
        )}
      </IonContent>
    </IonPage>
  );
};

export default Recuperar;