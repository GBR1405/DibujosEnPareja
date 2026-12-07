# Garabatos

Un ratito para dibujar juntos, cada día. Web app para dos personas, pensada para teléfono y iPad (con Apple Pencil), hecha con Node.js. Los dibujos se guardan en **Turso** (SQLite en la nube, gratis), así que no necesitas dejar ninguna computadora encendida.

Cada día aparece un tema sencillo y al azar. Cada quien dibuja en su lienzo y lo termina (ya no se puede editar). Al terminar, ves tu dibujo; cuando la otra persona también termina, aparece el suyo. Si no dibujó ese día, solo se ve una carita triste. El calendario muestra todos los días del mes: al entrar a un mes sale un papelito de "cargando" mientras bajan los dibujos.

Además:

- **Cara nueva: "algodón de azúcar".** La app ya no es un cuaderno con trazos de tinta: tiene un cielo de auroras pastel que se mueve despacito (con estrellitas), superficies como de plastilina (brillo arriba, grosor abajo, sombra suave de color), botones como caramelos que se aplastan al tocarlos y una barra flotante con una pastilla que se desliza entre secciones. Las pantallas entran en cascada, las hojas suben con resorte y el calendario aparece día por día. Si el teléfono tiene activado "reducir movimiento", casi todo queda quieto (`public/pulido.css` y `public/js/movimiento.js`).
- **Íconos propios en vez de emojis.** Los emojis cambian según el teléfono (un 🥰 de iPhone no es igual al de Android), así que la app trae su propio set de ~200 dibujitos con el mismo estilo de todo lo demás: contorno de tinta ciruela, rellenos pastel y un brillito. Cualquier emoji que aparezca en la pantalla se cambia solo por su ícono (también en los globitos de la casa, la peli del cine y la pegatina de la postal); los que no tienen ícono se quedan como emoji. Las notificaciones del teléfono siguen con emojis normales (`public/js/emoji.js`).
- **Paso entre páginas.** Al ir de una sección a otra, un velo de algodón dice a dónde vas (con su ícono) y un lapicito garabatea abajo del nombre; se va cuando la página nueva ya está lista (si tarda, como la casa, el lápiz sigue garabateando). La galaxia no lo usa: tiene su despegue y su propio telón (`public/js/telon.js`).
- **🌙 Las visitas de Lumi** (`public/js/lumi.js`). Cuando alguien la está pasando mal, su pareja le puede dejar una visita de Lumi (el hada de la galaxia) en la pantalla de Hoy. Cada visita (en `VISITAS`: para quién y la notita) sale cada vez que esa persona entra a la app, hasta que diga que ya está mejor; si cierra antes o dice que todavía no, vuelve a salir la próxima vez. La escena: una noche estrellada con una luna enorme (vía láctea, destellos, un planetita con anillo, neblina, estrellas fugaces, montañas, un lago donde se refleja la luna, que se apaga cuando las nubes la tapan, una colina con su árbol y su columpio, florecitas que brillan y luciérnagas); Lumi llega volando desde la luna y le habla (al primer toque empieza a sonar `musica-1.mp3`), le dice que su pareja le contó cómo se siente, la anima y le trae una **carta** que baja de la luna y se escribe letra por letra. Pregunta si ya está mejor: si no, Lumi va por una **máscara de Cinnamoroll** (perrito nube) para hacerla reír, juegan a **reventar las nubecitas grises** que tapan la luna (cada una se vuelve un corazón y la luna brilla más), **respiran juntas** con una bolita de luz y pregunta otra vez. Cuando dice que ya está mejor, se guarda (`lumi` en los datos de la galaxia) y a su pareja le llega un aviso. Para verla de ensayo, sin guardar nada: `?lumi` en la dirección (por ejemplo `/?lumi#/hoy`).
- **La campanita 🔔.** Arriba en Hoy, junto a tu carita. Al tocarla se abre un modal con los avisos que antes ocupaban la pantalla: el **reto de la semana**, el aviso de **fin de año** (que los dibujos se borran) y **activar los avisos del teléfono**. Tiene un puntito cuando hay algo nuevo que todavía no viste, o mientras el reto esté esperando tu turno (lo visto se recuerda en cada aparato). La pregunta del día se queda en Hoy (`public/js/campana.js`).
- **El botón de las estrellas 🚀.** Donde antes iba el reto, un botón con cielo de galaxia lleva al rincón de las estrellas sin tener que romper la pantalla (eso sigue funcionando igual). Al tocarlo, *despegan*: la pantalla tiembla y se cae hacia abajo, el cielo pasa de rosadito a celeste, a azul y a noche, pasan nubes zumbando y líneas de velocidad, aparecen las estrellas estiradas y, al llegar al espacio, frena y aparece la galaxia. La galaxia se prepara mientras suben, así no se traba (`public/js/galaxia/despegue.js`). En la galaxia también mejoraron las luces: dos lucecitas de colores que dan vueltas (brillos rosa y celeste en los planetas), un contraluz lila, polvo de estrellas cerquita de la cámara y nebulosas que "respiran".
- **Modo en línea 💚.** Sale un avisito arriba cuando tu pareja entra a la app, empieza a dibujar o se va. Si los dos están en línea, aparece una pestañita a la derecha con su carita: al tocarla se abre un panel para mandarle una **reacción** (le sale grandota arriba, con chispitas), un **mensajito** de hasta 80 letras (pasa arriba y se va: no se guarda en ningún lado) o una **fotito** chiquita (una cada 3 minutos). Por si algo pasó muy rápido (alguien escribe rapidito, o la fotito se fue antes de verla), el panel muestra **«Lo último que te mandó»**: las **2 últimas** cosas que llegaron (si llega una nueva, se borra la más vieja; la fotito se ve en grande tocándola). Solo quedan en la memoria de ese aparato y por 15 minutos; la pestañita muestra cuántas hay sin ver y se queda aunque la pareja ya se haya ido, mientras haya algo para ver. Para no gastar peticiones, la app "late" cada 45 s si estás sola, cada 20 s si tu pareja también está, cada 5 s solo mientras el panel está abierto o se acaban de mandar algo, y nada mientras la app está escondida (al esconderse avisa que se fue). Todo llega en ese mismo latido (`public/js/presencia.js`).
- **Congelamiento del día 🧊.** Aparte de los comodines, cada quien tiene **1 por mes** (no se acumulan). Sirve para hoy o para un día de la última semana que no dibujaste: ese día cuenta para la racha como si lo hubieras dibujado, **sin dibujar**. Está en la pastillita 🧊 de Hoy, en "Congelar el día (sin dibujar)", junto a cada día de "¿Se te pasó un día?" y al abrir ese día en el calendario (que lo marca con 🧊). A la pareja le llega un aviso. Igual que el comodín, no sirve para un día pospuesto que ya se venció.
- **Comodines 🎟️.** Por si a alguien se le pasa un día: cada quien tiene hasta **2 comodines**, y el día 1 de cada mes se le recarga **1** (nunca más de 2). Con un comodín se puede dibujar un día que se te pasó, de la última semana, y así **la racha no se rompe**. En Hoy aparece una tarjeta con los días que se te pasaron (y también desde el calendario, al abrir ese día); antes de gastar, la app pregunta. A la pareja le llega un aviso, y en el calendario se ve qué dibujos se recuperaron con comodín.
- **Pincel o balde.** El primer botón de las herramientas abre dos opciones: **Pincel** (trazos a mano) y **Balde** (toca una zona y se rellena con el color elegido). El balde se detiene en las líneas, incluso en las finitas de colores pastel; si una figura hecha a mano quedó con un huequito chico, no se escapa por ahí; y no deja la orillita blanca junto a la línea ni la borra. Si se toca encima de una línea, la recolorea. Deshacer y rehacer funcionan igual que con los trazos.
- **Colores y pincel.** Al dibujar hay 4 grupos de 12 colores: **Normales**, **Suaves** (poco saturados: terracota, mostaza, amarillo pálido, verde oliva…), **Vivos** (muy saturados: verde fuerte, cian, magenta…) y **Pastel**. Se cambia de grupo con las flechitas ‹ ›. El tamaño del pincel (y del borrador) se elige con una barra; la bolita de al lado muestra el tamaño real del trazo, en su color. El grupo, el color y el tamaño se recuerdan en cada aparato.
- **Reacciones y notitas.** Al dibujo de tu pareja le puedes poner una reacción (❤️ 🥰 😍 😮 😂 🥺 🌟 👏) y dejarle una notita cortita (hasta 120 letras). La reacción aparece como una pegatina en la esquina de su polaroid y la notita como un globito con tu carita. Se puede cambiar o quitar cuando quieras, en Hoy o desde el calendario. Si tiene los avisos activados, le llega uno.
- **Postal de los dos.** El botón **Postal de los dos** arma una imagen con los dos dibujos del día, como en la app: el tema en su cartelito, la fecha, las polaroids con nombre y carita, las reacciones, las notitas y "garabatos" abajo. Con **Compartir** se manda por WhatsApp o se guarda en Fotos (en iPhone, desde el menú de compartir: *Guardar imagen*); con **Guardar** se baja como archivo. Se arma en el teléfono, no se guarda en el servidor.
- **Radio para dibujar.** En la pantalla de dibujar, el botón 🎵 abre una radio con 15 estilos: Lofi, Chill, Jazz, Clásica y piano, Para concentrarse, Lluvia y naturaleza, Bossa nova, Acústica, Baladas románticas, Pop latino, De Costa Rica, K-pop, Anime y J-pop, Videojuegos y Synthwave. Cada estilo tiene varias emisoras en vivo (el botón ⏭ cambia a otra). Solo suena mientras dibujas: al volver a Hoy o al terminar el dibujo, se apaga. Más detalles abajo, en **La radio**.
- **Garabatito**, el lapicito de la casa. Vive en la pantalla de Hoy: flota, parpadea y en su globito cuenta cómo va el día ("¡Eli ya dibujó! Te está esperando 👀", "¡Eli te dejó una notita!"…). De noche se duerme. Si lo tocas, salta y dice alguna ocurrencia o un truquito de la app. Si lo tocas 7 veces seguidas, pasa volando un perrito nube ☁️.
- **La racha se ve en el fondo.** 0-3 días: nada; 4-7: el fondo se pone rosadito; 8-15: suben corazones; 16-30: más rosado, más corazones y chispitas; 31-59: burbujas de luz; 60 o más: todo al máximo, con aurora de colores y estrellas fugaces. La **postal** lleva el mismo fondo y una cinta con los días. Tocar la pastilla de la racha explica el nivel y cuánto falta para el siguiente.
- **Posponer.** "Hoy no puedo… posponer": se elige *Estoy ocupado* o *Me siento mal*, qué tanto (del 1 al 10, con caritas) y por qué. La carita de quien pospuso sale desanimada y la pareja le puede mandar ánimos 💛. Reglas en **Reglas del día**, abajo.
- **Personajes:** Gabri es un mapache y Eli un gato siamés (`carita` en `config.js`). Tienen carita normal, triste (no dibujó) y desanimada (pospuso).
- **Herramientas de dibujo nuevas.** La barra se ordenó en tres filas: arriba deshacer, rehacer, el tamaño y ⚙ (opacidad, **estabilizador**, **espejo** y borrar todo); en medio las herramientas (pincel ▾, balde, formas ▾, borrador, **gotero**, **capas**); abajo los colores, con un grupo nuevo **Míos** (tus colores, con selector y los que copias con el gotero). El **selector de color** es de la app (`public/js/selectorColor.js`), no el del navegador (que en iPhone/iPad no se abría): se abre con el color que tienes puesto (con «+» en Míos, o tocando otra vez el color que ya está elegido), con «Antes» y «Ahora» lado a lado, el cuadro de intensidad y luz, la barra del arcoíris, una fila de **tonos del mismo color** (de clarito a oscuro) y el código. Pinceles: pincel (presión), **tinta** (puntas finitas), **lápiz** (con grano), **marcador** (transparente, se multiplica) y **aerógrafo**. Formas nuevas: flecha y rombo. **2 capas** con ojito, transparencia, juntar y limpiar. El borrador ahora se guarda en IndexedDB, con sus capas. El **estabilizador** es una "cuerdita" (`public/js/lienzo.js`): el pincel va atado al dedo y solo se mueve cuando la cuerdita se estira (de 4.6 a 28 px de pantalla según el nivel), así el temblor no se dibuja; además cada punto se promedia con los últimos. Se mide por distancia y no por tiempo (se siente igual con dedo, Apple Pencil o pantallas de 120 Hz), mientras dibujas se ve la cuerdita punteada, y al soltar la línea queda donde iba (no se estira hasta el dedo). El pincel y el borrador tienen **cada uno su nivel**, y se cambia rápido con el botón de la cuerdita en la barra de arriba (apagado → suave → medio → fuerte, con rayitas que muestran el nivel; el nivel fino sigue en ⚙). El **borrador** muestra un circulito rayado del tamaño de lo que borra (mientras borras y, con mouse o Apple Pencil flotando, antes de tocar). **Sin menú de Copiar/Pegar en iOS:** la app no deja seleccionar texto (salvo en los campos para escribir) y el lienzo se queda con los toques largos o de varios dedos, para que no salgan la lupa ni ese menú mientras dibujas.
- **Reto de la semana** (de lunes a domingo, uno de 6 tipos; quien empieza se turna): *Mitad y mitad* (un lienzo, cada quien su mitad), *Tú eliges el tema* (de mañana, sorpresa), *Termina mi garabato* (3 trazos y el otro lo completa), *Adivina qué es* (3 intentos), *Tus colores, mi dibujo* (3 colores que te regalan) y *De memoria* (verlo 10 segundos y dibujarlo). Completarlo da 40 🪙 (+20 si adivinan).
- **La casa 🏠** (en 3D, con Three.js). Cada dibujo da monedas a la alcancía de los dos (10 por dibujo, +5 si dibujan los dos, +40 por reto, +20 cada 7 días de racha, +3 la pregunta del día, +5 una cartita al día). Con ellas compran muebles (unos 30, en la tienda con su foto 3D), pintura y piso; los acomodan en **Decorar** (mover, girar, guardar, vender a mitad de precio; los cuadros muestran uno de sus dibujos). Sus personajes son **peluchitos en 3D**: cada pieza del dibujo se "infla" (más gordita en el centro, redonda en las orillas), así tienen frente, espalda (la misma silueta con el color de su pelaje y un borde de tinta) y grosor, y hacen sombra en el piso. Caminan solos por la casa girando de verdad hacia donde van (de frente, de espaldas o en tres cuartos), con las piernas hacia adelante y atrás y los bracitos al revés; se sientan con las piernitas estiradas, se acuestan, bailan con el tocadiscos, riegan las matas y se buscan para abrazarse. Si tocas el piso, tu personaje camina hasta allá; si tocas un mueble, lo usa. Si alguien pospuso, su personaje anda despacito con su nubecita 🌧️.
- **La vida en la casa 💞** (`lib/vida.js`, `public/js/casa/lugares.js`):
  - **Cariño**: una medida de la relación (arriba, junto a las monedas) con niveles: *Recién conocidos → Amigos cercanos → Novios → Inseparables → Almas gemelas → Amor de película*. Al subir de nivel hay celebración.
  - **Deseos del día**: cada personaje tiene uno distinto cada día (ir al cine, un picnic, bailar, un besito, una sorpresita…), en el botoncito 💭 de arriba de la casa (con cuántos faltan) y en una nubecita sobre su cabeza. Cumplirlo da +8 🪙 y +2 💞 (una vez al día).
  - **🚪 Salir**: los dos se van de la casa a uno de 4 lugares en 3D, cada uno con su escenita narrada: **picnic en el parque** (mantita, formas en las nubes y el columpio), **el cine** (palomitas y una peli al azar: de amor, de miedo, de risa o animada), **una cita en el café** (cafecito, pastel y algo bonito) y **la colina de noche** (estrellas, una estrella fugaz y el telescopio). Se puede volver antes con "🏠 Volver a casa". La primera salida del día da +10 🪙 y cariño; cada lugar distinto, un poquito más.
  - **Momentos sorpresa**: en la casa pasan cosas solas de vez en cuando (le trae flores, comparte su chocolate, se ponen a bailar, se sonroja, un besito, guerra de almohadas…) y se cuenta arriba de la casa. El primero del día suma cariño.
  - **Tocar a tu personaje** abre un menú: bailar juntos, un besito, una sorpresita, un abrazo o saludar.
  - **Muebles nuevos**: chimenea (con fuego y luz cálida), mesa con velitas, hamaca (se mece, caben dos), telescopio, arbolito de Navidad (con lucecitas) y cafetera.
- **La casa cabe en la pantalla (sin scroll):** arriba el título, el cariño, las monedas y el interruptor **✏️ Modo edición** (abajo de las monedas); en medio la casa, con el selector de áreas (2º piso · 1er piso · 🌳 Patio), el botón de los deseos y un letrerito para consejos y narraciones; abajo una barrita (Salir · Tienda · Mi personaje; en modo edición: Tienda · Mis cosas · Cuarto · Listo).
  - **Modo edición:** se ve la cuadrícula y lo que está puesto se arrastra (se guarda solo al soltarlo); al tocarlo salen sus botoncitos (girar, guardar, vender, cambiar el dibujo del cuadro).
  - **🛍️ La tienda** es un modal con cuatro pestañas: **Comprar** (muebles, decoración, jardín y paredes), **Mis cosas**, **Cuarto** (pintura, piso, segundo piso y patio) y **Mascotas**. Lo que se elige aparece en la casa en modo edición para acomodarlo y comprarlo.
  - **Cambiar de piso** es como una casa de muñecas: al subir, el segundo piso baja desde arriba (con un rebotito) mientras la cámara sube; al bajar se va volando hacia arriba. Al patio la cámara viaja de lado.
- **🌳 El patio** (200 🪙, en «Cuarto»): el jardín de atrás, con pasto, una cerquita blanca, arbustos, un árbol grande y la pared de afuera de la casa (ventanas, alero, farolito). Se llega por una **puerta** en la pared derecha del primer piso (al fondo): los personajes y las mascotas salen y entran solos, y la puerta se abre cuando pasan. Muebles de **jardín**: banca, columpio (se mece de verdad con la persona sentada), fuente (con chorritos), parrillita (con humito), piscinita inflable (con patito), cantero de flores, arbolito, farolito (se prende de noche), casita de mascota y platito de comida. La casilla de la puerta (adentro y afuera) y ese pedacito de pared quedan libres; al comprar el patio, lo que había ahí se guarda en «Mis cosas».
- **🐾 Las mascotas** (150 🪙 cada una, en la pestaña «Mascotas»): un **gatito siamés** y un **perrito pomerania** en 3D, con nombre (se puede cambiar). Viven solas: siguen a sus dueños y se sientan a su lado, comen en su platito, duermen junto a su casita (sobre todo de noche), pasean entre los pisos y el patio, y el perrito corretea. Los personajes a veces las miman solos. Al tocarlas saltan y sale su menú: **acariciar**, **un premio** (🐟 o 🦴) o **jugar** (🧶 o 🎾); cuidar a cada una da +3 🪙 y +1 💞 una vez al día (`public/js/casa/mascotas3d.js`).
- **Día y noche:** la luz de la casa sigue la hora de Costa Rica: de día, atardecer anaranjado y de noche (adentro, luz calentita de lámparas; en el patio, luz de luna, ventanas prendidas, farolitos y luciérnagas; de día, mariposas).
- **Tu personaje:** en la casa, **Mi personaje** abre el lienzo con la guía de un monito gordito (cabeza, panza, bracitos y piernitas); se dibuja encima (con **Cuerpo base** pone el de su animalito para decorarlo). La app lo corta en 10 piezas: tiene **hombros y codos, caderas y rodillas** (en la guía salen los puntitos de dónde se dobla). Cada articulación se mueve como un resorte (los antebrazos y la cabeza llegan un poquito después), así no se ven tiesos: caminan doblando las rodillas, se sientan con las piernas colgando, se agachan a acariciar a las mascotas, saludan con la manito, ofrecen los regalos con las dos manos, bailan rebotando (en espejo con el otro), se preparan antes de saltar y amortiguan al caer, y se abrazan **de lado, como para una foto** (el brazo por los hombros o la cintura, las cabezas juntas, meciéndose), igual que el besito en el cachete, de puntitas.
- **Para Eli ☁️:** en la tienda hay un **perrito nube** (si lo tocas o lo abrazan, sale volando con sus orejas), una **mesita de rollitos de canela** y la pintura **Cielo con nubes**.
- **Nosotros:** la **pregunta del día** (se ve la respuesta del otro al responder la tuya) y las **cartitas "Ábrela cuando…"** (estés triste, me extrañes, no puedas dormir… o un día exacto): llegan cerradas y se abren cuando la otra persona las necesite; a quien la escribió le avisa.
- **Regalo de novedades 🎁:** la primera vez que Eli entra después de publicar, aparece un regalo en 3D flotando. Al tocarlo se sacude; al tocarlo otra vez se le vuela la tapa (con luz y confeti) y adentro vienen las novedades en diapositivas (se pasan con el botón o deslizando). Lo de la galaxia solo se cuenta si ya la descubrió. Para una tanda nueva, cambia `novedades.id` en `config.js` y la lista de `public/js/novedades.js`. Sale una sola vez (el servidor lo recuerda).

## Probarla en tu computadora

```bash
npm install
npm start
```

Se abre en `http://localhost:3000`. Sin variables de entorno usa un archivo SQLite local (`data/garabatos.db`), no necesita Turso. PIN de ejemplo: `123456` (Gabri) y `654321` (Mi amor). Para probarla desde el teléfono, en la misma red wifi, usa la dirección de la computadora (ej. `http://192.168.1.20:3000`).

`npm test` revisa el servidor con una base temporal (no toca la tuya). Los avisos no salen a internet en las pruebas: se usa un envío de mentira.

Sin más variables, la app funciona igual pero **sin avisos** (el cuadrito de "Activar avisos" no aparece). Para probarlos en tu computadora, genera las claves una vez:

```bash
npx web-push generate-vapid-keys
```

y arranca con ellas (en PowerShell):

```powershell
$env:VAPID_PUBLIC_KEY="BLa...";  $env:VAPID_PRIVATE_KEY="xYz...";  $env:VAPID_SUBJECT="mailto:tu@correo.com"
$env:CRON_SECRET="lo-que-quieras";  npm start
```

Los avisos solo funcionan en `http://localhost:3000` (en la misma computadora) o con `https`. Desde el teléfono por wifi (`http://192.168.…`) el navegador no los permite: para probarlos en el teléfono hay que publicarla.

## Publicarla: Turso + Vercel (gratis)

### 1. Crear la base en Turso

Instala la CLI de Turso (https://docs.turso.tech/cli/installation) y:

```bash
turso auth signup            # o: turso auth login
turso db create garabatos --location aws-us-east-1   # cerca de Vercel (Virginia)
turso db show garabatos --url        # -> libsql://garabatos-tuusuario.turso.io
turso db tokens create garabatos     # -> el token (guárdalo)
```

No hace falta crear la tabla: la app la crea sola la primera vez.

### 2. Subir a Vercel

1. Sube esta carpeta a un repositorio de GitHub (`node_modules`, `data` y `.env` ya están en `.gitignore`).
2. En Vercel: **Add New → Project**, importa el repositorio. No cambies nada del build.
3. En **Settings → Environment Variables** agrega:

| Variable | Valor |
| --- | --- |
| `TURSO_DATABASE_URL` | la URL `libsql://...` del paso 1 |
| `TURSO_AUTH_TOKEN` | el token del paso 1 |
| `SECRETO` | un texto largo al azar (`openssl rand -hex 32`) |
| `PIN_UNO` | PIN de la primera cuenta (4 a 8 números) |
| `PIN_DOS` | PIN de la segunda cuenta |
| `VAPID_PUBLIC_KEY` | para los avisos: la *Public Key* de `npx web-push generate-vapid-keys` |
| `VAPID_PRIVATE_KEY` | la *Private Key* del mismo comando (no la compartas) |
| `VAPID_SUBJECT` | tu correo, así: `mailto:tu@correo.com` (Apple y Google lo piden; usa uno real) |
| `CRON_SECRET` | otro texto largo al azar (`openssl rand -hex 32`), para el recordatorio del mediodía |

4. **Deploy**. Si cambias variables después, hay que volver a desplegar.

Cuando publicas cambios, la app instalada se actualiza sola la próxima vez que la abran: se recarga y dice "¡Garabatos se actualizó! ✨". Si en ese momento están dibujando, espera a que salgan de esa pantalla (el borrador no se pierde). Esto existe porque en iPhone la app instalada puede quedarse "dormida" en memoria con la versión vieja.

Si falta `TURSO_DATABASE_URL`, la app avisa con un error claro en vez de guardar en un disco que se borra. Si faltan las `VAPID_…` (o están mal copiadas), la app funciona normal, solo que sin avisos.

Las claves VAPID se generan **una sola vez**. Si las cambias después, los aparatos que ya tenían avisos dejan de recibirlos hasta que se abra la app otra vez (ahí se vuelven a registrar solos).

### 3. Instalarla como app

En el iPhone/iPad, abre la dirección en Safari → compartir → **Agregar a pantalla de inicio**. En Android, Chrome ofrece **Instalar app**. Se abre a pantalla completa, lo más cómodo para dibujar.

### 4. Activar los avisos

En la pantalla de **Hoy**, abajo, hay un cuadrito con la carita de tu pareja y el botón **Activar avisos**. Al tocarlo, el teléfono pregunta si permites notificaciones: di que sí. Cada quien lo activa en cada aparato donde quiera recibirlos (teléfono, iPad…).

- **iPhone y iPad:** los avisos solo funcionan con la app **instalada** (paso 3) y con **iOS/iPadOS 16.4 o más nuevo**. Hay que abrirla desde el ícono de la pantalla de inicio y tocar ahí **Activar avisos**; desde Safari normal no se puede (la app lo explica si lo intentas).
- Si dijiste que no por error, el cuadrito explica cómo arreglarlo: en iPhone, **Ajustes → Notificaciones → Garabatos**; en Android, los ajustes del sitio o de la app.
- Al **salir** de la cuenta, ese aparato deja de recibir los avisos de esa cuenta.

Hay tres tipos de aviso:

1. **Cuando tu pareja termina su dibujo de hoy:** "Gabri ya dibujó, ¡te toca! 🎨", o "Ya puedes ver el dibujo de Gabri 💛" si tú ya habías dibujado. Terminar el de ayer no avisa.
2. **Cuando tu pareja reacciona o te deja una notita:** "Gabri reaccionó 🥰 a tu dibujo de hoy" o "Gabri te dejó una notita 🥰". Quitar una reacción, o volver a poner la misma, no avisa; si la cambia varias veces seguidas, el aviso nuevo reemplaza al anterior sin volver a sonar.
3. **Recordatorio del mediodía:** a las 12:00 (hora de Costa Rica), solo a quien todavía no ha dibujado: "Hoy toca dibujar: {tema}. ¿Te animas? ✏️". Este necesita el paso 5.

### 5. El recordatorio del mediodía (cron-job.org, gratis)

Vercel gratis no puede despertar la app a una hora fija, así que lo hace **cron-job.org**: todos los días a las 12:00 visita una dirección secreta de la app y la app manda los recordatorios. Si la visita llega dos veces el mismo día, la segunda no manda nada.

> Los nombres de botones y campos de abajo son los que recuerdo del panel de cron-job.org (está en inglés). **No pude comprobarlos en su documentación**, así que pueden variar un poco; los marco con *(sin verificar)*.

1. Entra a https://cron-job.org y crea una cuenta gratis (**Sign up** *(sin verificar)*). Confirma tu correo.
2. En el panel, ve a **Cronjobs** y toca **Create cronjob** *(sin verificar)*.
3. En la primera pestaña (**Common** *(sin verificar)*):
   - **Title**: `Garabatos mediodía` (lo que quieras).
   - **URL**: `https://TU-DOMINIO.vercel.app/api/cron/recordatorio` (con tu dirección de Vercel).
   - **Execution schedule** *(sin verificar)*: elige **Every day at** y pon **12 : 00**.
   - Deja marcado **Save responses in job history** *(sin verificar)* para ver el resultado después.
4. En la pestaña **Advanced** *(sin verificar)*:
   - **Time zone** *(sin verificar)*: `America/Costa_Rica`. **Importante**: si queda en otra zona, el recordatorio llega a otra hora.
   - **Headers** *(sin verificar)*: agrega una cabecera con
     - nombre (*Key*): `Authorization`
     - valor (*Value*): `Bearer ` + tu `CRON_SECRET` (la palabra Bearer, un espacio y el secreto; ej. `Bearer 3f9a…`).
   - **Request method** *(sin verificar)*: `GET` está bien (también acepta `POST`).
5. Guarda (**Create** *(sin verificar)*). Si hay un botón **Test run** *(sin verificar)*, úsalo para probar.

En el historial de cada ejecución (**History** *(sin verificar)*) verás la respuesta de la app:

| Respuesta | Qué significa |
| --- | --- |
| `{"ok":true,"enviados":1,"avisados":["Eli"]}` | se mandó el recordatorio (a quien no había dibujado) |
| `{"ok":true,"enviados":0,"nota":"ya_se_mando_hoy"}` | ya se había mandado hoy; no se repite |
| `{"ok":true,"enviados":0,"nota":"avisos_desactivados"}` | faltan las variables `VAPID_…` en Vercel |
| error **401** | la cabecera `Authorization` está mal escrita o el secreto no coincide |
| error **503** | falta la variable `CRON_SECRET` en Vercel (o no volviste a desplegar) |

Ojo: si pruebas con **Test run** a media mañana, ese día ya cuenta como "enviado" y el de las 12:00 no saldrá. `enviados` cuenta aparatos, no personas (si alguien tiene teléfono y iPad, son 2).

## La galaxia secreta 🌌 (para Eli)

Es un secreto: en la app no hay ninguna pista (cuéntaselo tú, o deja que lo descubra).

**Cómo se entra:** en **Hoy**, baja hasta el final de la página (más abajo del dibujo del día) y sigue jalando hacia arriba sin soltar, con fuerza: tiene bastante resistencia. Se va agrietando desde abajo con grietas de luz de caramelo (rosa, lila, celeste y menta) (si sueltas, el vidrio se cura solito). Si jalas hasta el máximo, las grietas suben de golpe, hay un destello y la pantalla se desmorona desde abajo (con la barra y todo) mientras las estrellas salen disparadas como en un salto al hiperespacio; detrás aparece la galaxia. Lo pesado (copiar la pantalla en pedazos y armar el 3D) pasa debajo del destello, así los pedazos caen sin trabarse; los datos de la galaxia se piden mientras todavía estás jalando. En la computadora se puede arrastrar con el mouse. También se entra directo con la dirección `#/galaxia`.

- **La primera vez:** un mensaje en el cielo oscuro, frase por frase, que termina en *"Por eso te creé este lugar ✨ — Gabri 💛"*. Después la galaxia aparece volando, empieza la música y Estelita (una estrellita) cuenta qué hay. Todos los textos están en `public/js/galaxia/textos.js` (`INICIO`, la bienvenida, lo que dicen las estrellitas, las 42 frases del frasco y las constelaciones): cámbialos a tu gusto.
- **El cielo** es 3D (Three.js con brillo suave): los planetas son el menú; las estrellitas amigas dicen algo si las tocas; las fotos de los recuerdos flotan como burbujas (tócalas para abrirlas); las constelaciones que completas se quedan en el cielo; y tocar el cielo hace chispitas con una campanita.
- 📖 **Nuestra historia:** los recuerdos de los dos, como un cuento ("Había una vez…"): título, fecha, texto y foto (opcional). La foto se achica en el teléfono y el servidor la guarda en WebP. Al abrir un recuerdo, la foto se revela como una instantánea, con grano de película, luz cálida y la fecha naranja de las cámaras viejitas. Cualquiera de los dos guarda recuerdos; solo quien lo guardó lo puede borrar.
- 🫙 **Frasco de estrellitas:** para cuando Eli dude de su arte. Lo toca y sale una estrellita que se desdobla en una notita: primero las nuevas que le escribiste tú (desde tu propio frasco: *Escribirle una estrellita a Eli*), y si no, las 42 que ya trae, firmadas por ti. Las que más le gusten las guarda en favoritas ♥.
- ✨ **Constelaciones:** 12 figuras de puntitos que no se sabe qué son hasta unirlas (con melodía de cajita de música). Al terminar se revela el dibujo con una frase, y queda brillando en el cielo.
- 🪐 **Saltitos estelares:** su animalito salta de planeta en planeta despertándolos (3 corazones; una estrellita lo rescata si cae). Se guarda el récord.
- ⭐ **Álbum de stickers:** cada día cruza el cielo una estrella dorada (con carita); si la atrapas, se pega el sticker que sigue: 30 en total, uno por día. Cada cuenta tiene su propio álbum.
- 🌱 **Nuestra plantita:** un planetita con una planta que es de los dos. Cada quien la puede regar **una vez al día** y colgarle una hojita con un mensajito para el otro (tocándola se lee; abajo están todas). Crece con los días en que alguien la riega (semillita, brotecito, dos hojitas… hasta el árbol de las estrellas, con frutitas de luz a los 60 días) y le sale **una flor por cada día que la riegan los dos**. Si nadie la riega en un par de días le da sed y se pone tristecita (nunca se muere). Después de regarla, la plantita les propone algo lindo para hacer ese día (la misma "misión" para los dos). El cielo de atrás cambia con la hora de Costa Rica (de noche, con luciérnagas). Si la riegas y tu pareja todavía no, le llega un aviso. En el cielo, su planeta muestra la planta del tamaño que va y una gotita 💧 si hoy no la has regado. Los textos están en `textos.js` (`JARDIN`).
- ⏳ **Momentos** y **Lumi, el hada del tiempo** 🧚 (`public/js/galaxia/hada.js`). Lumi es una **bolita de luz con alitas**: un corazón de luz tibia con su halo, un destello que gira y dos pares de alitas transparentes; no tiene carita, lo que siente se nota en su luz (triste se pone azulita, se agacha y se le cae una lagrimita de luz; contenta late fuerte y salta). El relojito está dormido (de piedra, con las manecillas paradas en las 12 y "💤" en su nombre) hasta que la dueña del rincón decida. Cada vez que entra a la galaxia (y si toca el reloj), 2 segundos después de que todo carga sale Lumi volando del reloj, con **la canción número 1** sonando (`musica-1.mp3`). Le cuenta cómo funciona Momentos y le explica, con una guía, cómo dar permiso a las **fotos** y al **micrófono** en iPhone/iPad (tiene un botón para probar el micrófono ahí mismo). Después, tiernita y apenada, le pregunta si quiere despertarlo:
  - **Sí** → le pide una fotito (con un textito si quiere). Al compartirla, la cámara se acerca y el reloj **recupera el color** desde adentro, las manecillas corren hasta la hora de ahora y suena contento. Si dijo que sí pero no subió la foto, queda «aceptado»: ya no sale toda la explicación, solo el hada pidiendo la foto cuando toque el reloj.
  - **No** → Lumi se despide, el reloj tiembla, **se rompe en pedacitos** de piedra y polvo de estrellas, y ya no aparece (ni en el cielo ni en la lista). El código sigue ahí; solo se guarda la decisión.
  - Si recarga o cierra antes de contestar, la próxima vez el hada vuelve a salir.
  - La otra persona (quien le hizo la galaxia) lo tiene **prendido desde ya**, para probarlo. Si la dueña lo elimina, desaparece también para ella; si lo despierta, sigue.
  - Para ver al hada de ensayo (sin guardar nada): entra con `?hada` en la dirección (por ejemplo `/?hada#/galaxia`). Con `?drama` se ve la animación de cine de cuando se durmió.
  - Lo que hace Momentos: ahí cada quien deja una **foto** o una **nota de voz** (hasta 45 s) con un textito, que **dura 24 horas y luego se borra sola**: es "tu momento de ahora". Uno por persona (uno nuevo reemplaza al anterior), y se puede quitar antes. Un anillo dorado alrededor muestra cuánto le queda. Cuando la pareja comparte uno nuevo, el relojito suena (se sacude) y dice "nuevo"; a la pareja le llega un aviso. La voz se graba en WAV en el teléfono, así suena igual en iPhone y Android. En iPhone/iPad: el botón de la foto abre la galería directo (es una etiqueta con el campo de archivo adentro) y el audio para grabar se prende dentro del mismo toque (si no, iOS lo dejaba callado).
- **Avisos:** si guardas un recuerdo o le metes una estrellita al frasco, a la otra persona le llega un aviso, pero solo cuando ya descubrió la galaxia (para no arruinar la sorpresa).
- Es de los dos, pero está hecha para la cuenta de `galaxia.para` en `config.js` (`'dos'`, Eli): a ella le habla como dueña. Tú puedes entrar igual para probarla (te sale "así lo va a ver Eli").
- **Sonido:** en iPhone el audio solo se despierta dentro de la galaxia (así no corta la música de otras apps mientras dibujan). La música suena aunque el teléfono esté en silencio, como en cualquier app de música; el botón 🔊 de arriba la silencia (se recuerda).

**Los archivos que pones tú** van en `public/galaxia/` (ahí hay un `LEEME.txt`):

- `musica.mp3`, `musica-1.mp3`, `musica-2.mp3`… (hasta `musica-30.mp3`): la música de fondo. Cada vez que se entra suena una al azar y, cuando termina, sigue otra (si hay una sola, se repite). Puede faltar cualquiera: la app pregunta cuáles hay. Un MP3 de 128 kbps está perfecto. Cuando suena `musica-1.mp3` sale una notita fugaz: *"La primera canción que me dedicaste"*, una sola vez en cada aparato (se recuerda en el navegador, no en el servidor; en otro teléfono vuelve a salir). Se cambia o se agregan otras en `textos.js` (`CANCIONES`).
- `ruptura.mp3`: el sonido de la pantalla rompiéndose.
- `stickers/sticker-1.png` … `stickers/sticker-30.png`: los stickers del álbum (PNG con fondo transparente, cuadrados; la app les pone el borde blanco de sticker).

Mientras falte alguno, la app se las arregla sola: campanitas de viento en vez de música, un vidrio rompiéndose hecho con sonidos y stickers provisionales con su número.

## Cómo se guarda

Los dibujos van en una sola tabla:

```sql
CREATE TABLE dibujos (
  fecha  TEXT NOT NULL,   -- 2026-10-15
  quien  TEXT NOT NULL,   -- 'uno' o 'dos'
  imagen BLOB NOT NULL,   -- WebP 720x960
  mini   BLOB NOT NULL,   -- WebP 150x200 para el calendario
  creado TEXT NOT NULL,
  PRIMARY KEY (fecha, quien)
);
```

- La llave `(fecha, quien)` garantiza un dibujo por persona por día; si se envía dos veces, la segunda se rechaza (409). Por eso terminar es definitivo.
- Al terminar, el servidor recomprime la imagen (cualquier navegador, incluso Safari que no crea WebP) a WebP de 720×960 y baja la calidad hasta que pese **menos de 40 KB** (límite en `config.js`, `objetivoKB`). Un dibujo normal queda en 8–30 KB; uno muy cargado puede llegar a ~65 KB.
- La columna `mini` es la única adición a "una tabla": el calendario carga miniaturas de ~2–10 KB (todo un mes ≈ 7 KB de datos) y las imágenes completas se bajan en segundo plano. Así el teléfono no tiene que decodificar 60 imágenes grandes.
- Son BLOB reales, no base64 (~33 % menos espacio). Un año completo ronda los 10–20 MB, muy por debajo de los 5 GB gratis de Turso.
- Los temas no se guardan: salen de un orden al azar fijo por año (misma fecha → mismo tema, para los dos). Si editas `lib/temas.js` a mitad de año, los temas de días pasados cambian; agrégalos al final y mejor al empezar el año. Que no se repita ninguno: `npm test` lo revisa.

Las reacciones y notitas van en otra tabla chiquita (se crea sola):

```sql
CREATE TABLE reacciones (
  fecha       TEXT NOT NULL,   -- el día del dibujo
  quien       TEXT NOT NULL,   -- de quién es el DIBUJO (la reacción la pone la otra persona)
  reaccion    TEXT,            -- 'corazon', 'amor'… (la lista está en lib/reacciones.js)
  comentario  TEXT,            -- la notita, hasta 120 letras
  actualizado TEXT NOT NULL,
  PRIMARY KEY (fecha, quien)   -- una reacción por dibujo; se puede cambiar
);
```

- Solo se puede reaccionar a lo que uno puede ver: el dibujo de hoy de la pareja, cuando ya terminaste el tuyo, o el de un día que ya pasó.
- Si se quitan el emoji y la notita, la fila se borra. En año nuevo se borran junto con los dibujos.
- Para cambiar los emojis, edita `lib/reacciones.js` (la app recibe la lista del servidor). Se guarda el `id`, así que puedes cambiar el emoji o el nombre sin perder nada.

Los comodines usados se anotan en otra tablita (se crea sola). El saldo no se guarda: se calcula desde estas anotaciones (empieza en 2, +1 cada mes, máximo 2), así nunca se desincroniza:

```sql
CREATE TABLE comodines (
  fecha TEXT NOT NULL,   -- el día que se recuperó
  quien TEXT NOT NULL,   -- 'uno' o 'dos'
  mes   TEXT NOT NULL,   -- '2026-10': el mes en que se usó
  usado TEXT NOT NULL,
  PRIMARY KEY (fecha, quien)
);
```

Y dos tablas nuevas, muy pequeñas, para los avisos (también se crean solas):

```sql
CREATE TABLE avisos (          -- los aparatos que quieren recibir avisos
  endpoint TEXT PRIMARY KEY,   -- la dirección del aparato en el servicio de avisos de Apple/Google
  quien    TEXT NOT NULL,      -- 'uno' o 'dos'
  p256dh   TEXT NOT NULL,      -- claves para cifrar el aviso
  auth     TEXT NOT NULL,
  creado   TEXT NOT NULL
);
CREATE TABLE recordatorios (fecha TEXT PRIMARY KEY);  -- días en que ya salió el recordatorio
```

Y para lo nuevo (también se crean solas): `pospuestos` (motivo, de 1 a 10 y por qué), `animos`, `temas_elegidos`, `retos` (lo que cada quien hizo en el reto de la semana, en JSON) y `retos_imagenes`, `monedas` (la alcancía: cada ganancia o gasto con una clave única, así nada se cuenta dos veces; el saldo es la suma), `muebles`, `casa_ajustes` (pintura, piso y si ya se vio la cartita de novedades), `avatares` (el personaje de cada quien, WebP con transparencia), `respuestas` (pregunta del día) y `cartas`. En año nuevo se borran los pospuestos y los retos del año anterior; la casa, las monedas, las respuestas y las cartitas se quedan.

Para la galaxia (también se crean solas): `recuerdos` (título, texto, fecha y la foto en WebP con su miniatura), `frases` (las estrellitas del frasco: de quién, para quién y el texto), `estrellas` (la estrella dorada que atrapó cada quien cada día y el número de sticker que le tocó), `riegos` (quién regó la plantita cada día y la hojita que le colgó), `momentos` (la foto en WebP o la nota de voz en WAV de cada quien, con su texto y cuándo vence; los vencidos se borran solos) y `galaxia_datos` (lo que se recuerda de cada quien: si ya vio el mensaje de inicio, si ya le contaron de la plantita, las constelaciones completadas, el récord de saltitos y las frases favoritas). En año nuevo no se borran.

Y `congelados` (los días que alguien congeló 🧊: cuentan para la racha sin dibujar; el saldo se calcula desde aquí, 1 por mes). En año nuevo se borran los del año anterior.

Para el modo en línea: `presencia` (de cada quien: qué está haciendo, cuándo latió por última vez y cuándo mandó su última fotito) y `senales` (las reacciones, mensajitos y fotitos: se borran apenas se entregan, o a los 2 minutos si nadie las recibió). Para la vida en la casa: `carino` (cada punto de cariño con su clave única y su fecha, como la alcancía; las monedas de los deseos, salidas y mascotas van en `monedas`) y `mascotas` (cada mascota adoptada: su tipo —una de cada una— y su nombre). El patio no es una tabla: los muebles de afuera son los de `muebles` con `piso` = 2.

- Cada persona puede tener varios aparatos (hasta 10; los más viejos se borran solos). Si un aparato entra con la otra cuenta, pasa a esa cuenta.
- Si Apple o Google responden que un aparato ya no existe (desinstalaron la app, quitaron el permiso), se borra de la tabla.
- `recordatorios` solo guarda la última semana.

## La radio

- Son radios de internet públicas y gratuitas, en vivo (no es Spotify: no se eligen canciones). Salen de **[Radio Browser](https://www.radio-browser.info)**, un directorio libre de más de 60 000 emisoras, sin cuenta ni clave.
- Las emisoras de cada estilo están escogidas a mano en `lib/radio.js` y probadas: todas por https, en MP3 o AAC (lo que suena en iPhone y Android). Se guarda el identificador de Radio Browser de cada una; el servidor le pregunta a la API su dirección actual y si está caída, así que si una radio se muda, la app se entera sola. Si a un estilo le quedan menos de 4, se completa buscando por etiqueta (sin noticias, deportes ni religión). Si Radio Browser no responde, se usan las direcciones guardadas.
- Si una emisora no arranca en 12 segundos o se cae, la app salta sola a la siguiente del mismo estilo.
- **El audio no pasa por Vercel**: el teléfono se conecta directo a cada emisora. Por eso la CSP ahora tiene `media-src https:` (solo deja sonar audio y video de sitios https; no permite ejecutar nada).
- Se recuerdan el estilo, la emisora y el volumen en cada aparato, pero **nunca suena sola**: siempre con un toque. En iPhone/iPad el volumen se cambia con los botones del aparato (la barra no aparece).
- En la pantalla bloqueada se ve "Garabatos · Radio Lofi" con play, pausa y siguiente.
- **Datos móviles:** una emisora de 128 kbps gasta unos 55–60 MB por hora (las de 320 kbps, ~140 MB). Con wifi no importa.
- Para cambiar emisoras: busca la radio en https://www.radio-browser.info, copia su identificador (el *stationuuid*, en la dirección de su página) y agrégala en `lib/radio.js` con su nombre y su dirección de stream.

## Reglas del día

- El día cambia a medianoche, hora de Costa Rica (`zonaHoraria`).
- Se puede terminar el dibujo de hoy. El de ayer, gratis hasta las **3:00 a. m.** (por si la medianoche te agarró dibujando; `horasDeGracia` en `config.js`). Después de esa hora, o para otro día de la última semana, hace falta un **comodín**.
- Comodines: hasta 2 por persona, se recarga 1 cada mes (`comodines` en `config.js`). Solo sirven para días de este año y desde que la pareja empezó a usar la app.
- Congelamiento del día: 1 por mes por persona, no se acumula (`congelar` en `config.js`). Sirve para hoy o para un día de la ventana de los comodines que no dibujaste (no para un pospuesto). Un día congelado ya no se recupera con comodín; hoy, aunque lo congeles, igual puedes dibujar.
- El dibujo de la otra persona no se entrega (403) hasta que tú hayas terminado el de ese día.
- **Posponer** (`lib/racha.js`): solo se pospone el día de hoy, si todavía no dibujaste, y **no dos días seguidos** (uno sí, otro no). Ese día la racha se **congela**: no suma, pero no se rompe. Tienes hasta el final del día siguiente (más la hora de gracia) para hacer el pospuesto, gratis, además del de ese día. Si no lo haces, la racha vuelve a 0: **el día pospuesto no se recupera con comodín** (el otro día, el que no se pospuso, sí). Mientras tengas pendiente el pospuesto, no ves el dibujo de tu pareja de ese día.
- El **borrador** (mientras dibujas) se guarda solo en el aparato, no en el servidor: si empiezas en el teléfono y sigues en el iPad, no lo verás.

## Año nuevo

El 1 de enero, la primera vez que alguien abre la app, se borran todos los dibujos y todo empieza en blanco (`borrarAlEmpezarAnio` en `config.js`; ponlo en `false` para conservarlos). **No se hace ningún respaldo automático.** Desde el 1 de diciembre la pantalla de hoy lo recuerda: al tocar un dibujo en el calendario se abre grande, con un botón **Guardar** para bajarlo.

## PIN y seguridad

Cuentas fijas, no hay rutas para crear o borrar cuentas. La sesión dura un año por aparato (cookie firmada). Tras 5 PIN incorrectos se bloquea un rato y cada intento tarda ~0,7 s, pero el bloqueo vive en memoria de cada instancia de Vercel, así que no es perfecto: usa PIN de **6 a 8 números**.

## Estructura

```
config.js            cuentas, zona horaria, Turso, tamaño de imagen
server.js            servidor y API (se exporta para Vercel)
vercel.json          cabeceras de seguridad y caché
lib/base.js          las tablas y las consultas
lib/imagen.js        compresión con sharp
lib/avisos.js        mandar avisos al teléfono (web-push)
lib/reacciones.js    la lista de emojis para reaccionar
lib/radio.js         los estilos y emisoras de la radio (Radio Browser)
lib/comodines.js     el saldo de comodines (2 como máximo, +1 cada mes)
lib/temas.js         ~200 temas · lib/tema-del-dia.js: cuál toca hoy
public/              lo que se ve en el teléfono
public/js/lienzo.js  el lienzo: trazos, formas, borrador, deshacer, Pencil
public/js/avisos.js  el cuadrito de "Activar avisos"
public/js/reacciones.js  pegatinas, notitas y el panel para reaccionar
public/js/postal.js  arma la postal de los dos dibujos (canvas)
public/js/mascota.js Garabatito
public/js/radio.js   la radio de la pantalla de dibujar
public/sw.js         muestra los avisos (no guarda nada en caché)
scripts/probar.js    pruebas del servidor

lib/racha.js         la racha, posponer y el nivel del fondo
lib/retos.js         qué reto toca cada semana · lib/reto-juego.js: cómo se juega cada uno
lib/casa.js          los muebles (precios, tamaños) y lo que da cada cosa en monedas
lib/preguntas.js     las preguntas del día · lib/cartas.js: las opciones de "Ábrela cuando…"
public/js/dibujar.js     la pantalla de dibujar (la usan el día, los retos y el personaje)
public/js/herramientas.js la barra de herramientas y los colores
public/js/racha.js   el fondo de la racha · public/js/posponer.js: posponer
public/js/reto.js    el reto de la semana · public/js/nosotros.js: pregunta y cartitas
public/js/casa/      la casa en 3D: escena, muebles, personajes (peluchitos inflados) y la plantilla del monito
public/pulido.css    el tema "algodón de azúcar" (encima de estilos.css) y el regalo de novedades
public/js/movimiento.js  el cielo de auroras, la entrada en cascada de las pantallas y la pastilla de la barra
public/js/campana.js la campanita de avisos de Hoy · public/js/presencia.js: el modo en línea
public/js/emoji.js   los íconos que reemplazan a los emojis (y cómo dibujarlos en un canvas)
public/js/lumi.js    las visitas de Lumi en Hoy (ánimos, la carta, las nubecitas y respirar juntas)
public/js/telon.js   el paso entre páginas (el velo con el nombre y el lapicito)
lib/vida.js          la vida en la casa: deseos del día, salidas, niveles de cariño y premios
public/js/casa/lugares.js  los lugares para salir (parque, cine, café, colina) y sus escenitas
public/js/casa/mascotas3d.js  el gatito siamés y el perrito pomerania en 3D (y cómo se mueven)
public/js/novedades.js la cartita de novedades · public/js/nube.js: el perrito nube
lib/galaxia.js       la galaxia secreta: cuántos stickers, largos de texto y qué datos se guardan
public/js/galaxia/   la galaxia: grieta (la entrada), cielo (3D), inicio (el mensaje), recuerdos, frasco,
                     constelaciones, saltitos, album, jardin (la plantita), momento (el reloj de 24 h),
                     despegue (el viaje desde el botón de Hoy), sonido, textos y marco (paneles y Estelita)
public/galaxia.css   los estilos de la galaxia (se bajan solo al entrar)
public/galaxia/      la música, el sonido de la ruptura y los stickers (los pones tú)
public/vendor/       Three.js, perfect-freehand, GSAP, d3-delaunay y canvas-confetti, ya empaquetados (npm run vendor)
```

`public/vendor/` se genera con `npm run vendor` (esbuild): Three.js solo con las piezas que usan la casa y la galaxia, más el brillo (*bloom*) de la galaxia (se baja solo al entrar a una de las dos), perfect-freehand para el pincel de tinta, y para la galaxia GSAP (animaciones), d3-delaunay (las grietas y los pedazos de vidrio) y canvas-confetti. Ya está en el repositorio: Vercel no tiene que construir nada.

Las tipografías (Bagel Fat One, Mali y Caveat, la letra a mano de la galaxia; licencia SIL OFL) vienen incluidas en `public/fonts`. Los únicos servicios externos son los de avisos (Apple, Google o Mozilla, según el aparato; sin Firebase ni cuentas extra), cron-job.org para el recordatorio y, para la radio, Radio Browser y las propias emisoras. La app funciona sin ellos.
