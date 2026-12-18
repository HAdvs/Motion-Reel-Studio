package sa.yourmark.motionreel.core

import android.content.Context
import android.content.SharedPreferences
import androidx.security.crypto.EncryptedSharedPreferences
import androidx.security.crypto.MasterKey
import java.security.MessageDigest
import java.security.SecureRandom
import java.util.UUID
import javax.crypto.SecretKeyFactory
import javax.crypto.spec.PBEKeySpec

/**
 * Settings that must not sit in the clear. Values are encrypted with AES-256-GCM under a key
 * kept in the Android Keystore; the PIN is never stored, only a salted PBKDF2 hash of it.
 * Passwords and biometric data are never stored by the app at all.
 */
class SecureStore(ctx: Context) {
    private val prefs: SharedPreferences = run {
        val key = MasterKey.Builder(ctx).setKeyScheme(MasterKey.KeyScheme.AES256_GCM).build()
        EncryptedSharedPreferences.create(
            ctx, "mrs_secure", key,
            EncryptedSharedPreferences.PrefKeyEncryptionScheme.AES256_SIV,
            EncryptedSharedPreferences.PrefValueEncryptionScheme.AES256_GCM
        )
    }

    val installId: String
        get() = prefs.getString(K_INSTALL, null) ?: UUID.randomUUID().toString().also { prefs.edit().putString(K_INSTALL, it).apply() }

    var lockEnabled: Boolean
        get() = prefs.getBoolean(K_LOCK, false)
        set(v) = prefs.edit().putBoolean(K_LOCK, v).apply()

    var biometricEnabled: Boolean
        get() = prefs.getBoolean(K_BIO, true)
        set(v) = prefs.edit().putBoolean(K_BIO, v).apply()

    /** Seconds in the background before the app locks again: 0 = as soon as you leave it. */
    var lockAfterSec: Int
        get() = prefs.getInt(K_AFTER, 0)
        set(v) = prefs.edit().putInt(K_AFTER, v).apply()

    /** Minutes without a touch, in the foreground, before the app locks: 0 = never. */
    var idleLockMin: Int
        get() = prefs.getInt(K_IDLE, 5)
        set(v) = prefs.edit().putInt(K_IDLE, v).apply()

    var signedInAt: Long
        get() = prefs.getLong(K_SIGNIN, 0L)
        set(v) = prefs.edit().putLong(K_SIGNIN, v).apply()

    var failedUnlocks: Int
        get() = prefs.getInt(K_FAIL, 0)
        set(v) = prefs.edit().putInt(K_FAIL, v).apply()

    var lockoutUntil: Long
        get() = prefs.getLong(K_LOCKOUT, 0L)
        set(v) = prefs.edit().putLong(K_LOCKOUT, v).apply()

    var pendingFailedSignIns: Int
        get() = prefs.getInt(K_FSIGN, 0)
        set(v) = prefs.edit().putInt(K_FSIGN, v).apply()

    val hasPin: Boolean get() = prefs.contains(K_PIN)

    fun setPin(pin: String) {
        val salt = ByteArray(16).also { SecureRandom().nextBytes(it) }
        prefs.edit().putString(K_PIN, hex(hash(pin, salt))).putString(K_SALT, hex(salt)).apply()
    }

    fun clearPin() = prefs.edit().remove(K_PIN).remove(K_SALT).apply()

    fun verifyPin(pin: String): Boolean {
        val h = prefs.getString(K_PIN, null) ?: return false
        val s = prefs.getString(K_SALT, null) ?: return false
        return MessageDigest.isEqual(unhex(h), hash(pin, unhex(s)))
    }

    private fun hash(pin: String, salt: ByteArray): ByteArray {
        val spec = PBEKeySpec(pin.toCharArray(), salt, 120_000, 256)
        return try { SecretKeyFactory.getInstance("PBKDF2WithHmacSHA256").generateSecret(spec).encoded } finally { spec.clearPassword() }
    }

    private fun hex(b: ByteArray) = b.joinToString("") { "%02x".format(it) }
    private fun unhex(s: String) = ByteArray(s.length / 2) { s.substring(it * 2, it * 2 + 2).toInt(16).toByte() }

    private companion object {
        const val K_INSTALL = "install_id"; const val K_LOCK = "lock"; const val K_BIO = "bio"; const val K_AFTER = "after"
        const val K_IDLE = "idle"; const val K_SIGNIN = "signin_at"; const val K_FAIL = "fail"; const val K_LOCKOUT = "lockout"
        const val K_PIN = "pin"; const val K_SALT = "salt"; const val K_FSIGN = "fsign"
    }
}
