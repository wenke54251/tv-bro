# TV Nexus

A TV-first web browser with D-pad navigation, bookmarks, tabs, history, voice search, a built-in video player, downloads and local-network sending.

## V0.1.0 development
- WebView: `com.tvnexus.browser`; GeckoView: `com.tvnexus.browser.gecko`.
- Chinese media bookmarks on first launch; all remain editable.
- Scan the receive-screen QR code on a device on the same trusted LAN to send links, text or files. The per-session key is in the URL fragment; closing the screen stops listening.
- Upstream update service, cloud inbox and partner credentials are disabled.

Build with JDK 21: `./gradlew assembleGenericGeckoExcludedDebug testGenericGeckoExcludedDebugUnitTest` or `./gradlew assembleGenericGeckoIncludedDebug testGenericGeckoIncludedDebugUnitTest`.

TV Nexus is an independent fork of [TV Bro](https://github.com/truefedex/tv-bro). Original code copyright Fedir Tsapana and contributors; [BSD 3-Clause License](LICENSE.md). The upstream trademarks are not used as TV Nexus branding; see [TRADEMARKS.md](TRADEMARKS.md). TV Nexus is not endorsed by upstream. Please use this fork for support.
