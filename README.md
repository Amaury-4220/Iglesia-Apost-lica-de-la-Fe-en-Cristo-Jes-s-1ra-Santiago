# Biblia y Ministerio — Danny Carter

App web personal de herramientas bíblicas y de preparación ministerial para
**Danny Carter**, Ministro de Dios — **Iglesia Apostólica de la Fe en Cristo
Jesús, 1ra Santiago**.

## ✨ Qué incluye

- 🔐 **Acceso protegido**: login con usuario y contraseña; **soporta varias
  personas del ministerio**, cada una con su propia cuenta; toda la app
  (Biblia, Sermones, Notas, Planes de Estudio) queda detrás de sesión.
- 📲 **Instalable como app**: gracias al manifest y al logo oficial, cada
  miembro puede "Instalar app" / "Agregar a pantalla de inicio" en su
  celular, y el ícono que aparece es el logo de la iglesia.
- 📖 **Biblia**: lectura por versiones, búsqueda por referencia, lector de voz.
- ✍️ **Generador de sermones con IA**: modo rápido y modo por cuestionario.
- 📓 **Bloc de notas**: con dictado de voz y envío por WhatsApp/Correo.
- 💾 **Almacenamiento 100% local**: nada se envía a servidores externos.
  - `localStorage` → sesión, preferencias, marcadores.
  - `IndexedDB` → notas, sermones y planes de estudio (más espacio).
- 📤 **Respaldo**: exporta todos tus datos guardados como un único `.json`.

## 🚀 Instalación local

Requisitos: [Node.js](https://nodejs.org) 18.18 o superior.

```bash
# 1. Clonar el repositorio
git clone https://github.com/TU_USUARIO/biblia-ministerio-dani-carter.git
cd biblia-ministerio-dani-carter

# 2. Instalar dependencias
npm install

# 3. Configurar los miembros que pueden entrar
cp .env.local.example .env.local
# Edita .env.local y agrega ahí a cada persona del ministerio
# (usuario, contraseña, nombre y rol) en formato JSON, además de tu
# API key de Anthropic para el generador de sermones (ANTHROPIC_API_KEY)

# 4. Iniciar en modo desarrollo
npm run dev
```

Abre [http://localhost:3000](http://localhost:3000) — te llevará al login.

## 🗂️ Estructura del proyecto

```
app/
  page.js              -> redirige a /login o /dashboard según la sesión
  login/page.js        -> pantalla de inicio de sesión
  dashboard/page.js    -> panel principal (protegido)
  api/auth/login/      -> valida usuario/contraseña en el servidor
  layout.js            -> layout raíz de Next.js
  globals.css          -> estilos base
components/
  ProtectedRoute.js    -> protege cualquier página privada
lib/
  auth.js              -> login, logout, verificación de sesión (cliente)
  storage.js           -> localStorage + IndexedDB + exportar/importar respaldo
```

## ☁️ Desplegar en Vercel

Ver instrucciones detalladas más abajo en este mismo proyecto (sección de
despliegue) o en `vercel.json`. En resumen:

1. Sube este proyecto a un repositorio de GitHub.
2. Entra a [vercel.com](https://vercel.com) → "Add New Project" → conecta
   el repositorio.
3. En **Environment Variables**, agrega `DC_USERNAME` y `DC_PASSWORD`
   con tus credenciales reales.
4. Despliega. Cada `git push` a la rama principal vuelve a desplegar
   automáticamente.

## 🔒 Nota sobre seguridad y datos por dispositivo

- El login valida contra la lista de miembros en `DC_USERS` (variable de
  entorno, nunca en el código). Para más miembros o mayor seguridad
  (contraseñas con hash, recuperación de cuenta, etc.), lo recomendable
  a futuro es migrar a **NextAuth.js** con base de datos real.
- Las notas, sermones y planes de estudio se guardan en el navegador de
  cada persona (`IndexedDB`/`localStorage`), **no en un servidor
  compartido**. Esto significa que cada miembro ve sus propios datos en
  su propio celular/computadora, y no se sincronizan entre dispositivos
  automáticamente — para eso, cada uno puede usar "Exportar respaldo"
  y luego importarlo en otro dispositivo si lo necesita.
