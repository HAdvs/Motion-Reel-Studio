package sa.yourmark.motionreel.engine

import android.graphics.Bitmap
import android.graphics.BitmapFactory
import android.media.Image
import android.media.MediaCodec
import android.media.MediaCodecInfo
import android.media.MediaFormat
import android.media.MediaMuxer
import java.io.File
import java.nio.ByteBuffer

/**
 * Writes an MP4 (H.264 + AAC) with the phone's own encoders. Used when the engine's page is not
 * given a video encoder, so an export is always a real MP4 and never a WebM recording.
 * Sound comes first, then the frames one by one, then [finish].
 */
class PhoneEncoder(private val file: File, private val w: Int, private val h: Int, private val fps: Int, bitrate: Int) {
    private class Packet(val data: ByteArray, val pts: Long, val flags: Int)

    private val video: MediaCodec = MediaCodec.createEncoderByType(MediaFormat.MIMETYPE_VIDEO_AVC)
    private var audio: MediaCodec? = null
    private var audioFormat: MediaFormat? = null
    private val audioOut = ArrayList<Packet>()
    private var pcmFrames = 0L
    private var muxer: MediaMuxer? = null
    private var track = -1
    private var n = 0
    private val info = MediaCodec.BufferInfo()
    private val px = IntArray(w * h)
    private val row = ByteArray(w)

    init {
        val f = MediaFormat.createVideoFormat(MediaFormat.MIMETYPE_VIDEO_AVC, w, h).apply {
            setInteger(MediaFormat.KEY_COLOR_FORMAT, MediaCodecInfo.CodecCapabilities.COLOR_FormatYUV420Flexible)
            setInteger(MediaFormat.KEY_BIT_RATE, bitrate); setInteger(MediaFormat.KEY_FRAME_RATE, fps); setInteger(MediaFormat.KEY_I_FRAME_INTERVAL, 1)
            setInteger(MediaFormat.KEY_COLOR_STANDARD, MediaFormat.COLOR_STANDARD_BT709); setInteger(MediaFormat.KEY_COLOR_RANGE, MediaFormat.COLOR_RANGE_LIMITED); setInteger(MediaFormat.KEY_COLOR_TRANSFER, MediaFormat.COLOR_TRANSFER_SDR_VIDEO)
        }
        try { video.configure(f, null, null, MediaCodec.CONFIGURE_FLAG_ENCODE); video.start() } catch (e: Exception) { video.release(); throw e }
    }

    /** 48 kHz stereo, 16-bit. */
    fun sound(pcm: ByteArray) {
        val c = audio ?: MediaCodec.createEncoderByType(MediaFormat.MIMETYPE_AUDIO_AAC).also {
            it.configure(MediaFormat.createAudioFormat(MediaFormat.MIMETYPE_AUDIO_AAC, RATE, 2).apply {
                setInteger(MediaFormat.KEY_AAC_PROFILE, MediaCodecInfo.CodecProfileLevel.AACObjectLC); setInteger(MediaFormat.KEY_BIT_RATE, 192_000); setInteger(MediaFormat.KEY_MAX_INPUT_SIZE, 16_384)
            }, null, null, MediaCodec.CONFIGURE_FLAG_ENCODE); it.start(); audio = it
        }
        var o = 0
        while (o < pcm.size) {
            val i = c.dequeueInputBuffer(WAIT); if (i < 0) { drainSound(c); continue }
            val b = c.getInputBuffer(i)!!; b.clear(); val m = minOf(b.remaining() / 4 * 4, pcm.size - o); b.put(pcm, o, m)
            c.queueInputBuffer(i, 0, m, pcmFrames * 1_000_000L / RATE, 0); pcmFrames += m / 4; o += m; drainSound(c)
        }
    }

    private fun endSound() { val c = audio ?: return
        while (true) { val i = c.dequeueInputBuffer(WAIT); if (i >= 0) { c.queueInputBuffer(i, 0, 0, pcmFrames * 1_000_000L / RATE, MediaCodec.BUFFER_FLAG_END_OF_STREAM); break }; drainSound(c) }
        while (!drainSound(c)) Unit
        c.stop(); c.release(); audio = null
    }

    private fun drainSound(c: MediaCodec): Boolean {
        while (true) {
            val i = c.dequeueOutputBuffer(info, 2_000)
            when {
                i == MediaCodec.INFO_OUTPUT_FORMAT_CHANGED -> audioFormat = c.outputFormat
                i >= 0 -> {
                    if (info.size > 0 && info.flags and MediaCodec.BUFFER_FLAG_CODEC_CONFIG == 0) { val d = ByteArray(info.size); c.getOutputBuffer(i)!!.apply { position(info.offset); get(d) }; audioOut += Packet(d, info.presentationTimeUs, info.flags and MediaCodec.BUFFER_FLAG_END_OF_STREAM.inv()) }
                    c.releaseOutputBuffer(i, false); if (info.flags and MediaCodec.BUFFER_FLAG_END_OF_STREAM != 0) return true
                }
                else -> return false
            }
        }
    }

    fun frame(jpeg: ByteArray) {
        if (n == 0) endSound()
        val b = BitmapFactory.decodeByteArray(jpeg, 0, jpeg.size, BitmapFactory.Options().apply { inPreferredConfig = Bitmap.Config.ARGB_8888 })!!
        b.getPixels(px, 0, w, 0, 0, w, h); b.recycle()
        var i = video.dequeueInputBuffer(WAIT); while (i < 0) { drain(false); i = video.dequeueInputBuffer(WAIT) }
        val room = video.getInputBuffer(i)!!.capacity(); val stride = fill(video.getInputImage(i)!!)
        video.queueInputBuffer(i, 0, minOf(stride * h * 3 / 2, room), pts(n), 0); n++; drain(false)
    }
    private fun pts(i: Int) = i * 1_000_000L / fps

    /** ARGB to 4:2:0, BT.709 limited range. Returns the row stride. */
    private fun fill(img: Image): Int {
        val (py, pu, pv) = img.planes
        val yb = py.buffer; val ys = py.rowStride; val yp = py.pixelStride
        for (y in 0 until h) { var p = y * w
            for (x in 0 until w) { val c = px[p++]; row[x] = (16 + ((47 * (c shr 16 and 255) + 157 * (c shr 8 and 255) + 16 * (c and 255) + 128) shr 8)).toByte() }
            if (yp == 1) { yb.position(y * ys); yb.put(row, 0, w) } else for (x in 0 until w) yb.put(y * ys + x * yp, row[x])
        }
        val ub = pu.buffer; val vb = pv.buffer; val us = pu.rowStride; val vs = pv.rowStride; val up = pu.pixelStride; val vp = pv.pixelStride
        for (y in 0 until h / 2) for (x in 0 until w / 2) {
            val p = y * 2 * w + x * 2; val a = px[p]; val b = px[p + 1]; val c = px[p + w]; val d = px[p + w + 1]
            val r = (a shr 16 and 255) + (b shr 16 and 255) + (c shr 16 and 255) + (d shr 16 and 255); val g = (a shr 8 and 255) + (b shr 8 and 255) + (c shr 8 and 255) + (d shr 8 and 255); val l = (a and 255) + (b and 255) + (c and 255) + (d and 255)
            ub.put(y * us + x * up, (128 + ((-26 * r - 87 * g + 112 * l + 512) shr 10)).coerceIn(0, 255).toByte()); vb.put(y * vs + x * vp, (128 + ((112 * r - 102 * g - 10 * l + 512) shr 10)).coerceIn(0, 255).toByte())
        }
        return ys
    }

    private fun drain(end: Boolean): Boolean {
        while (true) {
            val i = video.dequeueOutputBuffer(info, if (end) WAIT else 0)
            when {
                i == MediaCodec.INFO_OUTPUT_FORMAT_CHANGED -> {
                    val m = MediaMuxer(file.path, MediaMuxer.OutputFormat.MUXER_OUTPUT_MPEG_4); track = m.addTrack(video.outputFormat); val at = audioFormat?.takeIf { audioOut.isNotEmpty() }?.let { m.addTrack(it) } ?: -1; m.start(); muxer = m
                    if (at >= 0) audioOut.forEach { p -> m.writeSampleData(at, ByteBuffer.wrap(p.data), MediaCodec.BufferInfo().apply { set(0, p.data.size, p.pts, p.flags) }) }
                    audioOut.clear()
                }
                i >= 0 -> {
                    if (info.size > 0 && info.flags and MediaCodec.BUFFER_FLAG_CODEC_CONFIG == 0) { val b = video.getOutputBuffer(i)!!; b.position(info.offset); b.limit(info.offset + info.size); muxer!!.writeSampleData(track, b, info) }
                    video.releaseOutputBuffer(i, false); if (info.flags and MediaCodec.BUFFER_FLAG_END_OF_STREAM != 0) return true
                }
                else -> if (!end) return false
            }
        }
    }

    fun finish(): File {
        var i = video.dequeueInputBuffer(WAIT); while (i < 0) { drain(false); i = video.dequeueInputBuffer(WAIT) }
        video.queueInputBuffer(i, 0, 0, pts(n), MediaCodec.BUFFER_FLAG_END_OF_STREAM); drain(true)
        video.stop(); video.release(); muxer!!.stop(); muxer!!.release(); return file
    }

    fun abort() { runCatching { audio?.release() }; runCatching { video.release() }; runCatching { muxer?.release() }; file.delete() }

    private companion object { const val RATE = 48_000; const val WAIT = 10_000L }
}
