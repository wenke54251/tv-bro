# TV Nexus

A TV-first web browser with D-pad navigation, bookmarks, tabs, history, voice search, a built-in video player, downloads and local-network sending.

## V0.2.0 development
- Chinese TV-first start page: eight large, editable bookmark cards; local card marks; four columns on TV and two on narrow displays.
- Directional focus when the page receives D-pad keys; the browser's existing virtual cursor still works.
- Type a keyword, a public URL, or a local HTTP(S) address directly. Bare private IPs, .local hosts and host:port go to HTTP; type https:// explicitly for local HTTPS.
- Built-in player shows the known source track frame rate alongside resolution and format. Decoder, buffering, and website playback logic are unchanged.
- Test the shared start-page logic with `node --test tests/home-core.test.cjs`. Both Android variants build and run unit tests in Actions.
- V0.2 remains a debug development build; a stable signing key has not yet been configured.

## V0.1.0 foundation
- WebView: `com.tvnexus.browser`; GeckoView: `com.tvnexus.browser.gecko`.
- Chinese media bookmarks on first launch; all remain editable.
- Scan the receive-screen QR code on a device on the same trusted LAN to send links, text or files. The per-session key is in the URL fragment; closing the screen stops listening.
- Upstream update service, cloud inbox and partner credentials are disabled.

Build with JDK 21: `./gradlew assembleGenericGeckoExcludedDebug testGenericGeckoExcludedDebugUnitTest` or `./gradlew assembleGenericGeckoIncludedDebug testGenericGeckoIncludedDebugUnitTest`.

TV Nexus is an independent fork of [TV Bro](https://github.com/truefedex/tv-bro). Original code copyright Fedir Tsapana and contributors; [BSD 3-Clause License](LICENSE.md). The upstream trademarks are not used as TV Nexus branding; see [TRADEMARKS.md](TRADEMARKS.md). TV Nexus is not endorsed by upstream. Please use this fork for support.
