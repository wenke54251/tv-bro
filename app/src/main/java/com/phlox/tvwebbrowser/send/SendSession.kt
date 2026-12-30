package com.phlox.tvwebbrowser.send

import kotlinx.coroutines.flow.MutableStateFlow
import kotlinx.coroutines.flow.StateFlow

/** TV Nexus sends directly over the LAN, only while the receive screen is open. */
class SendSession(
    private val settings: SendSettings,
    private val host: Host,
    private val createServer: (key: String, LocalSendServer.Host) -> LocalSendServer = { key, h -> LocalSendServer(key, h) }
) {
    interface Host : LocalSendServer.Host
    data class State(val localPages: List<String>)
    private val _state = MutableStateFlow<State?>(null)
    val state: StateFlow<State?> = _state
    private var server: LocalSendServer? = null
    private val finishing = ArrayList<LocalSendServer>()
    val isRunning: Boolean get() = _state.value != null

    fun open() {
        if (isRunning) return
        val key = SendLinks.newKey()
        val local = createServer(key, host)
        val port = local.start(settings.serverPort)
        if (port != 0) {
            settings.serverPort = port
            server = local
        }
        val urls = if (port == 0) emptyList() else settings.localAddresses()
            .map { SendLinks.localPageUrl(it, port, key) }
        _state.value = State(urls)
    }

    /** Invalidates the previous key, including the QR displayed for it. */
    fun newLink() {
        if (!isRunning) return
        close(abort = true)
        open()
    }

    fun close(abort: Boolean = false) {
        if (abort) {
            finishing.forEach { it.stop() }
            finishing.clear()
        }
        server?.let {
            if (abort) it.stop() else {
                it.stopListening()
                finishing += it
            }
        }
        server = null
        _state.value = null
    }
}
