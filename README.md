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

## Pendiente
- Precios de los viajes del Charro: marcados como [PRECIO].
- Fotos de los viajes del 5 de Mayo y del Grito, y del Charro (hay un hueco de color en su lugar).
- Lo marcado [por confirmar] en los itinerarios.
- Guardar las respuestas del test en la base y conectar el link de pago de Stripe.
- Adaptar el gestor de contenidos para editar este archivo desde el panel.

La versión anterior (maqueta) está en **mockup/**.
