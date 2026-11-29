# web-consultoria-hsd

Web de **AVP Agro & Data**: consultoría en olivicultura, almazara, cata, riego deficitario, agricultura regenerativa y SIG/ciencia de datos (Chile y España).

Sitio estático (HTML + CSS + JS, sin dependencias ni compilación) publicado con GitHub Pages. El formulario de contacto guarda los mensajes en Supabase.

## Estructura

| Ruta | Contenido |
|---|---|
| `index.html` | Página principal y formulario |
| `privacidad.html` | Política de privacidad (RGPD + Ley 21.719 Chile) |
| `css/styles.css` | Estilos (modo claro/oscuro automático) |
| `js/config.js` | URL de Supabase y **clave publicable** (pública por diseño) |
| `js/contacto.js` | Validación, honeypot y envío del formulario |
| `supabase/migrations/` | Esquema SQL de la tabla `contactos` (sin datos) |
| `.github/workflows/pages.yml` | Despliegue a GitHub Pages en cada push a `main` |

## Seguridad y datos

- Proyecto Supabase `consultoria-hsd`, región **eu-west-1 (Irlanda)**.
- Tabla `public.contactos` con **RLS activado y forzado**.
  - `anon` solo tiene `INSERT`, y únicamente en las columnas de datos (no puede fijar `id` ni `created_at`).
  - No hay políticas `SELECT`, `UPDATE` ni `DELETE` → denegadas.
  - La política de inserción exige `consentimiento = true`; la base de datos valida longitudes y formato.
- En la web solo está la **clave publicable** (`sb_publishable_…`). La clave secreta / `service_role` **nunca** debe estar en el repositorio; el workflow falla si detecta una.
- **Ningún dato de clientes en el repo**: los mensajes solo viven en Supabase. `.gitignore` bloquea `.env`, CSV, XLSX y carpetas de exportación.
- Anti-spam: campo honeypot oculto, bloqueo de envíos en menos de 3 s y un envío por minuto por navegador.
- Sin cookies, sin analítica, sin fuentes ni scripts de terceros. CSP restrictiva en cada página.

## Leer los mensajes

Desde el panel de Supabase → *Table Editor* → `contactos` (con tu cuenta), o por SQL:

```sql
select created_at, nombre, email, telefono, pais, mensaje
from public.contactos order by created_at desc;
```

Para cumplir el plazo de conservación (12 meses), borra periódicamente los antiguos:

```sql
delete from public.contactos where created_at < now() - interval '12 months';
```

## Pendiente antes de difundir

Completar los marcadores `[COMPLETAR]` de `privacidad.html` e `index.html` (nombre legal, NIF/RUT, domicilio y email de privacidad).
