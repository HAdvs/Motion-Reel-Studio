package sa.yourmark.motionreel.core

import android.content.Context
import com.google.firebase.FirebaseApp
import com.google.firebase.FirebaseOptions
import com.google.firebase.messaging.FirebaseMessaging
import sa.yourmark.motionreel.BuildConfig

/**
 * Starts Firebase from build-time values (CI secrets or local.properties) instead of a bundled
 * google-services.json, so the app builds and runs, in local-only mode, before a Firebase
 * project is connected.
 */
object FirebaseBoot {
    @Volatile var ready: Boolean = false
        private set

    val configured: Boolean
        get() = BuildConfig.FB_APP_ID.isNotBlank() && BuildConfig.FB_API_KEY.isNotBlank() && BuildConfig.FB_PROJECT_ID.isNotBlank()

    fun init(ctx: Context) {
        if (ready || !configured) return
        try {
            if (FirebaseApp.getApps(ctx).isEmpty()) {
                val o = FirebaseOptions.Builder()
                    .setApiKey(BuildConfig.FB_API_KEY)
                    .setApplicationId(BuildConfig.FB_APP_ID)
                    .setProjectId(BuildConfig.FB_PROJECT_ID)
                    .setGcmSenderId(BuildConfig.FB_SENDER_ID.ifBlank { null })
                    .setStorageBucket(BuildConfig.FB_BUCKET.ifBlank { null })
                    .build()
                FirebaseApp.initializeApp(ctx, o)
            }
            if (BuildConfig.DEBUG && BuildConfig.EMULATOR_HOST.isNotBlank()) BuildConfig.EMULATOR_HOST.let { h ->
                com.google.firebase.auth.FirebaseAuth.getInstance().useEmulator(h, 9099); com.google.firebase.firestore.FirebaseFirestore.getInstance().useEmulator(h, 8080)
                com.google.firebase.functions.FirebaseFunctions.getInstance().useEmulator(h, 5001); com.google.firebase.storage.FirebaseStorage.getInstance().useEmulator(h, 9199)
            }
            ready = true
            runCatching { FirebaseMessaging.getInstance().isAutoInitEnabled = true }
        } catch (t: Throwable) {
            ready = false
        }
    }
}
