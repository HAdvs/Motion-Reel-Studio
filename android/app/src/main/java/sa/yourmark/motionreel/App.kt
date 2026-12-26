package sa.yourmark.motionreel

import android.app.Application
import android.app.NotificationChannel
import android.app.NotificationManager
import android.os.Build
import androidx.lifecycle.DefaultLifecycleObserver
import androidx.lifecycle.LifecycleOwner
import androidx.lifecycle.ProcessLifecycleOwner
import androidx.work.Constraints
import androidx.work.ExistingWorkPolicy
import androidx.work.OneTimeWorkRequestBuilder
import androidx.work.ExistingPeriodicWorkPolicy
import androidx.work.NetworkType
import androidx.work.PeriodicWorkRequestBuilder
import androidx.work.WorkManager
import kotlinx.coroutines.CoroutineScope
import kotlinx.coroutines.SupervisorJob
import kotlinx.coroutines.Dispatchers
import sa.yourmark.motionreel.core.AppLock
import sa.yourmark.motionreel.core.FirebaseBoot
import sa.yourmark.motionreel.core.Prefs
import sa.yourmark.motionreel.core.SecureStore
import sa.yourmark.motionreel.data.AuthRepository
import sa.yourmark.motionreel.data.CloudRepository
import sa.yourmark.motionreel.data.Library
import sa.yourmark.motionreel.data.LocalStore
import sa.yourmark.motionreel.data.Net
import sa.yourmark.motionreel.data.ToolRepository
import sa.yourmark.motionreel.engine.Engine
import sa.yourmark.motionreel.push.UpdateAlerts
import sa.yourmark.motionreel.store.Shop
import sa.yourmark.motionreel.store.billing
import sa.yourmark.motionreel.sync.SyncWorker
import sa.yourmark.motionreel.update.Updater
import java.util.concurrent.TimeUnit

class App : Application() {
    val scope = CoroutineScope(SupervisorJob() + Dispatchers.Main.immediate)
    lateinit var secure: SecureStore; private set
    lateinit var prefs: Prefs; private set
    lateinit var lock: AppLock; private set
    lateinit var net: Net; private set
    lateinit var auth: AuthRepository; private set
    lateinit var cloud: CloudRepository; private set
    lateinit var tool: ToolRepository; private set
    lateinit var library: Library; private set
    lateinit var local: LocalStore; private set
    lateinit var engine: Engine; private set
    lateinit var shop: Shop; private set
    lateinit var updater: Updater; private set

    override fun onCreate() {
        super.onCreate()
        instance = this
        FirebaseBoot.init(this)
        secure = SecureStore(this)
        prefs = Prefs(this)
        lock = AppLock(secure).also { it.attach() }
        net = Net(this)
        auth = AuthRepository()
        cloud = CloudRepository(scope, secure.installId, "${Build.MANUFACTURER.replaceFirstChar { it.uppercase() }} ${Build.MODEL}", BuildConfig.VERSION_NAME)
        tool = ToolRepository(this)
        library = Library(this)
        local = LocalStore(this, scope)
        engine = Engine(this, tool)
        shop = Shop(this, scope, billing(this, scope)).also { it.start() }
        updater = Updater(this, scope) { prefs.autoUpdate }
        watch()
        engine.onCatalog = library::update
        engine.onExported = { cloud.log("export", it) }
        channels()
        val online = Constraints.Builder().setRequiredNetworkType(NetworkType.CONNECTED).build()
        WorkManager.getInstance(this).enqueueUniquePeriodicWork("mrs-sync", ExistingPeriodicWorkPolicy.UPDATE,
            PeriodicWorkRequestBuilder<SyncWorker>(1, TimeUnit.HOURS).setConstraints(online).build())
        UpdateAlerts.subscribe(prefs.updateAlerts)
    }

    /** someone is looking at the app right now */
    @Volatile var inFront = false; private set

    /** Updates go in while the app is not in use: ten minutes after it was left, or in the hourly check. */
    private fun watch() = ProcessLifecycleOwner.get().lifecycle.addObserver(object : DefaultLifecycleObserver {
        override fun onStart(owner: LifecycleOwner) { inFront = true; WorkManager.getInstance(this@App).cancelUniqueWork("mrs-away") }
        override fun onStop(owner: LifecycleOwner) { inFront = false
            if (prefs.autoUpdate) WorkManager.getInstance(this@App).enqueueUniqueWork("mrs-away", ExistingWorkPolicy.REPLACE, OneTimeWorkRequestBuilder<SyncWorker>().setInitialDelay(BuildConfig.AWAY_SECONDS, TimeUnit.SECONDS).build()) }
    })

    private fun channels() {
        if (Build.VERSION.SDK_INT < Build.VERSION_CODES.O) return
        val nm = getSystemService(NotificationManager::class.java)
        listOf(CH_SECURITY to R.string.ch_security, CH_SYNC to R.string.ch_sync, CH_UPDATES to R.string.ch_updates).forEach { (id, name) ->
            nm.createNotificationChannel(NotificationChannel(id, getString(name),
                if (id == CH_SECURITY) NotificationManager.IMPORTANCE_HIGH else NotificationManager.IMPORTANCE_DEFAULT))
        }
    }

    companion object {
        lateinit var instance: App; private set
        const val CH_SECURITY = "security"; const val CH_SYNC = "sync"; const val CH_UPDATES = "updates"
    }
}
