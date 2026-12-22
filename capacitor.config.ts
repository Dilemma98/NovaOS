// import type { CapacitorConfig } from '@capacitor/cli';

// const config: CapacitorConfig = {
//   appId: 'com.novaos.launcher',
//   appName: 'novaos',
//   webDir: 'dist',

//   server: {
//     androidScheme: 'http',
//     cleartext: true,
//   },
// };

// export default config;
import type { CapacitorConfig } from '@capacitor/cli';

const config: CapacitorConfig = {
  appId: 'com.novaos.launcher',
  appName: 'novaos',
  webDir: 'dist',
  server: {
    // url: 'http://192.168.1.80:5173',
    url: 'http://192.168.32.12:5173',
    cleartext: true,
  },
};

export default config;