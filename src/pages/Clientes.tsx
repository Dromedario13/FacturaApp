import {
  IonAlert, IonBackButton, IonButton, IonButtons, IonContent, IonFab, IonFabButton, IonHeader,
  IonIcon, IonInput, IonItem, IonLabel, IonList, IonModal, IonPage, IonSearchbar, IonSpinner,
  IonText, IonTitle, IonToolbar
} from '@ionic/react';
import { add, create, trash } from 'ionicons/icons';
import { useEffect, useState } from 'react';
import { api } from '../api/cliente';

interface Cliente {
  id: string;
  rnc: string;
  nombre: string;
  telefono?: string;
  correo?: string;
  direccion?: string;
}

const vacio = { rnc: '', nombre: '', telefono: '', correo: '', direccion: '' };

const Clientes: React.FC = () => {
  const [lista, setLista] = useState<Cliente[]>([]);
  const [cargando, setCargando] = useState(true);
  const [error, setError] = useState('');
  const [q, setQ] = useState('');

  const [abierto, setAbierto] = useState(false);
  const [editandoId, setEditandoId] = useState<string | null>(null);
  const [form, setForm] = useState({ ...vacio });
  const [guardando, setGuardando] = useState(false);
  const [buscandoRnc, setBuscandoRnc] = useState(false);
  const [errorForm, setErrorForm] = useState('');
  const [borrarId, setBorrarId] = useState<string | null>(null);

  const cargar = async (texto: string) => {
    setCargando(true);
    setError('');
    try {
      const r = await api(`/clientes?q=${encodeURIComponent(texto)}`);
      setLista(r.clientes ?? []);
    } catch (e: any) {
      setError(e.message);
    } finally {
      setCargando(false);
    }
  };

  // Búsqueda con pequeña espera para no saturar el API
  useEffect(() => {
    const t = setTimeout(() => cargar(q), 400);
    return () => clearTimeout(t);
  }, [q]);

  // Filtro local por si el API ignora el parámetro de búsqueda
  const visibles = lista.filter((c) => {
    const t = q.trim().toLowerCase();
    return !t || c.nombre?.toLowerCase().includes(t) || c.rnc?.includes(t);
  });

  const nuevo = () => {
    setEditandoId(null);
    setForm({ ...vacio });
    setErrorForm('');
    setAbierto(true);
  };

  const editar = (c: Cliente) => {
    setEditandoId(c.id);
    setForm({
      rnc: c.rnc ?? '', nombre: c.nombre ?? '', telefono: c.telefono ?? '',
      correo: c.correo ?? '', direccion: c.direccion ?? ''
    });
    setErrorForm('');
    setAbierto(true);
  };

  // Consultar el RNC en la DGII y rellenar el nombre
  const consultarRnc = async () => {
    const rnc = form.rnc.replace(/\D/g, '');
    if (rnc.length !== 9 && rnc.length !== 11) return setErrorForm('El RNC debe tener 9 u 11 dígitos');
    setErrorForm('');
    setBuscandoRnc(true);
    try {
      const r = await api(`/rnc/${rnc}`);
      const d = r.contribuyente ?? r.datos ?? r.rnc_info ?? r.resultado ?? r;
      const nombre = d.nombre ?? d.razon_social ?? d.nombre_razon_social ?? '';
      if (nombre) {
        setForm((f) => ({ ...f, rnc, nombre }));
      } else {
        setErrorForm('No reconocí el nombre en la respuesta: ' + JSON.stringify(r).slice(0, 300));
      }
    } catch (e: any) {
      setErrorForm(e.message);
    } finally {
      setBuscandoRnc(false);
    }
  };

  const guardar = async () => {
    if (!form.nombre.trim()) return setErrorForm('El nombre es obligatorio');
    if (form.correo && !form.correo.includes('@')) return setErrorForm('Correo no válido');
    setErrorForm('');
    setGuardando(true);
    try {
      if (editandoId) {
        await api(`/clientes/${editandoId}`, { metodo: 'PUT', cuerpo: form });
      } else {
        await api('/clientes', { metodo: 'POST', cuerpo: form });
      }
      setAbierto(false);
      cargar(q);
    } catch (e: any) {
      setErrorForm(e.message);
    } finally {
      setGuardando(false);
    }
  };

  const eliminar = async () => {
    if (!borrarId) return;
    try {
      await api(`/clientes/${borrarId}`, { metodo: 'DELETE' });
      cargar(q);
    } catch (e: any) {
      setError(e.message);
    } finally {
      setBorrarId(null);
    }
  };

  const campo = (k: keyof typeof vacio) => (e: any) =>
    setForm((f) => ({ ...f, [k]: String(e.detail.value ?? '') }));

  return (
    <IonPage>
      <IonHeader>
        <IonToolbar>
          <IonButtons slot="start"><IonBackButton defaultHref="/inicio" /></IonButtons>
          <IonTitle>Clientes</IonTitle>
        </IonToolbar>
        <IonToolbar>
          <IonSearchbar value={q} placeholder="Buscar por nombre o RNC"
            onIonInput={(e) => setQ(String(e.detail.value ?? ''))} />
        </IonToolbar>
      </IonHeader>
      <IonContent>
        {cargando && <div className="ion-text-center ion-padding"><IonSpinner /></div>}
        {error && <IonText color="danger"><p className="ion-padding">{error}</p></IonText>}
        {!cargando && !error && visibles.length === 0 && (
          <p className="ion-padding ion-text-center">No hay clientes.</p>
        )}
        <IonList>
          {visibles.map((c) => (
            <IonItem key={c.id}>
              <IonLabel>
                <h2>{c.nombre}</h2>
                <p>{c.rnc} {c.telefono ? ' · ' + c.telefono : ''}</p>
              </IonLabel>
              <IonButton fill="clear" onClick={() => editar(c)}><IonIcon slot="icon-only" icon={create} /></IonButton>
              <IonButton fill="clear" color="danger" onClick={() => setBorrarId(c.id)}><IonIcon slot="icon-only" icon={trash} /></IonButton>
            </IonItem>
          ))}
        </IonList>

        <IonFab slot="fixed" vertical="bottom" horizontal="end">
          <IonFabButton onClick={nuevo}><IonIcon icon={add} /></IonFabButton>
        </IonFab>

        <IonModal isOpen={abierto} onDidDismiss={() => setAbierto(false)}>
          <IonHeader>
            <IonToolbar>
              <IonTitle>{editandoId ? 'Editar cliente' : 'Nuevo cliente'}</IonTitle>
              <IonButtons slot="end"><IonButton onClick={() => setAbierto(false)}>Cerrar</IonButton></IonButtons>
            </IonToolbar>
          </IonHeader>
          <IonContent className="ion-padding">
            <IonInput label="RNC / Cédula" labelPlacement="floating" fill="outline" inputmode="numeric"
              value={form.rnc} onIonInput={campo('rnc')} />
            <IonButton fill="outline" size="small" className="ion-margin-top" onClick={consultarRnc} disabled={buscandoRnc}>
              {buscandoRnc ? <IonSpinner name="dots" /> : 'Consultar RNC en la DGII'}
            </IonButton>
            <IonInput className="ion-margin-top" label="Nombre" labelPlacement="floating" fill="outline"
              value={form.nombre} onIonInput={campo('nombre')} />
            <IonInput className="ion-margin-top" label="Teléfono" labelPlacement="floating" fill="outline" type="tel"
              value={form.telefono} onIonInput={campo('telefono')} />
            <IonInput className="ion-margin-top" label="Correo" labelPlacement="floating" fill="outline" type="email"
              value={form.correo} onIonInput={campo('correo')} />
            <IonInput className="ion-margin-top" label="Dirección" labelPlacement="floating" fill="outline"
              value={form.direccion} onIonInput={campo('direccion')} />
            {errorForm && <IonText color="danger"><p>{errorForm}</p></IonText>}
            <IonButton expand="block" className="ion-margin-top" onClick={guardar} disabled={guardando}>
              {guardando ? <IonSpinner name="dots" /> : 'Guardar'}
            </IonButton>
          </IonContent>
        </IonModal>

        <IonAlert
          isOpen={!!borrarId}
          header="Eliminar cliente"
          message="¿Seguro que quieres eliminarlo?"
          buttons={[
            { text: 'Cancelar', role: 'cancel', handler: () => setBorrarId(null) },
            { text: 'Eliminar', role: 'destructive', handler: eliminar }
          ]}
          onDidDismiss={() => setBorrarId(null)}
        />
      </IonContent>
    </IonPage>
  );
};

export default Clientes;