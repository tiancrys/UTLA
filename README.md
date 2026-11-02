# Portal académico UTLA

Frontend de revisión para Rectoría: React, TypeScript, Vite, Tailwind y Zustand.

## Ejecutar

Requiere Node 20.19+ (o 22.12+).

```sh
npm ci
npm run dev
```

Abrir la URL que muestra Vite. La ruta inicial es la landing institucional.

```sh
npm run build
npm run lint
npm test
```

GitHub Pages compila y publica `main` mediante `.github/workflows/deploy.yml`. Los cambios locales no se publican hasta subirlos al repositorio.

## Cuentas de revisión

Todas usan la contraseña **Utla2026!**. En el formulario de acceso, desplegar “Cuentas de demostración” para completar una cuenta.

| Perfil | Correo |
| --- | --- |
| Estudiante | j.lopez@estudiantes.myutla.org |
| Docente | juan.perez@docentes.myutla.org |
| Administración | rectoria@myutla.org |

El perfil determina el portal. No hay selector público de roles. También se pueden crear perfiles estudiantiles de prueba e ingresar con sus credenciales en el mismo navegador.

## Alcance de esta versión

Los datos de perfiles, inscripciones, anuncios, actividades, entregas y actas se conservan **solo en el navegador**. Los distintos perfiles pueden revisar esos datos en ese mismo navegador, cerrando sesión y entrando con otra cuenta. No hay comunicación entre dispositivos.

El acceso y sus permisos son una simulación de frontend. El verificador local de contraseñas no sustituye la autenticación en servidor. Usar datos ficticios. No se procesan cobros ni se envían correos. Los archivos de la vista previa se limitan a 2 MB y al espacio disponible del navegador.

Los quizzes incluyen preguntas de ejemplo. El ciclo y sus fechas son de demostración y pueden ajustarse en Administración → Clases y Programas. Los alumnos tienen acceso a todas las semanas de sus clases. La fecha de cierre limita el acceso del docente. Finalizar el acta bloquea cambios; Administración puede reabrirla.

El español es el idioma inicial. Los nuevos flujos incluyen inglés; aún falta traducir pantallas heredadas y contenido académico. La identificación visual de MYABTC es provisional y conserva el sello UTLA disponible en el repositorio.

Las calificaciones del aula se muestran por separado de las columnas del acta: falta definir con Rectoría la relación y ponderación de lecturas, foros, quizzes y actividades finales. El docente puede editar el acta antes de finalizarla. La exportación genera un `.xlsx` con los encabezados, agrupaciones, datos y resumen.

Ver [el seguimiento de las anotaciones](docs/primeras-correcciones.md) para el estado de cada solicitud y el recorrido de revisión.

## Continuar en otro PC

Clonar el repositorio si aún no está descargado:

```sh
git clone https://github.com/tian88crys/UTLA.git
cd UTLA
npm ci
npm run dev
```

Si ya está descargado y no hay cambios locales pendientes, ejecutar `git pull --ff-only origin main` antes de `npm ci`. Si hay cambios locales, conservarlos antes de actualizar.

El [PDF original de Rectoría](docs/referencias/primeras-correcciones.pdf) y el [seguimiento de correcciones](docs/primeras-correcciones.md) están versionados. Para retomar en Codex, abrir esta carpeta y pedir continuar con los pendientes de ese seguimiento.

Los perfiles de prueba, entregas y actas creados en el navegador de un equipo no se transfieren mediante Git. Cada navegador conserva su propia demostración local.

### Terminal de Codex en este equipo Windows

Si `npm` no está en el PATH de la terminal, con las dependencias ya instaladas se puede iniciar directamente:

```sh
node node_modules/vite/bin/vite.js --host 127.0.0.1
```

La dirección local habitual es `http://127.0.0.1:5173/`. Para instalar de nuevo las dependencias desde una terminal normal, instalar Node con npm y ejecutar `npm ci`. El build utiliza Node para copiar `404.html` y funciona también en Windows.
