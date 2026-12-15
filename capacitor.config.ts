import { CapacitorConfig } from '@capacitor/cli';

const config: CapacitorConfig = {
  appId: 'es.elpokino.app',
  appName: 'pokino-deck',
  webDir: 'www',
  server: {
    // Capacitor 6 defaults to https; keep the Capacitor 5 origin (http://localhost)
    androidScheme: 'http',
  },
  hideLogs: true
};

export default config;
