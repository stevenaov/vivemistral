# Archivo S — Portafolio de Steven

Un portafolio de una sola página, escrito a mano, sin framework, sin plantilla y sin paso de compilación. La idea no es "mostrar trabajos": es que el propio sitio sea la prueba del criterio estético.

## Concepto

**Archivo S** es la metáfora que sostiene todo: Steven lleva desde niño abriendo cosas para ver qué tienen dentro. El sitio es ese archivo, ordenado y vivo a la vez.

- **Identidad:** *tinta, hueso y una sola llamarada*. Fondo casi negro cálido (`#0B0A09`), texto hueso (`#F1EBE0`) y un único acento bermellón (`#FF4A17`) usado con avaricia: un punto, una palabra, una línea.
- **Tipografía:** *Instrument Serif* piensa (titulares, cursivas emocionales), *Archivo* ordena (lectura) y *JetBrains Mono* señala (números, etiquetas, medidas). El contraste serif/grotesca/mono es el carácter.
- **Firma visual:** retícula de puntos viva en el hero, marcas de corte de imprenta en las esquinas, hairlines de 1px, numeración tipo expediente y un monograma "S" dibujado como trazo.
- **Dos climas:** modo *noche* (por defecto) y modo *día*, ambos con la misma lógica de contraste. La preferencia se guarda en `localStorage`.
- **Guiño de oficio:** pulsa `X` para activar el *modo rayos X*: aparece la retícula de columnas y los contornos de todos los bloques. Es el portafolio mostrando sus costuras.

## Narrativa (de principio a fin)

| Sección | Qué cuenta |
| --- | --- |
| `00` Archivo | Hero: "Diseño interfaces que respiran." Tipografía que entra letra a letra sobre un campo de puntos. |
| `01` Manifiesto | Cuatro certezas sobre diseño. El párrafo grande se ilumina palabra por palabra mientras bajas. |
| `02` Historia | Cuatro actos: el niño que desarmaba todo, el primer `div`, la obsesión útil y el hoy (19, estudiante de TI). Cada acto lleva un artefacto: un esquema, el primer HTML, una paleta, un reloj en vivo. |
| `03` Laboratorio | Cuatro experimentos reales en scroll horizontal: halo magnético, tipografía elástica, ruido cromático y retícula bajo lupa. Son demos interactivas, no capturas. |
| `04` Identidad | El "manual" del sistema: color, tipografía, curvas de movimiento y retícula. Las muestras de color se copian al portapapeles. |
| `05` Contacto | Cierre, correo copiable, enlaces y un pie con el nombre en outline gigante. |

## Interacciones incluidas

- Cursor propio con anillo inercial y etiqueta contextual (`copiar`, `mira`, `toca`).
- Campo de puntos en canvas: tres atractores en órbita, onda lenta y núcleos bermellón; reacciona al puntero y se pausa cuando sale de pantalla.
- Revelados al hacer scroll (IntersectionObserver), líneas y palabras enmascaradas, barra de progreso y espina de la historia que se rellena.
- Laboratorio horizontal con `sticky` y progreso suavizado; en móvil pasa a scroll nativo con `scroll-snap`.
- Marquesina cuya velocidad depende de la velocidad del scroll.
- Botones magnéticos, chips con elevación, subrayados que se dibujan.
- Menú móvil a pantalla completa con tipografía grande y foco gestionado.
- Modo día/noche con `View Transitions` cuando el navegador lo permite.
- Botones de copiar con toast y fallback a `execCommand`.
- Reloj en vivo (acto IV y pie).

## Cómo verlo

```bash
git clone https://github.com/stevenaov/vivemistral.git
cd vivemistral
python3 -m http.server 8080
# abre http://localhost:8080
```

Abrir `index.html` directamente también funciona: no hay módulos ES ni peticiones que dependan de un servidor. Solo las fuentes de Google Fonts necesitan red; si no hay, caen a las familias del sistema sin romper nada.

## Estructura

```
vivemistral/
├── index.html
├── archivo-s.zip      # el mismo sitio empaquetado, listo para descargar
├── .nojekyll
├── README.md
└── assets/
    ├── css/main.css   # tokens, layout, componentes, responsive, reduced-motion
    └── js/main.js     # cursor, canvas, reveals, laboratorio, temas, menú
```

## Personalizar

- **Correo y redes:** en `index.html`, el botón `.mail` y los enlaces `.link-u` apuntan a `hola@steven.dev`, `github.com` y `behance.net`. Son marcadores: cámbialos por los reales.
- **Colores:** todo sale de los tokens de `:root` en `main.css` (`--flame`, `--ink`, `--bone`) y de sus equivalentes RGB para las transparencias (`--accent-rgb`, `--fg-rgb`). Cambiar el acento es cambiar cuatro variables.
- **Tipografías:** el `<link>` de Google Fonts en `index.html` y las tres variables `--f-display`, `--f-ui`, `--f-mono`.
- **Textos:** cada sección está comentada por su número (`00`–`05`) en el HTML; la copy del relato vive ahí, no en el JS.

## Notas técnicas

- Sin dependencias, sin build, sin imágenes: todos los gráficos son CSS o SVG en línea.
- Accesibilidad: HTML semántico, un solo `h1`, `aria-label` en botones, `aria-expanded`/`aria-hidden` en el menú, foco visible, enlace de salto, `role="status"` para el toast y `prefers-reduced-motion` desactiva canvas, marquesinas y revelados.
- Rendimiento: el canvas se corta fuera de pantalla y con la pestaña oculta; el dibujo se agrupa en pocas rutas por color; los `resize` están limitados por temporizador; se respeta `devicePixelRatio` con tope de 2.
- Navegadores: pensado para navegadores modernos (2023+). Se evitaron a propósito `color-mix()` y `text-wrap: balance` por su comportamiento irregular en motores antiguos; las transparencias usan `rgb(var(--x-rgb) / α)`.

## Pendiente

- Sustituir el correo y las redes de ejemplo.
- Añadir un `og:image` real cuando haya dominio y una captura definitiva.
- Si algún día hay proyectos con imágenes, el hueco natural es el Laboratorio: hoy son experimentos generativos, no casos de estudio.
