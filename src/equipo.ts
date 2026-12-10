// Integrantes del equipo (datos del documento de entrega)
export interface Integrante {
  nombre: string;
  matricula: string;     // como aparece en el documento
  matriculaApi: string;  // solo números, para comparar con la cuenta
  foto: string;
}

export const EQUIPO: Integrante[] = [
  { nombre: 'Daury De La Cruz Ubiera', matricula: '2023-1993', matriculaApi: '20231993', foto: '/equipo/integrante1.jpeg' },
  { nombre: 'Deury De La Cruz Ubiera', matricula: '2023-2022', matriculaApi: '20232022', foto: '/equipo/integrante2.png' }
];