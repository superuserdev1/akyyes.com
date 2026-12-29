# AKYYES.TV

Radio digital en directo. Next.js genera la web estática en `out/`. Cloudflare Workers sirve esos archivos sin código de servidor, API ni credenciales.

## Desarrollo y comprobación

Con Node.js 24, ejecuta `npm ci` y `npm run dev`. Para probar la versión de producción, usa `npm run build`, `npx wrangler deploy --dry-run` y `npx wrangler dev`. Abre la dirección local que muestra Wrangler y comprueba también una ruta inexistente.

## Publicar

Una vez conectado el repositorio a Workers Builds en el panel de Cloudflare, cada push a `main` publica la web. Configura la raíz del repositorio como directorio, `main` como rama de producción, `npm run build` como comando de compilación y `npx wrangler deploy` como comando de despliegue. Usa la versión de Node indicada en `.nvmrc`.

Al principio se usa workers.dev. Fusiona la rama `conectar-dominio` solo cuando Cloudflare muestre akyyes.com como Activo. La redirección de www se gestiona aparte en el panel.

Edita `.env.production` y sube el cambio a `main`. Los valores se incorporan al compilar y son públicos. Nunca incluyas claves ni contraseñas.

- `NEXT_PUBLIC_STREAM_URL` es la URL directa del audio, siempre con `https://`. Si está vacía, suena en bucle la sesión provisional de `data/session.ts`, con su autor y su licencia. Al rellenarla, la web pasa sola a «En directo».
- `NEXT_PUBLIC_NOWPLAYING_URL` es la URL HTTPS de los datos de emisión. El navegador la consulta cada 15 segundos si está definida. Debe permitir la lectura desde https://akyyes.com y devolver JSON con `title`, `dj`, `listeners` y `next`. Este último puede ser texto o un objeto con `title` y `time`.
- `NEXT_PUBLIC_SITE_URL` fija el origen de la canónica, Open Graph, JSON-LD y el mapa del sitio.
- `NEXT_PUBLIC_INDEXABLE=true` permite que Google muestre la portada en los resultados. Actívalo cuando estén completos los datos. Con cualquier otro valor se publica `noindex, nofollow`. El rastreo sigue permitido en robots.txt para que los buscadores puedan leer la directiva.

## Contenidos pendientes

- `components/Player.tsx` contiene los textos de reserva de la emisión. La barra LIVE es decorativa.
- `app/inaki-sanz/page.tsx` contiene la biografía figurada de Iñaki Sanz (`/inaki-sanz`). Mantén la nota final mientras la historia no sea real.
- `data/schedule.ts` contiene los horarios de los géneros, las cinco filas de la parrilla y el enlace a la semana completa.
- `data/contact.ts` contiene ciudad, correo de booking, aviso legal, identificadores y enlaces de redes. Los destinos vacíos se muestran sin enlace activo. Las etiquetas de reserva de booking y aviso legal están en `app/page.tsx`.
- `components/Email.tsx` muestra el aviso de altas cerradas. Descarta el texto introducido sin enviarlo ni guardarlo.
- `app/globals.css` define los colores, la tipografía y los estilos adaptables.
