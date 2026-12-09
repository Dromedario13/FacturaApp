import {
  IonAlert, IonBackButton, IonButton, IonButtons, IonContent, IonFab, IonFabButton, IonHeader,
  IonIcon, IonInput, IonItem, IonLabel, IonList, IonModal, IonPage, IonSearchbar, IonSelect,
  IonSelectOption, IonSpinner, IonText, IonTitle, IonToolbar
} from '@ionic/react';
import { add, create, trash } from 'ionicons/icons';
import { useEffect, useState } from 'react';
import { api } from '../api/cliente';

interface Producto {
  id: string;
  nombre: string;
  descripcion?: string;
  categoria?: string;
  precio: number;
  tasa_itbis: number;
  precio_con_itbis?: number;
}

const vacio = { nombre: '', descripcion: '', categoria: '', precio: '', tasa_itbis: '18' };

const Productos: React.FC = () => {
  const [lista, setLista] = useState<Producto[]>([]);
  const [cargando, setCargando] = useState(true);
  const [error, setError] = useState('');
  const [q, setQ] = useState('');

  const [abierto, setAbierto] = useState(false);
  const [editandoId, setEditandoId] = useState<string | null>(null);
  const [form, setForm] = useState({ ...vacio });
  const [guardando, setGuardando] = useState(false);
  const [errorForm, setErrorForm] = useState('');
  const [borrarId, setBorrarId] = useState<string | null>(null);

  const cargar = async (texto: string) => {
    setCargando(true);
    setError('');
    try {
      const r = await api(`/productos?q=${encodeURIComponent(texto)}`);
      setLista(r.productos ?? []);
    } catch (e: any) {
      setError(e.message);
    } finally {
      setCargando(false);
    }
  };

  useEffect(() => {
    const t = setTimeout(() => cargar(q), 400);
    return () => clearTimeout(t);
  }, [q]);

  // Filtro local por si el API ignora el parámetro de búsqueda
  const visibles = lista.filter((p) => {
    const t = q.trim().toLowerCase();
    return !t || p.nombre?.toLowerCase().includes(t) || p.categoria?.toLowerCase().includes(t);
  });

  const nuevo = () => {
    setEditandoId(null);
    setForm({ ...vacio });
    setErrorForm('');
    setAbierto(true);
  };

  const editar = (p: Producto) => {
    setEditandoId(p.id);
    setForm({
      nombre: p.nombre ?? '', descripcion: p.descripcion ?? '', categoria: p.categoria ?? '',
      precio: String(p.precio ?? ''), tasa_itbis: String(p.tasa_itbis ?? 18)
    });
    setErrorForm('');
    setAbierto(true);
  };

  const guardar = async () => {
    const precio = Number(form.precio);
    if (!form.nombre.trim()) return setErrorForm('El nombre es obligatorio');
    if (!form.precio || isNaN(precio) || precio < 0) return setErrorForm('Escribe un precio válido');
    setErrorForm('');
    setGuardando(true);
    try {
      const cuerpo = {
        nombre: form.nombre.trim(),
        descripcion: form.descripcion,
        categoria: form.categoria,
        precio,
        tasa_itbis: Number(form.tasa_itbis)
      };
      if (editandoId) {
        await api(`/productos/${editandoId}`, { metodo: 'PUT', cuerpo });
      } else {
        await api('/productos', { metodo: 'POST', cuerpo });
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
      await api(`/productos/${borrarId}`, { metodo: 'DELETE' });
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
          <IonTitle>Productos</IonTitle>
        </IonToolbar>
        <IonToolbar>
          <IonSearchbar value={q} placeholder="Buscar por nombre o categoría"
            onIonInput={(e) => setQ(String(e.detail.value ?? ''))} />
        </IonToolbar>
      </IonHeader>
      <IonContent>
        {cargando && <div className="ion-text-center ion-padding"><IonSpinner /></div>}
        {error && <IonText color="danger"><p className="ion-padding">{error}</p></IonText>}
        {!cargando && !error && visibles.length === 0 && (
          <p className="ion-padding ion-text-center">No hay productos.</p>
        )}
        <IonList>
          {visibles.map((p) => (
            <IonItem key={p.id}>
              <IonLabel>
                <h2>{p.nombre}</h2>
                <p>RD$ {p.precio} + ITBIS {p.tasa_itbis}% {p.categoria ? ' · ' + p.categoria : ''}</p>
              </IonLabel>
              <IonButton fill="clear" onClick={() => editar(p)}><IonIcon slot="icon-only" icon={create} /></IonButton>
              <IonButton fill="clear" color="danger" onClick={() => setBorrarId(p.id)}><IonIcon slot="icon-only" icon={trash} /></IonButton>
            </IonItem>
          ))}
        </IonList>

        <IonFab slot="fixed" vertical="bottom" horizontal="end">
          <IonFabButton onClick={nuevo}><IonIcon icon={add} /></IonFabButton>
        </IonFab>

        <IonModal isOpen={abierto} onDidDismiss={() => setAbierto(false)}>
          <IonHeader>
            <IonToolbar>
              <IonTitle>{editandoId ? 'Editar producto' : 'Nuevo producto'}</IonTitle>
              <IonButtons slot="end"><IonButton onClick={() => setAbierto(false)}>Cerrar</IonButton></IonButtons>
            </IonToolbar>
          </IonHeader>
          <IonContent className="ion-padding">
            <IonInput label="Nombre" labelPlacement="floating" fill="outline"
              value={form.nombre} onIonInput={campo('nombre')} />
            <IonInput className="ion-margin-top" label="Precio (sin ITBIS)" labelPlacement="floating" fill="outline"
              type="number" inputmode="decimal" value={form.precio} onIonInput={campo('precio')} />
            <IonSelect className="ion-margin-top" label="ITBIS" labelPlacement="floating" fill="outline"
              value={form.tasa_itbis} onIonChange={campo('tasa_itbis')}>
              <IonSelectOption value="18">18%</IonSelectOption>
              <IonSelectOption value="16">16%</IonSelectOption>
              <IonSelectOption value="0">Exento (0%)</IonSelectOption>
            </IonSelect>
            <IonInput className="ion-margin-top" label="Categoría" labelPlacement="floating" fill="outline"
              value={form.categoria} onIonInput={campo('categoria')} />
            <IonInput className="ion-margin-top" label="Descripción" labelPlacement="floating" fill="outline"
              value={form.descripcion} onIonInput={campo('descripcion')} />
            {errorForm && <IonText color="danger"><p>{errorForm}</p></IonText>}
            <IonButton expand="block" className="ion-margin-top" onClick={guardar} disabled={guardando}>
              {guardando ? <IonSpinner name="dots" /> : 'Guardar'}
            </IonButton>
          </IonContent>
        </IonModal>

        <IonAlert
          isOpen={!!borrarId}
          header="Eliminar producto"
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

export default Productos;