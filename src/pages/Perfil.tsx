import {
  IonAvatar, IonBackButton, IonButton, IonButtons, IonContent, IonHeader, IonPage, IonSpinner,
  IonText, IonTitle, IonToolbar
} from '@ionic/react';
import { useEffect, useState } from 'react';
import { api } from '../api/cliente';
import { elegirFoto } from '../api/foto';

const Perfil: React.FC = () => {
  const [u, setU] = useState<any>(null);
  const [cargando, setCargando] = useState(true);
  const [subiendo, setSubiendo] = useState(false);
  const [error, setError] = useState('');
  const [aviso, setAviso] = useState('');
  const [version, setVersion] = useState(0);

  const cargar = async () => {
    try {
      const r = await api('/auth/me');
      setU(r.usuario);
    } catch (e: any) {
      setError(e.message);
    } finally {
      setCargando(false);
    }
  };

  useEffect(() => { cargar(); }, []);

  const cambiarFoto = async () => {
    setError(''); setAviso('');
    try {
      const blob = await elegirFoto();
      if (!blob) return;
      setSubiendo(true);
      const fd = new FormData();
      fd.append('foto', blob, 'foto.jpg');
      await api('/auth/me/foto', { metodo: 'POST', formData: fd });
      setAviso('Foto actualizada');
      setVersion((v) => v + 1);
      await cargar();
    } catch (e: any) {
      setError(e.message);
    } finally {
      setSubiendo(false);
    }
  };

  return (
    <IonPage>
      <IonHeader>
        <IonToolbar>
          <IonButtons slot="start"><IonBackButton defaultHref="/inicio" /></IonButtons>
          <IonTitle>Mi perfil</IonTitle>
        </IonToolbar>
      </IonHeader>
      <IonContent className="ion-padding ion-text-center">
        {cargando && <IonSpinner />}
        {u && (
          <>
            <IonAvatar style={{ width: 140, height: 140, margin: '16px auto' }}>
              {u.foto_url ? (
                <img src={`${u.foto_url}?v=${version}`} alt="Foto de perfil" style={{ objectFit: 'cover' }} />
              ) : (
                <div style={{ width: '100%', height: '100%', background: '#ccc' }} />
              )}
            </IonAvatar>
            <h2>{u.nombre} {u.apellido}</h2>
            <p>{u.correo}</p>
            <p>Matrícula: {u.matricula}</p>
          </>
        )}
        {error && <IonText color="danger"><p>{error}</p></IonText>}
        {aviso && <IonText color="success"><p>{aviso}</p></IonText>}
        <IonButton expand="block" onClick={cambiarFoto} disabled={subiendo}>
          {subiendo ? <IonSpinner name="dots" /> : 'Cambiar foto (cámara o galería)'}
        </IonButton>
      </IonContent>
    </IonPage>
  );
};

export default Perfil;