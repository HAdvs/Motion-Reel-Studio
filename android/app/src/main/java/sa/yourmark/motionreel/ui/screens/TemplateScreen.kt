package sa.yourmark.motionreel.ui.screens

import androidx.activity.compose.rememberLauncherForActivityResult
import androidx.activity.result.PickVisualMediaRequest
import androidx.activity.result.contract.ActivityResultContracts
import androidx.compose.animation.AnimatedContent
import androidx.compose.animation.fadeIn
import androidx.compose.animation.fadeOut
import androidx.compose.animation.togetherWith
import androidx.compose.foundation.layout.Arrangement
import androidx.compose.foundation.layout.Box
import androidx.compose.foundation.layout.Column
import androidx.compose.foundation.layout.PaddingValues
import androidx.compose.foundation.layout.Row
import androidx.compose.foundation.layout.Spacer
import androidx.compose.foundation.layout.aspectRatio
import androidx.compose.foundation.layout.fillMaxSize
import androidx.compose.foundation.layout.fillMaxWidth
import androidx.compose.foundation.layout.height
import androidx.compose.foundation.layout.navigationBarsPadding
import androidx.compose.foundation.layout.padding
import androidx.compose.foundation.layout.statusBarsPadding
import androidx.compose.foundation.layout.BoxWithConstraints
import androidx.compose.foundation.pager.HorizontalPager
import androidx.compose.foundation.pager.rememberPagerState
import androidx.compose.foundation.shape.RoundedCornerShape
import androidx.compose.runtime.Composable
import androidx.compose.runtime.collectAsState
import androidx.compose.runtime.getValue
import androidx.compose.runtime.remember
import androidx.compose.ui.Alignment
import androidx.compose.ui.Modifier
import androidx.compose.ui.draw.clip
import androidx.compose.ui.graphics.graphicsLayer
import androidx.compose.ui.platform.testTag
import androidx.compose.ui.res.stringResource
import androidx.compose.ui.text.font.FontWeight
import androidx.compose.ui.text.style.TextAlign
import androidx.compose.ui.unit.dp
import androidx.compose.ui.unit.sp
import sa.yourmark.motionreel.R
import sa.yourmark.motionreel.ui.AppState
import sa.yourmark.motionreel.ui.components.Btn
import sa.yourmark.motionreel.ui.components.FloatBtn
import sa.yourmark.motionreel.ui.components.Ico
import sa.yourmark.motionreel.ui.components.Kind
import sa.yourmark.motionreel.ui.components.TemplatePreview
import sa.yourmark.motionreel.ui.components.Tx
import sa.yourmark.motionreel.ui.components.ltr
import sa.yourmark.motionreel.ui.store.ProMark
import sa.yourmark.motionreel.ui.theme.tone
import kotlin.math.absoluteValue

/** One template at a time, moving; swipe to see the next one of the same kind. */
@Composable
fun TemplateScreen(st: AppState, id: String, onBack: () -> Unit) {
    val lib by st.library.data.collectAsState()
    val ar = st.language == "ar"
    val list = remember(lib, id) { val c = lib.of(id)?.cat; lib.items.filter { it.cat == c } }
    if (list.isEmpty()) return
    val pager = rememberPagerState(list.indexOfFirst { it.id == id }.coerceAtLeast(0)) { list.size }
    val t = list[pager.currentPage.coerceIn(0, list.lastIndex)]
    val photos = rememberLauncherForActivityResult(ActivityResultContracts.PickMultipleVisualMedia(40)) { u -> if (u.isNotEmpty()) st.openTemplate(t.id, u) }
    val wantsPhotos = !t.logo && !t.scene

    Column(Modifier.fillMaxSize().statusBarsPadding().navigationBarsPadding()) {
        Row(Modifier.fillMaxWidth().padding(horizontal = 14.dp, vertical = 8.dp), verticalAlignment = Alignment.CenterVertically) {
            FloatBtn(Ico.Back, stringResource(R.string.back), onClick = onBack)
            Tx(lib.cats.firstOrNull { it.key == t.cat }?.name(ar) ?: stringResource(R.string.mine), Modifier.weight(1f), 14.sp, FontWeight.Medium, tone.t2, align = TextAlign.Center)
            Box(Modifier.padding(end = 4.dp)) { Tx(ltr("${pager.currentPage + 1} / ${list.size}"), size = 12.sp, color = tone.t3, num = true) }
        }
        BoxWithConstraints(Modifier.weight(1f).fillMaxWidth()) {
            val side = ((maxWidth - minOf(maxWidth * .74f, (maxHeight - 28.dp) * 9f / 16f)) / 2).coerceAtLeast(28.dp)
            HorizontalPager(pager, Modifier.fillMaxSize().testTag("pager"), contentPadding = PaddingValues(horizontal = side), pageSpacing = 12.dp, beyondViewportPageCount = 1, key = { list[it].id }) { i ->
                val p = list[i]
                Box(Modifier.fillMaxSize().padding(vertical = 14.dp).graphicsLayer {
                    val o = ((pager.currentPage - i) + pager.currentPageOffsetFraction).absoluteValue.coerceIn(0f, 1f); val k = 1f - .1f * o; scaleX = k; scaleY = k; alpha = 1f - .45f * o
                }, contentAlignment = Alignment.Center) {
                    TemplatePreview(p.id, p.name(ar), st.library.hasPreview(p.id), Modifier.aspectRatio(p.w / p.h.toFloat(), p.w <= p.h).clip(RoundedCornerShape(20.dp)), play = i == pager.currentPage, maxW = 720)
                }
            }
        }
        AnimatedContent(t, transitionSpec = { fadeIn() togetherWith fadeOut() }, label = "info") { x ->
            Column(Modifier.fillMaxWidth().padding(horizontal = 28.dp).height(112.dp), horizontalAlignment = Alignment.CenterHorizontally) {
                Tx(x.name(ar), size = 21.sp, weight = FontWeight.SemiBold, lines = 1)
                Tx(x.line(ar), Modifier.padding(top = 2.dp), 13.sp, color = tone.t2, lines = 2, align = TextAlign.Center)
                Row(Modifier.padding(top = 4.dp), verticalAlignment = Alignment.CenterVertically, horizontalArrangement = Arrangement.spacedBy(8.dp)) { ProMark(st, x.id); Tx(tags(x), size = 12.sp, color = tone.t3) }
            }
        }
        Row(Modifier.fillMaxWidth().padding(start = 16.dp, end = 16.dp, bottom = 14.dp, top = 4.dp), horizontalArrangement = Arrangement.spacedBy(10.dp)) {
            if (wantsPhotos) {
                Btn(stringResource(R.string.with_samples), Modifier.weight(1f).testTag("open_samples"), Kind.Soft2, height = 52.dp) { st.openTemplate(t.id) }
                Btn(stringResource(R.string.with_photos), Modifier.weight(1f), icon = Ico.Image, height = 52.dp) { photos.launch(PickVisualMediaRequest(ActivityResultContracts.PickVisualMedia.ImageAndVideo)) }
            } else Btn(stringResource(R.string.use_template), Modifier.fillMaxWidth().testTag("open_samples"), height = 52.dp) { st.openTemplate(t.id) }
        }
        Spacer(Modifier.height(2.dp))
    }
}
