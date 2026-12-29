# SANTY OS — Personal Dashboard

Centro de control personal minimalista y tecnológico (modo oscuro monocromático negro, gris, blanco y plateado) para organizar **fútbol**, **escuela**, **tareas**, **calendario**, **hidratación** y **estadísticas**.

## Características principales

- **Diseño premium adaptable**: Funciona en celular, iPad y computadora.
- **Pantalla principal**: Saludo personalizado, fecha y hora en vivo, avatar 3D estilo Minecraft como asistente personal contextual, resumen diario, hidratación y calendario semanal.
- **Perfil deportivo**: Ficha de Santy (13 años, 1.69 m, extremo, objetivo velocidad/aceleración/explosividad, 3–4 días en cancha), bloques recomendados de entrenamiento y registro de sesiones.
- **Escuela**: Materias, calificaciones ajustables, próximos exámenes y tareas escolares rápidas.
- **Tareas**: Crear, editar, eliminar, completar, buscar y filtrar por categoría (Fútbol, Escuela, Personal).
- **Calendario interactivo**: Vista mensual y detalle por día con eventos deportivos, escolares y personales.
- **Notificaciones inteligentes**: Recordatorios de agua, alertas deportivas y escolares.
- **Estadísticas**: Carga de entrenamiento semanal, hidratación diaria, cumplimiento de tareas y enfoque.
- **Auto-guardado y PWA**: Persistencia automática en `LocalStorage` y configuración lista para instalar como Progressive Web App.
- **Listo para GitHub y Supabase**: Incluye adaptador de sincronización en la nube y esquema SQL (`supabase/schema.sql`).

## Desarrollo local

```bash
npm install
npm run dev
```

Para compilar la versión de producción:

```bash
npm run build
npm run preview
```

## Conectar con Supabase

1. Crea un proyecto gratuito en [Supabase](https://supabase.com).
2. Abre el **SQL Editor** y ejecuta el contenido de [`supabase/schema.sql`](./supabase/schema.sql).
3. Copia tu `Project URL` y tu `anon public key`.
4. Ingresa las claves en **Configuración → Servidor Supabase** dentro de SANTY OS, o agrégalas en un archivo `.env`:

```env
VITE_SUPABASE_URL=https://tu-proyecto.supabase.co
VITE_SUPABASE_ANON_KEY=tu-clave-anon-publica
```

## Publicar con GitHub

1. Inicializa o sube esta carpeta a tu repositorio de GitHub:

```bash
git init
git add .
git commit -m "feat: versión inicial de SANTY OS"
git branch -M main
git remote add origin https://github.com/TU-USUARIO/santy-os.git
git push -u origin main
```

2. Conecta tu repositorio a **Vercel**, **Netlify** o **GitHub Pages** usando `npm run build` y carpeta de salida `dist/`.
