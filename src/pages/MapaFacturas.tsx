import {
  IonBackButton, IonButtons, IonContent, IonHeader, IonPage, IonText, IonTitle, IonToolbar
} from '@ionic/react';
import L from 'leaflet';
import 'leaflet/dist/leaflet.css';
import { useEffect, useRef, useState } from 'react';
import { api } from '../api/cliente';

const MapaFacturas: React.FC = () => {
  const contenedor = useRef<HTMLDivElement>(null);
  const [error, setError] = useState('');
  const [cantidad, setCantidad] = useState(0);

  useEffect(() => {
    let mapa: L.Map | null = null;
    (async () => {
      try {
        const r = await api('/facturas?por_pagina=100');
        const conUbicacion = (r.facturas ?? []).filter(
          (f: any) => f.ubicacion?.latitud != null && f.ubicacion?.longitud != null
        );
        setCantidad(conUbicacion.length);
        if (!contenedor.current) return;

        mapa = L.map(contenedor.current).setView([18.7357, -70.1627], 8);
        L.tileLayer('https://tile.openstreetmap.org/{z}/{x}/{y}.png', {
          attribution: '&copy; OpenStreetMap'
        }).addTo(mapa);

        const puntos: L.LatLngTuple[] = [];
        conUbicacion.forEach((f: any) => {
          const p: L.LatLngTuple = [f.ubicacion.latitud, f.ubicacion.longitud];
          puntos.push(p);
          L.circleMarker(p, { radius: 9, color: '#0054e9', fillOpacity: 0.8 })
            .addTo(mapa!)
            .bindPopup(`<b>${f.ncf ?? ''}</b><br>${f.fecha_emision}<br>RD$ ${f.total}`);
        });
        if (puntos.length) mapa.fitBounds(L.latLngBounds(puntos), { padding: [40, 40], maxZoom: 15 });
        setTimeout(() => mapa?.invalidateSize(), 300);
      } catch (e: any) {
        setError(e.message);
      }
    })();
    return () => { mapa?.remove(); };
  }, []);

  return (
    <IonPage>
      <IonHeader>
        <IonToolbar>
          <IonButtons slot="start"><IonBackButton defaultHref="/facturas" /></IonButtons>
          <IonTitle>Mapa de facturas ({cantidad})</IonTitle>
        </IonToolbar>
      </IonHeader>
      <IonContent scrollY={false}>
        {error && <IonText color="danger"><p className="ion-padding">{error}</p></IonText>}
        <div ref={contenedor} style={{ width: '100%', height: '100%' }} />
      </IonContent>
    </IonPage>
  );
};

export default MapaFacturas;