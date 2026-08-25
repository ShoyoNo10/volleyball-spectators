'use client';

import { useEffect } from 'react';
import { Capacitor } from '@capacitor/core';
import { PushNotifications } from '@capacitor/push-notifications';

export default function PushNotificationsSetup() {
  useEffect(() => {
    const setupPush = async () => {
      if (!Capacitor.isNativePlatform()) return;

      let permission = await PushNotifications.checkPermissions();

      if (permission.receive === 'prompt') {
        permission = await PushNotifications.requestPermissions();
      }

      if (permission.receive !== 'granted') {
        console.log('Push notification permission denied');
        return;
      }

      await PushNotifications.register();

      PushNotifications.addListener('registration', token => {
        console.log('FCM TOKEN:', token.value);
      });

      PushNotifications.addListener('registrationError', err => {
        console.error('Push registration error:', err);
      });

      PushNotifications.addListener(
        'pushNotificationReceived',
        notification => {
          console.log('Push received:', notification);
        }
      );

      PushNotifications.addListener(
        'pushNotificationActionPerformed',
        notification => {
          console.log('Push clicked:', notification);
        }
      );
    };

    setupPush();

    return () => {
      PushNotifications.removeAllListeners();
    };
  }, []);

  return null;
}