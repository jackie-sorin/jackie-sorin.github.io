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
    if (/bot|crawl|spider|slurp|bingpreview|facebookexternalhit|whatsapp|twitterbot|linkedinbot|telegrambot|headless|lighthouse|preview/i.test(ua)) {
      return;
    }

    var path = location.pathname || "/";
    if (path === "/index.html") path = "/";
    else if (path === "/en" || path === "/en/index.html") path = "/en/";

    var docLang = (document.documentElement.getAttribute("lang") || "").toLowerCase();
    var lang = docLang === "en" || path === "/en/" || /-en\.html$/.test(path) ? "en" : "he";
    var endpoint = "https://votes.crimson-thread.workers.dev/hit";
    var payload = JSON.stringify({
      path: path,
      lang: lang,
      ref: document.referrer || ""
    });

    if (navigator.sendBeacon) {
      var blob = new Blob([payload], { type: "text/plain;charset=UTF-8" });
      if (navigator.sendBeacon(endpoint, blob)) return;
    }
    fetch(endpoint, {
      method: "POST",
      headers: { "Content-Type": "text/plain;charset=UTF-8" },
      body: payload,
      keepalive: true
    }).catch(function () {});
  } catch (e) {}
})();
