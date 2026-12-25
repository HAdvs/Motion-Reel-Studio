package sa.yourmark.motionreel.ui.editor

import android.net.Uri
import androidx.activity.compose.rememberLauncherForActivityResult
import androidx.activity.result.PickVisualMediaRequest
import androidx.activity.result.contract.ActivityResultContracts
import androidx.compose.runtime.Composable
import androidx.compose.runtime.compositionLocalOf
import androidx.compose.runtime.remember
import androidx.compose.runtime.rememberCoroutineScope
import androidx.compose.ui.platform.LocalContext
import kotlinx.coroutines.launch
import org.json.JSONArray
import sa.yourmark.motionreel.engine.Inbox

/** The system's own photo and file pickers; the chosen files reach the callback ready for the engine. */
class Picks(
    val photo: (multi: Boolean, video: Boolean, then: (JSONArray) -> Unit) -> Unit,
    val file: (types: Array<String>, multi: Boolean, then: (JSONArray) -> Unit) -> Unit,
) {
    /** Picks by the engine's own accept list. */
    fun byAccept(accept: String, multi: Boolean, then: (JSONArray) -> Unit) = when {
        accept.contains("audio") -> file(arrayOf("audio/*"), multi, then)
        accept.contains("svg") -> file(arrayOf("image/*"), multi, then)
        accept.contains("image") -> photo(multi, accept.contains("video"), then)
        else -> file(arrayOf("*/*"), multi, then)
    }
}

val LocalPicks = compositionLocalOf<Picks> { error("no pickers") }

@Composable
fun rememberPicks(): Picks {
    val ctx = LocalContext.current; val scope = rememberCoroutineScope()
    val cb = remember { arrayOfNulls<(JSONArray) -> Unit>(1) }
    fun done(u: List<Uri>) { val f = cb[0]; cb[0] = null; if (u.isNotEmpty() && f != null) scope.launch { val l = Inbox.take(ctx, u); if (l.length() > 0) f(l) } }
    val one = rememberLauncherForActivityResult(ActivityResultContracts.PickVisualMedia()) { done(listOfNotNull(it)) }
    val many = rememberLauncherForActivityResult(ActivityResultContracts.PickMultipleVisualMedia(40)) { done(it) }
    val doc = rememberLauncherForActivityResult(ActivityResultContracts.OpenDocument()) { done(listOfNotNull(it)) }
    val docs = rememberLauncherForActivityResult(ActivityResultContracts.OpenMultipleDocuments()) { done(it) }
    return remember {
        Picks({ multi, video, then -> cb[0] = then; val r = PickVisualMediaRequest(if (video) ActivityResultContracts.PickVisualMedia.ImageAndVideo else ActivityResultContracts.PickVisualMedia.ImageOnly); if (multi) many.launch(r) else one.launch(r) },
            { types, multi, then -> cb[0] = then; if (multi) docs.launch(types) else doc.launch(types) })
    }
}
