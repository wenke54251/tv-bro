/* Shared, dependency-free home-page behavior. Also loaded by the Node regression tests. */
(function (root, factory) {
    var core = factory();
    if (typeof module === "object" && module.exports) module.exports = core;
    else root.NexusHome = core;
}(typeof self !== "undefined" ? self : this, function () {
    "use strict";

    var services = [
        { domain: "bilibili.com", mark: "B", accent: "pink" },
        { domain: "qq.com", mark: "腾", accent: "blue" },
        { domain: "iqiyi.com", mark: "爱", accent: "green" },
        { domain: "youku.com", mark: "优", accent: "cyan" },
        { domain: "mgtv.com", mark: "芒", accent: "orange" },
        { domain: "yangshipin.cn", mark: "央", accent: "red" },
        { domain: "ixigua.com", mark: "西", accent: "red" },
        { domain: "douyin.com", mark: "抖", accent: "violet" },
        { domain: "115.com", mark: "115", accent: "blue" },
        { domain: "emby.media", mark: "E", accent: "green" }
    ];

    function parseWebUrl(value) {
        try {
            var url = new URL(value);
            if ((url.protocol === "http:" || url.protocol === "https:") &&
                url.hostname && !url.username && !url.password) return url;
        } catch (ignored) {}
        return null;
    }

    function localHost(host) {
        host = host.toLowerCase();
        if (host === "localhost" || /\.(local|lan|home\.arpa)$/.test(host)) return true;
        if (host.charAt(0) === "[") return /^(\[::1\]|\[f[cd][0-9a-f]{2}:|\[fe[89ab][0-9a-f]:)/i.test(host);
        if (/^\d+\.\d+\.\d+\.\d+$/.test(host)) {
            var ip = host.split(".").map(Number);
            return ip[0] === 10 || ip[0] === 127 || (ip[0] === 192 && ip[1] === 168) ||
                (ip[0] === 172 && ip[1] >= 16 && ip[1] <= 31) || (ip[0] === 169 && ip[1] === 254);
        }
        return host.indexOf(".") === -1;
    }

    /** Avoid accidentally searching for private server addresses or opening executable schemes. */
    function resolveInput(raw, template) {
        var value = String(raw || "").trim();
        if (!value) return { kind: "empty" };

        if (/^https?:\/\//i.test(value)) {
            var explicit = !/\s/.test(value) && parseWebUrl(value);
            return explicit ? { kind: "url", url: explicit.href } : { kind: "invalid" };
        }
        if (/^(javascript|data|file|content|intent|about|blob|ftp|mailto|tel|ws|wss):/i.test(value) ||
            /^[a-z][a-z0-9+.-]*:\/\//i.test(value) || /^https?:/i.test(value)) return { kind: "invalid" };

        if (/^\/\//.test(value) || (!/\s/.test(value) && /^[^/?#]*@[^/?#]+[.:]/.test(value))) return { kind: "invalid" };
        if (!/\s/.test(value) && !/[\\@]/.test(value)) {
            var authority = value.split(/[/?#]/)[0];
            var candidate = parseWebUrl("https://" + value);
            // Sites with a dotted host, IPv6, localhost, or a hostname with an explicit port.
            if (candidate && (authority.indexOf(".") > 0 || /^\[[0-9a-f:.]+\](?::\d+)?$/i.test(authority) ||
                /^localhost(?::\d+)?$/i.test(authority) || /^[a-z0-9][a-z0-9-]*:\d+$/i.test(authority))) {
                if (localHost(candidate.hostname)) candidate = parseWebUrl("http://" + value);
                return { kind: "url", url: candidate.href };
            }
            // A malformed network address should not be sent to a search engine.
            if (/^\d+\.\d+\.\d+\.\d+(?::|$|\/)/.test(value) || /^\[/.test(authority) ||
                /^[a-z0-9.-]+:\d/i.test(authority)) return { kind: "invalid" };
        }

        if (typeof template !== "string" || template.indexOf("[query]") < 0) return { kind: "invalid" };
        var search = parseWebUrl(template.replace("[query]", encodeURIComponent(value)));
        return search ? { kind: "search", url: search.href } : { kind: "invalid" };
    }

    /** Local marks for common sites; no site icon requests on the home page. */
    function tileInfo(link) {
        var url = parseWebUrl(link.url || "");
        var host = url ? url.hostname.toLowerCase() : "";
        var title = String(link.title || (url && url.host) || "未命名入口").trim();
        var match = services.find(function (service) {
            return host === service.domain || host.slice(-(service.domain.length + 1)) === "." + service.domain;
        });
        var initial = Array.from(title)[0] || "·";
        return {
            title: title,
            subtitle: url ? url.host : "",
            mark: match ? match.mark : initial.toUpperCase(),
            accent: match ? match.accent : "neutral"
        };
    }

    /** Directional navigation using actual positions so the same logic works in 4 or 2 columns. */
    function directionalIndex(rects, current, direction) {
        if (current < 0 || current >= rects.length) return rects.length ? 0 : -1;
        var from = rects[current], horizontal = direction === "left" || direction === "right";
        var sign = direction === "left" || direction === "up" ? -1 : 1, best = -1, bestScore = Infinity;
        rects.forEach(function (to, i) {
            if (i === current) return;
            var axis = sign * ((horizontal ? to.x : to.y) - (horizontal ? from.x : from.y));
            if (axis <= 1) return;
            // Prefer controls whose rectangles overlap in the orthogonal direction.
            var side = Math.abs((horizontal ? to.y : to.x) - (horizontal ? from.y : from.x));
            var half = (horizontal ? from.height + to.height : from.width + to.width) / 2;
            var outside = Math.max(0, side - half);
            var score = axis + side * 0.35 + outside * 4;
            if (score < bestScore) { bestScore = score; best = i; }
        });
        return best;
    }

    return { resolveInput: resolveInput, tileInfo: tileInfo, directionalIndex: directionalIndex };
}));
