import type { Lang } from "@/lib/i18n";
import type { LegalDocumentContent } from "@/types/legal";

export const LEGAL_PRIVACY: Record<Lang, LegalDocumentContent> = {
  "ca": {
    "version": "**Darrera actualització: 28 de novembre de 2026**",
    "introduction": [],
    "sections": [
      {
        "title": "1. Qui tracta les teves dades",
        "blocks": [
          {
            "type": "paragraph",
            "text": "Albert Malleu Poch, que opera amb el nom KM0 LAB. NIF: 38846243W. Domicili: Calle del Mar 65, local bajo, 08380 Malgrat de Mar. Correu per a qualsevol qüestió sobre les teves dades: **info@km0lab.com**."
          },
          {
            "type": "paragraph",
            "text": "KM0 LAB organitza el programa pilot de punts de comerç local a la teva població i decideix com es fan servir les teves dades. L'entitat que impulsa el pilot a la teva població (una associació de comerciants o l'ajuntament) ens ajuda a gestionar-lo i només veu el que s'explica al punt 5."
          }
        ]
      },
      {
        "title": "2. Quines dades tractem",
        "blocks": [
          {
            "type": "paragraph",
            "text": "**Si et registres com a veí o veïna**"
          },
          {
            "type": "list",
            "items": [
              "Per entrar: el teu correu electrònic, si entres amb un codi; o, si entres amb Google, Facebook o Apple, el teu nom, el teu correu i un identificador del teu compte en aquesta xarxa. Si Apple amaga el teu correu, guardem l'adreça de reenviament que ens dona Apple.",
              "Per on vas entrar la primera vegada (correu, Google, Facebook o Apple), amb quines maneres pots entrar i quan en vas fer servir cadascuna per última vegada.",
              "El teu codi postal, que diu a quina població pertanys, i el teu idioma.",
              "Si els afegeixes tu: nom i cognoms i telèfon.",
              "El que fas al programa: punts guanyats i gastats, comerços dels quals has escanejat el codi i quan, premis bescanviats i el seu codi de val, i les invitacions que has enviat o amb què t'has registrat.",
              "Les dates d'alta, de cada moviment i de quan vas acceptar les condicions."
            ]
          },
          {
            "type": "paragraph",
            "text": "**Si registres un comerç**"
          },
          {
            "type": "list",
            "items": [
              "Dades del negoci: nom, NIF, adreça, codi postal, telèfon, web, horari, categories, descripció, logotip i fotos.",
              "Correu de contacte i, si el dones, nom de la persona que el gestiona.",
              "Escanejos rebuts i vals validats."
            ]
          },
          {
            "type": "paragraph",
            "text": "**Si ens escrius des del formulari del web**"
          },
          {
            "type": "list",
            "items": [
              "Nom, càrrec, entitat, municipi, correu i el que ens expliquis."
            ]
          },
          {
            "type": "paragraph",
            "text": "**Si reserves una reunió des del web**"
          },
          {
            "type": "list",
            "items": [
              "Nom, correu i el que escriguis al calendari de reserves (Calendly)."
            ]
          },
          {
            "type": "paragraph",
            "text": "**Si ets el contacte d'un ajuntament o d'una associació**"
          },
          {
            "type": "list",
            "items": [
              "El nom de l'entitat i el càrrec, correu, telèfon o adreça que l'entitat publica al seu web o a la guia municipal. Els fem servir només per proposar-vos el programa."
            ]
          },
          {
            "type": "paragraph",
            "text": "**Dades tècniques**"
          },
          {
            "type": "list",
            "items": [
              "Els servidors registren durant un temps curt l'adreça IP i l'hora de cada petició, perquè el servei funcioni i per detectar abusos."
            ]
          },
          {
            "type": "paragraph",
            "text": "No demanem dades de salut, ideologia ni cap altra dada especialment protegida, ni dades bancàries."
          }
        ]
      },
      {
        "title": "3. Per a què les fem servir i amb quina base legal",
        "blocks": [
          {
            "type": "table",
            "headers": [
              "Per a què",
              "Dades",
              "Base legal"
            ],
            "rows": [
              [
                "Crear el teu compte, deixar-te entrar i fer funcionar el programa: sumar punts, bescanviar premis, convidar altres persones",
                "Compte, activitat, correu i maneres d'entrar",
                "Les condicions del pilot que acceptes en registrar-te: és necessari per donar-te el servei (RGPD, art. 6.1.b)"
              ],
              [
                "Que l'entitat et pugui trucar per alguna cosa del programa",
                "Telèfon",
                "El teu consentiment: només si actives «compartir el meu telèfon» al perfil. El pots desactivar quan vulguis (RGPD, art. 6.1.a)"
              ],
              [
                "Enviar-te el codi d'accés i avisos del programa (canvis, final del pilot)",
                "Correu",
                "Necessari per al servei (art. 6.1.b). **No t'enviem publicitat**"
              ],
              [
                "Evitar trampes: comptes repetits, escanejos sense passar pel comerç",
                "Compte i activitat",
                "El nostre interès legítim que el programa sigui just per a tothom (art. 6.1.f)"
              ],
              [
                "Mostrar la fitxa del comerç a l'App",
                "Dades del negoci",
                "Les condicions que accepta el comerç en registrar-se (art. 6.1.b). El correu de contacte i el NIF **no** es publiquen"
              ],
              [
                "Saber si el pilot funciona: xifres de visites, registres (i per on entren: correu o cada xarxa), escanejos i bescanvis per població i dia",
                "Sempre agregades, mai per persona",
                "El nostre interès legítim a mesurar el pilot (art. 6.1.f)"
              ],
              [
                "Organitzar la reunió que reserves des del web",
                "Dades de la reserva",
                "La teva petició (art. 6.1.b)"
              ],
              [
                "Respondre qui escriu des del web",
                "Dades del formulari",
                "La teva petició (art. 6.1.b) i el nostre interès a atendre-la (art. 6.1.f)"
              ],
              [
                "Proposar el programa a ajuntaments i associacions",
                "Contacte publicat per l'entitat",
                "El nostre interès legítim a relacionar-nos amb l'entitat (art. 6.1.f; LOPDGDD, art. 19). Si ens dius que no, deixem de contactar-te. Ho guardem fins a 24 mesos des de l'últim contacte"
              ]
            ]
          },
          {
            "type": "paragraph",
            "text": "No prenem decisions automàtiques sobre tu ni fem perfils per a publicitat."
          }
        ]
      },
      {
        "title": "4. Quant de temps les guardem",
        "blocks": [
          {
            "type": "list",
            "items": [
              "**El teu compte i la teva activitat:** mentre tinguis el compte. El pilot dura 60 dies i després hi ha 30 dies més per bescanviar punts. Si el programa no continua, esborrem o anonimitzem els comptes **3 mesos després que acabi el pilot**. Si continua, t'ho direm abans i et podràs donar de baixa.",
              "**Si demanes la baixa:** esborrem les teves dades o les deixem anònimes (els moviments de punts i els bescanvis queden només com a xifres, sense res que t'identifiqui). Ho fem en un mes com a màxim.",
              "**Codis d'accés:** caduquen als 10 minuts. Només en guardem una empremta, mai el codi.",
              "**Connexió amb Google, Facebook o Apple:** mentre tinguis el compte. Les claus que ens envien en entrar les comprovem i les descartem: no les guardem.",
              "**Formulari del web:** fins a 24 mesos des de l'últim contacte.",
              "**Registres tècnics dels servidors i de l'enviament de correu:** els que fixa cada proveïdor, normalment dies o setmanes (el de correu, 30 dies).",
              "Si una llei ens obliga a guardar alguna cosa més temps (per exemple, per a una reclamació), la guardem bloquejada, sense fer-la servir, només aquest temps (LOPDGDD, art. 32)."
            ]
          }
        ]
      },
      {
        "title": "5. Qui més veu les teves dades",
        "blocks": [
          {
            "type": "paragraph",
            "text": "**Dins del programa**"
          },
          {
            "type": "list",
            "items": [
              "**L'entitat que impulsa el pilot**, des del seu panell de gestió: el teu nom, el teu correu, la teva població, els teus punts, els teus moviments i els teus bescanvis, per gestionar el pilot. El telèfon només si l'has compartit. L'entitat treballa per al programa i no pot fer servir les teves dades per a res més.",
              "**Els comerços** veuen quantes persones han escanejat el seu codi i validen els vals que els ensenyes. No veuen el teu correu ni el teu telèfon.",
              "**Si et registres amb l'enllaç d'invitació d'una altra persona**, aquesta persona veurà el teu nom (o el teu àlies) a la seva llista d'invitacions.",
              "**Qualsevol que faci servir l'App** veu la fitxa pública de cada comerç."
            ]
          },
          {
            "type": "paragraph",
            "text": "**Proveïdors que treballen per a nosaltres** (encarregats del tractament). Només tracten les dades per donar-nos el seu servei:"
          },
          {
            "type": "table",
            "headers": [
              "Proveïdor",
              "Què fa",
              "On"
            ],
            "rows": [
              [
                "Railway Corporation",
                "Servidors i base de dades de l'App",
                "Empresa dels EUA"
              ],
              [
                "Vercel Inc.",
                "Allotja l'App web, el backoffice i el web",
                "EUA"
              ],
              [
                "Plus Five Five, Inc. (Resend)",
                "Envia els correus amb el codi d'accés i els del formulari del web",
                "Guarda els seus registres als EUA"
              ],
              [
                "OpenAI Ireland Ltd.",
                "Tradueix els textos que publiquen els comerços i prepara l'agenda i les notícies a partir d'informació pública. **No rep dades de veïns**",
                "Irlanda; les pot tractar fora de la UE"
              ],
              [
                "Google (Google Fonts)",
                "Serveix la tipografia de l'App; rep l'adreça IP del teu navegador",
                "EUA"
              ],
              [
                "Calendly",
                "Gestiona les reserves de reunions des del web",
                "EUA"
              ],
              [
                "Brevo SAS",
                "Guarda els contactes d'ajuntaments i associacions i n'envia els correus",
                "França (UE)"
              ]
            ]
          },
          {
            "type": "paragraph",
            "text": "**Si entres amb Google, Facebook o Apple.** Google, Meta (Facebook) i Apple no treballen per a nosaltres: gestionen el teu compte amb les seves pròpies polítiques de privacitat. Quan tries entrar amb una d'elles, ens confirma qui ets i ens passa les dades del punt 2, i sap que has entrat a KM0 LAB. No els enviem res més teu ni publiquem res en nom teu."
          },
          {
            "type": "paragraph",
            "text": "**Transferències fora de la Unió Europea.** Alguns d'aquests proveïdors són empreses dels EUA. Aquestes transferències s'emparen en les clàusules contractuals tipus de la Comissió Europea que inclouen els seus contractes i, quan el proveïdor hi està adherit, en el Marc de Privacitat de Dades UE-EUA."
          },
          {
            "type": "paragraph",
            "text": "**No venem les teves dades** ni les cedim a ningú més, llevat que una llei o un jutge ens hi obligui."
          }
        ]
      },
      {
        "title": "6. Què guardem al teu mòbil o navegador",
        "blocks": [
          {
            "type": "paragraph",
            "text": "Només el necessari perquè l'App funcioni: la sessió, l'idioma, el codi postal i la població, i, si arribes per una invitació, el seu codi durant 30 dies perquè la persona que et va convidar rebi els seus punts. Res d'això serveix per a publicitat."
          },
          {
            "type": "paragraph",
            "text": "Els botons de Google, Facebook i Apple només es carreguen quan en prems un. Llavors aquella empresa pot guardar galetes seves per fer l'entrada, segons la seva política."
          },
          {
            "type": "paragraph",
            "text": "Per saber quantes visites rep l'App, comptem cada visita amb la població i el dia. No guardem res al teu dispositiu per fer-ho, ni cap dada que t'identifiqui."
          },
          {
            "type": "paragraph",
            "text": "El web km0lab.com només guarda el teu idioma. El vídeo de YouTube i el calendari de Calendly s'expliquen a la seva política de galetes."
          }
        ]
      },
      {
        "title": "7. Els teus drets",
        "blocks": [
          {
            "type": "paragraph",
            "text": "Ens pots demanar en qualsevol moment:"
          },
          {
            "type": "list",
            "items": [
              "**Veure** quines dades tenim teves i rebre'n una còpia.",
              "**Corregir** les que estiguin malament (gairebé totes les pots canviar tu al perfil).",
              "**Esborrar** el teu compte i les teves dades.",
              "**Oposar-te** a un ús concret o demanar que el **limitem**.",
              "**Endur-te-les** en un format que es pugui llegir amb un ordinador.",
              "**Retirar el consentiment** per compartir el telèfon, desactivant-lo al perfil."
            ]
          },
          {
            "type": "paragraph",
            "text": "**Com:** escriu a **info@km0lab.com** des del correu amb què et vas registrar, dient què vols. Si no saps quin correu és (per exemple, perquè Apple el va amagar), escriu-nos igualment i et direm com confirmar que ets tu."
          },
          {
            "type": "paragraph",
            "text": "**Esborrar el compte si vas entrar amb Google, Facebook o Apple:** demana-ho igual, a info@km0lab.com. Esborrem el compte i la connexió amb la xarxa. Per treure'ns també el permís des de la xarxa, fes-ho a la configuració del teu compte de Google, Facebook o Apple. És gratuït. Et responem en un mes com a màxim (RGPD, art. 12.3)."
          },
          {
            "type": "paragraph",
            "text": "Si creus que no hem respectat els teus drets, pots reclamar davant l'**Agència Espanyola de Protecció de Dades** (www.aepd.es)."
          }
        ]
      },
      {
        "title": "8. Edat mínima",
        "blocks": [
          {
            "type": "paragraph",
            "text": "Per participar al pilot cal tenir **14 anys o més**. Si sabem que s'ha registrat una persona més petita, n'esborrem el compte."
          }
        ]
      },
      {
        "title": "9. Seguretat",
        "blocks": [
          {
            "type": "paragraph",
            "text": "Entres amb un codi d'un sol ús que t'enviem per correu i caduca als 10 minuts, o amb el teu compte de Google, Facebook o Apple. No et demanem cap contrasenya ni veiem la de la teva xarxa. Les connexions van xifrades. Només poden veure les teves dades les persones que les necessiten per al programa. Si hi hagués una fallada de seguretat que posés en risc les teves dades, ho comunicaríem a l'autoritat en 72 hores (RGPD, art. 33) i, si el risc fos alt, també a tu."
          }
        ]
      },
      {
        "title": "10. Canvis",
        "blocks": [
          {
            "type": "paragraph",
            "text": "Si canviem aquesta política t'ho direm a l'App abans que s'apliqui. La data de dalt indica l'última versió."
          }
        ]
      }
    ]
  },
  "es": {
    "version": "**Última actualización: 28 de noviembre de 2026**",
    "introduction": [],
    "sections": [
      {
        "title": "1. Quién trata tus datos",
        "blocks": [
          {
            "type": "paragraph",
            "text": "Albert Malleu Poch, que opera con el nombre KM0 LAB. NIF: 38846243W. Domicilio: Calle del Mar 65, local bajo, 08380 Malgrat de Mar. Correo para cualquier cosa sobre tus datos: **info@km0lab.com**."
          },
          {
            "type": "paragraph",
            "text": "KM0 LAB organiza el programa piloto de puntos de comercio local en tu población y decide cómo se usan tus datos. La entidad que impulsa el piloto en tu población (una asociación de comerciantes o el ayuntamiento) nos ayuda a gestionarlo y solo ve lo que se explica en el punto 5."
          }
        ]
      },
      {
        "title": "2. Qué datos tratamos",
        "blocks": [
          {
            "type": "paragraph",
            "text": "**Si te registras como vecino o vecina**"
          },
          {
            "type": "list",
            "items": [
              "Para entrar: tu correo electrónico, si entras con un código; o, si entras con Google, Facebook o Apple, tu nombre, tu correo y un identificador de tu cuenta en esa red. Si Apple oculta tu correo, guardamos la dirección de reenvío que nos da Apple.",
              "Por dónde entraste la primera vez (correo, Google, Facebook o Apple), con qué formas puedes entrar y cuándo usaste cada una por última vez.",
              "Tu código postal, que dice a qué población perteneces, y tu idioma.",
              "Si los añades tú: nombre y apellidos y teléfono.",
              "Lo que haces en el programa: puntos ganados y gastados, comercios cuyo código has escaneado y cuándo, premios canjeados y su código de vale, y las invitaciones que has enviado o con las que te has registrado.",
              "Las fechas de alta, de cada movimiento y de cuándo aceptaste las condiciones."
            ]
          },
          {
            "type": "paragraph",
            "text": "**Si registras un comercio**"
          },
          {
            "type": "list",
            "items": [
              "Datos del negocio: nombre, NIF, dirección, código postal, teléfono, web, horario, categorías, descripción, logo y fotos.",
              "Correo de contacto y, si lo das, nombre de la persona que lo gestiona.",
              "Escaneos recibidos y vales validados."
            ]
          },
          {
            "type": "paragraph",
            "text": "**Si nos escribes desde el formulario de la web**"
          },
          {
            "type": "list",
            "items": [
              "Nombre, cargo, entidad, municipio, correo y lo que nos cuentes."
            ]
          },
          {
            "type": "paragraph",
            "text": "**Si reservas una reunión desde la web**"
          },
          {
            "type": "list",
            "items": [
              "Nombre, correo y lo que escribas en el calendario de reservas (Calendly)."
            ]
          },
          {
            "type": "paragraph",
            "text": "**Si eres el contacto de un ayuntamiento o de una asociación**"
          },
          {
            "type": "list",
            "items": [
              "El nombre de la entidad y el cargo, correo, teléfono o dirección que la entidad publica en su web o en la guía municipal. Los usamos solo para proponeros el programa."
            ]
          },
          {
            "type": "paragraph",
            "text": "**Datos técnicos**"
          },
          {
            "type": "list",
            "items": [
              "Los servidores registran durante un tiempo corto la dirección IP y la hora de cada petición, para que el servicio funcione y para detectar abusos."
            ]
          },
          {
            "type": "paragraph",
            "text": "No pedimos datos de salud, ideología ni ningún otro dato especialmente protegido, ni datos bancarios."
          }
        ]
      },
      {
        "title": "3. Para qué los usamos y con qué base legal",
        "blocks": [
          {
            "type": "table",
            "headers": [
              "Para qué",
              "Datos",
              "Base legal"
            ],
            "rows": [
              [
                "Crear tu cuenta, dejarte entrar y hacer funcionar el programa: sumar puntos, canjear premios, invitar a otras personas",
                "Cuenta, actividad, correo y formas de entrar",
                "Las condiciones del piloto que aceptas al registrarte: es necesario para darte el servicio (RGPD, art. 6.1.b)"
              ],
              [
                "Que la entidad pueda llamarte por algo del programa",
                "Teléfono",
                "Tu consentimiento: solo si activas «compartir mi teléfono» en tu perfil. Lo puedes desactivar cuando quieras (RGPD, art. 6.1.a)"
              ],
              [
                "Enviarte el código de acceso y avisos del programa (cambios, fin del piloto)",
                "Correo",
                "Necesario para el servicio (art. 6.1.b). **No te enviamos publicidad**"
              ],
              [
                "Evitar trampas: cuentas repetidas, escaneos sin pasar por el comercio",
                "Cuenta y actividad",
                "Nuestro interés legítimo en que el programa sea justo para todos (art. 6.1.f)"
              ],
              [
                "Mostrar la ficha del comercio en la App",
                "Datos del negocio",
                "Las condiciones que acepta el comercio al registrarse (art. 6.1.b). El correo de contacto y el NIF **no** se publican"
              ],
              [
                "Saber si el piloto funciona: cifras de visitas, registros (y por dónde entran: correo o cada red), escaneos y canjes por población y día",
                "Siempre agregados, nunca por persona",
                "Nuestro interés legítimo en medir el piloto (art. 6.1.f)"
              ],
              [
                "Organizar la reunión que reservas desde la web",
                "Datos de la reserva",
                "Tu petición (art. 6.1.b)"
              ],
              [
                "Responder a quien escribe desde la web",
                "Datos del formulario",
                "Tu petición (art. 6.1.b) y nuestro interés en atenderla (art. 6.1.f)"
              ],
              [
                "Proponer el programa a ayuntamientos y asociaciones",
                "Contacto publicado por la entidad",
                "Nuestro interés legítimo en relacionarnos con la entidad (art. 6.1.f; LOPDGDD, art. 19). Si nos dices que no, dejamos de contactarte. Lo guardamos hasta 24 meses desde el último contacto"
              ]
            ]
          },
          {
            "type": "paragraph",
            "text": "No tomamos decisiones automáticas sobre ti ni hacemos perfiles para publicidad."
          }
        ]
      },
      {
        "title": "4. Cuánto tiempo los guardamos",
        "blocks": [
          {
            "type": "list",
            "items": [
              "**Tu cuenta y tu actividad:** mientras tengas la cuenta. El piloto dura 60 días y después hay 30 días más para canjear puntos. Si el programa no continúa, borramos o anonimizamos las cuentas **3 meses después de que acabe el piloto**. Si continúa, te lo diremos antes y podrás darte de baja.",
              "**Si pides la baja:** borramos tus datos o los dejamos anónimos (los movimientos de puntos y canjes quedan solo como cifras, sin nada que te identifique). Lo hacemos en un mes como máximo.",
              "**Códigos de acceso:** caducan a los 10 minutos. Solo guardamos una huella del código, nunca el código.",
              "**Conexión con Google, Facebook o Apple:** mientras tengas la cuenta. Las claves que nos envían al entrar las comprobamos y las descartamos: no las guardamos.",
              "**Formulario de la web:** hasta 24 meses desde el último contacto.",
              "**Registros técnicos de los servidores y del envío de correo:** los que fija cada proveedor, normalmente días o semanas (el de correo, 30 días).",
              "Si una ley nos obliga a guardar algo más tiempo (por ejemplo, para una reclamación), lo guardamos bloqueado, sin usarlo, solo ese tiempo (LOPDGDD, art. 32)."
            ]
          }
        ]
      },
      {
        "title": "5. Quién más ve tus datos",
        "blocks": [
          {
            "type": "paragraph",
            "text": "**Dentro del programa**"
          },
          {
            "type": "list",
            "items": [
              "**La entidad que impulsa el piloto**, desde su panel de gestión: tu nombre, tu correo, tu población, tus puntos, tus movimientos y tus canjes, para gestionar el piloto. Tu teléfono solo si lo has compartido. La entidad trabaja para el programa y no puede usar tus datos para nada más.",
              "**Los comercios** ven cuántas personas han escaneado su código y validan los vales que les enseñas. No ven tu correo ni tu teléfono.",
              "**Si te registras con el enlace de invitación de otra persona**, esa persona verá tu nombre (o tu alias) en su lista de invitaciones.",
              "**Cualquiera que use la App** ve la ficha pública de cada comercio."
            ]
          },
          {
            "type": "paragraph",
            "text": "**Proveedores que trabajan para nosotros** (encargados del tratamiento). Solo tratan los datos para darnos su servicio:"
          },
          {
            "type": "table",
            "headers": [
              "Proveedor",
              "Qué hace",
              "Dónde"
            ],
            "rows": [
              [
                "Railway Corporation",
                "Servidores y base de datos de la App",
                "Empresa de EE. UU."
              ],
              [
                "Vercel Inc.",
                "Aloja la App web, el backoffice y la web",
                "EE. UU."
              ],
              [
                "Plus Five Five, Inc. (Resend)",
                "Envía los correos con el código de acceso y los del formulario de la web",
                "Guarda sus registros en EE. UU."
              ],
              [
                "OpenAI Ireland Ltd.",
                "Traduce los textos que publican los comercios y prepara la agenda y las noticias a partir de información pública. **No recibe datos de vecinos**",
                "Irlanda; puede tratarlos fuera de la UE"
              ],
              [
                "Google (Google Fonts)",
                "Sirve la tipografía de la App; recibe la dirección IP de tu navegador",
                "EE. UU."
              ],
              [
                "Calendly",
                "Gestiona las reservas de reuniones desde la web",
                "EE. UU."
              ],
              [
                "Brevo SAS",
                "Guarda los contactos de ayuntamientos y asociaciones y les envía los correos",
                "Francia (UE)"
              ]
            ]
          },
          {
            "type": "paragraph",
            "text": "**Si entras con Google, Facebook o Apple.** Google, Meta (Facebook) y Apple no trabajan para nosotros: gestionan tu cuenta con sus propias políticas de privacidad. Cuando eliges entrar con una de ellas, nos confirma quién eres y nos pasa los datos del punto 2, y sabe que has entrado en KM0 LAB. No les enviamos nada más tuyo ni publicamos nada en tu nombre."
          },
          {
            "type": "paragraph",
            "text": "**Transferencias fuera de la Unión Europea.** Algunos de estos proveedores son empresas de EE. UU. Esas transferencias se amparan en las cláusulas contractuales tipo de la Comisión Europea que incluyen sus contratos y, cuando el proveedor está adherido, en el Marco de Privacidad de Datos UE-EE. UU."
          },
          {
            "type": "paragraph",
            "text": "**No vendemos tus datos** ni los cedemos a nadie más, salvo que una ley o un juez nos obligue."
          }
        ]
      },
      {
        "title": "6. Qué guardamos en tu móvil o navegador",
        "blocks": [
          {
            "type": "paragraph",
            "text": "Solo lo necesario para que la App funcione: tu sesión, el idioma, el código postal y la población, y, si llegas por una invitación, su código durante 30 días para que la persona que te invitó reciba sus puntos. Nada de esto sirve para publicidad."
          },
          {
            "type": "paragraph",
            "text": "Los botones de Google, Facebook y Apple solo se cargan cuando pulsas uno. Entonces esa empresa puede guardar cookies suyas para hacer la entrada, según su política."
          },
          {
            "type": "paragraph",
            "text": "Para saber cuántas visitas recibe la App, contamos cada visita con la población y el día. No guardamos nada en tu dispositivo para hacerlo, ni ningún dato que te identifique."
          },
          {
            "type": "paragraph",
            "text": "La web km0lab.com solo guarda tu idioma. El vídeo de YouTube y el calendario de Calendly se explican en su política de cookies."
          }
        ]
      },
      {
        "title": "7. Tus derechos",
        "blocks": [
          {
            "type": "paragraph",
            "text": "Puedes pedirnos en cualquier momento:"
          },
          {
            "type": "list",
            "items": [
              "**Ver** qué datos tenemos tuyos y recibir una copia.",
              "**Corregir** los que estén mal (casi todos los puedes cambiar tú en tu perfil).",
              "**Borrar** tu cuenta y tus datos.",
              "**Oponerte** a un uso concreto o pedir que lo **limitemos**.",
              "**Llevártelos** en un formato que se pueda leer con un ordenador.",
              "**Retirar tu consentimiento** para compartir el teléfono, desactivándolo en el perfil."
            ]
          },
          {
            "type": "paragraph",
            "text": "**Cómo:** escribe a **info@km0lab.com** desde el correo con el que te registraste, diciendo qué quieres. Si no sabes cuál es (por ejemplo, porque Apple lo ocultó), escríbenos igualmente y te diremos cómo confirmar que eres tú. Es gratis. Te contestamos en un mes como máximo (RGPD, art. 12.3)."
          },
          {
            "type": "paragraph",
            "text": "**Borrar la cuenta si entraste con Google, Facebook o Apple:** pídelo igual, en info@km0lab.com. Borramos la cuenta y la conexión con la red. Para quitarnos también el permiso desde la red, hazlo en la configuración de tu cuenta de Google, Facebook o Apple."
          },
          {
            "type": "paragraph",
            "text": "Si crees que no hemos respetado tus derechos, puedes reclamar ante la **Agencia Española de Protección de Datos** (www.aepd.es)."
          }
        ]
      },
      {
        "title": "8. Edad mínima",
        "blocks": [
          {
            "type": "paragraph",
            "text": "Para participar en el piloto hay que tener **14 años o más**. Si sabemos que se ha registrado una persona más pequeña, borramos su cuenta."
          }
        ]
      },
      {
        "title": "9. Seguridad",
        "blocks": [
          {
            "type": "paragraph",
            "text": "Entras con un código de un solo uso que te enviamos por correo y caduca a los 10 minutos, o con tu cuenta de Google, Facebook o Apple. No te pedimos ninguna contraseña ni vemos la de tu red. Las conexiones van cifradas. Solo pueden ver tus datos las personas que los necesitan para el programa. Si hubiera un fallo de seguridad que pusiera en riesgo tus datos, lo comunicaríamos a la autoridad en 72 horas (RGPD, art. 33) y, si el riesgo fuera alto, también a ti."
          }
        ]
      },
      {
        "title": "10. Cambios",
        "blocks": [
          {
            "type": "paragraph",
            "text": "Si cambiamos esta política te lo diremos en la App antes de que se aplique. La fecha de arriba indica la última versión."
          }
        ]
      }
    ]
  },
  "en": {
    "version": "**Last updated: 28 November 2026**",
    "introduction": [],
    "sections": [
      {
        "title": "1. Who processes your data",
        "blocks": [
          {
            "type": "paragraph",
            "text": "Albert Malleu Poch, an individual operating under the name KM0 LAB. Tax ID (NIF): 38846243W. Address: Calle del Mar 65, local bajo, 08380 Malgrat de Mar. Email for anything about your data: **info@km0lab.com**."
          },
          {
            "type": "paragraph",
            "text": "KM0 LAB runs the local shopping points pilot in your town and decides how your data is used. The organisation promoting the pilot in your town (a shopkeepers' association or the town council) helps us manage it and can only see what is explained in section 5."
          }
        ]
      },
      {
        "title": "2. What data we process",
        "blocks": [
          {
            "type": "paragraph",
            "text": "**If you sign up as a resident**"
          },
          {
            "type": "list",
            "items": [
              "To sign in: your email address, if you sign in with a code; or, if you sign in with Google, Facebook or Apple, your name, your email and an identifier of your account on that network. If Apple hides your email, we keep the forwarding address Apple gives us.",
              "How you signed in the first time (email, Google, Facebook or Apple), which ways you can sign in and when you last used each one.",
              "Your postal code, which tells us which town you belong to, and your language.",
              "If you add them: first and last name and phone number.",
              "What you do in the programme: points earned and spent, shops whose code you scanned and when, rewards redeemed and their voucher code, and the invitations you sent or signed up with.",
              "The dates you signed up, of each movement and of when you accepted the terms."
            ]
          },
          {
            "type": "paragraph",
            "text": "**If you register a shop**"
          },
          {
            "type": "list",
            "items": [
              "Business details: name, tax ID, address, postal code, phone, website, opening hours, categories, description, logo and photos.",
              "Contact email and, if you give it, the name of the person who runs it.",
              "Scans received and vouchers validated."
            ]
          },
          {
            "type": "paragraph",
            "text": "**If you are the contact person of a town council or an association**"
          },
          {
            "type": "list",
            "items": [
              "The organisation's name and the role, email, phone or address it publishes on its website or in the municipal directory. We only use them to propose the programme."
            ]
          },
          {
            "type": "paragraph",
            "text": "**If you write to us through the website form**"
          },
          {
            "type": "list",
            "items": [
              "Name, role, organisation, town, email and whatever you tell us."
            ]
          },
          {
            "type": "paragraph",
            "text": "**If you book a meeting on the website**"
          },
          {
            "type": "list",
            "items": [
              "Name, email and whatever you write in the booking calendar (Calendly)."
            ]
          },
          {
            "type": "paragraph",
            "text": "**Technical data**"
          },
          {
            "type": "list",
            "items": [
              "Our servers keep the IP address and time of each request for a short period, so the service works and abuse can be detected."
            ]
          },
          {
            "type": "paragraph",
            "text": "We do not ask for health data, beliefs or any other specially protected data, nor for bank details."
          }
        ]
      },
      {
        "title": "3. Why we use it and on what legal basis",
        "blocks": [
          {
            "type": "table",
            "headers": [
              "Purpose",
              "Data",
              "Legal basis"
            ],
            "rows": [
              [
                "Create your account, let you sign in and run the programme: add points, redeem rewards, invite others",
                "Account, activity, email and sign-in methods",
                "The pilot terms you accept when signing up: it is needed to provide the service (GDPR, Art. 6(1)(b))"
              ],
              [
                "Let the organisation call you about the programme",
                "Phone",
                "Your consent: only if you turn on \"share my phone number\" in your profile. You can turn it off at any time (GDPR, Art. 6(1)(a))"
              ],
              [
                "Send you the sign-in code and programme notices (changes, end of the pilot)",
                "Email",
                "Needed for the service (Art. 6(1)(b)). **We do not send you advertising**"
              ],
              [
                "Prevent cheating: duplicate accounts, scans without visiting the shop",
                "Account and activity",
                "Our legitimate interest in keeping the programme fair for everyone (Art. 6(1)(f))"
              ],
              [
                "Show the shop's listing in the App",
                "Business details",
                "The terms the shop accepts when registering (Art. 6(1)(b)). The contact email and tax ID are **not** published"
              ],
              [
                "Know whether the pilot works: numbers of visits, sign-ups (and how people sign in: email or each network), scans and redemptions per town and day",
                "Always aggregated, never per person",
                "Our legitimate interest in measuring the pilot (Art. 6(1)(f))"
              ],
              [
                "Arrange the meeting you book on the website",
                "Booking data",
                "Your request (Art. 6(1)(b))"
              ],
              [
                "Reply to people who write through the website",
                "Form data",
                "Your request (Art. 6(1)(b)) and our interest in answering it (Art. 6(1)(f))"
              ],
              [
                "Propose the programme to town councils and associations",
                "Contact published by the organisation",
                "Our legitimate interest in dealing with the organisation (Art. 6(1)(f); Spanish Data Protection Act, Art. 19). If you say no, we stop contacting you. Kept up to 24 months after the last contact"
              ]
            ]
          },
          {
            "type": "paragraph",
            "text": "We do not make automated decisions about you or build profiles for advertising."
          }
        ]
      },
      {
        "title": "4. How long we keep it",
        "blocks": [
          {
            "type": "list",
            "items": [
              "**Your account and activity:** while you have an account. The pilot lasts 60 days, followed by 30 more days to redeem points. If the programme does not continue, we delete or anonymise the accounts **3 months after the pilot ends**. If it continues, we will tell you first and you can leave.",
              "**If you ask to leave:** we delete your data or make it anonymous (points movements and redemptions remain only as figures, with nothing that identifies you), within one month at most.",
              "**Sign-in codes:** expire after 10 minutes. We only keep a fingerprint of the code, never the code itself.",
              "**Link with Google, Facebook or Apple:** while you have an account. The keys they send when you sign in are checked and discarded: we do not keep them.",
              "**Website form:** up to 24 months after the last contact.",
              "**Technical logs of the servers and email delivery:** as set by each provider, usually days or weeks (email, 30 days).",
              "If a law requires us to keep something longer (for example, for a claim), we keep it blocked and unused, only for that time (Spanish Data Protection Act, Art. 32)."
            ]
          }
        ]
      },
      {
        "title": "5. Who else sees your data",
        "blocks": [
          {
            "type": "paragraph",
            "text": "**Within the programme**"
          },
          {
            "type": "list",
            "items": [
              "**The organisation promoting the pilot**, through its management panel: your name, email, town, points, movements and redemptions, to manage the pilot. Your phone only if you shared it. The organisation works for the programme and may not use your data for anything else.",
              "**Shops** see how many people scanned their code and validate the vouchers you show them. They do not see your email or phone.",
              "**If you sign up through another person's invitation link**, that person will see your name (or alias) in their invitations list.",
              "**Anyone using the App** can see each shop's public listing."
            ]
          },
          {
            "type": "paragraph",
            "text": "**Providers working for us** (processors). They only process data to provide their service to us:"
          },
          {
            "type": "table",
            "headers": [
              "Provider",
              "What it does",
              "Where"
            ],
            "rows": [
              [
                "Railway Corporation",
                "Servers and database of the App",
                "US company"
              ],
              [
                "Vercel Inc.",
                "Hosts the web App, the back office and the website",
                "US"
              ],
              [
                "Plus Five Five, Inc. (Resend)",
                "Sends the sign-in code emails and the website form emails",
                "Keeps its logs in the US"
              ],
              [
                "OpenAI Ireland Ltd.",
                "Translates the texts shops publish and prepares the events and news from public information. **It receives no residents' data**",
                "Ireland; may process it outside the EU"
              ],
              [
                "Google (Google Fonts)",
                "Serves the App's typeface; receives your browser's IP address",
                "US"
              ],
              [
                "Calendly",
                "Manages meeting bookings from the website",
                "US"
              ],
              [
                "Brevo SAS",
                "Stores contacts of town councils and associations and sends them emails",
                "France (EU)"
              ]
            ]
          },
          {
            "type": "paragraph",
            "text": "**If you sign in with Google, Facebook or Apple.** Google, Meta (Facebook) and Apple do not work for us: they manage your account under their own privacy policies. When you choose to sign in with one of them, it confirms who you are and passes us the data in section 2, and it knows you have signed in to KM0 LAB. We send them nothing else about you and never post anything on your behalf."
          },
          {
            "type": "paragraph",
            "text": "**Transfers outside the European Union.** Some of these providers are US companies. Those transfers rely on the European Commission's standard contractual clauses included in their contracts and, where the provider has joined it, on the EU-US Data Privacy Framework."
          },
          {
            "type": "paragraph",
            "text": "**We do not sell your data** or share it with anyone else, unless a law or a court requires us to."
          }
        ]
      },
      {
        "title": "6. What we store on your phone or browser",
        "blocks": [
          {
            "type": "paragraph",
            "text": "Only what the App needs to work: your session, language, postal code and town, and, if you arrive through an invitation, its code for 30 days so the person who invited you gets their points. None of this is used for advertising."
          },
          {
            "type": "paragraph",
            "text": "The Google, Facebook and Apple buttons only load when you press one. That company may then store its own cookies to sign you in, under its own policy."
          },
          {
            "type": "paragraph",
            "text": "To know how many visits the App gets, we count each visit with the town and the day. We store nothing on your device to do this, and no data that identifies you."
          },
          {
            "type": "paragraph",
            "text": "The km0lab.com website only stores your language. The YouTube video and the Calendly calendar are explained in its cookie policy."
          }
        ]
      },
      {
        "title": "7. Your rights",
        "blocks": [
          {
            "type": "paragraph",
            "text": "You can ask us at any time to:"
          },
          {
            "type": "list",
            "items": [
              "**See** what data we hold about you and get a copy.",
              "**Correct** anything that is wrong (you can change most of it yourself in your profile).",
              "**Delete** your account and your data.",
              "**Object** to a particular use or ask us to **restrict** it.",
              "**Take it with you** in a machine-readable format.",
              "**Withdraw your consent** to share your phone, by turning it off in your profile."
            ]
          },
          {
            "type": "paragraph",
            "text": "**How:** write to **info@km0lab.com** from the email you signed up with, saying what you want. If you do not know which email it is (for example, because Apple hid it), write to us anyway and we will tell you how to confirm it is you. It is free. We reply within one month at most (GDPR, Art. 12(3))."
          },
          {
            "type": "paragraph",
            "text": "**Deleting your account if you signed in with Google, Facebook or Apple:** ask the same way, at info@km0lab.com. We delete the account and the link with the network. To also remove our access from the network's side, do it in your Google, Facebook or Apple account settings."
          },
          {
            "type": "paragraph",
            "text": "If you think we have not respected your rights, you can complain to the **Spanish Data Protection Agency** (www.aepd.es)."
          }
        ]
      },
      {
        "title": "8. Minimum age",
        "blocks": [
          {
            "type": "paragraph",
            "text": "You must be **14 or older** to take part in the pilot. If we learn that someone younger has signed up, we delete the account."
          }
        ]
      },
      {
        "title": "9. Security",
        "blocks": [
          {
            "type": "paragraph",
            "text": "You sign in with a one-time code we email you, which expires after 10 minutes, or with your Google, Facebook or Apple account. We never ask for a password or see your network's one. Connections are encrypted. Only the people who need your data for the programme can see it. If a security incident put your data at risk, we would report it to the authority within 72 hours (GDPR, Art. 33) and, if the risk were high, to you too."
          }
        ]
      },
      {
        "title": "10. Changes",
        "blocks": [
          {
            "type": "paragraph",
            "text": "If we change this policy we will tell you in the App before it applies. The date at the top shows the latest version."
          }
        ]
      }
    ]
  }
};
