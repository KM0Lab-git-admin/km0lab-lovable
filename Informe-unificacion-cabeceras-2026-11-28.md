# Informe · Unificación de cabeceras interiores

## Resultado

Una etapa completada. Pendiente de revisión del usuario. ScreenHeader es presentacional: title, subtitle (texto o hasta dos líneas), onBack, backAriaLabel y actions. Sin rutas, hooks de idioma ni datos dentro de la cabecera.

- Amarillo 500 y sombra de Inicio; volver 44×44 px; título de 16 px, font-brand, peso 900, alineado a la izquierda y sin cortes; subtítulos de 12 px en líneas fijas.
- Alto de 56 px sin subtítulo o con una línea; 66 px con dos líneas (Notícies en ámbitos agrupados). El alto no cambia entre 360 y 390 para el mismo contenido.
- Fecha actual localizada en una frase: «Dissabte 28 de novembre», «Sábado 28 de noviembre», «Saturday 28 November». Sin calendario decorativo ni fragmentos sueltos.
- Comerços pone población/ámbito en el subtítulo; el cuerpo conserva el número de establecimientos y aviso de puntos, sin el título repetido. Detalle usa el nombre del comercio, con elipsis permitida.
- Convida y Les meves invitacions trasladan la descripción al primer párrafo; el botón Invitar de seguimiento queda en el cuerpo para conservar su acción.
- Escàner usa volver y título Escaneja; sin relleno superior/lateral del contenedor que separe su fondo del marco. Controles del visor y flujo conservados.
- BrandedFrame conserva logo, fondo, alto de cabecera y posición izquierda del botón; solo cambia volver de 40 a 44 px.

## Inventario: antes y después

Mediciones con Playwright en la app, catalán, cuenta simulada registrada y CP 08380, a altura 844 px. Distancia medida desde el borde INTERIOR del marco (se excluye su borde de 2 px). Cada celda indica **distancia / alto**, en px. «—» significa que no existe cabecera. Se midieron los valores reales, no los estimados del encargo: Convida medía 89 px también a 390 en este estado.

| Pantalla / ruta | Antes 360 | Después 360 | Antes 390 | Después 390 | Componente antes → después |
|---|---:|---:|---:|---:|---|
| Inicio · `/home` | 0 / 90 | 0 / 90 | 0 / 90 | 0 / 90 | HomeHero principal → HomeHero principal |
| Onboarding · `/onboarding` | — | — | — | — | Sin cabecera → Sin cabecera |
| Com funciona · `/how-it-works` | — | — | — | — | Sin cabecera → Sin cabecera |
| Codi postal · `/postal-code` | 0 / 72 | 0 / 72 | 0 / 72 | 0 / 72 | BrandedFrame → BrandedFrame |
| Entrar · `/login` | 0 / 72 | 0 / 72 | 0 / 72 | 0 / 72 | BrandedFrame → BrandedFrame |
| Convida · `/invite` | 0 / 89 | 0 / 56 | 0 / 89 | 0 / 56 | header propio → ScreenHeader |
| Les meves invitacions · `/my-invitations` | 0 / 117 | 0 / 56 | 0 / 73 | 0 / 56 | header propio → ScreenHeader |
| Historial · `/points-history` | 0 / 64 | 0 / 56 | 0 / 64 | 0 / 56 | ScreenHeader anterior → ScreenHeader |
| Accions · `/points-actions` | 0 / 64 | 0 / 56 | 0 / 64 | 0 / 56 | ScreenHeader anterior → ScreenHeader |
| Premis · `/rewards` | 0 / 64 | 0 / 56 | 0 / 64 | 0 / 56 | ScreenHeader anterior → ScreenHeader |
| Premis bescanviats · `/redeemed-rewards` | 0 / 64 | 0 / 56 | 0 / 64 | 0 / 56 | ScreenHeader anterior → ScreenHeader |
| Agenda · `/events` | 0 / 60 | 0 / 56 | 0 / 60 | 0 / 56 | HomeHero interior + ScreenTitle → ScreenHeader |
| Notícies · `/news` | 12 / 60 | 0 / 56 | 12 / 60 | 0 / 56 | HomeHero interior + ScreenTitle → ScreenHeader |
| Comerços · `/merchants` | 0 / 60 | 0 / 56 | 0 / 60 | 0 / 56 | HomeHero interior → ScreenHeader |
| Detall del comerç · `/merchants/forn-rovira` | 0 / 60 | 0 / 56 | 0 / 60 | 0 / 56 | HomeHero interior → ScreenHeader |
| Escàner · `/scanner` | 20 / 72 | 0 / 56 | 20 / 72 | 0 / 56 | header propio dentro de BrandedFrame → ScreenHeader |
| Perfil · `/profile` | 0 / 72 | 0 / 72 | 0 / 72 | 0 / 72 | BrandedFrame → BrandedFrame |
| Alta de negocio · `/business-signup` | 0 / 72 | 0 / 72 | 0 / 72 | 0 / 72 | BrandedFrame → BrandedFrame |
| Comprova el correu · `/check-email` | 0 / 72 | 0 / 72 | 0 / 72 | 0 / 72 | BrandedFrame → BrandedFrame |

Notícies con CP 17400: **0 / 66** a ambos anchos, en ca/es/en. Con CP 08380: **0 / 56**. Detall d’esdeveniment y Resultat de l’escaneig, fuera de las 19 rutas solicitadas, heredan el mismo botón de 44 px de BrandedFrame. Idioma no se modifica.

## Títulos y comprobaciones

**Ningún título ha quedado fuera de una línea.** Probados todos los títulos reales en ca/es/en a 360 y 390, incluida Convida con y sin sesión. El más ancho fue «Acciones para ganar puntos»: 234,3 px a 16 px, con 280 px disponibles. Incluso cabe en los 236 px de la rejilla con campana; no hace falta abreviar ni proponer alternativa.

- 91 comprobaciones de navegador: 66 combinaciones de cabecera interior × idioma × ancho, 24 combinaciones de estados loading/empty/error/sample en Notícies/Agenda/Comerços y una de Convida sin sesión.
- Distancia superior y lateral: 0; primer hijo de la columna; volver 44×44; título completo en una línea; sin desbordamiento horizontal. Altos iguales entre anchos para cada idioma y contenido.
- Campana abierta desde Agenda en ambos anchos; volver del escáner navega a Comerços. Cero errores de ejecución en esas comprobaciones.
- 255 pruebas existentes aprobadas en 37 archivos. Hay avisos preexistentes de act() y de futuras opciones de React Router; no fallan pruebas.
- Compilación y comprobación automática de tipos correctas. Sin dependencias nuevas, sin cambios de lógica ni de contratos de servicios.

## Retirado y conservado

- Eliminado ScreenTitle.tsx y todos sus imports; desaparecen el calendario decorativo y Avui/día/fecha como piezas de cabecera.
- Retirada variante onBack de HomeHero y sus props onBack, backAriaLabel, greetingSlot, showHowItWorks y onHowItWorks. Conservado el resultado de la variante principal y sus props todavía usadas.
- Retirados envoltorios -mt-2/-mt-5 y padding superior de los padres de las cabeceras de Notícies/Agenda; el escáner neutraliza solo el padding de su propio contenedor.
- Ninguna de las 11 páginas interiores migradas conserva bg-km0-yellow-400. Para cumplir esa comprobación literal, los siete usos de fondo 400 del cuerpo en Agenda, Accions, Detall del comerç y Escàner pasan a 500; no cambian contenido, controles ni comportamiento. Se conservan otros tonos semánticos de texto/estados y los componentes compartidos de cuerpo.
- HomeHero principal, TownArt, Km0Logo y su fichero, Home, barra inferior, Onboarding, Com funciona e Idioma conservados. Login/PostalCode/CheckEmail no editados; reciben únicamente el cambio de botón compartido.

## Archivos tocados

- `AGENTS.md`
- `roadmap.md`
- `src/components/BrandedFrame.tsx`
- `src/components/HomeHero.tsx`
- `src/components/ScreenHeader.tsx`
- `src/components/ScreenTitle.tsx` (eliminado)
- `src/design-system/preview-manifest.ts`
- `src/lib/i18n.ts`
- `src/pages/Agenda.tsx`
- `src/pages/ComercDetall.tsx`
- `src/pages/Comercos.tsx`
- `src/pages/HistorialPunts.tsx`
- `src/pages/Invite.tsx`
- `src/pages/MyInvitations.tsx`
- `src/pages/Noticias.tsx`
- `src/pages/PointsActions.tsx`
- `src/pages/Premis.tsx`
- `src/pages/PremisCanjats.tsx`
- `src/pages/Scanner.tsx`
- `Informe-unificacion-cabeceras-2026-11-28.md` (este informe).

La memoria del proyecto registra la regla visual común. Sin trabajo de backend pendiente para este encargo. Se detiene aquí para revisión.
