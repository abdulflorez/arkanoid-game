# Juego de Arkanoid

Un clon de Arkanoid/Breakout hecho con HTML, CSS y JavaScript puro — **cero dependencias**. No hay framework, ni bundler, ni gestor de paquetes: cualquiera puede abrir `index.html` y jugar directamente.

## Cómo jugar

Abrí `index.html` en el navegador (no hace falta servidor).

- **Mover la paleta:** flechas ← →, teclas A/D, o mouse.
- **Lanzar la bola:** Space o click.
- **Pausar/reanudar:** Esc.
- **Reiniciar** (desde Game Over o Victoria): Enter o click.

Rompé los 78 bloques del nivel sin perder tus 3 vidas para ganar. El high score se guarda automáticamente en el navegador.

## Estructura del proyecto

- `index.html`, `game.js`, `style.css` — el juego.
- `assets/` — assets estáticos (sprite sheet y sonidos).
- `specs/` — specs de features, siguiendo el workflow descrito en `CLAUDE.md`.

## Estado

MVP jugable implementado (`specs/01-mvp-jugable.md`).
