document.addEventListener('DOMContentLoaded', async () => {
  const status = document.getElementById('push-status');
  const tokenBox = document.getElementById('token');

  try {
    console.log('VolleyLive native app started');

    const PushNotifications = window.Capacitor?.Plugins?.PushNotifications;

    if (!PushNotifications) {
      console.error('PushNotifications plugin unavailable');

      status.innerText =
        '❌ PushNotifications plugin олдсонгүй';

      return;
    }

    console.log('PushNotifications plugin found');

    // Token listener
    PushNotifications.addListener(
      'registration',
      (token) => {
        console.log('FCM TOKEN:', token.value);

        status.innerText =
          '✅ Push notification амжилттай холбогдлоо';

        tokenBox.innerText =
          'FCM Token: ' + token.value;
      }
    );

    // Registration error
    PushNotifications.addListener(
      'registrationError',
      (error) => {
        console.error(
          'Push registration error:',
          JSON.stringify(error)
        );

        status.innerText =
          '❌ Push registration error';
      }
    );

    // Notification ирэх
    PushNotifications.addListener(
      'pushNotificationReceived',
      (notification) => {
        console.log(
          'Notification received:',
          JSON.stringify(notification)
        );
      }
    );

    // Notification дарах
    PushNotifications.addListener(
      'pushNotificationActionPerformed',
      (action) => {
        console.log(
          'Notification clicked:',
          JSON.stringify(action)
        );

        const gameId =
          action.notification?.data?.gameId;

        if (gameId) {
          console.log('Open game:', gameId);

          // Дараа нь app router холбоно.
          // openGame(gameId);
        }
      }
    );

    // Permission
    let permission =
      await PushNotifications.checkPermissions();

    console.log(
      'Notification permission:',
      permission.receive
    );

    if (permission.receive === 'prompt') {
      permission =
        await PushNotifications.requestPermissions();
    }

    if (permission.receive !== 'granted') {
      status.innerText =
        '⚠️ Notification permission зөвшөөрөөгүй';

      return;
    }

    status.innerText =
      '🔔 Push notification бүртгэж байна...';

    // FCM registration
    await PushNotifications.register();

  } catch (error) {

    console.error('Push setup error:', error);

    status.innerText =
      '❌ Push notification тохируулахад алдаа гарлаа';

  }
});