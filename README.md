# Flylike Experiences · nueva web

Web móvil primero, con el recorrido "de Instagram al banco" (pantallas A a E del diseño):

- **A · index.html** — inicio tipo Instagram: historias arriba, viajes como publicaciones, talleres y day trips en rejilla.
- **B · viaje.html?v=slug** — detalle de cada viaje o taller.
- **C · acceso.html?v=slug** — "¿quién te recomendó?" (solo viajes de varios días).
- **D · pago.html?v=slug** — resumen y pago, estilo banco.
- **E · confirmacion.html?v=slug** — comprobante (modelo del correo de confirmación).

## Cómo se edita
Todo el contenido está en **data/experiencias.json**: títulos, fechas, precios, fotos, itinerarios, anfitriones.
Las experiencias de Marianela se copiaron de la base de Flylike (viaje_landing) el 21 dic 2026.
Los tres viajes del Charro (5 de Mayo, Grito, Día de Muertos) son nuevos.

## Novedades (21 dic 2026)
- Lista de espera en cada viaje: botón "Déjame tus datos" que guarda en la tabla `viaje_solicitudes` de Supabase (tipo `lista_espera`). Marianela la ve en la vista `lista_espera`.
- Testimonios reales de viajeras y talleristas (sacados del panel de Flylike) en el inicio: `testimonios` en data/experiencias.json.
- Franja de prensa: se muestra sola cuando hay medios en `prensa` (`{"medio","logo","url"}`; logos en img/prensa/).
- Pie de página con la estructura de la web.
- Viajes del Charro: Instagram @soyelcharromexican con link, y fotos provisionales libres (Wikimedia, con créditos) en img/charro/.

## Pendiente
- Precios de los viajes del Charro: marcados como [PRECIO].
- Fotos reales de los viajes del Charro (las de ahora son provisionales) y su foto de perfil.
- Lo marcado [por confirmar] en los itinerarios.
- Guardar las respuestas del test en la base y conectar el link de pago de Stripe.
- Adaptar el gestor de contenidos para editar este archivo desde el panel.

La versión anterior (maqueta) está en **mockup/**.
