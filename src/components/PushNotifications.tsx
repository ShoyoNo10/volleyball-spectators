'use client';

import { useEffect } from 'react';
import { Capacitor } from '@capacitor/core';
import { PushNotifications } from '@capacitor/push-notifications';

export default function PushNotificationsSetup() {
  useEffect(() => {
    if (!Capacitor.isNativePlatform()) {
      console.log('Not running inside native app');
      return;
    }

    const setupPush = async () => {
      console.log('Starting push setup...');

      // Listener-үүдийг ЭХЭЛЖ бүртгэнэ
      await PushNotifications.addListener('registration', (token) => {
        console.log('FCM TOKEN:', token.value);
      });

      await PushNotifications.addListener('registrationError', (error) => {
        console.error('Push registration error:', JSON.stringify(error));
      });

      await PushNotifications.addListener(
        'pushNotificationReceived',
        (notification) => {
          console.log('Push received:', JSON.stringify(notification));
        }
      );

      await PushNotifications.addListener(
        'pushNotificationActionPerformed',
        (action) => {
          console.log('Push clicked:', JSON.stringify(action));
        }
      );

      // Permission шалгах
      let permission = await PushNotifications.checkPermissions();

      console.log('Push permission:', permission.receive);

      if (permission.receive === 'prompt') {
        permission = await PushNotifications.requestPermissions();
      }

      if (permission.receive !== 'granted') {
        console.log('Push notification permission denied');
        return;
      }

      console.log('Push permission granted. Registering...');

      // Listener бэлэн болсны ДАРАА register
      await PushNotifications.register();
    };

    setupPush().catch((error) => {
      console.error('Push setup failed:', error);
    });

    return () => {
      PushNotifications.removeAllListeners();
    };
  }, []);

  return null;
}