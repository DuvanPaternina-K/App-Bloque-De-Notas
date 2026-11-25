# Dudas

> Regla del proyecto: si algo no lo entiendes, **no sigas de largo**. Anótalo aquí y resuélvelo
> (con la IA, Google o tu profe). Cuando lo entiendas, muévelo a "Resueltas".

## Dudas abiertas

- [ ] ¿Qué es `req.params`? (se verá en la Fase 6)
- [ ] ¿Por qué se usa `async/await` al hablar con la base de datos?

## Resueltas

- [x] ¿Cómo "recuerda" OpenCode entre sesiones?
      → No recuerda nada por sí solo. Cada sesión empieza en blanco y lo que hace es
      **cargar archivos al inicio**: `AGENTS.md` siempre, y los archivos listados en
      `opencode.json` (`docs/*.md`). La memoria real son estos `.md` que mantienes tú.
