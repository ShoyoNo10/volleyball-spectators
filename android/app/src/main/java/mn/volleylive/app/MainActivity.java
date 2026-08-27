// package mn.volleylive.app;

// import android.os.Bundle;
// import android.util.Log;

// import com.getcapacitor.BridgeActivity;
// import com.google.firebase.messaging.FirebaseMessaging;

// public class MainActivity extends BridgeActivity {

//     @Override
//     public void onCreate(Bundle savedInstanceState) {
//         super.onCreate(savedInstanceState);

//         FirebaseMessaging.getInstance().getToken()
//             .addOnCompleteListener(task -> {
//                 if (!task.isSuccessful()) {
//                     Log.e(
//                         "VolleyLiveFCM",
//                         "FCM token авахад алдаа",
//                         task.getException()
//                     );
//                     return;
//                 }

//                 String token = task.getResult();

//                 Log.d(
//                     "VolleyLiveFCM",
//                     "FCM TOKEN: " + token
//                 );
//             });
//     }
// }




package mn.volleylive.app;

import android.os.Bundle;
import android.util.Log;

import com.getcapacitor.BridgeActivity;
import com.google.firebase.messaging.FirebaseMessaging;

public class MainActivity extends BridgeActivity {

    @Override
    public void onCreate(Bundle savedInstanceState) {
        super.onCreate(savedInstanceState);

        // FCM token test
        FirebaseMessaging.getInstance().getToken()
            .addOnCompleteListener(task -> {
                if (!task.isSuccessful()) {
                    Log.e("VolleyLiveFCM", "FCM token error", task.getException());
                    return;
                }

                Log.d("VolleyLiveFCM", "FCM TOKEN: " + task.getResult());
            });

        // Бүх VolleyLive app хэрэглэгчийг LIVE topic-д бүртгэнэ
        FirebaseMessaging.getInstance()
            .subscribeToTopic("live")
            .addOnCompleteListener(task -> {
                if (task.isSuccessful()) {
                    Log.d("VolleyLiveFCM", "Subscribed to LIVE topic");
                } else {
                    Log.e("VolleyLiveFCM", "LIVE topic subscribe failed", task.getException());
                }
            });
    }
}