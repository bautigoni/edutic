# EduTic

EduTic es una plataforma educativa gamificada para la escuela primaria. Enseña alfabetización digital y manejo del teclado a través de mundos, niveles y misiones.

> Versión 2 — Mayo 2026. Reconstrucción completa con 4 roles, login con dos mascotas, mapas a pantalla completa, gameplay sin scroll, recompensas con íconos correctos, y panel administrativo funcional.

---

## Instalación

```bash
npm install
npm run dev
```

La app corre por defecto en `http://localhost:5173`.

Build de producción:

```bash
npm run build
npm run preview
```

---

## Credenciales de demo

| Rol | Usuario | Contraseña |
| --- | --- | --- |
| Admin general | `admin` | `admin123` |
| Admin de sede | `sede` | `sede123` |
| Profesor | `profe` | `profe123` |
| Alumno | `sofia` | `alumno123` |

También hay otros alumnos sembrados: `mateo`, `valentina`, `diego`, `camila` — todos con contraseña `alumno123`.

> Además podés hacer clic en **Entrar en modo demo** desde el login para elegir un rol directamente sin tipear credenciales.

---

## ¿Qué hace cada rol?

### Admin general (`/admin-general`)
- Ver y crear sedes.
- Activar / desactivar sedes.
- Generar, copiar y desactivar códigos de acceso para profesores y admins de sede.

### Admin de sede (`/admin-sede`)
- Panel resumen de la sede.
- Crear alumnos (genera usuario y contraseña automáticamente).
- Crear docentes.
- Crear clases y asignar alumnos / docentes a cada clase.
- Configurar los textos y opciones de la pantalla de login.

### Profesor (`/teacher/dashboard`)
- Ver únicamente las clases en las que está asignado.
- KPIs de sus alumnos.
- Tabla detallada con progreso, precisión y última actividad.
- Mostrar / ocultar usuarios y contraseñas de los alumnos.
- Ver ranking interno de sus alumnos.
- Acceso a asignación de actividades, plantillas, reportes y configuración.

### Alumno (`/student/missions`)
- Mapa de misiones a pantalla completa con la mascota parada sobre la misión actual.
- Mundos con niveles que se desbloquean progresivamente.
- Gameplay sin scroll con dos modos de teclado:
  - **Modo asistido**: resalta la tecla que el alumno debe presionar (pulso ámbar).
  - **Modo independiente**: solo da feedback después de presionar (verde / rojo).
- Pantalla de recompensas con insignias y herramientas digitales.
- "Mi cuenta": vista amigable sin estadísticas detalladas. Solo nombre, clase, mundo actual, próxima misión, insignias.

---

## Assets

Los assets viven en `public/assets/edutic-art/`:

```
edutic-art/
  login-sky-islands-bg.png    ← Fondo del login
  missions-map-bg.png         ← Mapa de misiones
  world-levels-bg.png         ← Mapa de niveles dentro de un mundo
  gameplay-bg.png             ← Escenario del gameplay
  worlds-island1.png … 4.png  ← Islas temáticas (transparentes)
  mascot/
    mascot-natural.png        ← Mascota 2 (transparente)
    mascot-wave.png           ← Mascota 1, saludando (fondo blanco → blend mode)
    mascot-jump.png
    mascot-proud.png
    mascot-laptop.png
  ui/
    reward-medal.png, reward-shield.png, reward-key.png,
    reward-backpack.png, reward-chest.png   ← Insignias/herramientas
    key-a.png, key-s.png, key-space.png     ← Teclas decorativas
```

### Reemplazar la mascota
Para usar una nueva mascota basta con guardarla en `public/assets/edutic-art/mascot/` con el mismo nombre. Si la imagen tiene canal alpha real, agregala a `hasTransparentBg` en `src/components/EduTicMascot.tsx`. Si tiene fondo blanco, el componente la procesará con `mix-blend-mode: multiply` para integrarla con el fondo.

---

## Resetear el estado local

Toda la persistencia es en `localStorage` (claves con prefijo `edutic.`). Para limpiar:

1. Abrí DevTools → Application → Local Storage → tu dominio.
2. Borrá las claves que empiezan con `edutic.`.

O, en la consola del navegador:

```js
Object.keys(localStorage).filter(k => k.startsWith('edutic.')).forEach(k => localStorage.removeItem(k));
location.reload();
```

La próxima carga sembrará los datos de demo otra vez.

---

## Probar el modo demo

1. Abrí `/login`.
2. Click en **Entrar en modo demo**.
3. Elegí el rol (Alumno, Profesor, Admin de sede, Admin general).
4. Ingresás directamente al panel correspondiente con los datos de muestra.

---

## Estructura del código

```
src/
  components/         Componentes reutilizables (Mascot, VisualKeyboard, RewardCard, …)
  data/mockData.ts    Sembrado: sedes, clases, usuarios, alumnos, actividades, recompensas, etc.
  hooks/useEduTicStore.ts  Store global + persistencia en localStorage.
  context/StoreContext.ts  Provider/hook del store.
  screens/
    LoginScreen.tsx
    student/   (MissionsScreen, WorldScreen, ActivityScreen, RewardsScreen, ProfileScreen, …)
    teacher/   (TeacherDashboard, TeacherAssign, TeacherReports, …)
    admin/     (GeneralAdminDashboard, GeneralAdminCodes, SiteAdmin*…)
  shells/
    StudentShell.tsx
    TeacherShell.tsx
    AdminShell.tsx
  utils/
    auth.ts           Autenticación + helpers de demo.
    progress.ts       Cálculo de puntos, recompensas, etc.
    assets.ts         Mapa centralizado de rutas a assets.
  styles.css          Estilos legacy (v1).
  styles-v2.css       Override completo v2 (overrides los estilos del v1).
  App.tsx             Routing con protección por rol.
```

---

## Roles y rutas

| Ruta | Rol |
| --- | --- |
| `/login` | público |
| `/admin-general`, `/admin-general/codes` | general-admin |
| `/admin-sede`, `/admin-sede/alumnos`, `/admin-sede/docentes`, `/admin-sede/clases`, `/admin-sede/login-config` | site-admin |
| `/teacher/...` | teacher |
| `/student/missions`, `/student/worlds/:worldId`, `/student/activity/:activityId`, `/student/rewards`, `/student/profile` | student |

Cualquier intento de acceder a una ruta sin el rol correcto redirige al home del rol activo o al login.

---

## Notas

- La app funciona 100% en `localStorage`, no requiere backend.
- Las contraseñas se guardan en texto plano porque es una demo educativa.
- Para un despliegue real, hay que reemplazar el store por una API + autenticación con hash de contraseñas.
- Las animaciones usan keyframes nativos (no requiere Framer Motion).
- El gameplay captura eventos `keydown` globales mientras la pantalla está activa.

¡Listo para enseñar! 🎮📚
