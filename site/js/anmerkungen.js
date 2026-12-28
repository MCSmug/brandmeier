/* ==============================================================
   ANMERKUNGEN ZUM ENTWURF (nur in der Vorschau) – Werkstatt-Vorlage
   Erscheint nur auf der Vorschau-Adresse *.netlify.app, lokal und in einer Einzeldatei,
   nie auf der echten Domain. Vor dem Livegang kann die Datei samt
   <script src="js/anmerkungen.js"> in allen HTML-Dateien gelöscht werden.

   Ablauf für den Kunden:
   1. Oben in der blauen Leiste auf „Anmerkung“ tippen.
   2. Auf die Stelle tippen, um die es geht (oder „Allgemein“).
   3. Text schreiben, „Merken“. Beliebig viele sammeln, auch über
      mehrere Seiten (bleibt im Browser gespeichert).
   4. „Alle per WhatsApp senden“: Eine fertige Nachricht mit Seite,
      Abschnitt und Text geht an Christian.
   ============================================================== */
(function () {
  /* Sichtbar auf der Vorschau (*.netlify.app), lokal und in einer geöffneten
     Einzeldatei (file:). Mit data-immer am Script-Tag auch auf anderen Adressen. */
  var host = location.hostname;
  var immer = document.currentScript && document.currentScript.hasAttribute("data-immer");
  if (!immer && location.protocol !== "file:" && !/netlify\.app$/.test(host) && host !== "localhost" && host !== "127.0.0.1") return;

  var WHATSAPP = "4917697757275";          /* Christian, Seitz Webdesign */
  var SPEICHER = "anmerkungen-" + (location.hostname.split(".")[0] || document.title);

  /* ---------- gespeicherte Anmerkungen ---------- */
  function laden() {
    try { return JSON.parse(localStorage.getItem(SPEICHER)) || []; } catch (e) { return []; }
  }
  function sichern(liste) {
    try { localStorage.setItem(SPEICHER, JSON.stringify(liste)); } catch (e) { /* privat: dann nur bis zum Neuladen */ }
  }
  var liste = laden();

  /* ---------- Aussehen (eigener Block, damit style.css sauber bleibt) ---------- */
  /* ---------- Aussehen: eigene Datei css/anmerkungen.css
     (eine strenge Sicherheitsregel CSP erlaubt kein CSS aus dem Skript) ---------- */
  var css = document.createElement("link");
  css.rel = "stylesheet";
  css.href = (document.currentScript && document.currentScript.dataset.css) || "css/anmerkungen.css";
  document.head.appendChild(css);

  /* ---------- Knopf in der Entwurfsleiste ---------- */
  var knopf = document.createElement("button");
  knopf.type = "button";
  knopf.className = "anm-knopf";
  /* Brandmeier: Der Knopf sitzt in der Entwurfsleiste oben statt schwebend unten rechts.
     So verdeckt er weder die Anrufleiste noch ein anderes Klickziel. */
  (document.querySelector(".sw-banner") || document.body).appendChild(knopf);
  function knopfText() {
    knopf.innerHTML = "Anmerkung" + (liste.length ? " <b>" + liste.length + "</b>" : "");
    knopf.setAttribute("aria-label", "Anmerkung zum Entwurf schreiben" + (liste.length ? ", " + liste.length + " gesammelt" : ""));
  }
  knopfText();

  var hinweis = null, panel = null, ziel = null;

  /* ---------- Schritt 1: Stelle antippen ---------- */
  function waehlenStarten() {
    schliessen();
    knopf.hidden = true;
    hinweis = document.createElement("div");
    hinweis.className = "anm-hinweis";
    hinweis.setAttribute("role", "status");
    hinweis.innerHTML = "<span>Tippen Sie auf die Stelle, um die es geht.</span><span><button type='button' data-a='allgemein'>Allgemein</button> <button type='button' data-a='abbruch'>Abbrechen</button></span>";
    document.body.appendChild(hinweis);
    hinweis.addEventListener("click", function (e) {
      var a = e.target.getAttribute("data-a");
      if (a === "allgemein") { waehlenEnde(); formular(null); }
      if (a === "abbruch") { waehlenEnde(); knopf.hidden = false; }
    });
    document.documentElement.classList.add("anm-waehlen");
    document.addEventListener("click", angetippt, true);
  }
  function waehlenEnde() {
    document.removeEventListener("click", angetippt, true);
    document.documentElement.classList.remove("anm-waehlen");
    if (hinweis) { hinweis.remove(); hinweis = null; }
  }
  function angetippt(e) {
    if (hinweis && hinweis.contains(e.target)) return;
    e.preventDefault();
    e.stopPropagation();          /* Links und Schalter lösen dabei nicht aus */
    waehlenEnde();
    formular(e.target);
  }

  /* Beschreibt die Stelle: Seite, Abschnitts-Überschrift, angetippter Text */
  function stelleBeschreiben(el) {
    var seite = (document.querySelector("h1") || {}).innerText || document.title;
    seite = seite.replace(/\s+/g, " ").trim();
    if (!el) return { seite: seite, abschnitt: "Allgemein", text: "" };
    var sec = el.closest("section, header, footer, nav") || document.body;
    var h = sec.querySelector("h1, h2, h3");
    var abschnitt = h ? h.innerText.replace(/\s+/g, " ").trim() : (sec.tagName === "FOOTER" ? "Fußzeile" : sec.tagName === "HEADER" ? "Kopfzeile" : "");
    var text = (el.innerText || el.getAttribute("aria-label") || el.getAttribute("alt") || "").replace(/\u00ad/g, "").replace(/\s+/g, " ").trim();
    if (text.length > 70) text = text.slice(0, 70) + " …";
    return { seite: seite, abschnitt: abschnitt, text: text };
  }

  /* ---------- Schritt 2: Text schreiben und merken ---------- */
  function formular(el) {
    if (ziel) ziel.classList.remove("anm-ziel");
    ziel = el && el !== document.body ? el : null;
    if (ziel) ziel.classList.add("anm-ziel");
    var s = stelleBeschreiben(ziel);
    panel = document.createElement("div");
    panel.className = "anm-panel";
    panel.setAttribute("data-lenis-prevent", "");
    panel.setAttribute("role", "dialog");
    panel.setAttribute("aria-label", "Anmerkung schreiben");
    panel.innerHTML =
      "<h2>Ihre Anmerkung</h2>" +
      "<p class='anm-stelle'><strong>Stelle:</strong> " + esc(s.abschnitt || s.seite) + (s.text ? "<br>„" + esc(s.text) + "“" : "") + "</p>" +
      "<label for='anm-text' class='sr-only'>Anmerkung</label>" +
      "<textarea id='anm-text' placeholder='Was soll anders sein?'></textarea>" +
      "<div class='anm-reihe'><button type='button' class='anm-haupt' data-a='merken'>Merken</button><button type='button' data-a='abbruch'>Abbrechen</button></div>" +
      listeHtml();
    document.body.appendChild(panel);
    panel.querySelector("textarea").focus();
    panel.addEventListener("click", function (e) {
      var a = e.target.getAttribute("data-a");
      if (a === "abbruch") { schliessen(); }
      if (a === "merken") {
        var t = panel.querySelector("textarea").value.trim();
        if (!t) { panel.querySelector("textarea").focus(); return; }
        liste.push({ seite: s.seite, abschnitt: s.abschnitt, text: s.text, anmerkung: t, pfad: location.pathname });
        sichern(liste); knopfText(); schliessen(); uebersicht();
      }
    });
  }

  /* ---------- Schritt 3: Übersicht und senden ---------- */
  function uebersicht() {
    schliessen();
    knopf.hidden = true;
    panel = document.createElement("div");
    panel.className = "anm-panel";
    panel.setAttribute("data-lenis-prevent", "");
    panel.setAttribute("role", "dialog");
    panel.setAttribute("aria-label", "Gesammelte Anmerkungen");
    panel.innerHTML =
      "<h2>Anmerkungen (" + liste.length + ")</h2>" +
      (liste.length ? "<p>Sie können weitere sammeln, auch auf den anderen Seiten. Zum Schluss alle zusammen schicken.</p>" : "<p>Noch keine Anmerkung gesammelt.</p>") +
      listeHtml() +
      "<div class='anm-reihe'>" +
        "<button type='button' data-a='neu'>Neue Anmerkung</button>" +
        (liste.length ? "<button type='button' class='anm-haupt' data-a='senden'>Alle per WhatsApp senden</button>" : "") +
        "<button type='button' data-a='zu'>Schließen</button>" +
      "</div>";
    document.body.appendChild(panel);
    (panel.querySelector(".anm-haupt") || panel.querySelector("button")).focus();
    panel.addEventListener("click", function (e) {
      var a = e.target.getAttribute("data-a");
      if (a === "neu") waehlenStarten();
      if (a === "zu") schliessen();
      if (a === "senden") senden();
      if (a === "loeschen") {
        liste.splice(+e.target.getAttribute("data-i"), 1);
        sichern(liste); knopfText(); uebersicht();
      }
    });
  }

  function listeHtml() {
    if (!liste.length) return "";
    return "<ul class='anm-liste'>" + liste.map(function (n, i) {
      return "<li><span><strong>" + esc(n.abschnitt || n.seite) + ":</strong> " + esc(n.anmerkung) + "</span><button type='button' data-a='loeschen' data-i='" + i + "'>löschen</button></li>";
    }).join("") + "</ul>";
  }

  function senden() {
    var zeilen = ["Hallo Christian, meine Anmerkungen zur neuen Website:", ""];
    liste.forEach(function (n, i) {
      zeilen.push((i + 1) + ". " + n.seite + (n.abschnitt && n.abschnitt !== n.seite ? " > " + n.abschnitt : ""));
      if (n.text) zeilen.push("   Stelle: „" + n.text + "“");
      zeilen.push("   " + n.anmerkung, "");
    });
    window.open("https://wa.me/" + WHATSAPP + "?text=" + encodeURIComponent(zeilen.join("\n")), "_blank", "noopener");
    /* Nach dem Senden leeren, damit nichts doppelt kommt */
    liste = []; sichern(liste); knopfText(); schliessen();
  }

  function schliessen() {
    if (panel) { panel.remove(); panel = null; }
    if (ziel) { ziel.classList.remove("anm-ziel"); ziel = null; }
    knopf.hidden = false;
  }

  function esc(t) {
    return String(t).replace(/[&<>"']/g, function (c) { return { "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" }[c]; });
  }

  knopf.addEventListener("click", function () { liste.length ? uebersicht() : waehlenStarten(); });
  document.addEventListener("keydown", function (e) {
    if (e.key !== "Escape") return;
    if (hinweis) { waehlenEnde(); knopf.hidden = false; }
    else if (panel) { schliessen(); knopf.focus(); }
  });
})();
