import { Preferences } from '@capacitor/preferences';
import { API_BASE, MATRICULA } from '../config';

// Token en memoria (se carga desde el almacenamiento al iniciar la app)
let token: string | null = null;
let alExpirar: (() => void) | null = null;

// Registra la función que se ejecuta cuando el token expira (401)
export const registrarAlExpirar = (fn: () => void) => {
  alExpirar = fn;
};

export async function cargarToken(): Promise<string | null> {
  const { value } = await Preferences.get({ key: 'token' });
  token = value;
  return token;
}

export async function guardarToken(t: string) {
  token = t;
  await Preferences.set({ key: 'token', value: t });
}

export async function borrarToken() {
  token = null;
  await Preferences.remove({ key: 'token' });
}

export const haySesion = () => !!token;

// Error del API con el mensaje listo para mostrar al usuario
export class ApiError extends Error {
  status: number;
  codigo?: string;
  constructor(mensaje: string, status: number, codigo?: string) {
    super(mensaje);
    this.status = status;
    this.codigo = codigo;
  }
}

interface Opciones {
  metodo?: 'GET' | 'POST' | 'PUT' | 'DELETE';
  cuerpo?: unknown;
  formData?: FormData;
}

export async function api<T = any>(ruta: string, op: Opciones = {}): Promise<T> {
  // Antes del login va la matrícula; después, el token (sin "Bearer")
  const headers: Record<string, string> = { Authorization: token ?? MATRICULA };
  let body: BodyInit | undefined;

  if (op.formData) {
    body = op.formData;
  } else if (op.cuerpo !== undefined) {
    headers['Content-Type'] = 'application/json';
    body = JSON.stringify(op.cuerpo);
  }

  const resp = await fetch(API_BASE + ruta, {
    method: op.metodo ?? 'GET',
    headers,
    body
  });

  let datos: any = null;
  try {
    datos = await resp.json();
  } catch {
    // respuesta sin JSON
  }

  // Token expirado: limpiar sesión y volver al login
  if (resp.status === 401 && token) {
    await borrarToken();
    alExpirar?.();
  }

  // Límite de uso: mostrar mensaje y no reintentar en bucle
  if (resp.status === 429) {
    const seg = datos?.reintentar_en ?? 'unos';
    throw new ApiError(`Demasiadas solicitudes. Espera ${seg} segundos.`, 429, datos?.codigo);
  }

  if (!resp.ok || datos?.ok === false) {
    throw new ApiError(datos?.error ?? `Error ${resp.status}`, resp.status, datos?.codigo);
  }

  return datos as T;
}
export const tokenActual = () => token;

