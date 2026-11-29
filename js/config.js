// Configuración pública del formulario.
// SOLO la clave publicable (publishable/anon). Es pública por diseño:
// la seguridad la aporta RLS en la tabla `contactos` (anon solo puede INSERT).
// NUNCA pongas aquí la service_role / secret key.
window.HSD_CONFIG = {
  supabaseUrl: "https://ffwmrwlebpcoeoegubjj.supabase.co",
  supabaseKey: "sb_publishable_RMTmK1PoiXdrMv7z0-gBZg_K1JBsuof",
  politicaVersion: "2026-11"
};
