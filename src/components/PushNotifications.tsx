'use client';

import { useEffect } from 'react';
import { Capacitor } from '@capacitor/core';

export default function PushNotificationsSetup() {
  useEffect(() => {
    const run = async () => {
      try {
        if (!Capacitor.isNativePlatform()) return;

        console.log('PUSH START');
//ieheuheuheuh
        // Capacitor v8 proxy workaround
        const { PushNotifications } =
          await import('@capacitor/push-notifications');

        console.log('PUSH IMPORTED');

        await PushNotifications.addListener('registration', (token) => {
          console.log('FCM TOKEN:', token.value);
        });

        await PushNotifications.addListener('registrationError', (err) => {
          console.error('PUSH REG ERROR:', JSON.stringify(err));
        });

        let permission = await PushNotifications.checkPermissions();

        console.log('PUSH PERMISSION:', permission.receive);

        if (permission.receive === 'prompt') {
          permission = await PushNotifications.requestPermissions();
        }

        if (permission.receive !== 'granted') {
          console.log('PUSH DENIED');
          return;
        }

        console.log('PUSH REGISTERING');

        await PushNotifications.register();

        console.log('PUSH REGISTER CALLED');
      } catch (err) {
        console.error('PUSH FATAL:', err);
      }
    };

    run();
  }, []);

  return null;
}