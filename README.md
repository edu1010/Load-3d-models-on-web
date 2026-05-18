# Practica Guiada 3D (Branca Alumnat)

Aquesta branca esta pensada perque l'alumnat completi la logica de carrega de model i control d'animacions.

## Objectiu final

En acabar la practica, has de poder:

- Veure el model `Astronaut_FinnTheFrog.gltf` a l'escena.
- Llistar les animacions disponibles al selector.
- Reproduir, pausar, aturar i canviar animacions.
- Modificar velocitat i loop en directe.

## Requisits

- Navegador modern.
- Servidor local (no `file://`).

## Execucio

```bash
python -m http.server 5500
```

Obre [http://localhost:5500/Index.html](http://localhost:5500/Index.html)

## Fitxers a tocar

- `loadModel.js` (principal)

## Pas a pas

### PAS 1. Entendre la base

Ja tens una escena funcional amb:

- camera orbital
- llum hemisferica
- terra
- una caixa de referencia que gira

Executa el projecte i comprova que la caixa es veu.

### PAS 2. Revisar l'estructura d'estat

A `loadModel.js` fixa't en:

- `MODEL_CONFIG`
- `state`
- `ui`

No cal canviar res encara, nomes entendre com es guarda l'estat.

### PAS 3. Carregar el model GLTF

Implementa `loadModelAndAnimations(scene)`:

1. Crida `BABYLON.SceneLoader.ImportMeshAsync("", MODEL_CONFIG.rootUrl, MODEL_CONFIG.fileName, scene)`
2. Guarda `state.modelLoaded = true`
3. Crida `registerAnimationGroups(...)` amb les animacions carregades
4. Llença una animacio inicial si n'hi ha (`playAnimationByIndex(0)`)
5. Actualitza el text d'estat (`setStatus(...)`)

Quan la funcio estigui feta, crida-la des de `initializeApp()`.

### PAS 4. Omplir el selector d'animacions

Implementa `registerAnimationGroups(animationGroups)`:

1. Buida el `<select>`
2. Per cada animacio, crea un `<option>` amb el nom
3. Habilita el selector (`ui.animationSelect.disabled = false`)
4. Mostra quantes animacions has detectat

### PAS 5. Reproduir animacions

Implementa `playAnimationByIndex(index)`:

1. Comprova que l'index existeix
2. Atura la resta d'`AnimationGroup`
3. Fes `reset()` al grup seleccionat
4. Configura `loopAnimation` amb el checkbox de loop
5. Configura `speedRatio` amb el slider
6. Reprodueix amb `play(...)`
7. Actualitza `state.currentIndex` i l'estat

### PAS 6. Provar canvis d'animacio

- Prem `Seguent`
- Canvia animacio al selector
- Ajusta velocitat i loop
- Usa tecles `Espai` i `N`

Si tot va be, hauries de veure el model animat i controlar-lo des del panell.

## Reptes extra

- Elimina la caixa de referencia quan el model es carregui.
- Implementa un boto de "reset camera".
- Mostra la durada de l'animacio activa.

## Solucio completa

Quan vulguis comparar, mira la branca `main`, que conte la versio resolta.
