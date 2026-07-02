// import type { CapacitorConfig } from '@capacitor/cli';

// const config: CapacitorConfig = {
//   appId: 'mn.volleylive.app',
//   appName: 'VolleyLive',
//   webDir: 'public'
// };

// export default config;


import type { CapacitorConfig } from '@capacitor/cli';

const config: CapacitorConfig = {
  appId: 'mn.volleylive.app',
  appName: 'VolleyLive',
  webDir: 'www',
  server: {
    url: 'https://volleylive.mn/',
    cleartext: false,
    allowNavigation: [
      'volleylive.mn',
      '*.volleylive.mn',
      'stream.volleylive.mn'
    ]
  }
};

export default config;