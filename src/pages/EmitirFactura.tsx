import {
  IonBackButton, IonButton, IonButtons, IonCard, IonCardContent, IonContent, IonHeader, IonInput,
  IonItem, IonLabel, IonList, IonPage, IonSelect, IonSelectOption, IonSpinner, IonText,
  IonTitle, IonToolbar
} from '@ionic/react';
import { Geolocation } from '@capacitor/geolocation';
import { useEffect, useRef, useState } from 'react';
import { api } from '../api/cliente';

const dinero = (n: any) => 'RD$ ' + Number(n ?? 0).toLocaleString('es-DO', { minimumFractionDigits: 2, maximumFractionDigits: 2 });

const EmitirFactura: React.FC = () => {
  const [clientes, setClientes] = useState<any[]>([]);
  const [productos, setProductos] = useState<any[]>([]);
  const [cargando, setCargando] = useState(true);
  const [error, setError] = useState('');

  const [tipo, setTipo] = useState('32');
  const [clienteId, setClienteId] = useState('');
  const [cantidades, setCantidades] = useState<Record<string, number>>({});

  const [totales, setTotales] = useState<any>(null);
  const [calculando, setCalculando] = useState(false);

  const [emitiendo, setEmitiendo] = useState(false);
  const [factura, setFactura] = useState<any>(null);
  const [estado, setEstado] = useState<any>(null);
  const timer = useRef<any>(null);

  // Cargar clientes y productos
  useEffect(() => {
    (async () => {
      try {
        const [c, p] = await Promise.all([api('/clientes'), api('/productos')]);
        setClientes(c.clientes ?? []);
        setProductos(p.productos ?? []);
      } catch (e: any) {
        setError(e.message);
      } finally {
        setCargando(false);
      }
    })();
    return () => clearInterval(timer.current);
  }, []);

  // Items seleccionados (cantidad mayor que 0)
  const items = productos
    .filter((p) => (cantidades[p.id] ?? 0) > 0)
    .map((p) => ({ producto_id: p.id, cantidad: cantidades[p.id] }));

  // Totales locales como respaldo
  const subtotalLocal = productos.reduce((s, p) => s + (cantidades[p.id] ?? 0) * p.precio, 0);
  const itbisLocal = productos.reduce((s, p) => s + (cantidades[p.id] ?? 0) * p.precio * (p.tasa_itbis / 100), 0);

  // Calcular totales con el API cada vez que cambia la selección
  useEffect(() => {
    if (items.length === 0) { setTotales(null); return; }
    const t = setTimeout(async () => {
      setCalculando(true);
      try {
        const cuerpo: any = { tipo_ecf: tipo, items };
        if (clienteId) cuerpo.cliente_id = clienteId;
        const r = await api('/facturas/calcular', { metodo: 'POST', cuerpo });
        setTotales(r.totales ?? r.factura ?? r);
      } catch {
        setTotales(null); // se usan los totales locales
      } finally {
        setCalculando(false);
      }
    }, 500);
    return () => clearTimeout(t);
  }, [JSON.stringify(items), tipo, clienteId]);

  const subtotal = totales?.subtotal ?? subtotalLocal;
  const itbis = totales?.total_itbis ?? totales?.itbis ?? itbisLocal;
  const total = totales?.total ?? subtotal + itbis;

  const cambiarCantidad = (id: string, valor: string) => {
    const n = Math.max(0, Math.floor(Number(valor) || 0));
    setCantidades((c) => ({ ...c, [id]: n }));
  };

  // Consultar el estado cada 3 segundos hasta que sea final
  const seguirEstado = (id: string) => {
    let intentos = 0;
    clearInterval(timer.current);
    timer.current = setInterval(async () => {
      intentos++;
      try {
        const r = await api(`/facturas/${id}/estado`);
        setEstado(r);
        if (r.es_final || intentos >= 40) clearInterval(timer.current);
      } catch (e: any) {
        setError(e.message);
        clearInterval(timer.current);
      }
    }, 3000);
  };

  const emitir = async () => {
    if (items.length === 0) return setError('Agrega al menos un producto');
    if (tipo === '31' && !clienteId) return setError('La factura 31 requiere un cliente con RNC');
    setError('');
    setEmitiendo(true);
    try {
      // Ubicación GPS real del teléfono
      let pos;
      try {
        await Geolocation.requestPermissions();
        pos = await Geolocation.getCurrentPosition({ enableHighAccuracy: true, timeout: 15000 });
      } catch {
        throw new Error('Necesito el permiso de ubicación para emitir la factura');
      }

      const cuerpo: any = {
        tipo_ecf: tipo,
        latitud: pos.coords.latitude,
        longitud: pos.coords.longitude,
        items
      };
      if (clienteId) cuerpo.cliente_id = clienteId;

      const r = await api('/facturas', { metodo: 'POST', cuerpo });
      const f = r.factura ?? r;
      setFactura(f);
      setEstado(null);
      const id = f.id ?? r.id;
      if (id) seguirEstado(id);
    } catch (e: any) {
      setError(e.message);
    } finally {
      setEmitiendo(false);
    }
  };

  const nueva = () => {
    clearInterval(timer.current);
    setFactura(null);
    setEstado(null);
    setCantidades({});
    setTotales(null);
    setError('');
  };

  const estadoTexto = estado?.estado_dgii ?? estado?.estado ?? factura?.estado_dgii ?? factura?.estado ?? '';
  const esFinal = !!estado?.es_final;
  const mensajeDgii = estado?.mensaje_dgii ?? factura?.mensaje_dgii ?? '';

  return (
    <IonPage>
      <IonHeader>
        <IonToolbar>
          <IonButtons slot="start"><IonBackButton defaultHref="/inicio" /></IonButtons>
          <IonTitle>Emitir factura</IonTitle>
        </IonToolbar>
      </IonHeader>
      <IonContent className="ion-padding">
        {cargando && <div className="ion-text-center"><IonSpinner /></div>}

        {factura ? (
          <IonCard>
            <IonCardContent>
              <h2>Respuesta de la DGII</h2>
              <p><b>NCF:</b> {factura.ncf ?? '—'}</p>
              <p><b>Total:</b> {dinero(factura.total ?? total)}</p>
              <p>
                <b>Estado:</b> {estadoTexto || 'consultando...'} {!esFinal && <IonSpinner name="dots" />}
              </p>
              {esFinal && <IonText color="success"><p>Estado final recibido.</p></IonText>}
              {mensajeDgii && <p>{mensajeDgii}</p>}
              {error && <IonText color="danger"><p>{error}</p></IonText>}
              <IonButton expand="block" onClick={nueva}>Nueva factura</IonButton>
            </IonCardContent>
          </IonCard>
        ) : (
          <>
            <IonSelect label="Tipo de factura" labelPlacement="floating" fill="outline"
              value={tipo} onIonChange={(e) => setTipo(String(e.detail.value))}>
              <IonSelectOption value="32">32 · Consumo</IonSelectOption>
              <IonSelectOption value="31">31 · Crédito fiscal</IonSelectOption>
            </IonSelect>

            <IonSelect className="ion-margin-top" label={tipo === '31' ? 'Cliente (obligatorio)' : 'Cliente (opcional)'}
              labelPlacement="floating" fill="outline" value={clienteId}
              onIonChange={(e) => setClienteId(String(e.detail.value ?? ''))}>
              {tipo === '32' && <IonSelectOption value="">Consumidor final</IonSelectOption>}
              {clientes.map((c) => (
                <IonSelectOption key={c.id} value={c.id}>{c.nombre}</IonSelectOption>
              ))}
            </IonSelect>

            <h3>Productos</h3>
            <IonList>
              {productos.map((p) => (
                <IonItem key={p.id}>
                  <IonLabel>
                    <h2>{p.nombre}</h2>
                    <p>{dinero(p.precio)} + ITBIS {p.tasa_itbis}%</p>
                  </IonLabel>
                  <IonInput slot="end" type="number" inputmode="numeric" placeholder="0"
                    style={{ maxWidth: 70, textAlign: 'right' }}
                    value={cantidades[p.id] ? String(cantidades[p.id]) : ''}
                    onIonInput={(e) => cambiarCantidad(p.id, String(e.detail.value ?? ''))} />
                </IonItem>
              ))}
            </IonList>

            <IonCard>
              <IonCardContent>
                <p>Subtotal: {dinero(subtotal)}</p>
                <p>ITBIS: {dinero(itbis)}</p>
                <h2>Total: {dinero(total)} {calculando && <IonSpinner name="dots" />}</h2>
              </IonCardContent>
            </IonCard>

            {error && <IonText color="danger"><p>{error}</p></IonText>}
            <IonButton expand="block" onClick={emitir} disabled={emitiendo || items.length === 0}>
              {emitiendo ? <IonSpinner name="dots" /> : 'Emitir factura'}
            </IonButton>
          </>
        )}
      </IonContent>
    </IonPage>
  );
};

export default EmitirFactura;