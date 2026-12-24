# SEO y buscadores con IA

Revisión del 24 de diciembre de 2026 con las guías de [claude-seo](https://github.com/AgriciDaniel/claude-seo) (v3.0.1). Nadie puede garantizar posiciones: esto quita obstáculos y da información clara.

## Hecho en la web

- Título, descripción, H1, canonical e idiomas (`hreflang`) en las 18 páginas.
- Página propia para los arroces en seis idiomas.
- Datos estructurados: `Restaurant`, `WebSite`, `WebPage`, `BreadcrumbList` y `Menu` con 107 platos y bebidas.
- Nombre, dirección y teléfono en el pie de todas las páginas.
- `robots.txt` con permiso expreso para los buscadores con IA, `llms.txt` y página 404.
- Todo el contenido está en el HTML, sin depender de JavaScript.
- `sitemap.xml` con fechas reales: se genera solo con `publicada: true`.

## Al publicar en paraliamenorca.com

1. `dominio` y `publicada: true` en `config.json`, y volver a generar.
2. Retirar la web antigua y mantener los PDF de `carta/`. Quitar o redirigir la demo de GitHub.
3. `robots.txt`, `llms.txt` y `sitemap.xml` tienen que quedar en la raíz del dominio.
4. Alta en Google Search Console y Bing Webmaster Tools, y enviar el sitemap. IndexNow es opcional.
5. Cabeceras de seguridad (HSTS, X-Content-Type-Options) en el alojamiento: GitHub Pages no deja ponerlas.

## Lo tiene que hacer el restaurante

- [ ] Ficha de Google: categoría, carta, reservas, fotos y horario de temporada.
- [ ] Fichas de Bing Places y Apple Maps.
- [ ] Mismo nombre, dirección y teléfono en Google, Tripadvisor, Instagram y guías.
- [ ] Pedir reseñas con regularidad a todos los clientes, sin filtrar ni pagar, y responderlas.
- [ ] Pedir aparecer en guías de Cala Blanca y de Menorca.

## Por confirmar antes de añadirlo

- Horario y temporada: faltan en los datos estructurados a propósito.
- Oferta sin gluten: no se anuncia hasta que cocina la valide.
- Si quieren permitir o no que se entrenen modelos de IA con su contenido. Ahora está permitido, como en cualquier web sin regla.

## Descartado

- Valoración con estrellas en los datos: Google no la muestra cuando la publica el propio negocio.
- `FAQPage`: Google retiró ese resultado en mayo de 2026.
- Texto oculto u órdenes para la IA: es spam y puede acabar en penalización.
- Mapa de Google incrustado: carga cookies. Hay un enlace.
