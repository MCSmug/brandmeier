/* Gartenbau Brandmeier · kleine Helfer für die Seite.
   Hier muss normalerweise nichts angepasst werden, außer der WhatsApp-Nummer.
   1. Höhe von Entwurfsbalken und Kopfzeile messen (Sprungziele, Fokus)
   2. Menü auf dem Handy
   3. Ankreuzen im Formular, WhatsApp-Text folgt den Haken
   4. Bodenschnitt: Schicht zum Schritt in der Bildschirmmitte hervorheben
   4b. Anrufleiste am Handy: erst zeigen, wenn die Knöpfe im Einstieg weg sind
   5. Google-Bewertungen (nur mit Place-ID, Laden erst nach Klick)
   6. Anfrageformular: Prüfung, Versand an data-endpoint oder E-Mail-Programm */
(function () {
  "use strict";

  var WHATSAPP_NUMMER = "4915773604385"; /* Kontaktdaten-Fundstelle 9 */

  /* ---------- 1. Höhen messen ---------- */
  var wurzel = document.documentElement;
  var balken = document.querySelector(".sw-banner");
  var kopf = document.querySelector(".kopfzeile");
  function hoehenMessen() {
    // The draft banner only sticks on larger screens (see .sw-banner in style.css)
    var b = balken && getComputedStyle(balken).position === "sticky" ? balken.offsetHeight : 0;
    wurzel.style.setProperty("--balken", b + "px");
    wurzel.style.setProperty("--oben", b + (kopf ? kopf.offsetHeight : 0) + "px");
  }
  hoehenMessen();
  window.addEventListener("resize", hoehenMessen);
  // anmerkungen.js adds its button to the banner later, which can change its height
  if (balken && "ResizeObserver" in window) new ResizeObserver(hoehenMessen).observe(balken);

  /* ---------- 2. Menü ---------- */
  var menueKnopf = document.querySelector(".menue-knopf");
  var navi = document.getElementById("navi");
  if (menueKnopf && navi) {
    var schliessen = function () {
      navi.classList.remove("offen");
      menueKnopf.setAttribute("aria-expanded", "false");
    };
    menueKnopf.addEventListener("click", function () {
      var offen = navi.classList.toggle("offen");
      menueKnopf.setAttribute("aria-expanded", offen ? "true" : "false");
    });
    navi.addEventListener("click", function (e) { if (e.target.closest("a")) schliessen(); });
    document.addEventListener("keydown", function (e) {
      if (e.key === "Escape" && navi.classList.contains("offen")) { schliessen(); menueKnopf.focus(); }
    });
  }

  /* ---------- 3. Ankreuzen ---------- */
  var kaestchen = Array.prototype.slice.call(document.querySelectorAll("input[data-leistung]"));

  function angekreuzt() {
    var liste = [];
    kaestchen.forEach(function (k) {
      if (k.checked && liste.indexOf(k.dataset.leistung) === -1) liste.push(k.dataset.leistung);
    });
    return liste;
  }

  function whatsappLinks() {
    var liste = angekreuzt();
    var text = "Hallo Herr Brandmeier, ich interessiere mich für" +
      (liste.length ? ": " + liste.join(", ") + "." : " eine Arbeit an Garten, Terrasse oder Einfahrt.");
    var url = "https://wa.me/" + WHATSAPP_NUMMER + "?text=" + encodeURIComponent(text);
    document.querySelectorAll("[data-whatsapp]").forEach(function (a) { a.href = url; });
  }

  kaestchen.forEach(function (k) { k.addEventListener("change", whatsappLinks); });
  whatsappLinks();

  document.querySelectorAll("[data-ankreuzen]").forEach(function (a) {
    a.addEventListener("click", function () {
      kaestchen.forEach(function (k) { if (k.dataset.leistung === a.dataset.ankreuzen) k.checked = true; });
      whatsappLinks();
    });
  });

  /* ---------- 4. Bodenschnitt ---------- */
  var aufbau = document.getElementById("aufbau");
  if (aufbau && "IntersectionObserver" in window) {
    var schritte = Array.prototype.slice.call(aufbau.querySelectorAll(".aufbau__schritte li"));
    var teile = Array.prototype.slice.call(aufbau.querySelectorAll(".schicht, .grube, .marke"));
    var sichtbar = [];
    var zeigen = function () {
      // Without a step in the middle of the screen the finished terrace stays fully visible
      var nr = sichtbar.length ? Math.max.apply(null, sichtbar) : -1;
      aufbau.classList.toggle("hat-aktiv", nr >= 0);
      schritte.forEach(function (li) { li.classList.toggle("aktiv", +li.dataset.schritt === nr); });
      // A layer can belong to several steps ("4 5": slabs stay lit while the joints are shown)
      teile.forEach(function (g) { g.classList.toggle("an", g.dataset.schritt.split(" ").indexOf(String(nr)) !== -1); });
    };
    var beobachter = new IntersectionObserver(function (eintraege) {
      eintraege.forEach(function (e) {
        var nr = +e.target.dataset.schritt;
        var i = sichtbar.indexOf(nr);
        if (e.isIntersecting && i === -1) sichtbar.push(nr);
        if (!e.isIntersecting && i !== -1) sichtbar.splice(i, 1);
      });
      zeigen();
    }, { rootMargin: "-45% 0px -45% 0px" });
    schritte.forEach(function (li) { beobachter.observe(li); });
  }

  /* ---------- 4b. Anrufleiste ---------- */
  var leiste = document.querySelector(".anrufleiste");
  var einstiegKnoepfe = document.querySelector(".einstieg .knopf-reihe");
  if (leiste) {
    if (einstiegKnoepfe && "IntersectionObserver" in window) {
      // Only toggles visibility, so nothing moves and the hidden links cannot be focused
      new IntersectionObserver(function (eintraege) {
        leiste.classList.toggle("an", !eintraege[eintraege.length - 1].isIntersecting);
      }, { rootMargin: "-64px 0px 0px 0px" }).observe(einstiegKnoepfe);
    } else {
      leiste.classList.add("an");
    }
  }

  /* ---------- 5. Google-Bewertungen ---------- */
  var bew = document.getElementById("bewertungen");
  var placeId = bew ? (bew.dataset.placeId || "").trim() : "";
  if (bew && placeId) {
    var apiKey = (bew.dataset.apiKey || "").trim();
    bew.hidden = false;
    bew.querySelectorAll(".google-profil").forEach(function (a) { a.href = "https://www.google.com/maps/place/?q=place_id:" + encodeURIComponent(placeId); });
    bew.querySelectorAll(".google-bewerten").forEach(function (a) { a.href = "https://search.google.com/local/writereview?placeid=" + encodeURIComponent(placeId); });

    var laden = bew.querySelector(".bewertungen-laden");
    if (laden && apiKey) {
      laden.hidden = false;
      var ladeKnopf = laden.querySelector("button");
      var ladeStatus = laden.querySelector(".bewertungen-status");
      var karten = bew.querySelector(".bewertungs-karten");
      var esc = function (t) { var d = document.createElement("div"); d.textContent = t || ""; return d.innerHTML; };
      var sterne = function (n) {
        n = Math.max(1, Math.min(5, Math.round(n || 5)));
        var s = '<span class="sterne" role="img" aria-label="' + n + ' von 5 Sternen">';
        for (var i = 0; i < 5; i++) s += '<svg aria-hidden="true" class="' + (i < n ? "an" : "aus") + '"><use href="#i-stern"/></svg>';
        return s + "</span>";
      };
      ladeKnopf.addEventListener("click", function () {
        ladeKnopf.disabled = true;
        ladeStatus.textContent = "Bewertungen werden geladen …";
        fetch("https://places.googleapis.com/v1/places/" + encodeURIComponent(placeId) + "?languageCode=de", {
          headers: { "X-Goog-Api-Key": apiKey, "X-Goog-FieldMask": "rating,userRatingCount,reviews,googleMapsUri" }
        })
          .then(function (r) { if (!r.ok) throw new Error("HTTP " + r.status); return r.json(); })
          .then(function (d) {
            if (d.googleMapsUri) bew.querySelectorAll(".google-profil").forEach(function (a) { a.href = d.googleMapsUri; });
            var html = "";
            if (d.rating) {
              html += '<div class="bewertung"><p>Gesamt auf Google: ' + d.rating.toFixed(1).replace(".", ",") + " von 5" +
                (d.userRatingCount ? " · " + d.userRatingCount + " Bewertungen" : "") + "</p>" + sterne(d.rating) + "</div>";
            }
            (d.reviews || []).forEach(function (r) {
              if (!r.text || !r.text.text) return;
              var name = r.authorAttribution && r.authorAttribution.displayName ? r.authorAttribution.displayName : "Google-Nutzer";
              html += '<article class="bewertung">' + sterne(r.rating) + "<blockquote>" + esc(r.text.text) + "</blockquote><footer>" +
                esc(name) + (r.relativePublishTimeDescription ? " · " + esc(r.relativePublishTimeDescription) : "") + " · Google</footer></article>";
            });
            karten.innerHTML = html;
            laden.hidden = true;
          })
          .catch(function () {
            ladeKnopf.disabled = false;
            ladeStatus.textContent = "Die Bewertungen ließen sich gerade nicht laden. Sie finden sie direkt auf Google.";
          });
      });
    }
  }

  /* ---------- 6. Anfrageformular ---------- */
  var form = document.getElementById("inquiry-form");
  if (!form) return;

  var wrap = document.getElementById("form-wrap");
  var statusEl = document.getElementById("form-status");
  var successEl = document.getElementById("form-success");
  var submitBtn = form.querySelector('button[type="submit"]');
  var submitLabel = submitBtn.querySelector(".btn-label") || submitBtn;
  var idleLabel = submitLabel.textContent;
  var emailPattern = /^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/;
  var required = Array.prototype.slice.call(form.querySelectorAll("[required]"));
  var telefon = form.elements.telefon;
  var email = form.elements.email;

  function fieldValid(input) {
    if (input.type === "checkbox") return input.checked;
    return input.value.trim() !== "";
  }

  function markieren(input, fehler, fehlerId) {
    var field = input.closest(".field");
    if (field) field.classList.toggle("has-error", fehler);
    input.setAttribute("aria-invalid", String(fehler));
    var ids = [];
    if (input === telefon || input === email) ids.push("kontaktweg-hinweis");
    if (fehler && fehlerId) ids.push(fehlerId);
    if (ids.length) input.setAttribute("aria-describedby", ids.join(" "));
    else input.removeAttribute("aria-describedby");
  }

  // Error lines only appear or disappear on submit. In between the line keeps its
  // space, otherwise the submit button would move away under the pointer.
  function meldung(id, fehler, beimSenden) {
    var zeile = document.getElementById(id);
    if (beimSenden) zeile.classList.toggle("platz", fehler);
    var zeigen = fehler && zeile.classList.contains("platz");
    zeile.classList.toggle("zeigen", zeigen);
    return zeigen;
  }

  function pruefeFeld(input, beimSenden) {
    var ok = fieldValid(input);
    markieren(input, meldung(input.id + "-error", !ok, beimSenden), input.id + "-error");
    return ok;
  }

  // Telefon oder E-Mail: eins von beiden reicht, eine eingetragene E-Mail muss gültig sein
  function pruefeKontaktweg(beimSenden) {
    var tel = telefon.value.trim(), mail = email.value.trim();
    var keins = !tel && !mail;
    var mailFalsch = mail !== "" && !emailPattern.test(mail);
    var zeigeKeins = meldung("kontaktweg-error", keins, beimSenden);
    var zeigeMail = meldung("email-error", mailFalsch, beimSenden);
    markieren(telefon, zeigeKeins, "kontaktweg-error");
    markieren(email, zeigeKeins || zeigeMail, zeigeKeins ? "kontaktweg-error" : "email-error");
    if (keins) return telefon;
    if (mailFalsch) return email;
    return null;
  }

  required.forEach(function (input) {
    input.addEventListener(input.type === "checkbox" ? "change" : "blur", function () { pruefeFeld(input, false); });
  });
  [telefon, email].forEach(function (input) {
    input.addEventListener("blur", function () { pruefeKontaktweg(false); });
  });
  submitBtn.disabled = false; // im HTML gesperrt, damit ohne Skript nichts abgeschickt wird

  function collect() {
    return {
      name: form.elements.name.value.trim(),
      telefon: telefon.value.trim(),
      email: email.value.trim(),
      ort: form.elements.ort.value.trim(),
      leistungen: angekreuzt().join(", "),
      message: form.elements.message.value.trim(),
      consent: form.elements.consent.checked,
      website: form.elements.website.value,
      page: window.location.href,
      submittedAt: new Date().toISOString()
    };
  }

  function mailtoLink(d) {
    var zeilen = [
      "Name: " + d.name,
      "Telefon: " + (d.telefon || "keine Angabe"),
      "E-Mail: " + (d.email || "keine Angabe"),
      "Ort der Fläche: " + (d.ort || "keine Angabe"),
      "Worum geht es: " + (d.leistungen || "keine Angabe"),
      "",
      "Nachricht:",
      d.message
    ];
    return "mailto:" + form.dataset.mailto +
      "?subject=" + encodeURIComponent("Anfrage über die Website: " + (d.leistungen || d.name)) +
      "&body=" + encodeURIComponent(zeilen.join("\n"));
  }

  function showSuccess(art) {
    successEl.querySelectorAll("[data-erfolg]").forEach(function (el) { el.hidden = el.dataset.erfolg !== art; });
    wrap.classList.add("is-sent");
    successEl.hidden = false;
    successEl.focus();
  }

  function setLoading(loading) {
    submitBtn.disabled = loading;
    submitLabel.textContent = loading ? "Wird gesendet …" : idleLabel;
  }

  form.addEventListener("submit", function (e) {
    e.preventDefault();
    statusEl.className = "form-status";
    statusEl.textContent = "";

    var ersterFehler = null;
    var reihe = [form.elements.name, "kontaktweg", form.elements.message, form.elements.consent];
    reihe.forEach(function (eintrag) {
      var falsch = eintrag === "kontaktweg" ? pruefeKontaktweg(true) : (pruefeFeld(eintrag, true) ? null : eintrag);
      if (falsch && !ersterFehler) ersterFehler = falsch;
    });
    if (ersterFehler) { ersterFehler.focus(); return; }

    var data = collect();
    if (data.website) { showSuccess("server"); return; }
    delete data.website;

    var endpoint = form.dataset.endpoint;
    if (!endpoint) {
      window.location.href = mailtoLink(data);
      showSuccess("mail");
      return;
    }

    setLoading(true);
    fetch(endpoint, {
      method: "POST",
      headers: { "Content-Type": "application/json", "Accept": "application/json" },
      body: JSON.stringify(data)
    })
      .then(function (res) { if (!res.ok) throw new Error("HTTP " + res.status); showSuccess("server"); })
      .catch(function () {
        statusEl.className = "form-status is-error";
        statusEl.innerHTML = 'Die Anfrage konnte nicht gesendet werden. Bitte rufen Sie an oder schreiben Sie eine E-Mail an <a href="' +
          mailtoLink(data) + '">' + form.dataset.mailto + "</a>.";
      })
      .then(function () { setLoading(false); });
  });
})();
