package com.phlox.tvwebbrowser.send

import android.util.Base64
import java.security.SecureRandom

/** LAN receive URLs: the session key is a fragment, not part of the HTTP request URL. */
object SendLinks {
    private val random = SecureRandom()

    fun localPageUrl(address: String, port: Int, key: String): String = "http://$address:$port/#k=$key"

    fun newInbox(): String = newKey()

    /** 128 random bits, shared with the sender only via the TV screen. */
    fun newKey(): String {
        val bytes = ByteArray(16).also { random.nextBytes(it) }
        return Base64.encodeToString(bytes, Base64.URL_SAFE or Base64.NO_PADDING or Base64.NO_WRAP)
    }
}
