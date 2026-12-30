/* Crimson Thread Press: shared reading progress bar & subtle share actions for sample pages */
(function () {
  "use strict";

  var isHe = (document.documentElement.getAttribute("lang") || "").toLowerCase().startsWith("he");

  function injectStyle() {
    if (document.getElementById("ctpSampleUxStyle")) return;
    var style = document.createElement("style");
    style.id = "ctpSampleUxStyle";
    style.textContent =
      ".ctp-progress-track{position:fixed;top:0;left:0;right:0;height:3px;z-index:999;pointer-events:none;background:transparent;}" +
      ".ctp-progress-fill{height:100%;width:0%;background:linear-gradient(90deg,#AE1E2E,#D5B77E);transition:width 0.08s linear;}" +
      ".ctp-share-row{display:flex;justify-content:center;align-items:center;gap:10px;flex-wrap:wrap;margin-top:14px;padding-top:14px;border-top:1px solid rgba(213,183,126,0.24);}" +
      ".ctp-share-btn{display:inline-flex;align-items:center;gap:6px;padding:7px 14px;border-radius:7px;font-family:inherit;font-size:13px;font-weight:600;text-decoration:none;cursor:pointer;border:1px solid rgba(158,123,66,0.38);background:transparent;color:var(--acc,#AE1E2E);transition:opacity 0.15s ease,transform 0.15s ease;}" +
      ".ctp-share-btn:hover{opacity:0.86;transform:translateY(-1px);}" +
      ".ctp-char-guide,details.char-guide{background:var(--card,var(--surface,rgba(255,255,255,0.03)));border:1px solid var(--border,rgba(158,123,66,0.30));border-radius:10px;padding:12px 18px;margin:16px 0 18px;}" +
      "details.char-guide>summary{cursor:pointer;font-weight:700;font-size:14.5px;color:var(--acc,#AE1E2E);list-style:none;display:flex;align-items:center;justify-content:space-between;gap:8px;}" +
      "details.char-guide>summary::-webkit-details-marker{display:none;}" +
      "details.char-guide>summary::after{content:'\\25BE';font-size:13px;opacity:0.75;transition:transform 0.18s ease;}" +
      "details.char-guide[open]>summary::after{transform:rotate(180deg);}" +
      ".char-guide-note{font-size:12.5px;color:var(--muted,#6a5849);margin:6px 0 10px;}" +
      ".char-guide-list{margin:0;padding:0;list-style:none;display:grid;grid-template-columns:repeat(auto-fit,minmax(220px,1fr));gap:8px 16px;}" +
      ".char-guide-list li{font-size:13.8px;line-height:1.5;padding:7px 10px;border-radius:7px;background:rgba(158,123,66,0.06);border:1px solid rgba(158,123,66,0.16);}" +
      ".char-guide-list strong{color:var(--ink,inherit);display:block;font-size:14px;margin-bottom:2px;}" +
      ".char-guide-list span{color:var(--muted,#6a5849);font-size:13px;}";
    document.head.appendChild(style);
  }

  function initProgressBar() {
    if (document.getElementById("progressBar")) return;
    var track = document.createElement("div");
    track.className = "ctp-progress-track";
    track.setAttribute("aria-hidden", "true");
    var fill = document.createElement("div");
    fill.className = "ctp-progress-fill";
    track.appendChild(fill);
    document.body.appendChild(track);

    var ticking = false;
    function update() {
      ticking = false;
      var max = document.documentElement.scrollHeight - window.innerHeight;
      var pct = max > 0 ? Math.min(100, Math.max(0, (window.scrollY / max) * 100)) : 0;
      fill.style.width = pct.toFixed(1) + "%";
    }
    window.addEventListener(
      "scroll",
      function () {
        if (!ticking) {
          ticking = true;
          window.requestAnimationFrame(update);
        }
      },
      { passive: true }
    );
    update();
  }

  function initShareRow() {
    var cta = document.querySelector(".cta-card");
    if (!cta || cta.querySelector(".ctp-share-row")) return;

    var title = (document.title || "").split("|")[0].trim();
    var shareUrl = window.location.href.split("#")[0];
    var waText = (isHe ? "שווה קריאה: " : "Worth reading: ") + title + "\n" + shareUrl;

    var row = document.createElement("div");
    row.className = "ctp-share-row";

    var wa = document.createElement("a");
    wa.className = "ctp-share-btn";
    wa.href = "https://wa.me/?text=" + encodeURIComponent(waText);
    wa.target = "_blank";
    wa.rel = "noopener";
    wa.textContent = isHe ? "שיתוף בוואטסאפ" : "Share on WhatsApp";

    var copyBtn = document.createElement("button");
    copyBtn.type = "button";
    copyBtn.className = "ctp-share-btn";
    var baseLabel = isHe ? "העתקת קישור לקריאה" : "Copy Sample Link";
    var doneLabel = isHe ? "הקישור הועתק ✓" : "Link Copied ✓";
    copyBtn.textContent = baseLabel;
    copyBtn.addEventListener("click", function () {
      var finish = function () {
        copyBtn.textContent = doneLabel;
        window.setTimeout(function () {
          copyBtn.textContent = baseLabel;
        }, 2400);
      };
      function fallbackCopy(val) {
        var ta = document.createElement("textarea");
        ta.value = val;
        ta.setAttribute("readonly", "");
        ta.style.position = "fixed";
        ta.style.opacity = "0";
        document.body.appendChild(ta);
        ta.select();
        var ok = false;
        try {
          ok = Boolean(document.execCommand("copy"));
        } catch (_) {
          ok = false;
        }
        document.body.removeChild(ta);
        return ok;
      }
      function showManualField() {
        if (row.querySelector(".ctp-manual-copy")) return;
        var inp = document.createElement("input");
        inp.type = "text";
        inp.readOnly = true;
        inp.value = shareUrl;
        inp.className = "ctp-manual-copy";
        inp.setAttribute("aria-label", isHe ? "קישור להעתקה ידנית" : "Link to copy manually");
        inp.style.cssText = "width:100%;max-width:420px;margin-top:8px;padding:7px 10px;border-radius:6px;border:1px solid rgba(158,123,66,0.45);font-size:13px;direction:ltr;text-align:left;background:transparent;color:inherit;";
        row.appendChild(inp);
        inp.focus();
        inp.select();
        copyBtn.textContent = isHe ? "העתיקו את הקישור למטה" : "Copy link below";
      }
      if (navigator.clipboard && navigator.clipboard.writeText) {
        navigator.clipboard.writeText(shareUrl).then(finish).catch(function () {
          if (fallbackCopy(shareUrl)) finish();
          else showManualField();
        });
      } else if (fallbackCopy(shareUrl)) {
        finish();
      } else {
        showManualField();
      }
    });

    row.appendChild(wa);
    row.appendChild(copyBtn);
    cta.appendChild(row);
  }

  function boot() {
    injectStyle();
    initProgressBar();
    initShareRow();
  }

  if (document.readyState === "loading") {
    document.addEventListener("DOMContentLoaded", boot);
  } else {
    boot();
  }
})();
