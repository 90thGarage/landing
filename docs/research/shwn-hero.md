# Investigacion: estanque del hero de `shwn.design`

Fecha de inspeccion: 27 de octubre de 2026  
Alcance: origen visual de los koi, simulacion de movimiento, agua, iluminacion, interaccion y decisiones de rendimiento.

## Respuesta corta

Los peces **no son modelos 3D, sprites, video ni assets 2D deformados**. Son peces procedurales dibujados en un unico `<canvas>` mediante **WebGL2 directo y shaders GLSL ES 3.00**. JavaScript calcula una espina flexible y una malla 2D para cada koi; los shaders construyen cuerpo, volumen aparente, escamas, manchas, ojos, aletas, barbillas, brillo y sombras. La profundidad que percibimos es una ilusion de **2.5D vista desde arriba**, no una escena 3D con camara, modelos y profundidad geometrica.

El agua tampoco es una textura o video. Combina una simulacion de ondas sobre texturas flotantes, ruido procedural para el oleaje, causticas calculadas por deformacion de una grilla, refraccion, dispersion cromatica, sombras, blur, tone mapping y grano de pelicula. Todo el estanque —arena, piedras, plantas, peces y agua— se compone en varios render targets antes del pase final.

La evidencia principal es el [bundle JavaScript que ejecuta actualmente el hero](https://shwn.design/_next/static/chunks/0-q730q.f78f1.js) y el [HTML desplegado](https://shwn.design/), que monta un solo canvas con la descripcion accesible “Koi swimming in a sunlit pond. Tap the water to make ripples, or tap a fish to scare it.”

**Nivel de certeza general: muy alto.** El bundle contiene los shaders completos, las constantes, los buffers, el comportamiento y el pipeline de render. No encontre un repositorio publico exacto del portfolio actual entre los repositorios publicos de [Shawn (`zzzzshawn`)](https://github.com/zzzzshawn), por lo que los enlaces al chunk desplegado no son permanentes y pueden cambiar con una futura publicacion.

## Veredicto por hipotesis

| Hipotesis | Resultado | Certeza | Evidencia |
| --- | --- | --- | --- |
| Modelo 3D (`glTF`, `GLB`, Three.js, R3F) | No | Muy alta | El motor crea shaders, buffers y framebuffers WebGL directamente; no carga modelos y abre el contexto con `depth: false`. |
| Sprite, GIF, video o secuencia de imagenes | No | Muy alta | No hay carga ni muestreo de imagenes de peces; la anatomia y la piel estan escritas como funciones GLSL. |
| Asset 2D deformado | No | Muy alta | La malla se regenera desde una espina y el fragment shader clasifica matematicamente cuerpo, aletas, ojos, escamas y patrones. |
| Geometria procedural 2D con apariencia 3D | Si | Muy alta | Cada pez es una cinta teselada que recibe normales y volumen sinteticos en el shader. |
| Agua pre-renderizada | No | Muy alta | Hay estado de ondas, integracion numerica, causticas, refraccion y composicion en tiempo real. |
| WebGL2 propio, sin motor 3D | Si | Muy alta | El codigo usa `getContext("webgl2")`, `createShader`, `createProgram`, `createFramebuffer` y GLSL embebido. |

Fuente principal de toda la tabla: [chunk actual del estanque](https://shwn.design/_next/static/chunks/0-q730q.f78f1.js). WebGL2 acepta shaders GLSL ES 3.00 segun la [especificacion oficial de Khronos](https://registry.khronos.org/webgl/specs/latest/2.0/).

## Como estan construidos los peces

### 1. Comportamiento y cuerpo se calculan en CPU

Hay cuatro koi definidos por `kind`, posicion inicial, angulo, tamano, altura visual y semilla. Cada pez conserva:

- posicion, rumbo, giro, velocidad, meta y tiempo hasta cambiarla;
- miedo, angulo de huida, fase de batido y plegado de aletas;
- una espina de **22 puntos** (`Float32Array(44)`);
- una estela historica de **160 posiciones** (`Float32Array(320)`);
- **64 filas** corporales con posicion y tangente (`Float32Array(256)`).

La cabeza avanza y la espina se reconstruye a distancia constante siguiendo el historial. Encima se suma una onda viajera cuya amplitud crece hacia la cola. Esto produce una silueta que realmente se curva; no es una imagen rotada. Luego cada una de las 64 secciones se expande a nueve vertices transversales y se envia cada frame a un vertex buffer dinamico. El patron de indices forma una cinta de triangulos de `63 x 8` cuadriculas por pez ([bundle desplegado](https://shwn.design/_next/static/chunks/0-q730q.f78f1.js)).

### 2. El “modelo” vive en funciones GLSL

El fragment shader define `bodyHW(u)`, una funcion de ancho medio que crea hocico redondo, hombros anchos y estrechamiento hacia la cola. Las aletas no son imagenes: `rayedFin`, `pairedFin`, `tailFin` y `dorsalFin` generan abanicos de rayos, membranas translucidas, puntas irregulares y plegado durante una huida. Ojos, pupilas, labios, narinas, branquias y barbillas son distancias matematicas en coordenadas locales del pez.

La ilusion de volumen se obtiene reconstruyendo una normal desde la posicion lateral dentro del cuerpo. Con esa normal calcula difuso, especular, brillo de lomo y reflejos; no existe una dimension Z geometrica real. El contexto incluso se solicita con `depth: false`, una senal adicional de que es una composicion plana por capas ([shader del koi y creacion del contexto](https://shwn.design/_next/static/chunks/0-q730q.f78f1.js)).

### 3. Piel, escamas y variedades tambien son procedurales

Hay cuatro apariencias codificadas en el shader:

1. koi naranja;
2. dorado metalico con manchas negras;
3. naranja y blanco;
4. calico claro.

Una grilla local de escamas, con jitter y hashes estables, produce reticulacion, bordes, pigmento y reflejos que permanecen pegados al cuerpo. Value noise crea manchas organicas; otras capas agregan grano, glints, brillo metalico y respuesta a las causticas. Las aletas mezclan un color de base y punta con alfa decreciente y rayos internos. Por eso se ven como assets ilustrados de alta calidad aunque no haya un bitmap fuente ([shader `skin`, `scaleAt` y `shadeFin`](https://shwn.design/_next/static/chunks/0-q730q.f78f1.js)).

## Comportamiento de los koi

No es una animacion grabada. Cada pez:

- elige una meta nueva cada **8–18 segundos** entre varios candidatos y favorece puntos separados de los otros peces y sus destinos;
- agrega una pequena oscilacion lateral para no viajar en linea recta;
- evita los bordes antes de alcanzarlos;
- evita el cuerpo completo de los otros koi, muestreando varios puntos propios contra segmentos de las otras espinas;
- reduce velocidad y modifica radio de giro al maniobrar cerca de otro pez;
- acelera y pliega aletas cuando siente miedo;
- produce estelas laterales, impulsos de cola y pequenas ondas asociadas al batido.

Al tocar un pez, un hit test recorre sus segmentos, le asigna una direccion de huida, aumenta su velocidad y asusta a vecinos dentro de un radio. Al tocar agua vacia se inyecta un splash y una onda; arrastrar sigue perturbando el campo. A diferencia de `daoho.dev`, aqui no hay comida ni curiosidad por el cursor: el puntero solo actua mientras se presiona o arrastra ([logica de `update`, `hitTest`, `scare` y eventos de puntero](https://shwn.design/_next/static/chunks/0-q730q.f78f1.js)).

## Como logran el agua realista

### 1. Dos campos de ondas en una textura flotante

El motor exige `EXT_color_buffer_float` y crea render targets `RGBA16F`. Empaqueta dos simulaciones en una sola textura:

- canales `R/G`: altura y velocidad de ondas finas;
- canales `B/A`: altura y velocidad del oleaje grande.

Cada subpaso evalua un laplaciano con vecinos cardinales y diagonales, integra velocidad y altura, aplica amortiguacion/difusion y absorbe energia cerca de los bordes. Gotas, splashes y el empuje lateral del cuerpo entran como fuentes. El codigo usa `ping-pong`: lee `rippleA`, escribe `rippleB` y luego intercambia ambas texturas. La extension oficial habilita attachments flotantes renderizables; su especificacion esta en el [registro de Khronos](https://registry.khronos.org/webgl/extensions/EXT_color_buffer_float/).

### 2. Oleaje base procedural

La superficie no depende solo de los clics. Mezcla tres escalas de simplex noise 3D animado —pesos `1`, `0.42` y `0.15`— y calcula su gradiente analitico. Despues suma la pendiente de los dos campos de ondas. El resultado de ese pase guarda altura, pendiente X/Y y curvatura de la superficie ([shader de superficie](https://shwn.design/_next/static/chunks/0-q730q.f78f1.js)).

### 3. Causticas calculadas, no una textura animada

Una grilla de vertices se desplaza segun la pendiente del agua, como si la luz se refractara hacia el fondo. El fragment shader compara el area diferencial antes y despues de deformar la grilla (`oldArea / newArea`); donde los rayos se comprimen, aumenta la intensidad. Luego aplica blur gaussiano separable. Ese mapa ilumina arena, piedras, plantas y peces, por lo que todos parecen pertenecer al mismo medio ([pases de causticas y blur](https://shwn.design/_next/static/chunks/0-q730q.f78f1.js)).

### 4. Fondo, piedras y plantas sinteticos

El fondo combina simplex noise, value noise y Voronoi para arena, limo, granos, pequenas piedras y variacion cromatica. Tres piedras mayores se describen solo con posicion, largo, ancho, altura, angulo, semilla y tipo; el shader crea su domo, borde erosionado, vetas, manchas, algas, oclusion, sombra y relieve. Las plantas son tiras de geometria generada en CPU que oscilan y se colorean en otro shader. No se observa un asset fotografico del estanque ([shader del fondo y generador de plantas](https://shwn.design/_next/static/chunks/0-q730q.f78f1.js)).

### 5. Composicion multicapa

El frame se construye, en orden, con varios targets:

1. estado de ondas;
2. superficie;
3. causticas y blur;
4. fondo y relieve;
5. sombras de peces, desplazadas y desenfocadas dos veces;
6. peces;
7. plantas;
8. escena compuesta;
9. pase final con borde organico y grano.

El compositor refracta el fondo y ligeramente los peces con la pendiente del agua. Separa RGB al muestrear las causticas para sugerir dispersion cromatica, modula anillos con la curvatura, aplica tone mapping ACES y agrega grano animado a 24 pasos por segundo. Un alpha mask con noise deshace el borde del estanque en la pagina en lugar de mostrar un rectangulo duro ([shader de composicion y pase final](https://shwn.design/_next/static/chunks/0-q730q.f78f1.js)).

## Por que parece mas “realista” sin ser 3D

La apariencia proviene de coherencia fisica entre capas, no de poligonos tridimensionales:

- el pez se curva realmente en pantalla;
- la piel tiene normales sinteticas y materiales distintos;
- las causticas afectan fondo y peces;
- cada pez deja estela y genera ondas;
- la superficie refracta todo lo que esta debajo;
- las sombras tienen direccion, separacion y blur coherentes;
- arena, piedras y plantas comparten luz, agua y grano.

Es un caso fuerte de **render procedural 2.5D**: mas cercano a una mini demo de shaders o a un motor visual especializado que a una composicion de assets tradicionales.

## Rendimiento y fallback

- El loop se detiene cuando el estanque sale del viewport o el documento queda oculto.
- El delta se limita a 50 ms y la onda se subdivide hasta 12 pasos para conservar estabilidad.
- El DPR empieza limitado a 2 y puede bajar automaticamente despues de medir tiempos de frame; la resolucion de simulacion permanece en coordenadas CSS mientras algunos targets visuales usan DPR.
- Fondo y relieve se regeneran al cambiar de tamano, no en cada frame.
- Se reutilizan `Float32Array`, buffers, VAO, texturas y framebuffers.
- Con `prefers-reduced-motion`, la escena queda quieta salvo durante cuatro segundos despues de una interaccion.
- Si falta WebGL2 o `EXT_color_buffer_float`, el componente marca un fallback en el contenedor en vez de intentar ejecutar un pipeline incompleto.

Fuentes: [loop, resolucion adaptativa, observers y fallback](https://shwn.design/_next/static/chunks/0-q730q.f78f1.js), [WebGL 2.0 — Khronos](https://registry.khronos.org/webgl/specs/latest/2.0/).

## Comparacion breve con `daoho.dev`

| Dimension | `daoho.dev` | `shwn.design` |
| --- | --- | --- |
| Renderer | Canvas 2D | WebGL2 + multiples shaders/pases |
| Estetica | Grilla pixel/ASCII deliberada | Pintura procedural semirrealista |
| Cuerpo | Espina de 20 nodos + raster por celdas | Espina de 22 nodos + malla teselada de 64 x 9 |
| Apariencia | Tiles, glifos y paleta | Normales sinteticas, escamas, materiales, causticas y grano |
| Agua | Campo escalar barato + anillos ASCII | Dos campos de onda flotantes + oleaje noise + refraccion + causticas |
| Interaccion | Cursor curioso/huida y click para alimentar | Tap en agua para ondas; tap en pez para asustar; drag para perturbar |
| Integracion DOM | Evita cajas `data-koi-avoid` | Estanque autocontenido dentro de su canvas |
| Assets de peces | Ninguno | Ninguno |

La idea compartida es la importante para nuestro PoC: ambos separan **estado/comportamiento**, **geometria corporal** y **lenguaje visual**. Dao Ho traduce el cuerpo a celdas ASCII; Shawn traduce otra malla corporal a materiales WebGL. El “animal” puede conservar la misma arquitectura de vida y cambiar por completo de estetica al cambiar el renderer.

Fuente de Dao Ho: [informe previo del repo](./daoho-hero.md) y [codigo fijado del koi pond](https://github.com/Dao-Ho/portfolio/tree/43a0ae45ae9b0cd1e1a00f322a02fac8fbb8fbf5/src/app/components/koi-pond). Fuente de Shawn: [bundle actual](https://shwn.design/_next/static/chunks/0-q730q.f78f1.js).

## Que podemos reutilizar conceptualmente

Para heroes “con vida” realistas, el aprendizaje no es adoptar modelos 3D, sino crear un pipeline donde la criatura y el medio se informen mutuamente:

1. simular el esqueleto o trayectoria en CPU;
2. convertirlo en una malla 2D pequena;
3. definir anatomia/material en shader;
4. hacer que la criatura emita fuerzas/eventos hacia el entorno;
5. renderizar sombras y luz ambiental con los mismos datos;
6. refractar/componer todas las capas bajo un mismo medio.

Esto permite crear polillas con luz volumetrica, medusas con distorsion, hojas movidas por viento, aves con sombras o artefactos flotantes sin necesitar modelos 3D completos. El costo es mayor que el enfoque Canvas 2D de Dao Ho: exige diseno de shaders, varias texturas y una estrategia clara de degradacion.

## Fuentes primarias

- [shwn.design — portada y canvas ejecutado](https://shwn.design/)
- [Bundle desplegado que contiene la implementacion completa del estanque](https://shwn.design/_next/static/chunks/0-q730q.f78f1.js)
- [Perfil y repositorios publicos del autor](https://github.com/zzzzshawn)
- [Khronos — WebGL 2.0 Specification](https://registry.khronos.org/webgl/specs/latest/2.0/)
- [Khronos — `EXT_color_buffer_float`](https://registry.khronos.org/webgl/extensions/EXT_color_buffer_float/)
- [Dao Ho — codigo fuente del koi pond, para la comparacion](https://github.com/Dao-Ho/portfolio/tree/43a0ae45ae9b0cd1e1a00f322a02fac8fbb8fbf5/src/app/components/koi-pond)

Nota: el chunk de `shwn.design` esta identificado por hash y puede cambiar con futuros deploys. La investigacion describe la version servida el 27 de octubre de 2026.
