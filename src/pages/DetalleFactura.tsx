import {
  IonBackButton, IonButton, IonButtons, IonCard, IonCardContent, IonContent, IonHeader, IonItem,
  IonLabel, IonList, IonPage, IonSpinner, IonText, IonTitle, IonToolbar
} from '@ionic/react';
import { useEffect, useState } from 'react';
import { useParams } from 'react-router-dom';
import { API_BASE } from '../config';
import { api, tokenActual } from '../api/cliente';
import { elegirFoto } from '../api/foto';

const dinero = (n: any) => 'RD$ ' + Number(n ?? 0).toLocaleString('es-DO', { minimumFractionDigits: 2, maximumFractionDigits: 2 });

const DetalleFactura: React.FC = () => {
  const { id } = useParams();
  const [f, setF] = useState<any>(null);
  const [cargando, setCargando] = useState(true);
  const [error, setError] = useState('');
  const [aviso, setAviso] = useState('');
  const [ocupado, setOcupado] = useState(false);

  useEffect(() => {
    (async () => {
      try {
        const r = await api(`/facturas/${id}`);
        setF(r.factura ?? r);
      } catch (e: any) {
        setError(e.message);
      } finally {
        setCargando(false);
      }
    })();
  }, [id]);

  // Abrir el PDF (el API puede devolver el archivo o un enlace)
  const abrirPdf = async () => {
    setError(''); setAviso(''); setOcupado(true);
    try {
      const resp = await fetch(`${API_BASE}/facturas/${id}/pdf`, {
        headers: { Authorization: tokenActual() ?? '' }
      });
      const tipo = resp.headers.get('content-type') ?? '';
      if (tipo.includes('json')) {
        const d = await resp.json();
        if (d.ok === false) throw new Error(d.error ?? 'No se pudo obtener el PDF');
        const url = d.url ?? d.pdf_url ?? d.enlace ?? d.link;
        if (!url) throw new Error('Respuesta sin enlace: ' + JSON.stringify(d).slice(0, 200));
        window.open(url, '_blank');
      } else {
        const blob = await resp.blob();
        window.open(URL.createObjectURL(blob), '_blank');
      }
    } catch (e: any) {
      setError(e.message);
    } finally {
      setOcupado(false);
    }
  };

  // Obtener enlace pÃºblico y compartir (WhatsApp o menÃº del sistema)
  const compartir = async () => {
    setError(''); setAviso(''); setOcupado(true);
    try {
      const r = await api(`/facturas/${id}/compartir`, { metodo: 'POST', cuerpo: {} });
      const url = r.url ?? r.link ?? r.enlace ?? r.url_publica ?? r.compartir_url;
      if (!url) throw new Error('Respuesta sin enlace: ' + JSON.stringify(r).slice(0, 200));
      const texto = `Factura ${f?.ncf ?? ''}: ${url}`;
      if ((navigator as any).share) {
        await (navigator as any).share({ title: 'Factura', text: texto, url });
      } else {
        window.open('https://wa.me/?text=' + encodeURIComponent(texto), '_blank');
      }
      setAviso('Enlace: ' + url);
    } catch (e: any) {
      if (e?.name !== 'AbortError') setError(e.message);
    } finally {
      setOcupado(false);
    }
  };

  // Adjuntar una foto a la factura
  const adjuntar = async () => {
    setError(''); setAviso('');
    try {
      const blob = await elegirFoto();
      if (!blob) return;
      setOcupado(true);
      const fd = new FormData();
      fd.append('archivo', blob, 'adjunto.jpg');
      await api(`/facturas/${id}/adjuntos`, { metodo: 'POST', formData: fd });
      setAviso('Foto adjuntada a la factura');
    } catch (e: any) {
      setError(e.message);
    } finally {
      setOcupado(false);
    }
  };

  const items: any[] = f?.items ?? f?.detalle ?? [];

  return (
    <IonPage>
      <IonHeader>
        <IonToolbar>
          <IonButtons slot="start"><IonBackButton defaultHref="/facturas" /></IonButtons>
          <IonTitle>Detalle</IonTitle>
        </IonToolbar>
      </IonHeader>
      <IonContent className="ion-padding">
        {cargando && <div className="ion-text-center"><IonSpinner /></div>}
        {error && <IonText color="danger"><p>{error}</p></IonText>}
        {aviso && <IonText color="success"><p>{aviso}</p></IonText>}
        {f && (
          <>
            <IonCard>
              <IonCardContent>
                <h2>{f.tipo_nombre} {f.ncf}</h2>
                <p>Fecha: {f.fecha_emision}</p>
                <p>Cliente: {f.receptor?.razon_social || 'Consumidor final'}</p>
                <p>Estado DGII: <b>{f.estado_dgii}</b></p>
                {f.mensaje_dgii && <p>{f.mensaje_dgii}</p>}
                <p>Subtotal: {dinero(f.subtotal)}</p>
                <p>ITBIS: {dinero(f.total_itbis)}</p>
                <h2>Total: {dinero(f.total)}</h2>
              </IonCardContent>
            </IonCard>

            <h3>Items</h3>
            <IonList>
              {items.map((it, i) => (
                <IonItem key={i}>
                  <IonLabel>
                    <h2>{it.descripcion ?? it.nombre}</h2>
                    <p>{it.cantidad} x {dinero(it.precio_unitario ?? it.precio)}</p>
                  </IonLabel>
                  <IonText slot="end">{dinero(it.monto ?? it.total ?? it.subtotal)}</IonText>
                </IonItem>
              ))}
              {items.length === 0 && <IonItem><IonLabel>Sin items en la respuesta.</IonLabel></IonItem>}
            </IonList>

            <IonButton expand="block" onClick={abrirPdf} disabled={ocupado}>Abrir PDF</IonButton>
            <IonButton expand="block" fill="outline" onClick={adjuntar} disabled={ocupado}>Adjuntar foto</IonButton>
            <IonButton expand="block" fill="outline" onClick={compartir} disabled={ocupado}>
              Compartir (WhatsApp / link)
            </IonButton>
          </>
        )}
      </IonContent>
    </IonPage>
  );
};

export default DetalleFactura;