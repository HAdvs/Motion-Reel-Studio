package sa.yourmark.motionreel.data

import java.security.MessageDigest

fun sha(s: String): String = MessageDigest.getInstance("SHA-256").digest(s.toByteArray()).joinToString("") { "%02x".format(it) }
