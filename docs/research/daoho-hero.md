# Investigación: hero de Dao Ho (`daoho.dev`)

Fecha de inspección: 27 de octubre de 2026  
Alcance: render de los koi, simulación de movimiento, interacciones, efecto pixel/ASCII y decisiones de rendimiento del hero de la portada.

## Respuesta corta

Los peces **no son sprites, GIF, video, SVG, modelo 3D ni una escena WebGL**. Son koi generados y animados de manera procedural por un motor propio en TypeScript que dibuja con el contexto **Canvas 2D**. El repositorio público exacto es [`Dao-Ho/portfolio`](https://github.com/Dao-Ho/portfolio), y la implementación legible vive en [`src/app/components/koi-pond`](https://github.com/Dao-Ho/portfolio/tree/43a0ae45ae9b0cd1e1a00f322a02fac8fbb8fbf5/src/app/components/koi-pond). El código desplegado equivalente está en el [chunk actual del hero](https://www.daoho.dev/_next/static/immutable/chunks/0z_ajvj1fydu_.js).

El aspecto que se percibe como pixel art es, más precisamente, un **raster de celdas tipográficas**: cada pez se proyecta sobre una grilla de rectángulos de unos 8–12 px, se colorea cada celda con `fillRect()` y se graba encima un glifo monoespaciado con `fillText()`. La silueta, las manchas, la iluminación, las escamas, las aletas, las ondas y las estelas se calculan en tiempo real; no hay assets gráficos de peces.

Nivel de certeza: **muy alto**. El sitio publica tanto el bundle ejecutado como el fuente original, comentado y fijado al commit `43a0ae45ae9b0cd1e1a00f322a02fac8fbb8fbf5`.

## Veredicto por hipótesis

| Hipótesis | Resultado | Evidencia |
| --- | --- | --- |
| Video o secuencia de imágenes | No | El componente sólo monta un `<canvas>` y no carga frames de peces. |
| Sprites o SVG | No | Las formas se clasifican matemáticamente en cuerpo, ojo, aleta, dorsal y barbillas. |
| WebGL / shaders | No | El renderer solicita `canvas.getContext("2d")`; no crea un contexto WebGL ni compila shaders. |
| Librería gráfica (Three, Pixi, p5, R3F) | No | El `package.json` no contiene esos motores y el koi pond usa directamente las APIs del navegador. |
| Canvas 2D propio | Sí | `KoiRenderer` usa `fillRect`, `fillText`, buffers tipados y un rasterizador por celdas. |
| Animación grabada | No | El estado se integra a 60 pasos/s y cada pez decide dirección, velocidad, profundidad y objetivo continuamente. |
| Pixel art clásico | Parcial | No amplía un bitmap de baja resolución: sintetiza una grilla ASCII/ANSI de tiles y glifos sobre un canvas HiDPI. |

Fuentes: [componente y motor del canvas](https://github.com/Dao-Ho/portfolio/blob/43a0ae45ae9b0cd1e1a00f322a02fac8fbb8fbf5/src/app/components/koi-pond/koi-pond.tsx#L39-L70), [renderer Canvas 2D](https://github.com/Dao-Ho/portfolio/blob/43a0ae45ae9b0cd1e1a00f322a02fac8fbb8fbf5/src/app/components/koi-pond/renderer.ts#L179-L246), [dependencias del proyecto](https://github.com/Dao-Ho/portfolio/blob/43a0ae45ae9b0cd1e1a00f322a02fac8fbb8fbf5/package.json).

## Arquitectura del efecto

El sistema está separado en cuatro piezas:

1. [`koi-pond.tsx`](https://github.com/Dao-Ho/portfolio/blob/43a0ae45ae9b0cd1e1a00f322a02fac8fbb8fbf5/src/app/components/koi-pond/koi-pond.tsx): ciclo de vida, `requestAnimationFrame`, resize, visibilidad, puntero, clic y accesibilidad.
2. [`world.ts`](https://github.com/Dao-Ho/portfolio/blob/43a0ae45ae9b0cd1e1a00f322a02fac8fbb8fbf5/src/app/components/koi-pond/world.ts): estado y reglas de comportamiento de los peces, comida, mordidas y ondas.
3. [`shape.ts`](https://github.com/Dao-Ho/portfolio/blob/43a0ae45ae9b0cd1e1a00f322a02fac8fbb8fbf5/src/app/components/koi-pond/shape.ts): silueta analítica del koi vista desde arriba.
4. [`renderer.ts`](https://github.com/Dao-Ho/portfolio/blob/43a0ae45ae9b0cd1e1a00f322a02fac8fbb8fbf5/src/app/components/koi-pond/renderer.ts): conversión de esa geometría a celdas, color, glifos, sombras, estelas, ondas y alimento.

React sólo monta/desmonta el motor, reenvía cambios de tema y muestra las estadísticas. La animación por frame no pasa por estado de React: vive en clases mutables y arrays tipados, evitando rerenders. El callback de estadísticas sólo se dispara cuando cambia la cantidad de koi o pellets ([fuente](https://github.com/Dao-Ho/portfolio/blob/43a0ae45ae9b0cd1e1a00f322a02fac8fbb8fbf5/src/app/components/koi-pond/koi-pond.tsx#L100-L107)).

## Cómo se construye cada pez

### 1. Una espina de 20 nodos

Cada koi guarda una `Float32Array` con 20 pares `(x, y)`, desde el hocico hasta la cola. Al nacer, los nodos forman una línea recta con segmentos iguales. En cada paso sólo avanza la cabeza; los otros 19 nodos siguen al anterior conservando la longitud del segmento y limitando la curvatura local a `0.16` radianes. Eso funciona como una cadena cinemática muy simple y produce giros con inercia corporal, no una rotación rígida de sprite ([definición y seed](https://github.com/Dao-Ho/portfolio/blob/43a0ae45ae9b0cd1e1a00f322a02fac8fbb8fbf5/src/app/components/koi-pond/world.ts#L1-L3), [restricción de la cadena](https://github.com/Dao-Ho/portfolio/blob/43a0ae45ae9b0cd1e1a00f322a02fac8fbb8fbf5/src/app/components/koi-pond/world.ts#L420-L434)).

El renderer crea una segunda espina visual a partir de esa cadena y le suma una onda sinusoidal viajera. La amplitud crece hacia la cola con `s^2.2` y aumenta cuando el pez bate; al deslizarse, el cuerpo queda casi recto. Las aletas pectorales se recogen durante los bursts, reman al planear y se abren de forma asimétrica en las curvas ([fuente](https://github.com/Dao-Ho/portfolio/blob/43a0ae45ae9b0cd1e1a00f322a02fac8fbb8fbf5/src/app/components/koi-pond/renderer.ts#L396-L430)).

### 2. Una silueta matemática

No existe una máscara dibujada. `shape.ts` define el ancho medio del cuerpo como función de la posición sobre la espina: cabeza redonda, hombros anchos y pedúnculo estrecho. La cola es un abanico con muesca en V; las aletas son elipses inclinadas. Un clasificador decide si un punto cae en cuerpo, ojo, dorsal, aleta o barbilla ([fuente](https://github.com/Dao-Ho/portfolio/blob/43a0ae45ae9b0cd1e1a00f322a02fac8fbb8fbf5/src/app/components/koi-pond/shape.ts#L17-L89)).

### 3. Variedades y patrones reproducibles

Hay tres variedades con pesos `3:2:1`: `kohaku` (50 %), `sanke` (33,3 %) y `tancho` (16,7 %). Cada pez recibe manchas deterministas a partir de su `id`: el tancho tiene un disco rojo en la cabeza; kohaku genera cabeza roja opcional y dos o tres monturas; sanke agrega de cuatro a seis puntos negros. Un ruido de valor deforma los bordes para que las manchas no parezcan elipses perfectas. El hash estable hace que manchas, textura y glifos queden pegados al cuerpo al nadar, en vez de centellear en coordenadas de pantalla ([pesos](https://github.com/Dao-Ho/portfolio/blob/43a0ae45ae9b0cd1e1a00f322a02fac8fbb8fbf5/src/app/components/koi-pond/world.ts#L20-L46), [generador de manchas](https://github.com/Dao-Ho/portfolio/blob/43a0ae45ae9b0cd1e1a00f322a02fac8fbb8fbf5/src/app/components/koi-pond/renderer.ts#L120-L158), [hash anclado al cuerpo](https://github.com/Dao-Ho/portfolio/blob/43a0ae45ae9b0cd1e1a00f322a02fac8fbb8fbf5/src/app/components/koi-pond/renderer.ts#L509-L512)).

### 4. Cantidad, tamaño y profundidad

El tamaño base es `clamp(0.5 * min(width, height), 170, 420)`. La cantidad adulta es `clamp(round(area / 240000), 3, 6)`. En pantallas de al menos 1024 px agrega dos koi jóvenes, más pequeños y limitados a aguas profundas. En un viewport de 1280×720 esto da cuatro adultos + dos jóvenes, que coincide con el contador `6` observado en el hero. La población se inicializa sólo en el primer resize; redimensionar luego cambia el canvas pero no vuelve a sortear los peces ([fuente](https://github.com/Dao-Ho/portfolio/blob/43a0ae45ae9b0cd1e1a00f322a02fac8fbb8fbf5/src/app/components/koi-pond/world.ts#L164-L220)).

La profundidad oscila entre `0.5` y `1`, cambia de objetivo cada 8–20 s y sube rápidamente a `1` al perseguir alimento. El renderer ordena de profundo a superficial, ajusta alfa/brillo y desplaza más la sombra de los peces cercanos a la superficie ([profundidad](https://github.com/Dao-Ho/portfolio/blob/43a0ae45ae9b0cd1e1a00f322a02fac8fbb8fbf5/src/app/components/koi-pond/world.ts#L413-L418), [orden y sombra](https://github.com/Dao-Ho/portfolio/blob/43a0ae45ae9b0cd1e1a00f322a02fac8fbb8fbf5/src/app/components/koi-pond/renderer.ts#L273-L298)).

## Comportamiento de los peces

El movimiento no es un boids puro ni pathfinding. Cada frame combina vectores de steering con una prioridad clara:

1. **Wander permanente.** Una deriva aleatoria lenta perturba el rumbo para impedir trayectorias mecánicas.
2. **Huida.** Un swipe del puntero por encima de `1100 px/s`, a menos de `0.9 × largo`, dispara `startle`; el koi huye del punto y se calma gradualmente.
3. **Comida.** Si hay un pellet dentro del radio de búsqueda, el pez apunta a él. La comida tiene prioridad sobre el cursor y el miedo.
4. **Curiosidad.** Sin comida ni susto, el cursor atrae a un pez dentro de 300 px. Al acercarse, el vector cambia de radial a tangencial para que lo orbite en lugar de estacionarse debajo.
5. **Separación y alineamiento.** Evita segmentos del cuerpo de otros koi; el espacio personal se reduce al competir por comida. Si están cerca y no persiguen alimento, sus rumbos se alinean suavemente.
6. **Contenido y límites.** Repele cajas del DOM marcadas con `data-koi-avoid` y empieza a girar hacia el centro cuando la cabeza se aproxima al borde, permitiendo que parte del cuerpo salga de pantalla.

Estas reglas se ven directamente en [`stepKoi`](https://github.com/Dao-Ho/portfolio/blob/43a0ae45ae9b0cd1e1a00f322a02fac8fbb8fbf5/src/app/components/koi-pond/world.ts#L273-L360) y en el retorno desde los bordes ([fuente](https://github.com/Dao-Ho/portfolio/blob/43a0ae45ae9b0cd1e1a00f322a02fac8fbb8fbf5/src/app/components/koi-pond/world.ts#L362-L381)).

### Ritmo de natación

Los koi alternan bursts de `0.7–1.6 s` y planeos de `1.2–4 s`. Perseguir o huir mantiene el batido. La velocidad de crucero depende del largo (`12 + 0.05 * largo`) y se multiplica según el estado: `0.45×` planeando, `1.35×` en burst, `1.6×` por curiosidad, `1.9×–2.9×` al cerrar sobre comida y `3.2×` al huir. Los peces largos tienen menor velocidad angular, lo que da un radio de giro mayor ([fuente](https://github.com/Dao-Ho/portfolio/blob/43a0ae45ae9b0cd1e1a00f322a02fac8fbb8fbf5/src/app/components/koi-pond/world.ts#L373-L410)).

### Agua y estelas

No hay una simulación de fluidos continua. Hay dos sistemas baratos:

- una matriz escalar `energy` por celda recibe energía en los últimos cuatro nodos de cada cola y bajo el cursor; un stencil de cinco puntos la difunde y aplica decaimiento exponencial, luego la representa con `.` o `-`;
- eventos de onda dibujan dos anillos ASCII expansivos. El glifo `-`, `|`, `/` o `\` sigue la tangente del anillo.

Esto produce agua reactiva sin partículas ni shader ([difusión de estela](https://github.com/Dao-Ho/portfolio/blob/43a0ae45ae9b0cd1e1a00f322a02fac8fbb8fbf5/src/app/components/koi-pond/renderer.ts#L611-L657), [anillos ASCII](https://github.com/Dao-Ho/portfolio/blob/43a0ae45ae9b0cd1e1a00f322a02fac8fbb8fbf5/src/app/components/koi-pond/renderer.ts#L660-L689)).

## Interacción

### Mover el puntero

`pointermove` calcula velocidad en px/s, la limita a 5000 y suaviza al 50 %. El puntero sólo está activo dentro del canvas y no se activa para `pointerType === "touch"`. La posición alimenta tanto la curiosidad/huida como una pequeña estela en el agua ([fuente](https://github.com/Dao-Ho/portfolio/blob/43a0ae45ae9b0cd1e1a00f322a02fac8fbb8fbf5/src/app/components/koi-pond/koi-pond.tsx#L163-L180)).

### Click para alimentar

Un click en espacio vacío lanza entre cinco y siete pellets, con tope total de 24. Caen durante `0.15–0.45 s`, aterrizan en una dispersión elíptica, generan una onda, flotan con deriva amortiguada y desaparecen a los 14 s. El splash pone en modo `rush` a todos los koi a menos de 650 px. Al comer, aparece una secuencia breve `*` → `+` → `.` y una onda fuerte ([lanzamiento](https://github.com/Dao-Ho/portfolio/blob/43a0ae45ae9b0cd1e1a00f322a02fac8fbb8fbf5/src/app/components/koi-pond/world.ts#L140-L148), [creación y aterrizaje](https://github.com/Dao-Ho/portfolio/blob/43a0ae45ae9b0cd1e1a00f322a02fac8fbb8fbf5/src/app/components/koi-pond/world.ts#L224-L270), [mordida](https://github.com/Dao-Ho/portfolio/blob/43a0ae45ae9b0cd1e1a00f322a02fac8fbb8fbf5/src/app/components/koi-pond/world.ts#L436-L448)).

Cada koi conserva su pellet objetivo para evitar zigzags. Sólo cambia si el objetivo se aleja más del 130 % del radio o aparece otro a menos de la mitad de la distancia actual ([fuente](https://github.com/Dao-Ho/portfolio/blob/43a0ae45ae9b0cd1e1a00f322a02fac8fbb8fbf5/src/app/components/koi-pond/world.ts#L451-L474)).

El canvas tiene `pointer-events: none`; los listeners viven en `window`, por lo que el contenido sigue siendo clickeable. La alimentación se cancela si el click pasa por enlaces, botones, inputs, elementos con rol de botón o `data-koi-ignore`, y también si hay texto seleccionado. Durante dos segundos después de alimentar, un movimiento rápido no asusta a los peces ([fuente de eventos](https://github.com/Dao-Ho/portfolio/blob/43a0ae45ae9b0cd1e1a00f322a02fac8fbb8fbf5/src/app/components/koi-pond/koi-pond.tsx#L182-L199), [calma tras alimentar](https://github.com/Dao-Ho/portfolio/blob/43a0ae45ae9b0cd1e1a00f322a02fac8fbb8fbf5/src/app/components/koi-pond/world.ts#L287-L299)).

## Cómo logran el efecto pixel/ASCII

### 1. Grilla adaptativa, no bitmap ampliado

El ancho de celda es `clamp(round(viewportWidth / 125), 8, 12)` y la altura es `ancho + 2`. El canvas conserva resolución HiDPI, con `devicePixelRatio` limitado a 2, y el contexto se escala a coordenadas CSS. No se usa `image-rendering: pixelated` ni se desactiva antialiasing: los bloques visibles son tiles reales separados por un gap de 1 px ([fuente](https://github.com/Dao-Ho/portfolio/blob/43a0ae45ae9b0cd1e1a00f322a02fac8fbb8fbf5/src/app/components/koi-pond/renderer.ts#L226-L246), [DPR](https://github.com/Dao-Ho/portfolio/blob/43a0ae45ae9b0cd1e1a00f322a02fac8fbb8fbf5/src/app/components/koi-pond/koi-pond.tsx#L90-L97)).

### 2. Rasterización por cobertura

Para cada celda candidata dentro del bounding box del pez, el renderer busca el punto más cercano de la espina y lo pasa al clasificador de forma. Muestrea el centro y cuatro puntos en los cuartos de la celda; `hits / 5` determina la cobertura. Las celdas interiores reciben tile completo, las del borde bajan alfa y a veces sólo dibujan un punto. Es una forma artesanal de supersampling que suaviza la silueta sin abandonar la grilla ([muestreo](https://github.com/Dao-Ho/portfolio/blob/43a0ae45ae9b0cd1e1a00f322a02fac8fbb8fbf5/src/app/components/koi-pond/renderer.ts#L449-L506)).

### 3. Dos capas por celda

Cada celda del cuerpo puede tener:

- un rectángulo de color, dibujado como `fillRect(x + 1, y + 1, cw - 1, ch - 1)`;
- un glifo monoespaciado centrado con `fillText()`.

El cuerpo usa el alfabeto `t%SX8@#`: glifos más densos para sombra y más abiertos para luz. Los ojos y la boca usan `o`; aletas y bordes, `.`; barbillas y ondas, `- | / \`; pellets, `' . o`; mordidas, `* + .`. La combinación tile + glifo produce el aspecto de terminal/pixel art con volumen legible ([alfabeto y direcciones](https://github.com/Dao-Ho/portfolio/blob/43a0ae45ae9b0cd1e1a00f322a02fac8fbb8fbf5/src/app/components/koi-pond/renderer.ts#L96-L106), [selección de material y glifo](https://github.com/Dao-Ho/portfolio/blob/43a0ae45ae9b0cd1e1a00f322a02fac8fbb8fbf5/src/app/components/koi-pond/renderer.ts#L514-L585), [pintado final](https://github.com/Dao-Ho/portfolio/blob/43a0ae45ae9b0cd1e1a00f322a02fac8fbb8fbf5/src/app/components/koi-pond/renderer.ts#L590-L607)).

### 4. Luz y material

La iluminación es también procedural. La distancia al eje del cuerpo crea un lomo redondeado; la tangente de la espina agrega luz direccional. Las manchas rojas recorren una rampa desde carmesí hasta ámbar, con variación por pez, grano anclado al cuerpo y una banda de brillo que viaja por la piel. Un 3 % de celdas produce glints en relojes escalonados. Hay paletas separadas para tema oscuro y claro ([paletas](https://github.com/Dao-Ho/portfolio/blob/43a0ae45ae9b0cd1e1a00f322a02fac8fbb8fbf5/src/app/components/koi-pond/renderer.ts#L17-L98), [shading y sheen](https://github.com/Dao-Ho/portfolio/blob/43a0ae45ae9b0cd1e1a00f322a02fac8fbb8fbf5/src/app/components/koi-pond/renderer.ts#L537-L570)).

### 5. Integración con el texto

Cada elemento que los peces deben respetar lleva `data-koi-avoid`. Cada 30 frames, el motor mide esas cajas, combina las cercanas a menos de 160 px y las pasa al mundo y al renderer. Los koi reciben repulsión para bordearlas; si el cursor o la comida los lleva por debajo, sus celdas bajan al 15 % de visibilidad y recuperan alfa gradualmente en cuatro anchos de celda. Por eso el hero se siente integrado con la composición en lugar de ser un fondo que ignora el copy ([medición](https://github.com/Dao-Ho/portfolio/blob/43a0ae45ae9b0cd1e1a00f322a02fac8fbb8fbf5/src/app/components/koi-pond/koi-pond.tsx#L12-L37), [uso de cajas](https://github.com/Dao-Ho/portfolio/blob/43a0ae45ae9b0cd1e1a00f322a02fac8fbb8fbf5/src/app/components/koi-pond/koi-pond.tsx#L120-L150), [fade bajo contenido](https://github.com/Dao-Ho/portfolio/blob/43a0ae45ae9b0cd1e1a00f322a02fac8fbb8fbf5/src/app/components/koi-pond/renderer.ts#L248-L271)).

## Bucle, rendimiento y accesibilidad

- La simulación usa timestep fijo de `1/60 s`, acumulador y un máximo de cuatro pasos por frame. El delta real se limita a 100 ms; si sigue atrasado, descarta el resto para evitar una espiral de actualizaciones ([fuente](https://github.com/Dao-Ho/portfolio/blob/43a0ae45ae9b0cd1e1a00f322a02fac8fbb8fbf5/src/app/components/koi-pond/koi-pond.tsx#L12-L20), [frame loop](https://github.com/Dao-Ho/portfolio/blob/43a0ae45ae9b0cd1e1a00f322a02fac8fbb8fbf5/src/app/components/koi-pond/koi-pond.tsx#L136-L151)).
- Usa arrays tipados reutilizables para energía, glifos, color, alfa, tiles, sombras y scratch geometry; también cachea strings CSS de color y patrones por pez. Esto reduce asignaciones dentro del frame ([fuente](https://github.com/Dao-Ho/portfolio/blob/43a0ae45ae9b0cd1e1a00f322a02fac8fbb8fbf5/src/app/components/koi-pond/renderer.ts#L179-L220)).
- Rasteriza sólo el bounding box de cada pez, salta celdas matemáticamente imposibles y limita los submuestreos a segmentos vecinos de la espina ([fuente](https://github.com/Dao-Ho/portfolio/blob/43a0ae45ae9b0cd1e1a00f322a02fac8fbb8fbf5/src/app/components/koi-pond/renderer.ts#L432-L470)).
- `ResizeObserver` ajusta canvas y grilla; `IntersectionObserver` detiene el `requestAnimationFrame` cuando el canvas no está visible ([fuente](https://github.com/Dao-Ho/portfolio/blob/43a0ae45ae9b0cd1e1a00f322a02fac8fbb8fbf5/src/app/components/koi-pond/koi-pond.tsx#L39-L83)).
- Con `prefers-reduced-motion: reduce` no hay loop ni interacción de comida: simula cuatro segundos fuera de pantalla, dibuja un frame estable y se detiene. El canvas es `aria-hidden` ([fuente](https://github.com/Dao-Ho/portfolio/blob/43a0ae45ae9b0cd1e1a00f322a02fac8fbb8fbf5/src/app/components/koi-pond/koi-pond.tsx#L109-L118), [frame estático y markup](https://github.com/Dao-Ho/portfolio/blob/43a0ae45ae9b0cd1e1a00f322a02fac8fbb8fbf5/src/app/components/koi-pond/koi-pond.tsx#L153-L160)).

Las APIs empleadas corresponden al [contexto Canvas 2D del estándar HTML](https://html.spec.whatwg.org/multipage/canvas.html#the-2d-rendering-context), al [modelo de actualización de `requestAnimationFrame`](https://html.spec.whatwg.org/multipage/imagebitmap-and-animations.html#animation-frames), a la [especificación de Intersection Observer](https://www.w3.org/TR/intersection-observer/) y a la [especificación de Resize Observer](https://drafts.csswg.org/resize-observer/).

## Papel real de las librerías

El proyecto declara Next.js, React, Motion, `next-themes` y PostHog, pero **ninguna librería gráfica participa en la simulación o el dibujo de los koi** ([dependencias](https://github.com/Dao-Ho/portfolio/blob/43a0ae45ae9b0cd1e1a00f322a02fac8fbb8fbf5/package.json#L16-L30)). React crea y destruye `PondEngine`; `next-themes` selecciona la paleta; PostHog registra el evento `koi_pond_fed`; Motion anima copy y tarjetas de la interfaz, fuera del motor del estanque. Referencias oficiales: [Motion for React](https://motion.dev/docs/react), [`next-themes`](https://github.com/pacocoursey/next-themes) y [PostHog JS](https://posthog.com/docs/libraries/js).

Hay una consideración importante para una reimplementación: el repositorio inspeccionado no incluye un archivo `LICENSE` ni declara una licencia en `package.json`. Conviene reproducir la arquitectura y los principios descritos aquí con código y decisiones visuales propias, no copiar literalmente la implementación.

## Blueprint para reproducirlo

La versión mínima fiel requiere:

1. un canvas fullscreen transparente detrás del contenido;
2. una clase `World` sin React con peces de 20 nodos y timestep fijo;
3. steering por wander, comida, cursor, separación, alineamiento, contenido y bordes;
4. una silueta analítica alrededor de la espina;
5. una grilla adaptativa de celdas con cinco muestras por celda;
6. tiles RGB + glifos monoespaciados anclados al cuerpo;
7. buffers de energía para estelas y eventos de anillos para ondas;
8. cajas `data-koi-avoid` para coordinar simulación, legibilidad y layout;
9. pausa por visibilidad y fallback estático para reduced motion.

No hace falta agregar Three.js, Pixi, p5, shaders o assets de sprites. La cualidad distintiva proviene de la unión de tres ideas pequeñas: cadena corporal procedural, steering con prioridades y rasterizador de tiles ASCII.

## Fuentes primarias

- [Dao Ho — portada](https://www.daoho.dev/)
- [Dao Ho — repositorio público](https://github.com/Dao-Ho/portfolio)
- [Fuente fijada del koi pond, commit `43a0ae45`](https://github.com/Dao-Ho/portfolio/tree/43a0ae45ae9b0cd1e1a00f322a02fac8fbb8fbf5/src/app/components/koi-pond)
- [Bundle JavaScript desplegado del hero](https://www.daoho.dev/_next/static/immutable/chunks/0z_ajvj1fydu_.js)
- [WHATWG HTML — Canvas 2D](https://html.spec.whatwg.org/multipage/canvas.html#the-2d-rendering-context)
- [WHATWG HTML — animation frames](https://html.spec.whatwg.org/multipage/imagebitmap-and-animations.html#animation-frames)
- [W3C — Intersection Observer](https://www.w3.org/TR/intersection-observer/)
- [CSSWG — Resize Observer](https://drafts.csswg.org/resize-observer/)

Nota: el nombre del chunk desplegado contiene hash y puede cambiar en futuras publicaciones; los enlaces al commit de GitHub son permanentes.
