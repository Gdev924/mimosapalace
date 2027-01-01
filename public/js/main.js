/* ==========================================================================
   Hôtel Mimosa Palace — interactions
   ========================================================================== */
(function () {
  "use strict";

  var CONFIG = window.HOTEL_CONFIG || {};
  var T = window.I18N;
  var LANGS = ["fr", "ar", "en"];
  var RTL = { ar: true };
  var status = {};
  var currentLang = "fr";

  var $ = function (s, c) { return (c || document).querySelector(s); };
  var $$ = function (s, c) { return Array.prototype.slice.call((c || document).querySelectorAll(s)); };

  /* ---------- Langue ---------- */
  function detectLang() {
    var saved = null;
    try { saved = localStorage.getItem("mp-lang"); } catch (e) {}
    if (saved && T[saved]) return saved;
    var nav = (navigator.language || "fr").slice(0, 2).toLowerCase();
    return T[nav] ? nav : "fr";
  }

  function t(key) {
    var pack = T[currentLang] || T.fr;
    return Object.prototype.hasOwnProperty.call(pack, key) ? pack[key] : (T.fr[key] || key);
  }

  function applyLang(lang) {
    if (!T[lang]) lang = "fr";
    currentLang = lang;
    var html = document.documentElement;
    html.lang = lang;
    html.dir = RTL[lang] ? "rtl" : "ltr";
    try { localStorage.setItem("mp-lang", lang); } catch (e) {}

    $$("[data-i18n]").forEach(function (el) {
      var key = el.getAttribute("data-i18n");
      if (!Object.prototype.hasOwnProperty.call(T[lang], key)) return;
      el.textContent = T[lang][key];
    });

    if (T[lang].metaTitle) document.title = T[lang].metaTitle;
    var md = $('meta[name="description"]');
    if (md && T[lang].metaDesc) md.setAttribute("content", T[lang].metaDesc);
    $('meta[property="og:title"]') && $('meta[property="og:title"]').setAttribute("content", T[lang].metaTitle || "");

    $$(".lang button").forEach(function (b) {
      var on = b.getAttribute("data-lang") === lang;
      b.classList.toggle("is-active", on);
      b.setAttribute("aria-pressed", on ? "true" : "false");
    });

    updateReservationChannels();
  }

  $$(".lang button").forEach(function (b) {
    b.addEventListener("click", function () { applyLang(b.getAttribute("data-lang")); });
  });

  /* ---------- En-tête ---------- */
  var header = $("#header");
  function onScroll() {
    header.classList.toggle("is-solid", window.scrollY > 40);
  }
  window.addEventListener("scroll", onScroll, { passive: true });
  onScroll();

  /* ---------- Menu mobile ---------- */
  var burger = $("#burger");
  var nav = $("#nav");
  function closeNav() {
    nav.classList.remove("is-open");
    burger.setAttribute("aria-expanded", "false");
  }
  burger.addEventListener("click", function () {
    var open = nav.classList.toggle("is-open");
    burger.setAttribute("aria-expanded", open ? "true" : "false");
  });
  $$("#nav a").forEach(function (a) { a.addEventListener("click", closeNav); });
  document.addEventListener("keydown", function (e) { if (e.key === "Escape") closeNav(); });

  /* ---------- Galerie / lightbox ---------- */
  var items = $$(".g-item");
  var lb = $("#lightbox"), lbImg = $("#lbImg"), lbCap = $("#lbCap");
  var lbIndex = 0, lastFocus = null;

  function showLb(i) {
    lbIndex = (i + items.length) % items.length;
    var btn = items[lbIndex];
    var img = btn.querySelector("img");
    lbImg.src = btn.getAttribute("data-full") || img.src;
    lbImg.alt = img.alt;
    lbCap.textContent = img.alt;
  }
  function openLb(i) {
    lastFocus = document.activeElement;
    showLb(i);
    lb.hidden = false;
    requestAnimationFrame(function () { lb.classList.add("is-open"); });
    $("#lbClose").focus();
    document.body.style.overflow = "hidden";
  }
  function closeLb() {
    lb.classList.remove("is-open");
    lb.hidden = true;
    document.body.style.overflow = "";
    if (lastFocus) lastFocus.focus();
  }
  items.forEach(function (btn, i) {
    btn.addEventListener("click", function () { openLb(i); });
  });
  $("#lbClose").addEventListener("click", closeLb);
  $("#lbPrev").addEventListener("click", function () { showLb(lbIndex - 1); });
  $("#lbNext").addEventListener("click", function () { showLb(lbIndex + 1); });
  lb.addEventListener("click", function (e) { if (e.target === lb) closeLb(); });
  document.addEventListener("keydown", function (e) {
    if (lb.hidden) return;
    if (e.key === "Escape") closeLb();
    if (e.key === "ArrowRight") showLb(lbIndex + 1);
    if (e.key === "ArrowLeft") showLb(lbIndex - 1);
  });

  /* ---------- Réservation ---------- */
  var form = $("#resForm");
  var errorEl = $("#resError");
  var noticeEl = $("#resUnavailable");
  var waBtn = $('[data-channel="whatsapp"]', form);
  var mailBtn = $('[data-channel="email"]', form);
  var actions = $(".res-actions", form);

  function updateReservationChannels() {
    var hasWa = !!CONFIG.whatsapp;
    var hasMail = !!CONFIG.email;
    if (waBtn) waBtn.hidden = !hasWa;
    if (mailBtn) mailBtn.hidden = !hasMail;
    if (!hasWa && !hasMail) {
      noticeEl.hidden = false;
      actions.hidden = true;
    } else {
      noticeEl.hidden = true;
      actions.hidden = false;
    }
  }

  function showError(key) {
    errorEl.textContent = t(key);
    errorEl.hidden = false;
  }
  function clearError() { errorEl.hidden = true; }

  function buildBody() {
    var d = new FormData(form);
    var guestsSel = $("#f-guests");
    var typeSel = $("#f-type");
    var guestsLabel = guestsSel.options[guestsSel.selectedIndex].textContent;
    var typeLabel = typeSel.options[typeSel.selectedIndex].textContent;
    var from = d.get("checkin") || "", to = d.get("checkout") || "";
    var dates = (from || to) ? (from || "?") + " → " + (to || "?") : "—";
    var lines = [t("wa.intro"), ""];
    lines.push(t("wa.name") + ": " + (d.get("name") || "").trim());
    lines.push(t("wa.phone") + ": " + (d.get("phone") || "").trim());
    lines.push(t("wa.dates") + ": " + dates);
    lines.push(t("wa.guests") + ": " + guestsLabel);
    lines.push(t("wa.type") + ": " + typeLabel);
    var msg = (d.get("message") || "").trim();
    if (msg) lines.push(t("wa.msg") + ": " + msg);
    return lines.join("\n");
  }

  function validate() {
    var name = $("#f-name").value.trim();
    var phone = $("#f-phone").value.trim();
    var from = $("#f-in").value, to = $("#f-out").value;
    $("#f-name").removeAttribute("aria-invalid");
    $("#f-phone").removeAttribute("aria-invalid");
    if (!name || !phone) {
      if (!name) $("#f-name").setAttribute("aria-invalid", "true");
      if (!phone) $("#f-phone").setAttribute("aria-invalid", "true");
      showError("res.errRequired");
      (!name ? $("#f-name") : $("#f-phone")).focus();
      return false;
    }
    if (!/^[+\d][\d\s().\-]{6,}$/.test(phone)) {
      $("#f-phone").setAttribute("aria-invalid", "true");
      showError("res.errPhone");
      $("#f-phone").focus();
      return false;
    }
    if (from && to && to <= from) {
      showError("res.errDates");
      $("#f-out").focus();
      return false;
    }
    clearError();
    return true;
  }

  form.addEventListener("submit", function (e) {
    e.preventDefault();
    var channel = e.submitter ? e.submitter.getAttribute("data-channel") : "whatsapp";
    if (!validate()) return;
    var body = buildBody();

    if (channel === "whatsapp") {
      if (!CONFIG.whatsapp) { showError("res.errChannel"); return; }
      var url = "https://wa.me/" + String(CONFIG.whatsapp).replace(/\D/g, "") + "?text=" + encodeURIComponent(body);
      window.open(url, "_blank", "noopener");
    } else {
      if (!CONFIG.email) { showError("res.errChannel"); return; }
      var mail = "mailto:" + CONFIG.email + "?subject=" + encodeURIComponent(t("mail.subject")) + "&body=" + encodeURIComponent(body);
      window.location.href = mail;
    }
    status.submitted = channel;
  });

  /* ---------- Téléchargement du site (ZIP construit dans le navigateur) ---------- */
  var CRC_TABLE = (function () {
    var t = new Uint32Array(256);
    for (var n = 0; n < 256; n++) {
      var c = n;
      for (var k = 0; k < 8; k++) c = (c & 1) ? (0xEDB88320 ^ (c >>> 1)) : (c >>> 1);
      t[n] = c >>> 0;
    }
    return t;
  })();

  function crc32(u8) {
    var c = 0xFFFFFFFF;
    for (var i = 0; i < u8.length; i++) c = CRC_TABLE[(c ^ u8[i]) & 0xFF] ^ (c >>> 8);
    return (c ^ 0xFFFFFFFF) >>> 0;
  }

  function b64ToU8(b64) {
    var bin = atob(b64), out = new Uint8Array(bin.length);
    for (var i = 0; i < bin.length; i++) out[i] = bin.charCodeAt(i);
    return out;
  }

  function strToU8(s) { return new TextEncoder().encode(s); }

  function buildZip(bundle) {
    var names = Object.keys(bundle);
    var chunks = [], central = [], offset = 0, cdSize = 0;

    function u16(n) { return [n & 255, (n >>> 8) & 255]; }
    function u32(n) { return [n & 255, (n >>> 8) & 255, (n >>> 16) & 255, (n >>> 24) & 255]; }

    names.forEach(function (name) {
      var nameBytes = strToU8(name);
      var data = b64ToU8(bundle[name]);
      var crc = crc32(data);
      var local = [].concat(
        u32(0x04034b50), u16(20), u16(0x0800), u16(0), u16(0), u16(0),
        u32(crc), u32(data.length), u32(data.length), u16(nameBytes.length), u16(0)
      );
      var localHead = new Uint8Array(local);
      chunks.push(localHead, nameBytes, data);

      var cd = [].concat(
        u32(0x02014b50), u16(20), u16(20), u16(0x0800), u16(0), u16(0), u16(0),
        u32(crc), u32(data.length), u32(data.length), u16(nameBytes.length),
        u16(0), u16(0), u16(0), u16(0), u32(0), u32(offset)
      );
      var cdHead = new Uint8Array(cd);
      central.push(cdHead, nameBytes);
      cdSize += cdHead.length + nameBytes.length;
      offset += localHead.length + nameBytes.length + data.length;
    });

    var eocd = new Uint8Array([].concat(
      u32(0x06054b50), u16(0), u16(0), u16(names.length), u16(names.length),
      u32(cdSize), u32(offset), u16(0)
    ));

    var total = offset + cdSize + eocd.length;
    var out = new Uint8Array(total), pos = 0;
    chunks.concat(central, [eocd]).forEach(function (part) {
      out.set(part, pos); pos += part.length;
    });
    return out;
  }

  function loadBundle(cb, fail) {
    if (window.__SITE_BUNDLE) return cb(window.__SITE_BUNDLE);
    var s = document.createElement("script");
    s.src = "download/bundle.js";
    s.onload = function () { cb(window.__SITE_BUNDLE || {}); };
    s.onerror = fail;
    document.head.appendChild(s);
  }

  var dlLink = $(".foot-dl-link");
  if (dlLink) {
    dlLink.addEventListener("click", function (e) {
      e.preventDefault();
      if (dlLink.dataset.busy) return;
      dlLink.dataset.busy = "1";
      var label = dlLink.getAttribute("data-i18n");
      var original = dlLink.textContent;
      dlLink.textContent = currentLang === "ar" ? "جارٍ التحضير…" : (currentLang === "en" ? "Preparing…" : "Préparation…");
      loadBundle(function (bundle) {
        try {
          var zip = buildZip(bundle);
          var blob = new Blob([zip], { type: "application/zip" });
          var url = URL.createObjectURL(blob);
          var a = document.createElement("a");
          a.href = url; a.download = "mimosa-palace-site.zip";
          document.body.appendChild(a); a.click(); a.remove();
          setTimeout(function () { URL.revokeObjectURL(url); }, 4000);
        } catch (err) {
          console.error(err);
        }
        dlLink.textContent = original;
        delete dlLink.dataset.busy;
      }, function () {
        var a = document.createElement("a");
        a.href = "download/mimosa-palace-site.zip"; a.download = "mimosa-palace-site.zip";
        a.click();
        dlLink.textContent = original;
        delete dlLink.dataset.busy;
      });
    });
  }

  /* ---------- Initialisation ---------- */
  var yearEl = $("#year");
  if (yearEl) yearEl.textContent = String(new Date().getFullYear());
  applyLang(detectLang());
})();
