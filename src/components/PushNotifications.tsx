'use client';

import { useEffect } from 'react';
import { Capacitor } from '@capacitor/core';
import { PushNotifications } from '@capacitor/push-notifications';

export default function PushNotificationsSetup() {
  useEffect(() => {
    const run = async () => {
      try {
        console.log('PUSH 1 native?', Capacitor.isNativePlatform());

        if (!Capacitor.isNativePlatform()) return;

        console.log('PUSH 2 before checkPermissions');

        const permission = await PushNotifications.checkPermissions();

        console.log('PUSH 3 permission:', permission.receive);

        console.log('PUSH 4 before registration listener');

        await PushNotifications.addListener('registration', (token) => {
          console.log('FCM TOKEN:', token.value);
        });

        console.log('PUSH 5 listener added');

        await PushNotifications.addListener('registrationError', (err) => {
          console.error('PUSH REG ERROR:', JSON.stringify(err));
        });

        console.log('PUSH 6 error listener added');

        let finalPermission = permission;

        if (permission.receive === 'prompt') {
          finalPermission = await PushNotifications.requestPermissions();
          console.log('PUSH 7 requested permission:', finalPermission.receive);
        }

        if (finalPermission.receive !== 'granted') {
          console.log('PUSH STOP permission not granted');
          return;
        }

        console.log('PUSH 8 before register');

        await PushNotifications.register();

        console.log('PUSH 9 register called');
      } catch (err) {
        console.error('PUSH FATAL:', err);
      }
    };

    run();

    return () => {
      PushNotifications.removeAllListeners();
    };
  }, []);

  return null;
}