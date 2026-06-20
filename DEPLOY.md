# Guía de despliegue en Vercel

## 1. Conectar el repositorio de GitHub a Vercel
1. Sube este proyecto a un repositorio en GitHub (público o privado).
2. Entra a [vercel.com](https://vercel.com) e inicia sesión (puedes usar tu cuenta de GitHub).
3. Clic en **"Add New Project"**.
4. Selecciona tu repositorio `biblia-ministerio-dani-carter` y clic en **"Import"**.
5. Vercel detecta automáticamente que es un proyecto Next.js gracias a `vercel.json` y `package.json`.

## 2. Configurar las variables de entorno de forma segura
Antes de desplegar (o después, en *Settings*):
1. En la pantalla de configuración del proyecto, ve a **"Environment Variables"**.
2. Agrega `DC_USERS` con la lista de personas del ministerio que pueden
   entrar, en formato JSON (todo en una sola línea), por ejemplo:
   ```
   [{"username":"dannycarter","password":"claveSegura1","name":"Danny Carter","role":"admin"},{"username":"hermanajuana","password":"claveSegura2","name":"Juana Pérez","role":"miembro"}]
   ```
3. Marca el entorno **"Production"** (y "Preview"/"Development" si quieres usarlas también ahí).
4. Guarda. Estas variables nunca quedan visibles en el código ni en GitHub.

## 3. Desplegar
1. Clic en **"Deploy"**.
2. Espera 1–2 minutos mientras Vercel instala dependencias y compila.
3. Al terminar, te da una URL como `https://biblia-ministerio-dani-carter.vercel.app`.

## 4. Despliegue automático con cada actualización
- Ya queda activado por defecto: cada vez que hagas `git push` a la rama
  principal (`main`), Vercel vuelve a construir y publicar la app sola.
- Si haces push a otra rama, Vercel crea una URL de **preview** aparte,
  sin tocar la versión en producción.

## 5. Acceder a la aplicación ya desplegada
- Ve directo a la URL que te dio Vercel (o conecta un dominio propio en
  **Settings → Domains**).
- La app te llevará primero a `/login`; cada persona entra con su propio
  usuario y contraseña configurados en `DC_USERS`.

## 6. Instalar la app en el celular (ícono con el logo)
Como ya está desplegada con HTTPS, cada miembro del ministerio puede
"instalarla" como si fuera una app nativa, con el logo oficial como ícono:

- **Android (Chrome)**: abrir la URL → menú (⋮) → "Instalar app" o
  "Agregar a pantalla de inicio".
- **iPhone (Safari)**: abrir la URL → botón de compartir (□↑) →
  "Agregar a pantalla de inicio".

En ambos casos el ícono que aparece en el celular es el logo de la
Iglesia Apostólica (definido en `public/manifest.json`).
