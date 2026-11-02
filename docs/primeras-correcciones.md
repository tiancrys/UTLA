# Primera revisión de Rectoría: seguimiento del frontend

Fuente: las seis páginas del [PDF de correcciones de Rectoría](referencias/primeras-correcciones.pdf), incluido en este repositorio para continuar el trabajo desde otro equipo. Este documento registra el alcance implementado y las tareas abiertas; no indica que todo el PDF esté terminado.

## Acceso y perfil estudiantil (páginas 1–2)

| Anotación | Estado en esta iteración |
| --- | --- |
| Landing con sello grande y fondo visual | Implementada con el sello oficial y composición institucional. Selección MYUTLA/MYABTC en la landing; la marca y contenido propios de ABTC requieren recursos aprobados. |
| Español inicial y opción inglés | Implementada en landing, login, registro y nuevos componentes. Pendiente traducción de pantallas heredadas, navegación y contenido académico. |
| Eliminar tres portales y “Accediendo como” del login | Implementado. La cuenta determina el perfil de revisión. |
| Soporte a myutlasoporte@utla.org | Implementado como enlace mailto que abre el correo del usuario; no envía automáticamente. |
| “Crear Perfil Estudiantil” | Implementado. |
| Encabezado sin seleccionar rol/iniciar sesión/registrarse | Implementado. Las acciones están en la landing. |
| Sello del encabezado proporcional al título | Ajustado en el encabezado del formulario. |
| Primer nombre, segundo nombre y apellido | Implementado; segundo nombre opcional. |
| Correo, contraseña y confirmación juntos | Implementado en escritorio; apilados en móvil. |
| Ayuda para crear contraseña | Implementada, con ejemplo, validación y comprobación de coincidencia. |
| Dirección, ciudad, estado/código postal y contacto | Reorganizado; país y provincia preceden a los campos dependientes. |
| País/provincia/ciudad/código postal enlazados y Otro | Implementado con un catálogo offline parcial y entrada libre en cada nivel. Falta catálogo geográfico completo aprobado. |
| Datos de iglesia juntos; pastor en siguiente línea | Implementado. |
| Resumen con Editar | Implementado para datos personales y ministeriales, sin perder los datos. |
| Conservar barra de progreso | Conservada y adaptada a cuatro pasos. |
| Alertas para Finanzas según opción de pago | Solicitudes visibles en Administración → Finanzas, guardadas localmente. Pendiente sistema de alertas real y pasarela. |
| Confirmación a abtc.utla@gmail.com | Destinatario indicado; envío pendiente de servicio de correo. No se afirma un envío inexistente. |
| Número estudiantil 7732XXXX | Generado en la vista previa, único dentro del navegador. Pendiente asignación global en servidor. |
| Botón Registrarse a clase | Implementado: abre el catálogo con la sesión del perfil creado. |

## Portal estudiantil (página 3)

| Anotación | Estado en esta iteración |
| --- | --- |
| Identificar remitente de anuncios | Implementado: Administración, Finanzas, Maestro/a o Admin Sys, con autor. |
| Catálogo por ciclo y botón Inscribirse | Implementado con confirmación, control de duplicados y acceso al aula. |
| Subir catálogo por ciclo | Administración puede guardar un PDF de hasta 2 MB por ciclo; el alumno puede descargarlo. Archivos locales. |
| Aula por semanas, todas accesibles | Implementada. Cada curso tiene seis semanas de ejemplo y sección de actividades finales. |
| Reporte de Lectura semanal en Word/PDF | Implementado con selección real de archivo y guardado local; docente puede descargarlo, calificarlo y dejar feedback. |
| Foro semanal con participación y respuestas | Implementado en el aula, aislado por curso, semana y actividad. Las respuestas pueden enlazarse a un aporte. |
| Quiz semanal, opción múltiple/verdadero-falso y nota automática | Implementado con preguntas de ejemplo. Administración puede crear un quiz con una pregunta y configurar su respuesta. Falta un editor completo de bancos de preguntas. |
| Examen final manual o automático | Se admite actividad final manual con archivo. Pendiente ampliar el examen final automático y el editor de evaluaciones. |
| Lecturas/foros/quizzes y categorías finales | Administración puede crear lecturas, foros, quizzes, exámenes, ensayos y experiencias fuera de clase. Pendientes categorías completamente personalizadas. |
| Próximos eventos y enlaces rápidos | Se conserva el contenido original; se agregan actividades publicadas por Administración. |

## Portal docente (páginas 4–5)

| Anotación | Estado en esta iteración |
| --- | --- |
| Quitar cambio libre Estudiante/Profesor/Admin | Implementado en encabezado y menú. No se asignaron roles combinados a ninguna cuenta. |
| Anuncios a una o todas sus clases | Implementado: selección múltiple de clases autorizadas y etiqueta Maestro/a. |
| Clases y alumnos correspondientes al curso | Implementado en aula y matriz; la inscripción añade al alumno con notas en cero y asistencia sin registrar. |
| Terminar acceso docente en fecha administrativa | Implementado para aula y acta usando la fecha configurable en el catálogo. Verificación en servidor pendiente. |
| Calificar lecturas y foros; dar correcciones/feedback | Implementado en el aula semanal con persistencia local. |
| Reflejar automáticamente las notas de actividades en el acta | Pendiente: Rectoría debe definir la relación y ponderación de cada categoría con las columnas T/F/TG/EF del formato actual. Se muestran ambas fuentes por separado para evitar cálculos no aprobados. |
| Sílabo por curso | Se conserva el módulo existente y se corrige el enlace del dashboard para abrirlo. La carga real de sílabos sigue pendiente. |
| Solo Administración publica próximas actividades | Implementado para nuevas actividades institucionales. |
| Agregar evaluación solo en Administración | Eliminado del acta docente; disponible en Clases y Programas. |
| Quitar Inscribir Estudiante del acta | Implementado. La inscripción se origina en el portal estudiantil. |
| Exportar Excel conservando formato | Implementado `.xlsx` con 24 columnas, grupos, encabezado docente, resumen, comentarios, firma y orientación horizontal. No es un CSV renombrado. |
| Imprimir desde encabezado docente hasta abajo | Estilos de impresión específicos: ocultan navegación, selector y botones; expanden la tabla y conservan los bloques del informe. Pendiente validación física de impresión con Rectoría. |
| Cierre de acta sin cambios posteriores | Implementado y persistente al recargar. Administración puede reabrirla. Envío institucional pendiente de servidor. |
| Mantener reporte de rendimiento y ampliar reportes | Se conserva la pantalla original. Pendientes reportes configurables y sustitución de sus métricas fijas por las nuevas fuentes. |

## Administración (página 6)

| Anotación | Estado en esta iteración |
| --- | --- |
| Audiencia y remitente de anuncios | Implementado con audiencia general, estudiantes, maestros, administradores o cursos específicos. |
| Mantener resumen institucional, accesos y actividad reciente | Conservados. Las métricas originales siguen siendo de ejemplo. |
| Acceso a perfiles estudiantiles y docentes | Se añaden accesos a los listados correspondientes. Pendiente editor completo de cada perfil. |
| Más detalle administrativo | Se añaden catálogo por ciclo, solicitudes para Finanzas, inscripciones, evaluaciones, eventos y control de reapertura de actas. |

## Verificación realizada

- Build de producción y comprobación de TypeScript. Carga por rutas: JavaScript principal de 317 kB, sin la advertencia de chunks mayores de 500 kB.
- Linter sin errores; 56 advertencias en pantallas heredadas.
- Ocho pruebas automatizadas: sesión inicial, credenciales, registro/duplicados, inscripción idempotente, separación de cursos/audiencias, quiz y feedback, cierre/reapertura y cálculos/límites del acta.
- Recorrido en navegador con datos ficticios: registro completo, validación de contraseñas diferentes, selección Chile → Región Metropolitana → Santiago → código postal, número 77320001, inscripción CEB103, foro, quiz 5/5, evaluación del docente, cierre del acta y persistencia tras recargar.
- Reapertura del acta desde la cuenta administrativa comprobada en navegador; el acta de prueba quedó abierta para revisión.
- Landing y registro comprobados a 390 px sin desbordamiento horizontal; landing también revisada en escritorio.
- Descarga real del `.xlsx`: archivo ZIP válido, 24 columnas, 27 filas con la matrícula de prueba, 12 combinaciones de celdas y orientación horizontal.
- La autenticación, pagos, correo, almacenamiento de archivos y permisos definitivos necesitan un backend. No se realizaron envíos de correo, cobros, push a GitHub ni despliegues.

## Recorrido para revisar con los rectores

1. Abrir la landing y probar español/inglés en acceso y registro.
2. Crear un perfil con datos ficticios y revisar sus dos cuadros de resumen.
3. Elegir pagar ahora o después; confirmar y conservar el número estudiantil.
4. Pulsar Registrarse a clase, inscribirse y entrar al aula; probar una semana y el foro/quiz.
5. Cerrar sesión e ingresar como docente para revisar la clase, calificar y dar feedback.
6. Abrir el acta, descargar Excel y finalizarla. Recargar para comprobar el bloqueo.
7. Ingresar como administrador: revisar Finanzas, Inscripciones y Control de actas; reabrir el acta si se necesita corregir.

## Continuación en Windows (1 de noviembre de 2026)

- Instaladas las dependencias locales y sustituido `cp` por una copia con Node en el build, compatible con Windows y Linux.
- Tareas estudiantiles consulta evaluaciones, inscripciones, entregas, notas y feedback del mismo almacén del aula. Sus enlaces abren la semana correspondiente; las entregas se realizan en el aula.
- Usuarios administrativos reúne las cuentas demo, cuentas locales y solicitudes de registro, sin duplicados por ID. Las rutas de estudiantes y docentes filtran el perfil correspondiente. La edición de perfiles continúa pendiente.
- Reportes docentes calcula alumnos, promedio y asistencia desde las actas persistidas, con filtro por ciclo y control de la fecha de acceso. El promedio incluye ceros; la asistencia usa P/J/A y excluye estados pendientes, retiros y oyentes. La exportación Excel está disponible en el acta enlazada.
- Se retiraron de estas tres pantallas los datos fijos y las acciones simuladas. Mensajería, recursos, sílabos y otras pantallas heredadas siguen pendientes.
- Verificación de esta continuación: TypeScript, build, lint y nueve pruebas automatizadas. La prueba nueva comprueba que Tareas use las entregas y feedback del aula y separe alumnos y cursos. No se completó un recorrido visual: el navegador de Playwright no está instalado en este entorno.

## Ajustes del portal (2 de noviembre de 2026)

- Eliminados los botones MYUTLA/MYABTC y la etiqueta del dominio en la bienvenida.
- Aplicada la imagen `src/assets/fondo utla.jpg` al panel institucional, con un degradado para facilitar la lectura.
- El registro muestra errores de requisitos y coincidencia de contraseñas junto a los campos, al salir de ellos, y mantiene el aviso junto a Continuar.
- Verificación antes de sincronizar: TypeScript, compilación de producción y nueve pruebas correctas. Lint sin errores, con advertencias existentes en pantallas heredadas.
