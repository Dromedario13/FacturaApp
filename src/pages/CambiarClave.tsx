import {
  IonButton, IonContent, IonHeader, IonInput, IonPage, IonSpinner, IonText,
  IonTitle, IonToolbar
} from '@ionic/react';
import { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { api } from '../api/cliente';

const CambiarClave: React.FC = () => {
  const navigate = useNavigate();
  const [actual, setActual] = useState('');
  const [nueva, setNueva] = useState('');
  const [nueva2, setNueva2] = useState('');
  const [cargando, setCargando] = useState(false);
  const [error, setError] = useState('');

  const cambiar = async () => {
    if (!actual) return setError('Escribe tu clave actual');
    if (nueva.length < 8) return setError('La nueva clave debe tener al menos 8 caracteres');
    if (nueva !== nueva2) return setError('Las claves nuevas no coinciden');

    setError('');
    setCargando(true);
    try {
      await api('/auth/cambiar-clave', {
        metodo: 'POST',
        cuerpo: { clave_actual: actual, clave_nueva: nueva }
      });
      navigate('/inicio', { replace: true });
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
          <IonTitle>Cambiar clave</IonTitle>
        </IonToolbar>
      </IonHeader>
      <IonContent className="ion-padding">
        <IonInput label="Clave actual (o temporal)" labelPlacement="floating" fill="outline" type="password"
          value={actual} onIonInput={(e) => setActual(String(e.detail.value ?? ''))} />
        <IonInput className="ion-margin-top" label="Nueva clave" labelPlacement="floating" fill="outline" type="password"
          value={nueva} onIonInput={(e) => setNueva(String(e.detail.value ?? ''))} />
        <IonInput className="ion-margin-top" label="Repetir nueva clave" labelPlacement="floating" fill="outline" type="password"
          value={nueva2} onIonInput={(e) => setNueva2(String(e.detail.value ?? ''))} />
        {error && <IonText color="danger"><p>{error}</p></IonText>}
        <IonButton expand="block" className="ion-margin-top" onClick={cambiar} disabled={cargando}>
          {cargando ? <IonSpinner name="dots" /> : 'Cambiar clave'}
        </IonButton>
      </IonContent>
    </IonPage>
  );
};

export default CambiarClave;