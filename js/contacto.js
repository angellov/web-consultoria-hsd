(function () {
  "use strict";

  var cfg = window.AVP_CONFIG || {};
  var form = document.getElementById("contact-form");
  var statusEl = document.getElementById("form-status");
  var btn = document.getElementById("submit-btn");
  var yearEl = document.getElementById("year");
  if (yearEl) yearEl.textContent = String(new Date().getFullYear());
  if (!form) return;

  var loadedAt = Date.now();
  var MIN_FILL_MS = 3000;      // un humano tarda más de 3 s en rellenar el formulario
  var COOLDOWN_MS = 60000;     // un envío por minuto desde el mismo navegador

  function setStatus(msg, kind) {
    statusEl.textContent = msg;
    statusEl.className = "status" + (kind ? " " + kind : "");
  }

  function lastSent() {
    try { return Number(sessionStorage.getItem("avp_last_sent") || 0); } catch (e) { return 0; }
  }
  function markSent() {
    try { sessionStorage.setItem("avp_last_sent", String(Date.now())); } catch (e) { /* sin almacenamiento */ }
  }

  function clean(v) { return (v || "").replace(/\s+/g, " ").trim(); }

  function fakeSuccess() {
    // Respuesta idéntica a la real para no dar pistas al bot
    form.reset();
    setStatus("Gracias. Tu mensaje se ha enviado correctamente.", "ok");
  }

  form.addEventListener("submit", async function (ev) {
    ev.preventDefault();
    setStatus("");

    // 1) Honeypot
    if (form.sitio_web.value !== "") { fakeSuccess(); return; }
    // 2) Envío demasiado rápido: probablemente un bot
    if (Date.now() - loadedAt < MIN_FILL_MS) { fakeSuccess(); return; }

    // 3) Validación nativa + consentimiento
    if (!form.checkValidity()) {
      form.reportValidity();
      setStatus("Revisa los campos marcados.", "err");
      return;
    }
    if (!form.consentimiento.checked) {
      setStatus("Debes aceptar la política de privacidad para enviar el formulario.", "err");
      return;
    }
    if (Date.now() - lastSent() < COOLDOWN_MS) {
      setStatus("Ya recibimos un mensaje hace un momento. Espera un minuto antes de enviar otro.", "err");
      return;
    }

    var telefono = clean(form.telefono.value);
    var payload = {
      nombre: clean(form.nombre.value),
      email: clean(form.email.value).toLowerCase(),
      telefono: telefono === "" ? null : telefono,
      pais: clean(form.pais.value),
      mensaje: (form.mensaje.value || "").trim(),
      consentimiento: true,
      politica_version: cfg.politicaVersion || "2026-11"
    };

    btn.disabled = true;
    setStatus("Enviando…");

    try {
      var res = await fetch(cfg.supabaseUrl + "/rest/v1/contactos", {
        method: "POST",
        headers: {
          "apikey": cfg.supabaseKey,
          "Content-Type": "application/json",
          "Prefer": "return=minimal"   // no pedimos devolver la fila (anon no tiene SELECT)
        },
        body: JSON.stringify(payload)
      });
      if (!res.ok) throw new Error("HTTP " + res.status);
      markSent();
      form.reset();
      setStatus("Gracias. Tu mensaje se ha enviado correctamente; te responderé lo antes posible.", "ok");
    } catch (err) {
      setStatus("No se pudo enviar el mensaje. Comprueba tu conexión e inténtalo de nuevo en unos minutos.", "err");
    } finally {
      btn.disabled = false;
    }
  });
})();
