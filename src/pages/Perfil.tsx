import {
  IonAvatar, IonBackButton, IonButton, IonButtons, IonContent, IonHeader, IonItem, IonLabel,
  IonList, IonListHeader, IonPage, IonSpinner, IonText, IonTitle, IonToolbar
} from '@ionic/react';
import { useEffect, useState } from 'react';
import { api } from '../api/cliente';
import { elegirFoto } from '../api/foto';
import { EQUIPO } from '../equipo';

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

  // Si la cuenta no tiene foto subida, se usa la del integrante con esa matrícula
  const delEquipo = EQUIPO.find((i) => i.matriculaApi === String(u?.matricula ?? '').replace(/\D/g, ''));
  const fotoPerfil = u?.foto_url ? `${u.foto_url}?v=${version}` : delEquipo?.foto;
  const nombre = delEquipo?.nombre ?? (u ? `${u.nombre} ${u.apellido}` : '');
  const matricula = delEquipo?.matricula ?? u?.matricula;

  return (
    <IonPage>
      <IonHeader>
        <IonToolbar>
          <IonButtons slot="start"><IonBackButton defaultHref="/inicio" /></IonButtons>
          <IonTitle>Mi perfil</IonTitle>
        </IonToolbar>
      </IonHeader>
      <IonContent className="ion-padding">
        <div className="ion-text-center">
          {cargando && <IonSpinner />}
          {u && (
            <>
              <IonAvatar style={{ width: 140, height: 140, margin: '16px auto' }}>
                {fotoPerfil ? (
                  <img src={fotoPerfil} alt="Foto de perfil" style={{ objectFit: 'cover' }} />
                ) : (
                  <div style={{ width: '100%', height: '100%', background: '#ccc' }} />
                )}
              </IonAvatar>
              <h2>{nombre}</h2>
              <p>{u.correo}</p>
              <p>Matrícula: {matricula}</p>
            </>
          )}
          {error && <IonText color="danger"><p>{error}</p></IonText>}
          {aviso && <IonText color="success"><p>{aviso}</p></IonText>}
          <IonButton expand="block" onClick={cambiarFoto} disabled={subiendo}>
            {subiendo ? <IonSpinner name="dots" /> : 'Cambiar foto (cámara o galería)'}
          </IonButton>
        </div>

        <IonList className="ion-margin-top">
          <IonListHeader><IonLabel>Equipo</IonLabel></IonListHeader>
          {EQUIPO.map((i) => (
            <IonItem key={i.matricula}>
              <IonAvatar slot="start" style={{ width: 56, height: 56 }}>
                <img src={i.foto} alt={i.nombre} style={{ objectFit: 'cover' }} />
              </IonAvatar>
              <IonLabel>
                <h2>{i.nombre}</h2>
                <p>Matrícula: {i.matricula}</p>
              </IonLabel>
            </IonItem>
          ))}
        </IonList>
      </IonContent>
    </IonPage>
  );
};

export default Perfil;