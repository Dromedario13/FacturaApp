import { Camera, CameraResultType, CameraSource } from '@capacitor/camera';
import { Capacitor } from '@capacitor/core';

// Reduce la imagen a un máximo de 1024 px y la convierte en JPEG ligero
async function comprimir(origen: Blob | string): Promise<Blob> {
  const url = typeof origen === 'string' ? origen : URL.createObjectURL(origen);
  const img = new Image();
  await new Promise<void>((ok, mal) => {
    img.onload = () => ok();
    img.onerror = () => mal(new Error('No se pudo leer la imagen'));
    img.src = url;
  });
  const escala = Math.min(1, 1024 / Math.max(img.width, img.height));
  const canvas = document.createElement('canvas');
  canvas.width = Math.round(img.width * escala);
  canvas.height = Math.round(img.height * escala);
  canvas.getContext('2d')!.drawImage(img, 0, 0, canvas.width, canvas.height);
  return new Promise<Blob>((ok, mal) =>
    canvas.toBlob((b) => (b ? ok(b) : mal(new Error('No se pudo comprimir la imagen'))), 'image/jpeg', 0.7)
  );
}

// Devuelve la foto elegida (o null si el usuario cancela)
export async function elegirFoto(): Promise<Blob | null> {
  // En el navegador (pruebas) se usa un selector de archivos
  if (Capacitor.getPlatform() === 'web') {
    const archivo = await new Promise<File | null>((ok) => {
      const input = document.createElement('input');
      input.type = 'file';
      input.accept = 'image/*';
      input.onchange = () => ok(input.files?.[0] ?? null);
      input.click();
    });
    return archivo ? comprimir(archivo) : null;
  }
  // En el teléfono: cámara o galería
  try {
    const foto = await Camera.getPhoto({
      source: CameraSource.Prompt,
      resultType: CameraResultType.Uri,
      quality: 70,
      width: 1024,
      promptLabelHeader: 'Foto',
      promptLabelPhoto: 'Galería',
      promptLabelPicture: 'Cámara'
    });
    return foto.webPath ? comprimir(foto.webPath) : null;
  } catch {
    return null; // el usuario canceló
  }
}