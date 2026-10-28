# Investigación: hero de MTS (`mts.now`)

Fecha de inspección: 27 de octubre de 2026  
Alcance: únicamente el hero de la portada y el mecanismo que hace que su visual cambie al desplazarse.

## Respuesta corta

El hero **no es un video, una secuencia de imágenes ni un modelo 3D**. Es un efecto procedural 2D generado en tiempo real por un **fragment shader GLSL**, ejecutado sobre un `<canvas>` con **WebGL 1 nativo**.

El build incluye GSAP, ScrollTrigger y Lenis, pero el cristal/campo tramado del hero no está construido con esas librerías: su componente crea y maneja WebGL directamente. Lenis y GSAP se usan en la infraestructura global de scroll de la página.

Nivel de certeza: **muy alto**. La implementación completa —canvas, shaders, uniforms, cálculo del scroll y llamada de dibujo— está dentro del bundle JavaScript público actual, y el DOM en ejecución confirma un canvas, cero videos y cero imágenes dentro del hero.

## Veredicto por hipótesis

| Hipótesis | Resultado | Evidencia |
| --- | --- | --- |
| Video (`mp4`, `webm`, `<video>`) | No | El componente visual sólo monta un canvas; la comprobación del DOM en ejecución devolvió `0` elementos `<video>`. |
| Secuencia de imágenes | No | No hay imágenes ni texturas asociadas al hero; el DOM devolvió `0` imágenes dentro de `.intro-hero`. |
| Modelo 3D (`glTF`/`GLB`) | No | No hay cargador, archivo de modelo, cámara, luces, mallas ni matrices de escena. Sólo se dibuja un triángulo que cubre la pantalla. |
| Canvas | Sí | El DOM contiene exactamente `<canvas class="dither-field-canvas">`. |
| WebGL | Sí | El código solicita `webgl` y, como fallback, `experimental-webgl`. |
| Shader | Sí | Hay vertex y fragment shaders GLSL inline, compilados y enlazados manualmente. |
| Librería 3D | No para el hero | No intervienen Three.js, React Three Fiber, Spline, Babylon, Pixi u OGL en este visual. |
| Librerías de movimiento/scroll | Sí, a nivel global | El bundle contiene GSAP 3.15.0, ScrollTrigger 3.15.0 y Lenis 1.3.26; el shader del hero usa sus propios listeners y `requestAnimationFrame`. |

## Evidencia en el sitio desplegado

El [HTML de la portada](https://www.mts.now/) carga el bundle actual [`main-wRlRsZ98.js`](https://www.mts.now/assets/main-wRlRsZ98.js) y la hoja [`main-CGY7W8Qh.css`](https://www.mts.now/assets/main-CGY7W8Qh.css).

### 1. WebGL nativo, no una escena 3D

En el bundle, el componente minificado `Zm` se puede localizar por las cadenas `DitherField shader:`, `dither-field` y `dither-field-canvas`. Su flujo es:

```js
canvas.getContext("webgl", options) ??
  canvas.getContext("experimental-webgl", options)

gl.createShader(gl.VERTEX_SHADER)
gl.createShader(gl.FRAGMENT_SHADER)
gl.drawArrays(gl.TRIANGLES, 0, 3)
```

El buffer contiene sólo tres vértices (`[-1,-1, 3,-1, -1,3]`): es la técnica de un único triángulo fullscreen. El vertex shader se limita a copiar una posición 2D a `gl_Position`. Toda la imagen se calcula por píxel en el fragment shader; no existe una malla o escena tridimensional.

Esto encaja con la definición de WebGL como contexto de render programático para `<canvas>` de la [especificación de Khronos](https://registry.khronos.org/webgl/specs/latest/1.0/), y con el papel de [`drawArrays`](https://developer.mozilla.org/en-US/docs/Web/API/WebGLRenderingContext/drawArrays) para renderizar primitivas desde datos de vértices.

### 2. Qué genera la forma tipo cristal

El fragment shader trabaja en coordenadas de pantalla (`gl_FragCoord`) y convierte cada píxel a radio y ángulo respecto del centro. Luego combina:

- ruido procedural `hash` + `noise`;
- fBm de cinco octavas;
- tres familias de lóbulos angulares basadas en coseno, con frecuencias 3, 7 y 13;
- una floración luminosa central y neblina procedural;
- cuantización a cinco niveles;
- ordered dithering mediante una matriz Bayer 8×8;
- una trama vertical adicional de 2 px.

Un comentario dentro del propio shader describe la intención como un cristal roto, no una flor limpia. La forma, por tanto, no está almacenada en un recurso externo: emerge de funciones matemáticas evaluadas para cada píxel.

### 3. Por qué rota, hace zoom y se disuelve con el scroll

El shader recibe cuatro uniforms:

```glsl
uniform vec2  uRes;
uniform float uTime;
uniform float uScroll;
uniform float uLight;
```

`uScroll` se obtiene directamente de la posición vertical y llega a 1 tras recorrer el 90 % de la altura de la ventana:

```js
Math.min(window.scrollY / (window.innerHeight * 0.9), 1)
```

Antes de enviarlo al shader se suaviza frame a frame con una interpolación de `0.12`. Dentro del shader gobierna varias transformaciones:

```glsl
q *= mix(1.18, 0.72, sc);       // zoom hacia dentro
q = rot(t * 0.22 + sc * 0.5) * q; // rotación por tiempo + scroll
f *= 1.0 - sc * 0.45;           // reduce la intensidad
f -= sc * fbm(q * 26.0 + t) * 0.3; // disolución con ruido fino
```

El valor temporal `uTime` mantiene la rotación y el ruido en movimiento aunque el usuario no desplace la página. El bucle se ejecuta con `requestAnimationFrame`; los eventos `scroll` y `resize` vuelven a activarlo cuando es necesario.

También cambia `uLight`, interpolando la paleta completa entre los temas claro y oscuro. Eso explica que el visual no sólo rote: además parece respirar, acercarse, mutar sus bordes y cambiar de material.

### 4. De dónde sale el aspecto pixelado/tramado

El código divide las dimensiones visibles del canvas por `2.5` antes de renderizar. En una comprobación con un viewport CSS de 1280×720, su buffer interno era de 512×288. Después CSS vuelve a ampliarlo:

```css
.dither-field-canvas {
  width: 100%;
  height: 100%;
  display: block;
  image-rendering: pixelated;
}
```

Además, WebGL se crea con `antialias: false`. La baja resolución interna, la ampliación `pixelated`, el Bayer 8×8 y la cuantización a cinco niveles producen el tramado que se ve en la captura.

El contenedor `.dither-field` está fijo a los cuatro bordes de la ventana, detrás del contenido (`position: fixed; inset: 0; z-index: 0; pointer-events: none`). No es un bloque que se desplaza como una imagen normal: permanece como fondo mientras el shader responde al progreso del documento.

### 5. Movimiento del titular

El texto “Chronicling the singularity.” tampoco depende de un video. Otro componente divide el texto en caracteres, los revela en un orden pseudoaleatorio y, durante el scroll, aplica:

```js
translateY(window.scrollY * 0.28)
opacity = Math.max(1 - progress * 1.1, 0)
```

Así, el fondo y el título reaccionan al mismo desplazamiento pero mediante dos sistemas separados: shader WebGL para el campo y transformaciones DOM para la tipografía.

## Papel real de las librerías detectadas

El bundle identifica explícitamente:

- **GSAP 3.15.0** y **ScrollTrigger 3.15.0**. La documentación oficial describe [`gsap.to`](https://gsap.com/docs/v3/GSAP/) para animaciones y [ScrollTrigger](https://gsap.com/docs/v3/Plugins/ScrollTrigger/) para comportamiento ligado al scroll.
- **Lenis 1.3.26**. El [repositorio oficial de Lenis](https://github.com/darkroomengineering/lenis) lo define como una librería de smooth scroll y documenta precisamente la integración `lenis.on("scroll", ScrollTrigger.update)` más `gsap.ticker.add(...)` que aparece en este bundle.

En MTS, Lenis se instancia con `lerp: 0.12` y se conecta a `ScrollTrigger.update` y al ticker de GSAP. Sin embargo, el componente `DitherField` no llama a GSAP ni a ScrollTrigger: lee `window.scrollY`, actualiza uniforms y dibuja mediante su propio `requestAnimationFrame`.

La conclusión práctica es:

> El scroll suave de la página sí está asistido por Lenis/GSAP, pero el efecto visual central es WebGL artesanal, con GLSL propio y sin motor 3D.

## Accesibilidad y degradación

Si el usuario tiene `prefers-reduced-motion: reduce`, el componente fija `uTime` en cero. El progreso de scroll y los cambios de tema siguen pudiendo redibujar el frame, pero la animación temporal continua se detiene cuando los valores suavizados convergen. El canvas también está marcado `aria-hidden`.

## Qué habría que reproducir para obtener un resultado similar

La arquitectura mínima no necesita un modelo ni una librería 3D:

1. un canvas fijo fullscreen;
2. WebGL 1 y un triángulo fullscreen;
3. un fragment shader con coordenadas polares, fBm y bandas angulares;
4. un uniform normalizado de scroll y otro de tiempo;
5. dithering Bayer y una resolución interna reducida;
6. `image-rendering: pixelated`;
7. opcionalmente Lenis para suavizar la experiencia general de scroll.

## Fuentes primarias

- [MTS — portada](https://www.mts.now/)
- [MTS — bundle JavaScript inspeccionado](https://www.mts.now/assets/main-wRlRsZ98.js)
- [MTS — CSS inspeccionado](https://www.mts.now/assets/main-CGY7W8Qh.css)
- [Khronos — WebGL 1.0 Specification](https://registry.khronos.org/webgl/specs/latest/1.0/)
- [GSAP — documentación oficial](https://gsap.com/docs/v3/GSAP/)
- [GSAP — ScrollTrigger](https://gsap.com/docs/v3/Plugins/ScrollTrigger/)
- [Lenis — repositorio y documentación oficial](https://github.com/darkroomengineering/lenis)

Nota: los nombres con hash de los assets corresponden al despliegue inspeccionado en la fecha indicada y pueden cambiar en una publicación futura.

## Shader completo

El fragment shader íntegro está en [`mts-now-hero.frag.glsl`](./mts-now-hero.frag.glsl), extraído literalmente del bundle. Constantes relevantes del lado JS: escala de render `2.5` (`Kl`), contexto `{ alpha: false, antialias: false, preserveDrawingBuffer: true }`.

Detalles que no estaban arriba:

- `uScroll` pasa por `smoothstep(0,1,·)` antes de usarse.
- El Bayer 8×8 se arma recursivamente desde la base 2×2 (`bayer2` → `bayer4` → `bayer8`), sin textura.
- La paleta tiene 4 colores (`c0`..`c3`) que se mezclan con `uLight`; el color final sale de `fq` (valor cuantizado a 5 niveles) con tres `smoothstep`.
- Al final del scroll el color se atenúa hacia `c0` (hasta 50 %) para que el campo siga visible detrás de la UI.

## Cómo aplicarlo en esta landing (90th)

Encaja con la estética pixel/retro actual y respeta las convenciones del proyecto (sin librerías nuevas; raw WebGL + `requestAnimationFrame`, igual que scramble/cursor/marquee).

1. **Componente client** `app/components/DitherField.tsx` (`"use client"`), canvas `position: fixed; inset: 0; z-index: 0; pointer-events: none; image-rendering: pixelated`, `aria-hidden`.
2. **Mismo esqueleto**: triángulo fullscreen, shader copiado/adaptado, uniforms `uRes/uTime/uScroll`, `devicePixelRatio` ignorado y buffer = `clientSize / 2.5`.
3. **Paleta**: reemplazar `c0..c3` por los tokens (`--synthetic-night`, `--old-white`, `--vintage-gold`, `--candy-apple`, `--sora-blue`) convertidos a `vec3`, leídos con `getComputedStyle` para no hardcodear hex.
4. **Forma propia**: lo que define la identidad es la función `f` (lóbulos `cos(ang*N)`). Para algo distinto a una estrella, se puede sustituir por una máscara: SDF de una silueta, o una textura PNG/SVG del astronauta muestreada y pasada por el mismo Bayer. Es la vía para el caso "máscara + grilla" que mencionás.
5. **Respeto de convenciones**: `prefers-reduced-motion` → `uTime = 0`; pausar el rAF con `visibilitychange`; fallback estático (el PNG actual) si `getContext` falla; el sidebar de 72px no afecta porque el canvas es fijo a la ventana.
6. **Mobile**: `Kl` mayor (3–4) para bajar costo; el shader hace 5 octavas de fBm × varias llamadas por píxel, así que conviene medir en gama baja.

Respuesta a la idea de la "máscara con grilla": es correcta a nivel de resultado visual. El ordered dithering compara cada píxel con una matriz de umbrales repetida (la "grilla"), pero aquí la imagen que se tramará no es un PNG, sino un campo calculado en vivo, por eso se mueve y reacciona al scroll.
