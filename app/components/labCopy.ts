import type { Lang, TranslationShape } from './translations';

export const LAB_COPY = {
  "EN": {
    "eyebrow": "temporary · /lab/transicion",
    "title": "STAPLE",
    "titleEnd": "CURTAIN",
    "intro": "This page is the background. The curtain passes over it so you can see what it covers and reveals. This is an isolated test page.",
    "playLoader": "Replay loader",
    "playTransition": "Replay transition",
    "rise": "Rise and reveal",
    "sweep": "Left to right",
    "fill": "Fill",
    "empty": "Clear",
    "reset": "Reset",
    "background": "Background color",
    "staples": "Staple color",
    "backgroundPreset": "Use {color} as background",
    "staplePreset": "Use {color} for staples",
    "resetColors": "Reset colors",
    "travel": "Travel time per staple",
    "sweepTime": "Left-to-right stagger",
    "uniform": "Uniform pattern",
    "manual": "Manual variation",
    "copy": "Copy values",
    "phase": "One phase takes",
    "duration": "A full navigation takes two phases plus",
    "pause": "of pause =",
    "note": "Once you find the right rhythm, share these two numbers.",
    "knobs": {
      "spindleW": "Spindle width",
      "widthVariation": "Width variation",
      "spacingVariation": "Blocks and spacing",
      "heightVariation": "Height variation",
      "scatter": "Stagger randomness",
      "opacity": "Opacity"
    },
    "colors": {
      "--synthetic-night": "Night",
      "--old-white": "White",
      "--vintage-gold": "Gold",
      "--candy-apple": "Apple",
      "--sora-blue": "Sora"
    }
  },
  "ES": {
    "eyebrow": "provisional · /lab/transicion",
    "title": "TELÓN DE",
    "titleEnd": "STAPLES",
    "intro": "Esta pantalla es el fondo. El telón pasa por encima: así ves qué tapa y qué deja ver. Es una página de prueba aislada.",
    "playLoader": "Reproducir carga",
    "playTransition": "Reproducir transición",
    "rise": "Sube y se abre",
    "sweep": "De izquierda a derecha",
    "fill": "Llenar",
    "empty": "Vaciar",
    "reset": "Reiniciar",
    "background": "Color del fondo",
    "staples": "Color de los staples",
    "backgroundPreset": "Usar {color} como fondo",
    "staplePreset": "Usar {color} en los staples",
    "resetColors": "Restablecer colores",
    "travel": "Viaje de cada varilla",
    "sweepTime": "Barrido de izquierda a derecha",
    "uniform": "Trama uniforme",
    "manual": "Variación manual",
    "copy": "Copiar valores",
    "phase": "Una fase dura",
    "duration": "Una navegación completa son dos fases más",
    "pause": "de pausa =",
    "note": "Cuando encuentres el ritmo, pasame estos dos números.",
    "knobs": {
      "spindleW": "Ancho del huso",
      "widthVariation": "Variación de grosor",
      "spacingVariation": "Bloques y distancia",
      "heightVariation": "Variación de altura",
      "scatter": "Desorden del barrido",
      "opacity": "Opacidad"
    },
    "colors": {
      "--synthetic-night": "Noche",
      "--old-white": "Blanco",
      "--vintage-gold": "Oro",
      "--candy-apple": "Manzana",
      "--sora-blue": "Sora"
    }
  }
} as const;
export const labTranslations: Record<Lang, TranslationShape<typeof LAB_COPY.EN>> = LAB_COPY;
