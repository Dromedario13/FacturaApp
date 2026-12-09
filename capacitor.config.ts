import type { CapacitorConfig } from '@capacitor/cli';

const config: CapacitorConfig = {
  appId: 'com.itla.facturaapp',
  appName: 'FacturaApp',
  webDir: 'dist',
  plugins: {
    // Usa HTTP nativo para que fetch no dependa de CORS
    CapacitorHttp: { enabled: true }
  }
};

export default config;