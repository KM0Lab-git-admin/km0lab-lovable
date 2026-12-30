/**
 * preview-manifest — FUENTE ÚNICA DE VERDAD de pantallas y estados visuales.
 *
 * Este fichero es DATA PURA (sin React ni imports con side-effects) porque
 * lo consumen los tests de regresión visual de Playwright.
 *
 * REGLA: cada vez que se añade una pantalla nueva (ruta en App.tsx) o un
 * estado visual nuevo (variante con más/menos componentes según sesión,
 * datos, query param…), HAY QUE registrarlo aquí. Es parte de la definición
 * de "tarea terminada" (ver docs/responsive-layout-process.md).
 */

export interface ScreenStatePreview {
  /** Identificador estable (se usa en nombres de screenshot). */
  id: string;
  label: string;
  /**
   * Ruta completa (path + query) que reproduce este estado en la app real.
   * `null` = el estado no tiene URL propia y Playwright lo ignora.
   */
  src: string | null;
  /**
   * Si true, antes de cargar la página se siembra en localStorage la sesión
   * simulada `PREVIEW_SESSION` (usuario registrado). Lo usa Playwright vía
   * addInitScript; manualmente puedes pegarla en DevTools → Application.
   */
  seedSession?: boolean;
  notes?: string;
}

export interface PreviewScreen {
  /** Identificador estable (se usa en nombres de screenshot). */
  id: string;
  label: string;
  /** Ruta base de la pantalla (como en App.tsx). */
  path: string;
  /** Estados visuales. El primero es el estado por defecto. */
  states: ScreenStatePreview[];
  /**
   * true = la pantalla pinta contenido no determinista (datos remotos,
   * fecha actual…). Playwright NO compara screenshots aquí (solo checks
   * estructurales) hasta que el contenido se pueda fijar/mockear.
   */
  dynamicContent?: boolean;
  /** Shared header composition and measured contract. */
  headerNotes?: string;
}

/**
 * Sesión simulada para el estado "registrado".
 * Replica el shape de zustand/persist de `src/stores/useAppStore.ts`
 * (clave `km0_app`, `{ state, version }`). Si cambia el store, actualizar
 * aquí y en la versión.
 */
export const PREVIEW_SESSION = {
  key: "km0_app",
  value: {
    state: {
      session: {
        user: { id: "preview-user", email: "preview@km0lab.com" },
        createdAt: "2026-01-01T00:00:00.000Z",
      },
      profiles: {
        "preview-user": {
          first_name: "Aina",
          last_name: "Preview",
          email: "preview@km0lab.com",
          postal_code: "08380",
          town: "Malgrat de Mar",
          avatar_url: null,
        },
      },
      lang: "es",
      postalCode: "08380",
      town: "Malgrat de Mar",
    },
    version: 1,
  },
} as const;

export const PREVIEW_SCREENS: PreviewScreen[] = [
  {
    id: "rewards", label: "Premis", path: "/rewards", headerNotes: "ScreenHeader como primer hijo, amarillo 500, volver 44px, título a la izquierda en una línea de 16px; alto mínimo 56px y sin hueco a 360/390.", dynamicContent: true,
    states: [
      { id: "guest", label: "Público", src: "/rewards", notes: "Selector segmentado Premis/Ofertes; catálogo público de producción (solo lectura) compartido con Home, imágenes de 160 px a todo el ancho, filtros horizontales y sin frase de registro superior. La confirmación requiere sesión mediante AccountAccessFlow compartido con las pestañas." },
      { id: "registered", label: "Cuenta demo", src: "/rewards", seedSession: true, notes: "Saldo compartido con Home/historial/canjes. Premios físicos: confirmar, elegir comercio y pendiente en tres pasos; vales de saldo intactos. Escritura solo en el ledger local simulado." },
      { id: "demo-end", label: "Demo: premios solo visibles", src: "/rewards", seedSession: true, notes: "En demo se leen los premios de demostración de producción (postal_code=00000&demo=true), tal cual llegan y sin catálogo de ejemplo. En demo (isShowcase) no hay botón de canje: bajo los filtros aparece el aviso amarillo «A la demo els premis només es miren: no es bescanvien.». En pueblo real el canje no cambia." },
      { id: "pickup-loading", label: "Recogida cargando", src: "/rewards?pickup=loading", seedSession: true, notes: "Abrir un premio físico y Continuar: ShopPickupList muestra cuatro esqueletos y Confirmar canje desactivado." },
      { id: "pickup-empty", label: "Sin comercios de recogida", src: "/rewards?pickup=empty", seedSession: true, notes: "Abrir un premio físico y Continuar: mensaje vacío y Volver al resumen." },
      { id: "pickup-error", label: "Error de comercios", src: "/rewards?pickup=error", seedSession: true, notes: "Abrir un premio físico y Continuar: error con Reintentar; el reintento retira pickup y carga la lista." },
      { id: "promos", label: "Ofertas", src: "/rewards?tab=promos", notes: "Ofertas públicas cruzadas con comercios por shop_id; un desplegable compartido con Agenda muestra la selección y separa Todas de los tipos disponibles. Lista vertical desplazable, sin fila horizontal cortada; conserva offer en URL. Imágenes de comercio de 150 px, etiqueta teal, logotipo y nombre sobre el título, detalle y enlace a comercio; sin puntos ni canje." },
      { id: "loading", label: "Carga", src: "/rewards?state=loading" },
      { id: "empty", label: "Vacío", src: "/rewards?state=empty" },
      { id: "error", label: "Error", src: "/rewards?state=error" },
    ],
  },
  {
    id: "language",
    label: "Language",
    path: "/",
    states: [{
      id: "default",
      label: "Por defecto",
      src: "/",
      notes: "Sin marca de demostración aunque haya selección recordada. Ilustración centrada a todo el ancho del marco que absorbe la altura sobrante. Hoja beige ajustada a su contenido; Tria el teu idioma, Escoge tu idioma y Choose your language en una sola línea separadas por un punto, con idéntico tamaño, peso y color, en cuerpo pequeño (11px) y sin negrita, sin priorizar el idioma recordado. Tres tarjetas compactas de 60px mínimos, sin elevación ni saltos. Validar sin scroll en 375×667, 390×844 y 412×915; logo, imágenes, colores y navegación a 300ms conservados.",
    }],
  },
  {
    id: "onboarding",
    label: "Onboarding",
    path: "/onboarding",
    states: [{
      id: "default",
      label: "Por defecto",
      src: "/onboarding",
      notes: "Sin marca de demostración aunque haya selección recordada. Carrusel centrado a ancho completo con imágenes enteras próximas a la cabecera, sin filtros ni recortes, sobre fondo blanco.",
    }],
  },
  {
    id: "how-it-works",
    label: "HowItWorks",
    path: "/how-it-works",
    states: [{
      id: "default",
      label: "Por defecto",
      src: "/how-it-works",
      notes: "Sin marca de demostración aunque haya selección recordada. Carrusel de 5 pasos («Com funciona?»): cabecera con logo, claim bajo el logo y botón volver; los cinco pasos muestran su ilustración completa (asset CDN) sobre el panel de color. Tarjeta de texto con badge «PAS n» y botón derecho a /login.",
    }],
  },
  {
    id: "postal-code",

    label: "PostalCode",
    path: "/postal-code", headerNotes: "BrandedFrame conservado: logo centrado sin cambios, cabecera a 0px del borde interior y volver de 44px en la posición izquierda existente.",
    states: [
      { id: "default", label: "Por defecto", src: "/postal-code", notes: "Sin marca de demostración aunque haya selección recordada; se conserva la selección y la marca reaparece en Home. Mapa isométrico a ancho completo y sin recortes. Tarjeta cuadrada de dimensiones estables." },
      { id: "demo-link", label: "Enlace de demo", src: "/postal-code?demo=1", notes: "?demo=1 activa y recuerda el modo demo (localStorage km0_demo_mode): bajo el título, en lugar del subtítulo, «Estàs a la demo. Escriu 00000 per veure el contingut»; la ilustración baja a 272px para que quepa a 375×667. El campo no se rellena ni se salta la pantalla. Los demás valores de ?demo= siguen siendo estados de previsualización." },
      { id: "real-town-account", label: "Cuenta de pueblo real", src: "/postal-code?state=real-town-account", notes: "Introducir 00000: aviso inmediato con Malgrat de Mar y Tancar sessió; lista y Entrar desactivados. Cierre local sin navegar: desaparece el aviso y se puede elegir y entrar. TownChoiceList intacto." },
      { id: "town-art", label: "Pueblo con ilustración", src: "/postal-code", notes: "Introducir 17400, 17450, 08380 o 17300: ilustración decorativa desde towns/public de UAT sobre amarillo KM0; mapa durante carga, sin art_url o ante fallo. Fundido corto sin movimiento y sin animación con reduced motion. Al borrar o cambiar el código vuelve el mapa; 17404 conserva el mapa. Misma tarjeta y medidas." },
    ],
  },
  {
    id: "login",
    label: "Login",
    path: "/login", headerNotes: "BrandedFrame conservado: logo centrado sin cambios, cabecera a 0px del borde interior y volver de 44px en la posición izquierda existente.",
    states: [
      { id: "default", label: "Elegir puerta (P1)", src: "/login", notes: "Paso choose: contenido arriba bajo la marca, casilla sin edad obligatoria (enlaces LEGAL_ROUTES), «Continuar amb el correu», divisor «o», fila de tres iconos de red de 40px en el orden de useAccessDoors con nombre accesible «Continuar amb …». Sin marcar la casilla las puertas avisan y no avanzan. Iconos de 40px, radio 4px: Google oficial 40×40 sin tocar, Facebook y Apple sobre su color de marca. El campo de código de invitación queda oculto; un ref de la URL se aplica en silencio con el aviso «Invitació aplicada». Cabe sin scroll a 360×690 y 375×667." },
      { id: "registration-welcome", label: "Bienvenida Malgrat", src: "/login", notes: "Seleccionar Malgrat 08380, sin cuenta previa, aceptar y registrarse por Google/Apple: ventana de agradecimiento. Continuar conserva el destino. No aparece al volver a entrar ni en otros pueblos." },
      { id: "iphone", label: "iPhone (correo + Apple)", src: "/login?platform=iphone", notes: "useAccessDoors da solo Apple." },
      { id: "one-provider", label: "Una red", src: "/login?providers=google", notes: "Subconjunto de redes por ?providers=." },
      { id: "no-providers", label: "Sin redes", src: "/login?providers=", notes: "Solo correo, sin divisor ni línea de datos." },
      { id: "social-states", label: "Estados de red", src: "/login?social=failed", notes: "?social=loading|cancelled|failed|no-email|offline, iguales para las tres redes." },
      { id: "facebook-email-request", label: "Último paso de Facebook", src: "/login", notes: "Aceptar la casilla y pulsar Facebook: EmailRequestStep amable con campo, Continuar y Tornar, sin SocialNotice ni nueva casilla. Consentimiento e invitación se conservan al volver y al continuar a /check-email; Facebook siempre responde email_missing desde el servicio." },
      { id: "network-email-request", label: "Correo pendiente de cualquier red", src: "/login?social=no-email", notes: "Tras aceptar y pulsar cualquier red, el mismo EmailRequestStep; Google y Apple entran directos sin este parámetro. Cabecera de marca y botones de P1 intactos." },
      { id: "email-step", label: "Correo (P2)", src: "/login?state=ip-limited", notes: "Paso email (tras marcar la casilla): campo y Continuar fijo al pie, sin enlace para cambiar de método. ?state=ip-limited|send-failed|offline." },
      { id: "invite-code", label: "Con código de invitación", src: "/login?ref=km0-demo", notes: "El campo de código sigue oculto: el ref de la URL se aplica en silencio y muestra el aviso «Invitació aplicada»." },
      { id: "pilot-full", label: "Piloto completo", src: "/login?state=pilot-full", notes: "Al enviar el correo, el servicio de acceso responde pilot_full y el formulario se sustituye por PilotFullNotice («Explorar l'app» → /home, «Enrere»)." },
    ],
  },
  {
    id: "check-email",
    label: "CheckEmail",
    path: "/check-email", headerNotes: "BrandedFrame conservado: logo centrado sin cambios, cabecera a 0px del borde interior y volver de 44px en la posición izquierda existente.",
    states: [
      {
        id: "default",
        label: "Por defecto",
        src: "/check-email?email=preview%40km0lab.com",
        notes: "Sin ?email redirige a /login; el query param sustituye al state de navegación. Sin aviso de código de prueba. Primera alta con Malgrat 08380 y código de seis cifras: bienvenida de agradecimiento antes del destino; otros pueblos y cuentas existentes no la muestran.",
      },
    ],
  },
  {
    id: "legal-conditions",
    label: "Condiciones del piloto",
    path: "/condicions",
    headerNotes: "ScreenHeader como primer hijo, amarillo 500, volver 44px, título a la izquierda en una línea de 16px; sin acciones. Página pública directa o superpuesta sobre la ruta de origen para conservar su estado.",
    states: [
      { id: "default", label: "Texto definitivo", src: "/condicions", notes: "Contenido estructurado por idioma desde legalConditions, literal al adjunto; entrada pública sin RequireAuth y enlaces legales internos sin nueva pestaña." },
      { id: "merchants-anchor", label: "Ancla Para comercios", src: "/condicions#comercos", notes: "Desplazamiento suave al apartado Per a comerços / Para comercios / For shops; la marca de ancla no se muestra." },
      { id: "loading", label: "Carga", src: "/condicions?state=loading" },
      { id: "error", label: "Error", src: "/condicions?state=error", notes: "Mensaje y botón Volver; el estado vacío es defensivo y no tiene caso real." },
    ],
  },
  {
    id: "legal-privacy",
    label: "Política de privacidad",
    path: "/privacitat",
    headerNotes: "ScreenHeader como primer hijo, amarillo 500, volver 44px, título a la izquierda en una línea de 16px; sin acciones. Página pública directa o superpuesta sobre la ruta de origen para conservar su estado.",
    states: [
      { id: "default", label: "Texto y tablas", src: "/privacitat", notes: "Contenido literal desde legalPrivacy; cada fila de las dos tablas es una tarjeta apilada con los nombres de columna como etiquetas. Aviso técnico independiente de analítica y alojamiento de la vista pública." },
      { id: "loading", label: "Carga", src: "/privacitat?state=loading" },
      { id: "error", label: "Error", src: "/privacitat?state=error", notes: "Mensaje y botón Volver; el estado vacío es defensivo y no tiene caso real." },
    ],
  },
  {
    id: "email-otp",
    label: "Email OTP (plantilla de correo)",
    path: "/email/otp",
    states: [
      {
        id: "default",
        label: "Por defecto",
        src: "/email/otp?code=660111&minutes=10&email=preview%40km0lab.com",
        notes: "Maqueta presentacional del email con el código de 6 dígitos y su validez.",
      },
    ],
  },
  {
    id: "challenge",
    label: "El teu repte",
    path: "/repte",
    dynamicContent: false,
    states: [
      { id: "shops-a", label: "Tres comercios propuestos", src: "/repte?variant=a", seedSession: true },
      { id: "shops-0", label: "Sin escaneos", src: "/repte?variant=b&state=shops-0", seedSession: true, notes: "Tres comercios de prueba, +100 cada uno; es también el estado por defecto." },
      { id: "shops-1", label: "Un escaneo", src: "/repte?variant=b&state=shops-1", seedSession: true },
      { id: "shops-3", label: "Tres escaneos, paso hecho", src: "/repte?variant=b&state=shops-3", seedSession: true },
      { id: "empty", label: "Vacío", src: "/repte?state=empty", seedSession: true },
      { id: "default", label: "Con sesión", src: "/repte", seedSession: true, notes: "Solo en demo (isShowcase); en pueblo real redirige a /home. Cuenta demo separada y limpia: registro +50, tres escaneos +100 cada uno y ambas invitaciones +50; saldo e historial terminan en 450 con seis movimientos, sin ejemplos previos. «X de 450 punts» acumulados; «Escanejar» lleva a /demo-qr y compartir completa el paso al momento." },
      { id: "demo-end", label: "Fin de demo", src: "/repte?state=all-done", seedSession: true, notes: "Hoja a pantalla completa «Has acabat la demo»: bajo el título explica que los puntos se cambian por premios en comercios de un pueblo con KM0 LAB, mantiene «Gràcies per provar KM0 LAB» y una sola acción «El vull per al meu poble» (lleva a Inicio). Se abre al completar los cuatro pasos; solo en demo." },
      { id: "guest", label: "Sin sesión", src: "/repte?state=guest", notes: "Paso 1 con «Crear compte»; pasos 2 a 4 desactivados con «Registra't primer»." },
      { id: "loading", label: "Carga", src: "/repte?state=loading", seedSession: true },
      { id: "error", label: "Error", src: "/repte?state=error", seedSession: true, notes: "Reintento quita el parámetro y recarga." },
      { id: "all-done", label: "Todo hecho", src: "/repte?state=all-done", seedSession: true },
      { id: "friend-pending", label: "Amigo invitado", src: "/repte?state=friend-pending", seedSession: true, notes: "Solo previsualización (en la demo compartir completa el paso). «Convidat: esperant que el teu amic es registri» con «Tornar a compartir»." },
      { id: "friend-registered", label: "Amigo registrado", src: "/repte?state=friend-registered", seedSession: true, notes: "Paso 2 con visto." },
    ],
  },
  {
    id: "demo-qr",
    label: "QR de demostració",
    path: "/demo-qr",
    dynamicContent: false,
    states: [
      { id: "default", label: "Con sesión, 0 de 3", src: "/demo-qr", seedSession: true, notes: "Solo en demo (isShowcase); sin demo redirige a /home. Los tres comercios de prueba del recorrido (Forn Can Riera, Fruiteria Sol, Cafè de la Plaça) con «Escanejar» y «Veure el QR»; progreso «0 de 3» al empezar; cada escaneo suma 100 y cuenta en el paso del reto. Enlace para volver a ver el vídeo." },
      { id: "guest", label: "Sin sesión", src: "/demo-qr?demo=guest", notes: "Aviso «Registra't per escanejar» con «Crear compte» (hoja de cuenta existente); sin botones «Escanejar»." },
      { id: "loading", label: "Carga", src: "/demo-qr?demo=loading", seedSession: true },
      { id: "error", label: "Error", src: "/demo-qr?demo=error", seedSession: true, notes: "Reintento quita el parámetro y recarga." },
      { id: "all-scanned", label: "Todos escaneados", src: "/demo-qr?demo=all-scanned", seedSession: true, notes: "«3 de 3», todos con visto." },
    ],
  },
  {
    id: "home",
    label: "Home",
    path: "/home",
    headerNotes: "HomeHero: cabecera de 114px con Demostració y 97px sin ella (altura fijada por el usuario el 30-12-2026, no cambiarla). Identidad a la izquierda con el ancho de su contenido (máximo 50%): nombre a 19px y logo vectorial (SVG) a 26px. TownArt en una caja que estira a lo alto y ocupa todo el ancho libre tras la identidad con 10px de separación, y llega a 10px del borde superior, 5px del derecho y 5px del inferior; imagen completa con object-contain abajo a la derecha. A 375px se dibuja a 186×84 y a 390px a 201×90; la campana queda sobre la zona del cielo, sin tocar la identidad.",
    dynamicContent: false,
    states: [
      { id: "demo-poster", label: "Demo: Inicio sin registrar (A)", src: "/home", notes: "Solo en demo (población elegida tras escribir 00000): sin cartel «Demo basada en…» (la marca «Demostració» de la cabecera ya lo indica); DemoExploreGrid «{poble} al dia» (nombre de la población, dinámico) + «No registrat» con cuatro tarjetas 2×2 (Agenda, Notícies, Comerços, Premis) en lugar de «Accessos ràpids»; DemoRouteCard «Com completar la demo · 4 passos · 450 punts» con franja de vídeo, cuatro pasos con puntos, «Comença la demo» abre la hoja compartida «Crea el teu compte» (destino puntos) e «Inicia sessió» → /login. Sustituye a las tarjetas del reto, del QR y de registro. En pueblo real nada cambia." },
      { id: "demo-registered", label: "Demo: Inicio registrado (B)", src: "/home", seedSession: true, notes: "DemoRouteCard «La teva demo · N de 4» con barra y «X de 450 punts» desde useChallenge: paso hecho con marca verde («Compte creat»), siguiente resaltado en amarillo claro con «Escaneja» (→ /demo-qr, «N de 3 · +100 cada un») o «Convida» (compartir actual), «Torna a veure el vídeo»; con los cuatro hechos, botón que abre DemoEndSheet. PointsCard queda debajo del bloque." },
      {
        id: "guest",
        label: "No registrado",
        src: "/home",
        notes: "La tarjeta «Comparteix KM0 Lab» conserva un único botón «Compartir» que abre el panel de canales (drawer en móvil, modal en escritorio) con aviso de que sin sesión no hay puntos, accesos a crear cuenta / iniciar sesión, WhatsApp · Correu · Facebook · Més opcions (solo con menú nativo) y «Copia l'enllaç»; sin QR en esta fase. Vista directa del panel en /home?share=1. Acabado Burbuja: cabecera amarilla con ilustración genérica, registro blanco con «Com funciona?» y acceso a sesión, burbujas ilustradas, eventos 84%, premios 44%, filas de acciones y promociones y tarjeta Compartir al final. Oculta PointsCard. Secciones EarnPointsCard, RewardsPreview y MerchantPromosPreview visibles. Promociones: hasta dos, de comercios distintos, aleatorias por visita y estables mientras se mira Inicio; con un solo comercio, una promoción. Verlas todas conserva el catálogo completo. RewardsPreview consume la API real de premios (UAT, /api/v1/rewards/public?postal_code=&lang=) con imágenes; fallback al mock local si falla. BottomTabs con 5 tabs: Inici · Accions · Els meus punts · Premis canjats · Perfil. Con territorio de demostración, la cabecera pinta la marca «Demostració» encima del nombre del pueblo y el marco no la duplica.",
      },
      {
        id: "registered",
        label: "Registrado",
        src: "/home",
        seedSession: true,
        notes: "Acabado Burbuja con cabecera amarilla y PointsCard blanca con moneda y progreso. La tarjeta «Invita i guanya punts» incluye el resumen mock 2 persones + 1 negoci = 700 punts, el CTA principal «Invitar» y el botón secundario «Les meves invitacions». Secciones EarnPointsCard, RewardsPreview y MerchantPromosPreview activas. Promociones: hasta dos, de comercios distintos, aleatorias por visita y estables mientras se mira Inicio; con un solo comercio, una promoción. Verlas todas conserva el catálogo completo. BottomTabs: Inici · Accions · Els meus punts · Premis canjats · Perfil. Con territorio de demostración, la cabecera pinta la marca «Demostració» encima del nombre del pueblo y el marco no la duplica.",
      },
      {
        id: "notifications",
        label: "Notificaciones abiertas",
        src: "/home?notifs=open",
        notes: "Panel de noticias municipales abierto dentro del marco de Home, con cierre accesible y estados loading/empty/error/ready; no sustituye datos por avisos ficticios.",
      },
      { id: "demo-video", label: "Demo: vídeo desde el bloque", src: "/home", notes: "La hoja «Com funciona la demo» no se abre sola: solo desde «Mira-ho en vídeo» (A) o «Torna a veure el vídeo» (B). Vídeo vertical real bajo demanda, con reproducción/pausa, progreso y reintento; los mismos cuatro pasos del Inicio con marcas verdes; «Comença la demo» abre la hoja compartida de cuenta + «Ara no» sin sesión y «Continua la demo» con sesión." },
      { id: "sample", label: "Contenido de muestra", src: "/home?state=sample", notes: "Muestra explícita de noticias y eventos del ámbito; aviso visible. No sustituye APIs vacías automáticamente." },
      { id: "loading", label: "Carga", src: "/home?state=loading" },
      { id: "empty", label: "Vacío", src: "/home?state=empty" },
      { id: "error", label: "Error", src: "/home?state=error" },
      { id: "town-choice", label: "Elección de demostración (CP 00000)", src: "/postal-code", notes: "Escribir 00000 abre BubbleSheet con TownChoiceList (lista GET /api/v1/towns, agrupaciones plegadas, cuatro estados). Entrar guarda la elección y marca isShowcase: píldora «Demostració» arriba al centro del marco." },
      { id: "grouped-scope", label: "Ámbito agrupado (CP 17400)", src: "/home", notes: "Cabecera con TownArt desde Town.artUrl leído en towns/public de UAT por el proxy existente; genérica durante carga, sin ilustración (17404) o si falla. El modo sample también lee el arte real, nunca lo inventa. Cambiar a 17450 en TownPickerSheet cambia la ilustración sin modificar medidas. Etiqueta «El teu poble», línea de ámbito, carrusel existente y noticias conservados." },
      { id: "account-points", label: "Acceso a puntos sin sesión", src: "/home?access=points", notes: "AccountBottomTabs reutiliza el panel contextual de cuenta de todos los interiores, correo y OTP por correo con retorno a puntos; cerrar conserva la pantalla y limpia access." },
      { id: "account-rewards", label: "Acceso a premios sin sesión", src: "/home?access=rewards" },
      { id: "account-profile", label: "Acceso a perfil sin sesión", src: "/home?access=profile", notes: "Hoja de altura por contenido: banda amarilla con PointsCoin y los puntos de registro de usePointsConfig, contexto según destino; correo con ayuda del código de seis cifras, consentimiento y «Continuar» juntos en el cuerpo, sin pie ni hueco inferior; «Inicia sessió» como enlace. Sin redes ni separador por defecto; ?providers=google,facebook,apple las reactiva para revisión. ?ref= sigue aplicándose sin mostrar campo. Completa a 375×667; con teclado, desplazamiento interno." },
      { id: "account-email-request", label: "Último paso dentro de la hoja", src: "/home?access=profile&social=no-email&providers=google,facebook,apple", notes: "Con redes explícitas, al pulsar una red con la casilla aceptada: EmailRequestStep sin aviso rojo, Continuar fijo al pie y Tornar; correo → OTP de seis cifras → destino original. Facebook lo solicita también sin parámetro." },
    ],
  },
  {
    id: "invite",
    label: "Invite",
    path: "/invite", headerNotes: "ScreenHeader como primer hijo, amarillo 500, volver 44px, título a la izquierda en una línea de 16px; alto mínimo 56px y sin hueco a 360/390. Descripción trasladada al primer párrafo del cuerpo; sin acciones de cabecera.",
    states: [
      { id: "guest", label: "Sin sesión", src: "/invite", notes: "Enlace público del municipio: aviso de que sin sesión no hay puntos, accesos a crear cuenta / iniciar sesión y canales WhatsApp · Correu · Facebook · Més opcions · Copia l'enllaç. Sin QR." },
      { id: "account-profile", label: "Acceso a perfil sin sesión", src: "/invite?access=profile", notes: "Panel de cuenta compartido: banda de bienvenida, correo con ayuda, consentimiento y «Continuar» en el cuerpo, sin hueco inferior; sin redes por defecto (solo con ?providers=), invitación de URL silenciosa y sin campo. Estados sociales/piloto completo comunes; contenido conservado al cerrar y retorno a perfil después del OTP." },
      { id: "registered", label: "Con sesión", src: "/invite", seedSession: true, notes: "Solo invitación a amigos: tarjeta «Els teus amics premiats: X de N» con barra de N tramos, texto de cómo funciona con puntos y tope de useInviteRewards(), canales de envío y «El teu codi» con «Copiar». Sin negocios." },
      { id: "limit-1", label: "Tope 1 (alcanzado)", src: "/invite?limit=1", seedSession: true, notes: "X = N: «Has arribat al màxim…» y aviso de que los nuevos amigos ya no suman; canales disponibles." },
      { id: "limit-0", label: "Sin puntos por invitar", src: "/invite?limit=0", seedSession: true, notes: "friendLimit 0: aviso «sense punts», sin tarjeta ni barra ni «0 de 0»; canales y código disponibles." },
      { id: "loading", label: "Cargando", src: "/invite?state=loading", seedSession: true },
      { id: "expired", label: "Sesión caducada", src: "/invite?state=expired", notes: "Estado excepcional: invita a recuperar la sesión antes de generar invitaciones con puntos." },
      { id: "error", label: "Error", src: "/invite?state=error", seedSession: true, notes: "El enlace personal no se ha podido preparar; ofrece «Torna-ho a provar» y no cae a un enlace sin atribución." },
    ],
  },
  {
    id: "my-invitations",
    label: "MyInvitations",
    path: "/my-invitations", headerNotes: "ScreenHeader como primer hijo, amarillo 500, volver 44px, título a la izquierda en una línea de 16px; alto mínimo 56px y sin hueco a 360/390. Descripción trasladada al primer párrafo del cuerpo; sin acciones de cabecera.",
    dynamicContent: true,
    states: [
      { id: "default", label: "Con registros", src: "/my-invitations", seedSession: true, notes: "Datos simulados compartidos con Home y Els meus punts: 1 amic premiat + 1 en procés; resumen «X de N» amics premiats, punts guanyats i pendents (sin «X de N» con ?limit=0). El acceso directo vuelve por defecto a Els meus punts; ?from=home|points|actions conserva la sección de origen. AccountBottomTabs comparte el flujo de acceso contextual." },
      { id: "pending", label: "Punts pendents", src: "/my-invitations?state=pending", seedSession: true, notes: "Incluye un registro completado con recompensa procesándose; los punts pendents no suman a «Punts guanyats»." },
      { id: "loading", label: "Cargando", src: "/my-invitations?state=loading", seedSession: true },
      { id: "empty", label: "Sin registros", src: "/my-invitations?state=empty", seedSession: true, notes: "Mensaje vacío + CTA «Invitar» y aclaración de que compartir no confirma envío ni registro." },
      { id: "error", label: "Error", src: "/my-invitations?state=error", seedSession: true, notes: "Error con «Tornar-ho a provar»." },
    ],
  },
  {
    id: "business-signup",
    label: "BusinessSignup",
    path: "/business-signup", headerNotes: "BrandedFrame conservado: logo centrado sin cambios, cabecera a 0px del borde interior y volver de 44px en la posición izquierda existente.",
    states: [
      { id: "ready", label: "Formulario", src: "/business-signup?ref=pilot-preview&town=Malgrat%20de%20Mar" },
      { id: "loading", label: "Cargando", src: "/business-signup?state=loading" },
      { id: "empty", label: "Vacío", src: "/business-signup?state=empty" },
      { id: "error", label: "Error", src: "/business-signup?state=error" },
      { id: "already", label: "Ya registrado", src: "/business-signup?state=already" },
      { id: "success", label: "Confirmación", src: "/business-signup?state=success" },
    ],
  },
  {
    id: "points-actions",
    label: "PointsActions",
    path: "/points-actions", headerNotes: "ScreenHeader como primer hijo, amarillo 500, volver 44px, título a la izquierda en una línea de 16px; alto mínimo 56px y sin hueco a 360/390.",
    states: [
      { id: "loading", label: "loading", src: "/points-actions?state=loading" },
      { id: "empty", label: "empty", src: "/points-actions?state=empty" },
      { id: "error", label: "error", src: "/points-actions?state=error" },

      {
        id: "guest",
        label: "No registrado",
        src: "/points-actions",
        notes: "Lista de acciones para ganar puntos; el tab 'Accions' está activo y es accesible sin sesión. Sin sesión simulada se muestran los estados del mock.",
      },
      {
        id: "registered",
        label: "Registrado",
        src: "/points-actions",
        seedSession: true,
        notes: "Lista de acciones para ganar puntos con sesión simulada. El tab 'Accions' está activo; ejemplos unificados 500 cumpleaños, 20 escaneo y 50 primer escaneo, no puntos reales.",
      },
      { id: "account-points", label: "Acceso a puntos sin sesión", src: "/points-actions?access=points" },
      { id: "account-rewards", label: "Acceso a canjes sin sesión", src: "/points-actions?access=rewards" },
      { id: "account-profile", label: "Acceso a perfil sin sesión", src: "/points-actions?access=profile" },
    ],
  },
  {
    id: "historial-punts",
    label: "HistorialPunts",
    path: "/points-history", headerNotes: "ScreenHeader como primer hijo, amarillo 500, volver 44px, título a la izquierda en una línea de 16px; alto mínimo 56px y sin hueco a 360/390.",
    states: [
      { id: "loading", label: "loading", src: "/points-history?state=loading", seedSession: true },
      { id: "empty", label: "empty", src: "/points-history?state=empty", seedSession: true },
      { id: "error", label: "error", src: "/points-history?state=error", seedSession: true },

      {
        id: "registered",
        label: "Registrado",
        src: "/points-history",
        seedSession: true,
        notes: "Cuenta simulada persistida por usuario, saldo con signo y canjes vinculados al mismo historial. Cabecera común y arrastre vertical; estados explícitos. Historial de transacciones con filtros y resumen de saldo. Incluye la fila «Punts per invitacions» con el total histórico concedido y acceso al seguimiento. AccountBottomTabs comparte el acceso contextual sin sesión y abre destinos directamente con sesión; «Els meus punts» activo.",
      },
    ],
  },

  {
    id: "agenda",
    label: "Agenda",
    path: "/events", headerNotes: "ScreenHeader como primer hijo, amarillo 500, volver 44px, título a la izquierda en una línea de 16px; alto mínimo 56px y sin hueco a 360/390. Fecha en una frase y campana; filtros y pestañas conservados.",
    dynamicContent: true, // eventos remotos (Supabase)
    states: [
      {
        id: "default",
        label: "Por defecto",
        src: "/events",
        notes: "Una sola consulta paginada completa por municipio/rango/idioma. Fechas en píldoras separadas como Premios: blanco inactivo, amarillo activo y texto azul, sin marco exterior. Categorías y conteos derivados de esa lista, selección múltiple y menú junto a fechas. Campana abre el panel compartido y marca leído al abrir; arrastre vertical.",
      },
      { id: "sample", label: "Agenda de muestra", src: "/events?state=sample", notes: "CP 17400: seis eventos de tres poblaciones intercalados por fecha, etiquetas y filtro Població. Fechas relativas, sin consultas de eventos/categorías reales." },
      { id: "grouped", label: "Agenda del ámbito (CP 17400)", src: "/events", notes: "Una consulta por población en paralelo; lista única por fecha con TownTag. Dos desplegables compactos en la fila de WhenTabs, sin desbordar a 360px. Selección única de población y conteos de categorías sobre esa población; fallos parciales discretos. CP 08380 conserva la lista sin etiquetas ni filtro de población." },
      { id: "loading", label: "Carga", src: "/events?state=loading" },
      { id: "empty", label: "Vacío", src: "/events?state=empty" },
      { id: "error", label: "Error", src: "/events?state=error" },
    ],
  },

  {
    id: "evento",
    label: "Evento",
    path: "/event", headerNotes: "BrandedFrame conservado: logo centrado sin cambios, cabecera a 0px del borde interior y volver de 44px en la posición izquierda existente.",
    dynamicContent: true,
    states: [
      { id: "notfound", label: "Sin id", src: "/event" },
      {
        id: "detail",
        label: "Detalle",
        src: "/event?id=d981284158e506fe00adc07973b5c3645d10a9e169ab69c6acd985eb3a887359",
      },
    ],
  },
  {
    id: "noticias",
    label: "Noticias",
    path: "/news", headerNotes: "ScreenHeader como primer hijo, amarillo 500, volver 44px, título a la izquierda en una línea de 16px; alto mínimo 56px y sin hueco a 360/390. Fecha en una frase y segunda línea de ámbito solo si agrupado (66px). Campana compartida.",
    states: [
      { id: "happy", label: "Feliz", src: "/news", notes: "Municipio único, noticias completas paginadas y caché compartida con campanas. Campana abre NotificationsOverlay contenido en el marco; arrastre vertical." },
      { id: "sample", label: "Noticias de muestra", src: "/news?state=sample", notes: "Seis noticias por población, expansión local, procedencia solo en el encabezado propio; vecinas y lista filtrada conservan TownTag." },
      { id: "grouped", label: "Noticias del ámbito (CP 17400)", src: "/news", notes: "Subtítulo del ámbito; FilterChip Totes + poblaciones ordenadas. Cinco noticias propias con expansión en el sitio, seguidas de vecinas mezcladas. Selección de población muestra lista única; TownTag encima del titular. Detalle busca en todo el ámbito y conserva procedencia/fuente. Avisos parciales sin ocultar las demás. CP 08380 sin cambios de composición." },
      { id: "loading", label: "Loading", src: "/news?state=loading" },
      { id: "empty", label: "Vacío", src: "/news?state=empty" },
      { id: "error", label: "Error", src: "/news?state=error" },
      { id: "detail", label: "Detalle", src: "/news?id=not_a1b2c3d4e5f6" },
    ],
  },
  {
    id: "profile",
    label: "Profile",
    path: "/profile", headerNotes: "BrandedFrame conservado: logo centrado sin cambios, cabecera a 0px del borde interior y volver de 44px en la posición izquierda existente.",
    states: [
      { id: "logout-everywhere", label: "Cerrar todas las sesiones", src: "/profile", seedSession: true, notes: "Enlace bajo Tancar sessió → AlertDialog, cancelar sin cambios o confirmar con carga, sonner de éxito y /login. logoutEverywhere vive tras services/access y sigue siendo local. El cierre simple también termina en /login." },
      { id: "logout-error", label: "Fallo al cerrar todas", src: "/profile?state=logout-error", seedSession: true, notes: "El servicio responde error; se mantiene sesión y Perfil, se cierra el cuadro y sonner ofrece Reintentar. El parámetro mantiene el fallo hasta retirarlo." },
      { id: "sign-in-methods", label: "Formas de entrar", src: "/profile?methods=conflict", notes: "SignInMethodsSection: fila de correo y una por red activa o enlazada; fecha corta localizada DD/MM/YYYY en línea propia, sin elipsis; frase de origen (createdWith) e insignia «Primera vegada»; «Afegir» abre BubbleSheet. ?methods=loading|conflict|error|empty." },
      {
        id: "anonymous",
        label: "Sin sesión",
        src: "/profile",
        notes: "Sin sesión se redirige al acceso simulado conservando el destino; los accesos de navegación usan el panel contextual.",
      },
      {
        id: "registered",
        label: "Con sesión",
        src: "/profile",
        seedSession: true,
        notes: "Formulario sin fecha de nacimiento desde useProfile y escritura local mediante services/profile; contact_shared apagado por defecto, deshabilitado sin teléfono y guardado con el resto. Pie legal con dos enlaces de LEGAL_ROUTES y mailto de SUPPORT_EMAIL; fila El meu poble y TownPickerSheet. Invitados siguen detrás de RequireAuth, sin modificación del guard.",
      },
    ],
  },
  {
    id: "premis-canjats",
    label: "PremisCanjats",
    path: "/redeemed-rewards", headerNotes: "ScreenHeader como primer hijo, amarillo 500, volver 44px, título a la izquierda en una línea de 16px; alto mínimo 56px y sin hueco a 360/390.",
    states: [
      { id: "loading", label: "loading", src: "/redeemed-rewards?state=loading", seedSession: true },
      { id: "empty", label: "empty", src: "/redeemed-rewards?state=empty", seedSession: true },
      { id: "error", label: "error", src: "/redeemed-rewards?state=error", seedSession: true },

      {
        id: "default",
        label: "Por defecto",
        src: "/redeemed-rewards",
        seedSession: true,
        notes: "Un único DeviceShell en App. Premios físicos con comercio/dirección e insignias De camino, Ya puedes recogerlo y Recogido; código de cinco dígitos y copia solo en ready_for_pickup, línea informativa en en_route. Vales de saldo intactos. Pendientes reúne en_route/ready_for_pickup; ca/es/en y filtros conservados.",
      },

    ],
  },

  {
    id: "merchants",
    label: "Comercos",
    path: "/merchants", headerNotes: "ScreenHeader como primer hijo, amarillo 500, volver 44px, título a la izquierda en una línea de 16px; alto mínimo 56px y sin hueco a 360/390. Título Comerços; subtítulo de población/nombre del comercio; campana.",
    states: [
      { id: "upcoming", label: "Próximos comercios (A)", src: "/merchants?variant=a", notes: "Mensaje vacío Aviat, els comerços del teu poble." },
      { id: "guest", label: "Sin sesión", src: "/merchants" },
      { id: "grouped", label: "Comercios del ámbito", src: "/merchants", notes: "Comercios reales de la API de producción (una lectura por población del ámbito; vacío si no hay). Descobreix Breda con etiqueta solo en encabezado, vecinas con TownTag; búsqueda del ámbito y menús de categoría/población en la misma fila. Población seleccionada: lista única. CP 08380 conserva composición anterior." },
            { id: "registered", label: "Con sesión", src: "/merchants", seedSession: true },
      { id: "account-points", label: "Acceso a puntos sin sesión", src: "/merchants?access=points", notes: "AccountBottomTabs compone AccountAccessFlow: el mismo panel de Home con banda de bienvenida, consentimiento y correo se abre sobre Comercios, sin redes salvo ?providers=; conserva el destino tras OTP y mantiene la lista al cerrar." },
      { id: "loading", label: "Carga", src: "/merchants?state=loading" },
      { id: "empty", label: "Vacío", src: "/merchants?state=empty" },
      { id: "error", label: "Error recuperable", src: "/merchants?state=error" },
    ],
  },
  {
    id: "merchant-detail", label: "ComercDetall", path: "/merchants/forn-rovira", headerNotes: "ScreenHeader como primer hijo, amarillo 500, volver 44px, título a la izquierda en una línea de 16px; alto mínimo 56px y sin hueco a 360/390. Título Comerços; subtítulo de población/nombre del comercio; campana.",
    states: [
      { id: "unvisited", label: "Sin visitar", src: "/merchants/forn-rovira", notes: "Datos mediante useShop; municipio y panel de notificaciones compartidos con Agenda; distancia oculta si es null." },
      { id: "visited", label: "Visitado", src: "/merchants/cafe-del-mar" },
      { id: "loading", label: "Carga", src: "/merchants/forn-rovira?state=loading" },
      { id: "empty", label: "No encontrado", src: "/merchants/forn-rovira?state=empty" },
      { id: "error", label: "Error recuperable", src: "/merchants/forn-rovira?state=error" },
    ],
  },
  {
    id: "scanner",
    label: "Scanner",
    path: "/scanner", headerNotes: "ScreenHeader como primer hijo, amarillo 500, volver 44px, título a la izquierda en una línea de 16px; alto mínimo 56px y sin hueco a 360/390. Sin logo propio ni relleno del padre; controles del visor conservados.",
    states: [{ id: "default", label: "Lectura", src: "/scanner", notes: "scannerService.scan y tipos de types/scan; escaneo mock suma 20 solo en la cuenta simulada, total deriva del ledger compartido. Casos: éxito, ya visitado, código inválido, QR caducado y sin conexión." }],
  },
];

export const getScreenById = (id: string): PreviewScreen => {
  const screen = PREVIEW_SCREENS.find((s) => s.id === id);
  if (!screen) throw new Error(`Pantalla no registrada en preview-manifest: ${id}`);
  return screen;
};
