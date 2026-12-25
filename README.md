<p align="center">
  <img src="./icon.svg" alt="Osito Matt" width="112" height="112" />
</p>

<h1 align="center">Osito Matt · Letras y Calma</h1>

<p align="center">
  Aplicación web educativa, comunicativa (CAA) y sensorial de baja carga,<br />
  diseñada con cariño para Matthew ("Osito") y pensada como apoyo para niños con Trastorno del Espectro Autista (TEA) no hablantes o con lenguaje emergente.
</p>

---

## Principios clínicos y sensoriales

- **Paleta calma (baja carga sensorial):** crema cálido (`#FAF8F5`), blanco hueso (`#FFFFFF`), azul pizarra suave (`#4A6FA5`), verde salvia (`#6B9080`) y gris carbón (`#2D3748`). Sin rojo brillante, neón, parpadeos ni animaciones bruscas. Respeta `prefers-reduced-motion`.
- **Cero frustración:** nunca muestra cruces rojas, "incorrecto", sonidos de error, puntajes visibles ni relojes con cuenta regresiva. Si una ficha no corresponde, regresa suavemente a su lugar.
- **Voz cercana en español de Latinoamérica:** prioriza `es-419`, `es-MX`, `es-US`, `es-CO`, `es-AR`, `es-CL`, `es-PE` y demás variantes latinoamericanas en `SpeechSynthesis`, y **siempre da prioridad a la voz real grabada por mamá o papá** (`MediaRecorder API`).
- **Dos modos separados:**
  - **Modo Niño:** pantalla limpia con botones táctiles grandes (mínimo `85×85px` en tablet/PC) y protección contra toques accidentales.
  - **Modo Adulto:** protegido por un candado discreto que requiere **mantenerse presionado 3 segundos**.

---

## Módulos y funciones incluidas

### 1. Selector de Nivel de Aprendizaje
Aparece al iniciar por primera vez (y puede reactivarse para tablets compartidas) para evitar saturar visualmente:

| Nivel | Letras activas | Palabras activas | Ayudas |
|---|---|---|---|
| **1 · Inicio Calmo** *(Recomendado)* | `5` (`M, P, A, E, O`) | `9` esenciales | Falta 1 letra, pista visual suave, sílabas y frases simples |
| **2 · Puente Comunicativo** | `8` (`M, P, A, E, O, L, S, T`) | `9` esenciales | Sin pista fantasma, sílabas y frases ampliadas |
| **3 · Explorador (A–Z)** | `27` (`A–Z` con `Ñ`) | `36` completas | Armar palabra completa, tablero visual A–Z y frases completas |

### 2. Letras (*Abecedario Vivo*)
- Cuadrícula adaptable con las 27 letras del español (con `Ñ`), ilustraciones SVG calmadas propias y soporte para **fotos reales** desde cámara o galería.
- Vista ampliada con audio independiente para **letra** (nombre / fonema / nombre y palabra) y **palabra asociada**, par sutil mayúscula/minúscula, y accesos directos a **Armar** y **Trazar**.

### 3. Palabras y Frases
- **Armar palabra:** 9 palabras esenciales (`MAMÁ`, `PAPÁ`, `PAN`, `AGUA`, `MÁS`, `SÍ`, `NO`, `YO`, `SOL`) + 27 palabras del abecedario completo (`A–Z` con `Ñ`) y alta de palabras personalizadas de 2 a 7 letras.
  - Doble interacción: **toque directo** o **arrastre suave**.
  - Distingue correctamente `Ñ` de `N` y empareja vocales con/sin tilde sin penalización (`A`/`Á`, `I`/`Í`).
  - **Apoyo por sílabas** (`MA · MÁ`, `PA · PÁ`, `A · GUA`, `CA · SA`, más separación automática para nombres o palabras personalizadas) con resaltado progresivo suave.
  - Tablero visual **Elegir** para ir directo a cualquier palabra del nivel activo.
- **Frases (2 palabras):** tira de comunicación CAA (`1.ª palabra + 2.ª palabra`) con 4 modelos rápidos (`MÁS + AGUA`, `MÁS + PAN`, `MAMÁ + SÍ`, `YO + NO`). Heredando fotos y grabaciones reales de mamá y papá, reproduce la frase completa con pausa natural.

### 4. Trazos y Calma Sensorial
- `<canvas>` doble capa de alta densidad (`devicePixelRatio`) compatible con dedo y mouse.
- Permite trazar las **27 letras** (mayúsculas o minúsculas) y **palabras completas**.
- **Punto de inicio animado suave** con flecha de dirección inicial para las 27 mayúsculas y 27 minúsculas.
- Trazo en verde salvia o azul pizarra con sonido armónico pentatónico muy tenue generado localmente con `Web Audio API` (cero archivos externos), botón **Deshacer** y **Borrar** con desvanecimiento sereno.

### 5. Terapia Ocupacional
- **Caminos:** 5 recorridos de grafomotricidad (*Línea recta*, *De arriba abajo*, *Ola suave*, *Montañas*, *Círculo calmo*).
- **Burbujas:** pinza digital, alcance y seguimiento visual (con letras y voz opcionales).
- **Clasificar:** formas y colores calmados con doble acceso (toque o arrastre).
- **Respirar:** esfera guiada de autorregulación (`3–3`, `4–2–4`, `4–4–4`) con sonido suave opcional.
- **Resumen de sesión (solo adultos):** conteo local discreto visible únicamente en el Panel Adulto.

### 6. Secuencia visual *Primero → Después*
- Barra serena configurable para anticipar transiciones entre actividades (ej. *Primero: Letras → Después: Respirar*), con marca visual de *Listo*.

---

## Estructura de archivos

```text
matthew/
├── index.html               # Aplicación completa (HTML5, estilos, Vanilla JS ES6+, SVGs)
├── manifest.json            # Manifiesto PWA principal (íconos any/maskable, screenshots, shortcuts)
├── manifest.webmanifest     # Copia sincronizada para compatibilidad adicional
├── sw.js                    # Service Worker (caché offline osito-matt-v7 y accesos directos)
├── .htaccess                # Tipos MIME y cabeceras sin caché para Apache / XAMPP
├── icon.svg                 # Ícono vectorial de Osito Matt
├── icon-180.png             # Ícono para iPad / iPhone (apple-touch-icon)
├── icon-192.png             # Ícono PWA estándar (192×192)
├── icon-512.png             # Ícono PWA estándar (512×512)
├── icon-maskable-192.png    # Ícono adaptativo Android (192×192)
├── icon-maskable-512.png    # Ícono adaptativo Android (512×512)
├── screenshot-wide.png      # Captura de vista amplia para instalación PWA (1280×720)
├── screenshot-narrow.png    # Captura de vista móvil para instalación PWA (540×960)
└── README.md                # Documentación del proyecto
```

---

## Cómo ejecutar e instalar (PWA)

### Opción 1: Local con XAMPP (recomendado en PC)
1. Inicia **Apache** en el panel de control de XAMPP.
2. Abre `http://localhost/matthew/` en Chrome o Edge.
3. Mantén presionado el **candado** 3 segundos → pestaña *Respaldo y Guía* para ver el diagnóstico en vivo de la PWA y pulsar **Instalar app** si el navegador la ofrece.

### Opción 2: Tablet o celular (iPad / Android)
- Publica esta carpeta en un hosting con **HTTPS** (requisito de los navegadores para Service Worker, instalación PWA y grabación de micrófono).
- **Android (Chrome / Edge):** abre la URL HTTPS y pulsa **Instalar app** (o menú del navegador → *Instalar*).
- **iPad / iPhone (Safari):** abre la URL HTTPS → *Compartir* → *Agregar a pantalla de inicio*.

### Opción 3: Archivo local directo (`file://`)
- Puedes abrir `index.html` directamente haciendo doble clic para explorar la app, aunque en modo `file://` los navegadores **desactivan la instalación PWA** y algunos restringen el **micrófono** (en ese caso puedes usar el botón **Subir** para cargar notas de voz del teléfono).

---

## Guía rápida de 2 minutos para mamá y papá

1. **Elige el nivel inicial:** selecciona **1 · Inicio Calmo** al abrir por primera vez.
2. **Entra al Panel Adulto:** mantén presionado el pequeño **candado** de la esquina superior derecha durante **3 segundos**.
3. **Personaliza con su mundo real:** en *Letras*, agrega fotos reales (cámara o galería) y graba tu voz al menos en `M` (`MAMÁ`), `P` (`PAPÁ`), `A` (`AGUA`) y `S` (`SOL`); *Palabras* y *Frases* las heredan automáticamente.
4. **Respalda tus cambios:** en *Respaldo y Guía*, descarga el archivo `perfil_osito_matt_YYYY-MM-DD.json` para guardar tus fotos, voces y ajustes (o compartirlos con su terapeuta).

---

## Privacidad y almacenamiento

- **100% local en el navegador:** las fotos, grabaciones de voz, configuraciones y resumen de sesión se almacenan únicamente en el dispositivo mediante **`IndexedDB`** (`abecedario_calma_db`), con respaldo automático en **`localStorage`** si `IndexedDB` no está disponible.
- No envía datos personales, imágenes ni audios a servidores externos.
- El respaldo `.json` se genera y se importa manualmente solo cuando el adulto lo decide.

---

## Tecnologías utilizadas

- HTML5 semántico (`lang="es-419"`) y Canvas 2D
- Tailwind CSS vía CDN *(con estilos críticos locales de respaldo)*
- Lucide Icons vía CDN *(con respaldo SVG local integrado para uso sin conexión)*
- Fuente `Nunito` *(con respaldo de sistema)*
- Vanilla JavaScript (ES6+), `IndexedDB`, `Web Speech API`, `MediaRecorder API`, `Web Audio API` y `Service Worker`

---

## Estado actual y próximos pasos recomendados

Actualmente el proyecto está **listo para pruebas reales supervisadas en casa o consultorio**, pero antes de un lanzamiento público amplio conviene completar:

- [ ] Pruebas reales en dispositivos físicos (Chrome Android, Safari iPad/iOS, Edge/PC) validando voz latinoamericana, sílabas, `MediaRecorder` y gestos táctiles.
- [ ] Compilar Tailwind CSS, íconos y fuente localmente (eliminar dependencia de CDNs en la primera carga).
- [ ] Llamar a `navigator.storage.persist()` para proteger fotos y audios frente a limpieza automática del navegador.
- [ ] Fijar la posición exacta de las tarjetas base (`MÁS`, `AGUA`, `PAN`, `SÍ`, `NO`) en *Frases* (*motor planning*) y añadir palabras de regulación (`AYUDA`, `PARA`, `LISTO`, `BAÑO`).
- [ ] Reemplazar `screenshot-wide.png` y `screenshot-narrow.png` por capturas reales de la app en funcionamiento.

---

> **Aviso clínico:** *Osito Matt* es una herramienta educativa y de comunicación aumentativa complementaria. No sustituye la evaluación, el diagnóstico ni el plan terapéutico individualizado de un fonoaudiólogo/terapeuta de lenguaje o terapeuta ocupacional.
