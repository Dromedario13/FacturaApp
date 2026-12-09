import {
  IonBackButton, IonButton, IonButtons, IonContent, IonHeader, IonInput, IonPage,
  IonSpinner, IonText, IonTitle, IonToolbar
} from '@ionic/react';
import { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { api } from '../api/cliente';

const Registro: React.FC = () => {
  const navigate = useNavigate();
  const [nombre, setNombre] = useState('');
  const [apellido, setApellido] = useState('');
  const [correo, setCorreo] = useState('');
  const [clave, setClave] = useState('');
  const [clave2, setClave2] = useState('');
  const [cargando, setCargando] = useState(false);
  const [error, setError] = useState('');
  const [ok, setOk] = useState('');

  const registrar = async () => {
    // Validación del formulario
    if (!nombre.trim() || !apellido.trim()) return setError('Nombre y apellido son obligatorios');
    if (!correo.includes('@')) return setError('Escribe un correo válido');
    if (clave.length < 8) return setError('La clave debe tener al menos 8 caracteres');
    if (clave !== clave2) return setError('Las claves no coinciden');

    setError('');
    setCargando(true);
    try {
      await api('/usuarios', {
        metodo: 'POST',
        cuerpo: { correo, clave, nombre: nombre.trim(), apellido: apellido.trim() }
      });
      setOk('Cuenta creada. Ya puedes iniciar sesión.');
      setTimeout(() => navigate('/login', { replace: true }), 1500);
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
          <IonTitle>Crear cuenta</IonTitle>
        </IonToolbar>
      </IonHeader>
      <IonContent className="ion-padding">
        <IonInput label="Nombre" labelPlacement="floating" fill="outline"
          value={nombre} onIonInput={(e) => setNombre(String(e.detail.value ?? ''))} />
        <IonInput className="ion-margin-top" label="Apellido" labelPlacement="floating" fill="outline"
          value={apellido} onIonInput={(e) => setApellido(String(e.detail.value ?? ''))} />
        <IonInput className="ion-margin-top" label="Correo" labelPlacement="floating" fill="outline" type="email"
          value={correo} onIonInput={(e) => setCorreo(String(e.detail.value ?? ''))} />
        <IonInput className="ion-margin-top" label="Clave (mín. 8 caracteres)" labelPlacement="floating" fill="outline" type="password"
          value={clave} onIonInput={(e) => setClave(String(e.detail.value ?? ''))} />
        <IonInput className="ion-margin-top" label="Repetir clave" labelPlacement="floating" fill="outline" type="password"
          value={clave2} onIonInput={(e) => setClave2(String(e.detail.value ?? ''))} />
        {error && <IonText color="danger"><p>{error}</p></IonText>}
        {ok && <IonText color="success"><p>{ok}</p></IonText>}
        <IonButton expand="block" className="ion-margin-top" onClick={registrar} disabled={cargando}>
          {cargando ? <IonSpinner name="dots" /> : 'Registrarme'}
        </IonButton>
      </IonContent>
    </IonPage>
  );
};

export default Registro;