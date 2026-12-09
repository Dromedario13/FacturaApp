import {
  IonButton, IonContent, IonHeader, IonInput, IonPage, IonSpinner,
  IonText, IonTitle, IonToolbar
} from '@ionic/react';
import { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { api, guardarToken } from '../api/cliente';

const Login: React.FC = () => {
  const navigate = useNavigate();
  const [correo, setCorreo] = useState('');
  const [clave, setClave] = useState('');
  const [cargando, setCargando] = useState(false);
  const [error, setError] = useState('');

  const entrar = async () => {
    // Validación básica del formulario
    if (!correo.includes('@')) return setError('Escribe un correo válido');
    if (clave.length < 4) return setError('Escribe tu clave');

    setError('');
    setCargando(true);
    try {
      const r = await api('/auth/login', { metodo: 'POST', cuerpo: { correo, clave } });
      await guardarToken(r.token);
      // Si la clave es temporal, obligar a cambiarla
      if (r.debe_cambiar_clave) {
        navigate('/cambiar-clave', { replace: true });
      } else {
        navigate('/inicio', { replace: true });
      }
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
          <IonTitle>Iniciar sesión</IonTitle>
        </IonToolbar>
      </IonHeader>
      <IonContent className="ion-padding">
        <IonInput
          label="Correo" labelPlacement="floating" fill="outline" type="email"
          value={correo} onIonInput={(e) => setCorreo(String(e.detail.value ?? ''))}
        />
        <IonInput
          className="ion-margin-top"
          label="Clave" labelPlacement="floating" fill="outline" type="password"
          value={clave} onIonInput={(e) => setClave(String(e.detail.value ?? ''))}
        />
        {error && (
          <IonText color="danger"><p>{error}</p></IonText>
        )}
        <IonButton expand="block" className="ion-margin-top" onClick={entrar} disabled={cargando}>
          {cargando ? <IonSpinner name="dots" /> : 'Entrar'}
        </IonButton>
        <IonButton expand="block" fill="clear" onClick={() => navigate('/recuperar')}>
          Olvidé mi clave
        </IonButton>
        <IonButton expand="block" fill="clear" onClick={() => navigate('/registro')}>
          Crear cuenta
        </IonButton>
      </IonContent>
    </IonPage>
  );
};

export default Login;