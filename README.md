# FaceAR Seguridad Vial Bogota

Experiencia web de realidad aumentada facial para educacion en seguridad vial. Usa MindAR Face Tracking y A-Frame para mostrar elementos viales sobre el rostro, practicar decisiones con un semaforo y capturar una foto con camara + AR.

## Objetivo

Crear una experiencia academica, seria y portable para explicar normas basicas de transito en Bogota mediante camara, gamificacion ligera y mensajes educativos cortos.

## Tecnologias

- HTML5
- CSS3 responsive
- JavaScript puro
- A-Frame
- MindAR Face Tracking
- Web Share API
- Canvas API para captura compuesta

## Funcionalidades

- Deteccion facial con MindAR.
- Filtros AR visibles con PNG transparentes y sin modelos externos:
  - Casco.
  - Gafas.
  - Senal PARE.
  - Semaforo flotante.
  - Alerta de celular.
- Cada accesorio usa un anchorIndex diferente.
- Interfaz estilo Snapchat con camara fullscreen y barra inferior de filtros.
- Sistema de puntos.
- Actividad simple de semaforo: Rojo / Amarillo / Verde, Cruzar / Esperar.
- Captura de foto compuesta: video de camara + canvas AR.
- Preview de la foto.
- Compartir con Web Share API o descargar como respaldo.
- Preparado para GitHub Pages.

## Como ejecutar con Live Server

1. Abre la carpeta del proyecto en Visual Studio Code.
2. Instala la extension **Live Server**.
3. Haz clic derecho en `index.html`.
4. Elige **Open with Live Server**.
5. Permite el acceso a la camara.

Tambien puedes ejecutar:

```bash
python -m http.server 5500
```

Y abrir:

```text
http://127.0.0.1:5500
```

La camara funciona mejor en `localhost`, `127.0.0.1` o HTTPS.

## Como desplegar en GitHub Pages

1. Sube el proyecto a un repositorio de GitHub.
2. Ve a **Settings > Pages**.
3. Selecciona la rama principal.
4. Publica desde la raiz del repositorio.
5. Abre la URL generada y permite la camara.

## Donde cambiar filtros

La app funciona desde el inicio con imagenes PNG transparentes en:

```text
assets/filters/
```

Archivos actuales:

- `glasses.png`
- `helmet.png`
- `pare.png`
- `traffic-light-red.png`
- `traffic-light-yellow.png`
- `traffic-light-green.png`
- `alert.png`

Para cambiar a modelos reales mas adelante, agrega archivos `.glb` en:

```text
assets/models/
```

Luego reemplaza los `a-plane` de `index.html` por `a-gltf-model`.

## Que probar primero

1. Iniciar experiencia.
2. Permitir camara.
3. Cambiar entre Casco, Gafas, PARE, Semaforo y Alerta.
5. Tomar foto y revisar el preview.
6. Compartir la foto o confirmar que se descarga si el navegador no permite compartir.
7. Probar la actividad del semaforo con Cruzar y Esperar.
