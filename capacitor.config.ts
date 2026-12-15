import type { CapacitorConfig } from '@capacitor/cli';
import { viewportPolicy } from './src/platform/viewport.config';

const config: CapacitorConfig = {
  appId: 'com.example.ionicstarter',
  appName: 'Ionic Starter',
  webDir: 'dist',
  // Native WebView zoom follows the same policy as the page (src/platform/viewport.config.ts).
  zoomEnabled: viewportPolicy.native.zoom !== 'none',
  plugins: {
    SystemBars: {
      insetsHandling: 'css',
      initialViewportFitValueHint: 'cover',
    },
  },
};

export default config;
