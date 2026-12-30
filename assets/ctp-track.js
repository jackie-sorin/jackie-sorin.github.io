(function () {
  try {
    if (window.__ctpRedirecting) return;
    if (location.protocol !== "http:" && location.protocol !== "https:") return;
    var host = location.hostname;
    var params = new URLSearchParams(location.search);
    if ((host === "127.0.0.1" || host === "localhost") && params.get("track_test") !== "1") {
      return;
    }
    var ua = navigator.userAgent || "";
    if (/bot|crawl|spider|slurp|bingpreview|facebookexternalhit|whatsapp|twitterbot|linkedinbot|telegrambot|headless|lighthouse|preview|google/i.test(ua)) {
      return;
    }

    var path = location.pathname || "/";
    if (path === "/index.html") path = "/";
    else if (path === "/en" || path === "/en/index.html") path = "/en/";

    var docLang = (document.documentElement.getAttribute("lang") || "").toLowerCase();
    var lang = docLang === "en" || path === "/en/" || /-en\.html$/.test(path) ? "en" : "he";
    var baseApi = "https://votes.crimson-thread.workers.dev";

    var rawRef = "";
    try {
      var savedRef = sessionStorage.getItem("ctp_ref");
      if (savedRef) {
        rawRef = savedRef;
        sessionStorage.removeItem("ctp_ref");
      }
    } catch (e) {}
    if (!rawRef) rawRef = document.referrer || "";

    var refHost = "";
    if (rawRef) {
      try {
        refHost = new URL(rawRef).hostname || "";
      } catch (e) {
        refHost = "";
      }
    }

    var payload = JSON.stringify({
      path: path,
      lang: lang,
      ref: refHost
    });

    function send(endpoint, jsonBody) {
      if (navigator.sendBeacon) {
        var blob = new Blob([jsonBody], { type: "text/plain;charset=UTF-8" });
        if (navigator.sendBeacon(endpoint, blob)) return;
      }
      fetch(endpoint, {
        method: "POST",
        headers: { "Content-Type": "text/plain;charset=UTF-8" },
        body: jsonBody,
        keepalive: true
      }).catch(function () {});
    }

    send(baseApi + "/hit", payload);

    document.addEventListener("click", function (e) {
      try {
        var a = e.target && e.target.closest ? e.target.closest("a[href]") : null;
        if (!a) return;
        var parsed;
        try {
          parsed = new URL(a.href, location.href);
        } catch (err) {
          return;
        }
        var h = (parsed.hostname || "").toLowerCase();
        var store = "";
        if (h === "gumroad.com" || h.endsWith(".gumroad.com")) {
          store = "gumroad";
        } else if (/(^|\.)amazon\.[a-z.]+$/.test(h)) {
          store = "amazon";
        } else if (h === "e-vrit.co.il" || h.endsWith(".e-vrit.co.il")) {
          store = "evrit";
        } else {
          return;
        }

        var book = "";
        var mSlug = parsed.pathname.match(/\/l\/([a-z0-9\-]+)/i);
        var mAsin = parsed.pathname.match(/\/dp\/([A-Z0-9]{10})/i);
        var mEvritProd = parsed.pathname.match(/\/product\/(\d+)/i);
        var mEvritPub = parsed.pathname.match(/\/publisher\/(\d+)/i);
        if (mSlug) book = mSlug[1].toLowerCase().slice(0, 48);
        else if (mAsin) book = mAsin[1].toLowerCase();
        else if (mEvritProd) book = "evrit-" + mEvritProd[1];
        else if (mEvritPub) book = "evrit-publisher";
        else {
          var card = a.closest("[id^='book-']");
          if (card && card.id) book = card.id.toLowerCase().slice(0, 48);
          else book = (path.split("/").pop() || "home").replace(/\.html$/i, "").toLowerCase().slice(0, 48);
        }

        send(baseApi + "/click", JSON.stringify({ path: path, store: store, book: book }));
      } catch (err) {}
    });
  } catch (e) {}
})();
