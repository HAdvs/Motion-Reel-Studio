package sa.yourmark.motionreel.data

import android.app.Activity
import androidx.credentials.CredentialManager
import androidx.credentials.CustomCredential
import androidx.credentials.GetCredentialRequest
import com.google.android.libraries.identity.googleid.GetGoogleIdOption
import com.google.android.libraries.identity.googleid.GoogleIdTokenCredential
import com.google.firebase.auth.FirebaseAuth
import com.google.firebase.auth.FirebaseAuthException
import com.google.firebase.auth.FirebaseUser
import com.google.firebase.auth.GoogleAuthProvider
import com.google.firebase.auth.UserProfileChangeRequest
import kotlinx.coroutines.flow.MutableStateFlow
import kotlinx.coroutines.flow.StateFlow
import kotlinx.coroutines.tasks.await
import sa.yourmark.motionreel.BuildConfig
import sa.yourmark.motionreel.core.FirebaseBoot

/** Firebase Authentication: email and password, and Google through Android's Credential Manager. */
class AuthRepository {
    private val auth: FirebaseAuth? get() = if (FirebaseBoot.ready) FirebaseAuth.getInstance() else null
    private val _user = MutableStateFlow(auth?.currentUser)
    val user: StateFlow<FirebaseUser?> = _user

    init { auth?.addAuthStateListener { _user.value = it.currentUser } }

    /** Returns null on success, or an error code the UI turns into a message. */
    suspend fun signIn(email: String, pass: String): String? = attempt { a ->
        a.signInWithEmailAndPassword(email.trim(), pass).await()
    }

    suspend fun signUp(name: String, email: String, pass: String): String? = attempt { a ->
        val r = a.createUserWithEmailAndPassword(email.trim(), pass).await()
        r.user?.updateProfile(UserProfileChangeRequest.Builder().setDisplayName(name.trim()).build())?.await()
        r.user?.sendEmailVerification()?.await()
    }

    suspend fun reset(email: String): String? = attempt { a -> a.sendPasswordResetEmail(email.trim()).await() }

    suspend fun google(activity: Activity): String? {
        val a = auth ?: return "not-configured"
        if (BuildConfig.FB_WEB_CLIENT_ID.isBlank()) return "google-not-configured"
        return try {
            val opt = GetGoogleIdOption.Builder().setFilterByAuthorizedAccounts(false).setServerClientId(BuildConfig.FB_WEB_CLIENT_ID).build()
            val res = CredentialManager.create(activity).getCredential(activity, GetCredentialRequest.Builder().addCredentialOption(opt).build())
            val c = res.credential
            if (c is CustomCredential && c.type == GoogleIdTokenCredential.TYPE_GOOGLE_ID_TOKEN_CREDENTIAL) {
                val token = GoogleIdTokenCredential.createFrom(c.data).idToken
                a.signInWithCredential(GoogleAuthProvider.getCredential(token, null)).await(); null
            } else "google-failed"
        } catch (e: androidx.credentials.exceptions.GetCredentialCancellationException) { "cancelled" }
        catch (e: FirebaseAuthException) { e.errorCode }
        catch (e: Exception) { "google-failed" }
    }

    /** Asks the server again whether this session is still valid (it fails once tokens are revoked). */
    suspend fun stillValid(): Boolean = try { auth?.currentUser?.getIdToken(true)?.await(); true } catch (e: Exception) { e !is FirebaseAuthException }

    fun signOut() { auth?.signOut() }

    private suspend fun attempt(block: suspend (FirebaseAuth) -> Unit): String? {
        val a = auth ?: return "not-configured"
        return try { block(a); null } catch (e: FirebaseAuthException) { e.errorCode } catch (e: Exception) { "network" }
    }
}
