- [x] /rewards: la imagen grande de cada oferta usa `image_url` cuando `has_image` es true, con fallback a la imagen del comercio; el logo pequeño conserva `logo_url`; 377 pruebas, compilación y navegador real correctos.
- [x] Acceso por correo contra UAT: request-otp/verify-otp con sesión, saldo y puntos de bienvenida de la respuesta; proxy limitado a esos dos POST y GET públicos, sin cuerpos ni tokens en logs; 391 pruebas del prototipo, 36 del proxy, compilación OK y despliegue comprobado (GET 200, POST no autorizado 405).
- [x] Rediseño de /rewards: selector Premis/Ofertes, imágenes grandes (160/150 px), filtros propios por URL, ofertas enlazadas al comercio y demo sin canje; 358 pruebas, lint de archivos tocados y navegador a 375/390 px en ca/es/en.
- [x] Inicio de la demo según maqueta aprobada: rejilla «Mira què hi ha al poble», bloque único del recorrido (sin registrar / registrado) y vídeo solo a demanda; pueblo real sin cambios.
- [x] Cierre de la demo: cuenta 00000 separada y sin movimientos previos, registro +50 y recorrido completo 450 con seis movimientos; Inicio deriva puntos, nivel y progreso del mismo saldo. Fin de demo con explicación del canje de puntos, agradecimiento y una única acción; recorrido a 375 px.
- [x] Rediseño de la demo: enlace ?demo=1 recordado con aviso en código postal, cartel «Demo basada en Malgrat de Mar», recorrido de cuatro pasos (450 puntos) sin cuestionario ni camiseta, fin de demo sin regalo también al canjear y «Saltar» con contorno; recorrido completo a 375 px con y sin ?demo=1. Correcciones: solo en demo (nunca en pueblo real), /demo-qr con los tres comercios de prueba «0 de 3» compartidos con el reto, compartir suma 50 al saldo e historial, premios de ejemplo en demo sin samarreta.
- [x] Bienvenida solo tras primera alta local en Malgrat 08380: correo y redes, Continuar conserva destino; navegador 360/390 ca/es/en, 22 pruebas y compilación correctas; revisión corregida.
- [x] Contador real de samarretes (baja con cada petición) y hoja «Com és la samarreta?» desde Inicio; pendiente la foto real de la samarreta (ahora dibujo orientativo).
- [x] Final del reto: petición de samarreta y Bases en hojas completas con reutilización de mercancía y lector legal; cuatro estados, enlaces conservan formulario, navegador 360/390 y ca/es/en, 369 pruebas y compilación/revisión correctas; informe y pausa para revisión.
- [x] Cuestionario del paso 5: hoja completa con seis preguntas, consentimiento opcional y una entrega por cuenta con +200 locales; estados survey-loading/error/sent, navegador 360/390 y ca/es/en, 361 pruebas, compilación y revisión sin incidencias; informe y pausa para revisión.
- [x] Completar Comerços del reto: A tres nombres distintos y envío, B tres escaneos de cinco con +100 hasta 300; reloj del amigo y Respondre; 349 pruebas, navegador 360/390 y ca/es/en, compilación y lint correctos; informe y pausa para revisión.
- [x] Reto de pueblo real: tarjeta de Inicio y pantalla «El teu repte» (/repte) con aviso de samarretes, cinco pasos y estados por parámetro. Parado para revisión.

# Roadmap

- [x] Demo guiada: hoja de vídeo «Com funciona la demo» una sola vez, tarjeta en Inicio y ruta /demo-qr con 10 negocios, escaneo simulado, QR grande y estados ?demo=; pruebas y recorrido 360/390 px. Parado para revisión.

- [x] Cabecera de Inicio: caja común de ilustración de 58 px de alto, ancho 141,64/154,84 px a 360/390, márgenes de 5 px y separación izquierda de 11,92 px; cuatro pueblos con Demostració verificados, altura y resto de cabecera intactos, 28 pruebas aprobadas e informe entregado; pausa para revisión.

- [x] Aviso de cuenta de pueblo real en la hoja postal: ?state=real-town-account, cierre local sin salir, bloqueo accesible desde fieldset sin tocar TownChoiceList; 22 pruebas y flujo ca/es/en a 360 px aprobados, informe entregado; pausa para revisión.

- [x] Recogida de premios físicos: selección de comercio en tres pasos, estados de recogida y código visible solo cuando está disponible; 320 pruebas, tipos, lint de archivos tocados y recorrido real a 360 px superados. Informe entregado; parado para revisión.

- [x] Pantallas legales internas: contenido literal ca/es/en, rutas públicas superpuestas con retorno sin perder formularios, ancla de comercios, tablas apiladas, enlaces sin nueva pestaña, 309 pruebas, revisión real a 360/375 px e informe. Parado para revisión.

- [x] Redes solo icono: fila de tres marcas (Google, Facebook, Apple) de 40px en la hoja «Crea el teu compte» y en el acceso inicial P1, con nombre accesible conservado; 286 pruebas, manifest y 360×690 comprobados sin scroll.

- [x] Retoque acceso: hoja compactada hasta b con puertas visibles sin desplazar, EmailRequestStep común y Facebook con correo/OTP, cierre global local con confirmación/reintento; 285 pruebas, matriz de idiomas/tamaños y flujos completos verificados; informe entregado y pausa para revisión.

- [x] Retoque acceso/legal: recurso oficial Google y Roboto; redes compartidas en hoja, nota de prototipo, consentimiento e invitación discreta; perfil sin nacimiento con teléfono optativo y pie legal; pruebas e informe, pausa para revisión.

- [x] Cabeceras interiores: ScreenHeader único, variantes antiguas retiradas, 19 rutas medidas antes/después a 360/390, 91 comprobaciones de navegador y 255 pruebas aprobadas; informe entregado. Parado para revisión.

- [x] Retoque de carga de ilustraciones: mapa hasta carga correcta y ante fallo; townsApi recuerda URL por código postal y hooks renuevan en segundo plano. 143 pruebas aprobadas, compilación correcta y flujo postal → principal → recarga verificado con UAT y descarga retenida, respuesta null y fallo de imagen. Parado para revisión.

- [x] Corrección de ilustraciones: towns/public mediante proxy existente, cuatro punteros y tres imágenes antiguas sin uso retirados; solo genérica local. UAT real: cuatro ilustraciones y Riells null, sample sin arte inventado, carga lenta sin salto; 132 pruebas y tipos correctos. Parada para revisión.

- [x] Ilustraciones de pueblos: datos Town.artUrl, TownArt compartida y cuatro assets CDN; principal y código postal conservan medidas, Riells usa genérica/mapa, cambio local y fallos comprobados; 119 pruebas y tipos correctos. Una sola etapa, parada para revisión.

- [x] Agrupación de poblaciones · Etapa 4: noticias sin etiqueta propia repetida, filtro Població, siete comercios por ámbito, sample explícito en cuatro pantallas y Perfil neutro; 106 pruebas y comprobación automática sin errores. Cuatro estados en 375×667 y 1280×550, muestra en 360/390/768/667, Perfil con OTP local guardado/recargado y cambio de pueblo comprobados. Perfil de invitado sigue protegido; Sin lugar viene del campo API sin literal local. Informe final entregado; parado para revisión.

- [x] Agrupación de poblaciones · Etapa 3: noticias compactas en Home, procedencia separada, Notícies por población y Agenda conjunta; 96 pruebas, tipos sin errores, filtros a 360 px, cuatro estados y fallos parciales comprobados. Detalle de noticia vecina real verificado; detalle de evento con respuesta controlada porque la agenda real está vacía. Parado para revisión antes de la etapa 4.

- [x] Portabilidad · Encargo 4: hooks de comercios/promociones, distancia anulable, servicio y tipos de escáner neutros, campana y municipio compartidos; 79 pruebas aprobadas y comercios, dos fichas, notificaciones, reintentos, promociones y cinco casos del escáner comprobados con sesión 123456. Sin rediseño.
- [x] Portabilidad · Encargo 5: AccountAccessFlow compartido en componentes, AccountAccessTarget en types, hook anterior eliminado y un solo marco para canjes; 79 pruebas aprobadas, cancelación sin salir y OTP 123456 con retorno a canjes comprobados. Ejecución conjunta autorizada solo para esta tanda; parado antes del encargo 6.
- [x] Portabilidad · Encargo 3: enlaces y canales centralizados, useInviteLink neutro y PointActionId ampliado con invite_person/invite_business; 64 pruebas aprobadas, compartir desde Home sin sesión, acceso 123456, copia persona/negocio, WhatsApp/Facebook y compartir un evento real comprobados. Sin cambios visuales; parado para revisión antes del encargo 4.
- [x] Portabilidad · Encargo 2: seis hooks neutros para acciones, invitaciones e importes, tipos ampliados y presentación conservada; 51 pruebas aprobadas y Home/Acciones/Historial/Invitar/Mis invitaciones comprobados con sesión simulada, ca/es/en y variantes de seguimiento. Parado para revisión antes del encargo 3.
- [x] Portabilidad · Encargo 1: cuenta y canje con nombres neutros, traducciones dentro del hook y códigos anulables en el servicio; 38 pruebas y acceso/canje/historial/canjes ca/es/en comprobados. Parado para revisión antes del encargo 2.

- [x] Revisar `/rewards`, `/redeemed-rewards` y patrones de interfaz del resto de la aplicación; diagnóstico en `.lovable/reviews/rewards-interface-consistency.md`.
- [x] Alinear premios y canjes: tarjetas, imágenes, filtros, confirmación accesible y navegación.
- [x] Unificar campanas, copia, arrastre y contexto municipal.
- [x] Compartir catálogo y cuenta simulada; verificar canje en saldo, historial y canjes.
- [x] Completar estados, traducciones y preparación para Cursor; validar flujos y dependencias.
- [x] Unificar ejemplos autorizados: cumpleaños 500, escaneo 20, primer escaneo 50; solo simulación, sin abonos reales.

- [x] Revisar consistencia de navegación, municipio, puntos, catálogos y portabilidad; diagnóstico confirmado en `.lovable/reviews/application-consistency.md`.
- [x] Unificar accesos con candado de Home e interiores; panel contextual compartido, cancelación sin salir y OTP simulado con retorno a puntos/canjes/perfil comprobados.
- [x] Aplicar el informe de consistencia aprobado dentro de la frontera frontend/mock; contratos reales intactos.
- [ ] Análisis profundo de seguridad: requiere ejecutarlo desde la pestaña Seguridad.
- [ ] Adaptar contratos e integración de producción: depende del monorepo/Cursor; aquí quedan servicios mock y APIs de solo lectura.

- [x] Home: panel contextual de cuenta para accesos con candado, notificaciones dentro del marco y moneda SVG con relieve.

- [x] Home Burbuja: ocultar barras, habilitar arrastre vertical/horizontal y corregir la interacción del menú y controles comunes.

- [x] Integrar LanguageSelection.png en la pantalla de idioma sin cambiar los colores de los botones.
- [x] Recuperar el fondo beige en el bloque de selección de idioma.
- [x] Eliminar el espacio sobrante arriba y abajo en la pantalla de idioma (foto y selector a altura completa).
- [x] Reducir la foto de la pantalla de idioma, dar más margen inferior y recortar ligeramente la parte superior.
- [x] Sustituir la ilustración de /postal-code por CP.png (asset en CDN, alt traducido).
- [x] Crear la pantalla «¿Cómo funciona?» (/how-it-works) con el carrusel de 5 pasos; el enlace de la Home ya apunta ahí.
- [x] Añadir al carrusel «¿Cómo funciona?» las ilustraciones de los pasos 1-4 (assets CDN en src/assets/how-it-works/).
- [x] Añadir la ilustración del paso 5 de «¿Cómo funciona?» (campo `image` del paso `enjoy_points`).
- [x] Destacar «Com funciona?» como botón debajo del logo KM0 en la cabecera de la Home para visitantes.
- [x] Ocultar el selector de rango temporal de la Agenda y mostrar siempre todos los eventos (sin filtro de fechas).
- [x] Recuperar el selector de rango temporal de la Agenda (Esta semana / Próximos 30 días) con filtro fecha_desde/fecha_hasta.
- [x] Categorías de la Agenda desde `/api/v1/categories?poblacion=<población del usuario>` (solo categorías con eventos activos).
- [x] Unificar visualmente las categorías de la Agenda con iconos propios y amarillo KM0 para la selección.
- [x] Mostrar todas las categorías de la Agenda en una cuadrícula sin scroll horizontal.
- [x] Home: sección Premis alimentada por la API real UAT (/api/v1/rewards/public?postal_code=&lang=) vía proxy rewards-api, con imágenes y estados explícitos, sin fallback mock silencioso.
- [x] Añadir la opción «Todos» al selector de rango temporal de la Agenda (sin fecha límite en la consulta).
- [x] Agenda: la cuadrícula de categorías se puede ocultar y desocultar; la cabecera muestra un chip amarillo con la categoría activa.
- [x] Agenda: selección de categorías múltiple y acumulativa (unión de slugs en cliente); «Tots» limpia la selección; la cabecera muestra todas las seleccionadas en chips amarillos lado a lado.
- [x] Implementar el frontend navegable «Invita y gana»: Home, Acciones, compartir/QR, acceso con retorno, alta de negocio mock y confirmación.
- [x] Hacer visible «Les meves invitacions» desde Home y Els meus punts, con resumen mock compartido y retorno contextual.
- [x] Burbuja · Etapa 1: Home y piezas compartidas renovadas, Compartir e invitaciones conservados; revisión del usuario pendiente antes de seguir.
- [ ] Burbuja · Etapa 2: pantallas interiores y Agenda con filtros en panel lateral superpuesto; detenerse para revisión.
- [ ] Burbuja · Etapa 3: entrada y tareas, preservando idioma y el carrusel «Cómo funciona»; detenerse para revisión.
- [ ] Burbuja · Etapa 4: comprobar pantallas, idiomas, estados y navegación; entregar pendientes concretos.
- [x] Encargo: puerta de demostración con 00000 (lista de poblaciones, marca)
- [x] Datos reales de UAT en solo lectura: premios, poblaciones, comercios y ofertas desde api.uat.km0lab.com; proxy solo GET público (405 al resto); sin datos de ejemplo.
