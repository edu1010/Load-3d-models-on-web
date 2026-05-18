# Practica Web 3D amb Babylon.js

Aquesta practica mostra com carregar un model 3D local (`.gltf`) i controlar-ne les animacions des de la interfície web.

## Objectius d'aprenentatge

- Carregar un model 3D en una escena Babylon.js.
- Configurar camera, llums i entorn.
- Detectar animacions disponibles del model.
- Reproduir, pausar, aturar i canviar animacions.
- Ajustar velocitat i mode de loop en temps real.

## Requisits

- Navegador modern (Chrome, Edge o Firefox).
- Un servidor local (no obrir l'`Index.html` directament amb `file://`).

## Execucio rapida

Des de l'arrel del projecte:

```bash
python -m http.server 5500
```

Despres obre:

- [http://localhost:5500/Index.html](http://localhost:5500/Index.html)

## Què inclou la solucio de `main`

- Interfície responsive amb panell de control d'animacions.
- Llista dinamica d'animacions detectades al model.
- Botons de control:
  - `Reproduir`
  - `Aturar`
  - `Pausar/Continuar`
  - `Seguent`
- Control de velocitat (`0.2x` a `2.5x`).
- Opcio de `Loop`.
- Dreceres de teclat:
  - `Espai`: pausar/continuar
  - `N`: seguent animacio

## Estructura del projecte

- `Index.html`: layout, estils i panell de control.
- `loadModel.js`: inicialitzacio de l'escena i logica de model/animacions.
- `models/Astronaut_FinnTheFrog.gltf`: model animat principal.

## Idees per ampliar

- Afegir un selector de models (animat i no animat).
- Afegir un botó de "reset camera".
- Mostrar metadades de cada animacio (durada, frames, etc.).
