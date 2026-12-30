# TV Nexus 0.2.0 (development)

- New TV-oriented Chinese start page, eight editable cards, local marks, clearer directional focus and search button.
- Search or open HTTP(S) web and LAN addresses in one field, including IP:port, .local and bracketed IPv6. No remote favicon fetches from this page.
- Bookmark cards use the existing native store; no reset or migration of V0.1 bookmarks. Non-HTTP(S) shortcuts are not executed from the home page.
- Built-in player displays source frame rate when known; website players, codecs, decoding and buffering have not changed.
- Regression tests for the home page and player caption; update artifact uploader to Node 24 version.
- Test both engines on a TV: focus/virtual cursor, edit an existing bookmark, Bilibili fullscreen, Emby local address, built-in player metadata, back navigation and LAN sending.
- Development APKs are debug-signed. A different CI signing key may prevent in-place update; export bookmarks before uninstalling. No production update channel, no DeepSeek integration yet.

# TV Nexus 0.1.0 (development)
- Independent IDs and original branding.
- Separate WebView and GeckoView builds.
- Chinese media shortcuts and local-network sharing.
- Upstream update and cloud inbox disabled. Development APKs are debug-signed; no production update channel yet.
