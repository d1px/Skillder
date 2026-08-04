import type { CapacitorConfig } from '@capacitor/cli';

const config: CapacitorConfig = {
  appId: 'com.skillder.app',
  appName: 'Skillder',
  webDir: 'dist',
  server: {
    androidScheme: 'https',
  },
};

export default config;
