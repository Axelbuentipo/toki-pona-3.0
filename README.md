<p align="center"><img src="icons/icon-192.png" width="96" alt="Ícono de Jan Sona"></p>
<h1 align="center">Jan Sona</h1>
<p align="center">App para aprender <b>toki pona</b> en español, instalable en el celular (PWA).</p>

![Pantallas de inicio, recorrido y juegos](docs/pantallas.png)

## Qué tiene

- 📖 Recorrido por etapas, con examen para avanzar
- 🍓 Juegos: traducción, símbolos sitelen pona, parejas, frases y escucha
- 📕 Diccionario, palabras guardadas y repaso de errores
- 👯 Cuentas y amigos (con Supabase)
- 🔔 Notificaciones y recordatorio de racha
- 💌 Charla con un profe de IA (solo funciona abriendo la app desde Claude)

## Tecnologías

HTML, CSS y JavaScript sin frameworks ni paso de compilación. Supabase para cuentas y datos.

## Probarla en tu compu

```bash
python3 -m http.server 8000
```

Después abrí http://localhost:8000

## Usar tu propio Supabase

1. Creá un proyecto y corré en orden los archivos de `sql/` desde el SQL Editor.
2. Reemplazá `SB_URL` y `SB_KEY` al principio de `js/supabase.js` (solo la clave *publishable*).
3. En `js/push.js`, cambiá `URL_` por la de tu proyecto.

Los cambios de base de datos para mensajes y notificaciones, y la función `push`, no están en este repositorio.

## Estructura

| Carpeta / archivo | Contenido |
|---|---|
| `js/` | Vocabulario, lógica, traductor, cuentas y avisos |
| `css/` | Estilos |
| `img/` | Símbolos sitelen pona |
| `icons/`, `splash/`, `manifest.json`, `sw.js` | Instalación como app |
| `sql/` | Esquema de la base de datos |
