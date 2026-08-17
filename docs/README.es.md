<div align="center">

# 🔭 TrendSight · Tablero de Inteligencia de Tendencias de GitHub

**Cada día, te traemos los proyectos que brillan en GitHub.**

Un explorador de tendencias de GitHub de código abierto, **listo para usar, cero dependencias y primero-local**. Agrega la API de Búsqueda de GitHub y muestra repositorios de alto crecimiento **diarios / semanales / mensuales** — sin registro, sin seguimiento y sorprendentemente ligero.

[简体中文](../README.md) · [繁體中文](README.zh-TW.md) · [English](README.en.md) · [日本語](README.ja.md) · [Español](README.es.md)

![GitHub license](https://img.shields.io/badge/license-MIT-blue.svg)
![Node version](https://img.shields.io/badge/node-%3E%3D16-brightgreen.svg)
![dependencies](https://img.shields.io/badge/dependencies-0-important.svg)
![PRs welcome](https://img.shields.io/badge/PRs-welcome-ff69b4.svg)
![GitHub release](https://img.shields.io/github/v/release/gitstq/trendsight.svg?color=green)

[🚀 **Descargar v1.0.0 ahora**](https://github.com/gitstq/trendsight/releases/latest)

</div>

---

## 🎉 Sobre el proyecto

Cada día nacen miles de repositorios nuevos en GitHub, pero **la mayoría de los buenos proyectos se ahogan en el ruido**. Refrescar Trending a mano, vigilar estrellas, pasear por comunidades — es lento, poco sistemático y fácil de perderse cosas.

**TrendSight** convierte "descubrir gemas de código abierto" en algo **buscable, filtrable y persistente**. Con un solo comando obtienes un bello tablero oscuro para escanear repositorios de alto crecimiento de **hoy / esta semana / este mes**, filtrar por lenguaje, ordenar por popularidad y guardar tus favoritos.

> 💡 **Inspiración**: nace del dolor de la página de Trending de GitHub — sin filtrado multilingüe, sin orden, sin favoritos. TrendSight reconstruye todo eso sobre la API abierta de Búsqueda de GitHub y va más lejos: **cero dependencias, corre en local, cero fugas**.

**Qué lo diferencia:**

- 🔋 **Cero dependencias**: solo usa módulos nativos de Node (`http` / `https` / `net` / `tls`). `git clone` y listo — **sin `npm install`**.
- 🕵️ **Privacidad primero**: los datos viven en tu navegador (`localStorage` para favoritos). Sin analítica, sin rastreo, sin subidas.
- 🌐 **Conciencia de proxy**: detecta y funciona a través de proxies HTTP(S) (intranet corporativa / sandbox cloud) con un túnel CONNECT integrado.
- 🚀 **Caché server-side**: caché inteligente de 60s integrada que ahorra cuota de API y resiste límites de tasa.

---

## ✨ Características

| Característica | Descripción |
|:---|:---|
| 📈 **Múltiples periodos** | Cambia entre **Hoy / Esta semana / Este mes** |
| 🌐 **Filtro por lenguaje** | 30+ lenguajes a un clic, vía nube de etiquetas y desplegable |
| 🔀 **Orden flexible** | Orden por **Estrellas / Forks / Última actividad** |
| ⭐ **Favoritos locales** | Guarda proyectos a un clic, persistidos en tu navegador |
| 🔍 **Panel de detalle** | Clic en cualquier repo para ver Stars / Forks / Issues / stack |
| 📱 **Totalmente responsive** | Escritorio y móvil, con animaciones de entrada |
| 🛡️ **Endurecido** | Protección de path traversal, contenedor no-root, escape de entradas |
| 🌍 **Docs multilingües** | 简体中文 / 繁體中文 / English / 日本語 / Español |

---

## 🚀 Inicio rápido

### 📋 Requisitos

- **Node.js ≥ 16** (recomendado 18 / 20 / 22)
- Sin dependencias de terceros, sin base de datos, sin servicios externos

### ⚡ Opción A — Ejecutar directo

```bash
# 1. Clonar
git clone https://github.com/gitstq/trendsight.git
cd trendsight

# 2. Iniciar (cero dependencias — ¡solo ejecutar!)
node server.js
# o
npm start
```

Abre **http://localhost:3000** 🎉 y empieza a explorar.

### 🐳 Opción B — Docker

```bash
docker build -t trendsight .
docker run -d -p 3000:3000 --name trendsight trendsight
# visita http://localhost:3000
```

### ⚙️ Variables de entorno

| Variable | Defecto | Descripción |
|:---|:---|:---|
| `PORT` | `3000` | puerto de escucha |
| `GITHUB_TOKEN` | vacío | un PAT de GitHub eleva los límites de tasa (recomendado) |
| `TRENDSIGHT_CACHE_TTL` | `60` | TTL de caché server-side (segundos) |

```bash
# Ejecutar con token (recomendado)
GITHUB_TOKEN=ghp_xxx node server.js
```

---

## 📖 Guía de uso

### Navegación básica

1. Toca **Hoy / Esta semana / Este mes** en la navegación superior;
2. Filtra por lenguaje con el **desplegable** o la **nube de etiquetas**;
3. Cambia el orden con el **desplegable de orden** (Stars / Forks / Reciente);
4. Haz clic en cualquier fila para abrir el **panel de detalle**;
5. Pulsa el **☆** junto al nombre para guardar.

### Favoritos

- Abre **⭐ Favoritos** en el menú para revisar lo guardado;
- Los favoritos viven en `localStorage` — se borran con la caché; **siempre son tus datos**.

### Modos de datos

- **Modo proxy local** (por defecto): agrega vía `/api/*` con caché server-side — mejor experiencia;
- **Modo directo GitHub**: recurre a la API pública si el backend no está disponible (anónimo, límites bajos).

> 💡 ¿Más cuota? Inicia con `GITHUB_TOKEN=ghp_xxx` y confirma que el pie muestre "本地代理缓存".

### Capturas

![TrendSight página completa](assets/demo-full.png)

![TrendSight hero](assets/demo-hero.png)

<!-- TODO: añadir demos animados -->

---

## 💡 Diseño y hoja de ruta

### Filosofía

- **Utilidad primero**: la misión es hacer "encontrar proyectos" sin fricción — herramienta de datos, el tablero manda.
- **Entrega sin dependencias**: rechazar dependencias de runtime hace que clonar-y-ejecutar sea lo normal.
- **Estilo intel oscuro**: un verde de marca sobre casi negro, sobrio y enfocado.

### Stack

| Capa | Elección | Por qué |
|:---|:---|:---|
| Backend | Node nativo `http/https` | sin deps, multiplataforma, fácil de desplegar |
| Egress | túnel `net/tls` CONNECT | amigable con proxies, sin trampas de red |
| Frontend | HTML/CSS/JS vanilla | sin build, sin node_modules |
| Datos | proxy serializado + caché TTL en memoria | ahorra cuota, resiste límites |

### Hoja de ruta

- [x] v1.0 tablero básico: periodos + filtro lenguaje + orden + favoritos + detalle
- [ ] búsqueda y suscripción por tópicos
- [ ] exportar / importar favoritos (JSON)
- [ ] feed de suscripción RSS
- [ ] tema claro / seguir sistema
- [ ] caché offline PWA
- [ ] marco i18n unificado

### Áreas de contribución

¡Ideas y código sobre **análisis de datos, visualización, suscripción push y localización** son bienvenidos!

---

## 📦 Empaquetado y despliegue

TrendSight es una **aplicación web ligera** — no se necesitan binarios locales. Múltiples formas de desplegarlo:

### Node (lo más simple)

```bash
node server.js   # o npm start
```

### Docker (recomendado para producción)

```bash
docker build -t trendsight .
docker run -d -p 3000:3000 --restart=unless-stopped trendsight
```

### Demonio PM2

```bash
npm i -g pm2
pm2 start server.js --name trendsight
pm2 save
```

### Entornos compatibles

| Plataforma | Soporte |
|:---|:---|
| Linux / macOS | ✅ nativo (Node ≥16) |
| Windows | ✅ nativo (Node ≥16) |
| VPS / hosts cloud | ✅ directo o Docker |
| Intranet / sandbox (proxy) | ✅ detecta HTTPS_PROXY |

### Autotest y CI

```bash
# Autotest local (no instala nada)
node scripts/selftest.js

# CI integrado: push a main ejecuta el autotest
```

---

## 🤝 Contribuciones

Toda contribución es bienvenida—un comentario, un arreglo o una función:

1. **Issues**: busca primero para evitar duplicados;
2. **PRs**: haz fork, trabaja en una rama separada, abre un pull request;
3. **Estilo de commit**: sigue [Conventional Commits](https://www.conventionalcommits.org/):
   - `feat:` / `fix:` / `docs:` / `refactor:` / `test:` / `chore:`
4. **Pruebas**: actualiza los autotest; `node scripts/selftest.js` debe pasar antes del merge.

---

## 📄 Licencia

Bajo **MIT License** (ver [LICENSE](../LICENSE)). Uso, copia, modificación, publicación y distribución libres, incluyendo uso comercial, siempre que se conserve el aviso de copyright.

------

<div align="center">

**Hecho con ❤️ para el código abierto · TrendSight**

¿Te ha sido útil? Deja una ⭐ Star para que más desarrolladores lo encuentren.

</div>