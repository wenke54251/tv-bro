/* TV Nexus local start page: shared WebView and GeckoView bridge. */
var searchEngineUrlMap = {
    google: "https://www.google.com/search?q=[query]",
    bing: "https://www.bing.com/search?q=[query]",
    yahoo: "https://search.yahoo.com/search?p=[query]",
    ddg: "https://duckduckgo.com/?q=[query]",
    yandex: "https://yandex.com/search/?text=[query]",
    startpage: "https://www.startpage.com/sp/search?query=[query]",
    qwant: "https://www.qwant.com/?q=[query]&t=web",
    custom: ""
};
var homePageLinksMode = "RECOMMENDATIONS";
var recommendationsToDisplay = [];
var editing = false, currentSearchEngine = "google", currentSearchTemplate = searchEngineUrlMap.google;
var defaultHint = "可直接输入 Emby、NAS 的 HTTP(S) 地址";
var searchInput = document.getElementById("search-input");
var engineButton = document.getElementById("engine-button");
var engineMenu = document.getElementById("search-engines-list");
var editButton = document.getElementById("edit-links");
var suggestions = document.getElementById("suggestions");

if (!window.TVBro && typeof browser !== "undefined" && browser.runtime && browser.runtime.connectNative) {
    var appPort = browser.runtime.connectNative("tvbro");
    var postToApp = function (action, data) { appPort.postMessage({ action: action, data: data }); };
    window.TVBro = {
        startVoiceSearch: function () { postToApp("startVoiceSearch"); },
        setSearchEngine: function (engine, customSearchEngineURL) {
            postToApp("setSearchEngine", { engine: engine, customSearchEngineURL: customSearchEngineURL });
        },
        onEditBookmark: function (index) { postToApp("onEditBookmark", index); },
        onHomePageLoaded: function (searchBarX, searchBarY) {
            postToApp("onHomePageLoaded", { searchBarX: searchBarX, searchBarY: searchBarY });
        }
    };
    appPort.onMessage.addListener(function (message) {
        switch (message.action) {
            case "renderLinks": renderLinks(message.data.mode, message.data.links || []); break;
            case "applySearchEngine": applySearchEngine(message.data.engine, message.data.url); break;
            case "hideVoiceSearchUI": hideVoiceSearchUI(); break;
        }
    });
}

function status(text) { document.getElementById("home-status").textContent = text || defaultHint; }
function editable() { return homePageLinksMode === "BOOKMARKS" && !!window.TVBro; }
function linkAt(index) {
    if (editable()) return recommendationsToDisplay.find(function (link) { return Number(link.order) === index; });
    return recommendationsToDisplay[index];
}
function setEditing(value) {
    editing = editable() && value;
    editButton.setAttribute("aria-pressed", String(editing));
    editButton.textContent = editing ? "完成编辑" : "编辑入口";
    suggestions.classList.toggle("editing", editing);
    status(editing ? "选择卡片即可编辑或添加入口" : defaultHint);
}
function openLink(index) {
    var link = linkAt(index);
    if (editable() && (editing || !link)) {
        window.TVBro.onEditBookmark(index);
        return;
    }
    if (!link) return;
    var result = NexusHome.resolveInput(link.dest_url || link.url, "");
    if (result.kind === "url") window.location.href = result.url;
    else status("此入口不是有效的 HTTP(S) 网址，请编辑入口。");
}
function loadRecommendations() {
    return [
        { title: "哔哩哔哩", url: "https://www.bilibili.com/" },
        { title: "腾讯视频", url: "https://v.qq.com/" },
        { title: "爱奇艺", url: "https://www.iqiyi.com/" },
        { title: "优酷", url: "https://www.youku.com/" },
        { title: "芒果TV", url: "https://www.mgtv.com/" },
        { title: "央视频", url: "https://www.yangshipin.cn/" },
        { title: "西瓜视频", url: "https://www.ixigua.com/" },
        { title: "抖音", url: "https://www.douyin.com/" }
    ];
}
function renderLinks(mode, linksArray) {
    homePageLinksMode = mode || "RECOMMENDATIONS";
    recommendationsToDisplay = Array.isArray(linksArray) ? linksArray.filter(Boolean) : (window.TVBro ? [] : loadRecommendations());
    var labels = { BOOKMARKS: "常用入口", RECOMMENDATIONS: "常用入口", RECENT: "最近访问", RECENTLY_VISITED: "最近访问", LATEST_HISTORY: "最近访问",
        MOST_VISITED: "常访问", MOST_FREQUENT: "常访问" };
    document.getElementById("links-heading").textContent = labels[homePageLinksMode] || "浏览入口";
    editButton.hidden = !editable();
    if (!editable()) setEditing(false);
    for (var i = 0; i < 8; i++) {
        var link = linkAt(i), tile = document.getElementById("sugg" + i);
        var info = link ? NexusHome.tileInfo(link) : { title: editable() ? "添加入口" : "暂无记录",
            subtitle: editable() ? "保存网址" : "", mark: editable() ? "+" : "·", accent: "neutral" };
        tile.disabled = !link && !editable();
        tile.classList.toggle("empty", !link);
        tile.querySelector(".mark").dataset.accent = link ? info.accent : (editable() ? "add" : "neutral");
        tile.querySelector(".mark").textContent = info.mark;
        tile.querySelector(".sugg-title").textContent = info.title;
        tile.querySelector(".sugg-desk").textContent = info.subtitle;
        tile.querySelector(".tile-cta").textContent = link ? "编辑" : "添加";
        tile.setAttribute("aria-label", info.title + (info.subtitle ? "，" + info.subtitle : ""));
    }
}
function storageGet(key) { try { return localStorage.getItem(key); } catch (ignored) { return null; } }
function storageSet(key, value) { try { localStorage.setItem(key, value); } catch (ignored) {} }
function closeEngineMenu(restoreFocus) {
    engineMenu.hidden = true;
    engineButton.setAttribute("aria-expanded", "false");
    if (restoreFocus) engineButton.focus();
}
function applySearchEngine(engine, searchEngineUrl, notifyTVBro) {
    if (!Object.prototype.hasOwnProperty.call(searchEngineUrlMap, engine)) engine = "custom";
    var template = searchEngineUrl || searchEngineUrlMap[engine];
    var valid = NexusHome.resolveInput("测试 查询", template).kind === "search";
    if (!valid && notifyTVBro) {
        closeEngineMenu(true);
        status("搜索地址无效：请使用 HTTP(S)，并包含 [query]。");
        return;
    }
    currentSearchEngine = engine;
    currentSearchTemplate = valid ? template : "";
    storageSet("search-engine", engine);
    storageSet("search-engine-url", currentSearchTemplate);
    document.getElementById("engine-icon").src = "favicons/" + engine + ".png";
    var items = engineMenu.querySelectorAll(".engine-option");
    for (var i = 0; i < items.length; i++) {
        var selected = items[i].dataset.engine === engine;
        items[i].setAttribute("aria-checked", String(selected));
        if (selected) engineButton.setAttribute("aria-label", "搜索引擎：" + items[i].textContent.trim());
    }
    closeEngineMenu(!!notifyTVBro);
    status(valid ? defaultHint : "搜索引擎地址无效，可选择其他引擎或直接输入网址。");
    if (window.TVBro && notifyTVBro) window.TVBro.setSearchEngine(engine, template);
}
function performSearch(value) {
    var result = NexusHome.resolveInput(value, currentSearchTemplate);
    if (result.kind === "url" || result.kind === "search") window.open(result.url, "_self");
    else status(result.kind === "empty" ? "请输入网址或搜索关键词。" : "网址或搜索设置无效，请检查后重试。");
}
function onFaviconLoaded() { /* All home card marks are local; ignore any late callback. */ }
function hideVoiceSearchUI() { document.getElementById("voice-search").hidden = true; }

for (var i = 0; i < 8; i++) {
    (function (index) {
        document.getElementById("sugg" + index).addEventListener("click", function () { openLink(index); });
    })(i);
}
editButton.addEventListener("click", function () { setEditing(!editing); });
engineButton.addEventListener("click", function () {
    if (!engineMenu.hidden) { closeEngineMenu(true); return; }
    engineMenu.hidden = false;
    engineButton.setAttribute("aria-expanded", "true");
    (engineMenu.querySelector('[aria-checked="true"]') || engineMenu.querySelector(".engine-option")).focus();
});
engineMenu.addEventListener("click", function (event) {
    var item = event.target.closest(".engine-option");
    if (!item) return;
    var engine = item.dataset.engine, template = null;
    if (engine === "custom") {
        template = window.prompt("搜索引擎网址（用 [query] 表示关键词）",
            currentSearchEngine === "custom" ? currentSearchTemplate : "https://www.google.com/search?q=[query]");
        if (template === null) { closeEngineMenu(true); return; }
    }
    applySearchEngine(engine, template, true);
});
document.addEventListener("click", function (event) {
    if (!engineMenu.hidden && !engineMenu.contains(event.target) && !engineButton.contains(event.target)) closeEngineMenu(false);
});
document.getElementById("search-form").addEventListener("submit", function (event) {
    event.preventDefault();
    performSearch(searchInput.value);
});
document.getElementById("voice-search").addEventListener("click", function () {
    if (window.TVBro) window.TVBro.startVoiceSearch();
});

document.addEventListener("keydown", function (event) {
    var direction = { ArrowLeft: "left", ArrowRight: "right", ArrowUp: "up", ArrowDown: "down" }[event.key];
    if (!engineMenu.hidden) {
        if (event.key === "Escape" || event.key === "Tab") {
            closeEngineMenu(event.key === "Escape");
            if (event.key === "Escape") event.preventDefault();
        } else if (direction) {
            var options = Array.from(engineMenu.querySelectorAll(".engine-option"));
            var at = options.indexOf(document.activeElement);
            var step = direction === "up" || direction === "left" ? -1 : 1;
            options[(at + step + options.length) % options.length].focus();
            event.preventDefault();
        }
        return;
    }
    if (event.key === "Escape" && editing) { setEditing(false); editButton.focus(); event.preventDefault(); return; }
    if (!direction || event.altKey || event.ctrlKey || event.metaKey || event.shiftKey) return;
    if (document.activeElement === searchInput && (direction === "left" || direction === "right")) return;
    var controls = Array.from(document.querySelectorAll("[data-nav]")).filter(function (el) {
        return !el.disabled && !el.hidden && el.getClientRects().length > 0;
    });
    var current = controls.indexOf(document.activeElement);
    var rects = controls.map(function (el) {
        var r = el.getBoundingClientRect();
        return { x: r.left + r.width / 2, y: r.top + r.height / 2, width: r.width, height: r.height };
    });
    var next = current < 0 && direction === "down" ? controls.indexOf(document.getElementById("sugg0")) :
        NexusHome.directionalIndex(rects, current, direction);
    if (next >= 0) { controls[next].focus(); event.preventDefault(); }
});

var savedEngine = storageGet("search-engine") || "google";
applySearchEngine(savedEngine, storageGet("search-engine-url"), false);
if (window.TVBro) {
    document.getElementById("voice-search").hidden = false;
    var searchBar = searchInput.getBoundingClientRect(), ratio = window.devicePixelRatio || 1;
    window.TVBro.onHomePageLoaded(Math.round((searchBar.left + searchBar.width / 2) * ratio),
        Math.round((searchBar.top + searchBar.height / 2) * ratio));
} else {
    hideVoiceSearchUI();
    renderLinks();
}
