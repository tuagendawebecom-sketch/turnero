# Auditoria tecnica del sistema de turnos

Proyecto auditado: `turnero-mvp`  
Ubicacion local: `C:\proyectos\turnero-mvp`  
Demo productiva actual: `https://qrtech.com.ar`  
Fecha de auditoria: 2026-05-19

## 1. Stack tecnico usado

### Framework frontend/backend

- Next.js 16 con App Router.
- React 19.
- TypeScript.
- Rutas publicas, privadas y APIs serverless dentro de `app/`.
- Render mixto:
  - paginas publicas con precarga server-side desde Firebase Admin;
  - componentes interactivos client-side para reserva y admin;
  - API routes para consulta/cancelacion publica de turnos.

### Lenguaje

- TypeScript para la aplicacion.
- JavaScript/Node.js para scripts operativos en `scripts/`.

### Librerias principales

Detectadas en `package.json`:

- `next`
- `react`
- `react-dom`
- `firebase`
- `firebase-admin`
- `tailwindcss`
- `@tailwindcss/postcss`
- `typescript`
- `eslint`
- `eslint-config-next`

No se detectan librerias pesadas de UI, ORM, pagos, SMS, emails ni gestion de estado externa. La mayor parte de la logica vive en componentes React y servicios Firebase.

### Sistema de estilos

- Tailwind CSS 4.
- Estilos globales en `app/globals.css`.
- Componentes visuales propios en `components/shared/`, `components/site/`, `components/booking/` y paginas admin.
- Admin con modo claro/oscuro usando clases CSS y preferencia persistida del lado cliente.

### Autenticacion

- Firebase Auth.
- Login admin en `app/login/page.tsx` usando Identity Toolkit REST API con email/password.
- Validacion server-side del usuario contra Firestore:
  - coleccion `businessUsers`;
  - negocio asociado;
  - rol;
  - estado activo.
- Cookies propias para la sesion admin:
  - `admin_access`
  - `admin_uid`
  - `admin_negocio_id`
  - `admin_role`
- En el panel, `components/firebase/AdminFirebaseAuthGate.tsx` pide un custom token a `app/api/admin/firebase-token/route.ts` y autentica Firebase client-side con `signInWithCustomToken`.
- La reserva publica usa autenticacion anonima de Firebase para poder crear turnos bajo reglas de seguridad.

### Base de datos

- Cloud Firestore.
- Firebase Admin SDK para lecturas server-side, API routes y scripts.
- Firebase client SDK para operaciones del panel y reserva publica.

### Hosting esperado

- Vercel.
- Configuracion de Firebase en `.firebaserc`, `firebase.json`, `firestore.rules` y `firestore.indexes.json`.
- El proyecto esta preparado para desplegar como app Next.js en Vercel y usar Firestore como backend.

### Servicios externos usados

- Firebase Authentication.
- Cloud Firestore.
- Firebase Admin SDK.
- Google Identity Toolkit REST API para login por password.
- WhatsApp mediante links `wa.me`.
- Google Maps iframe/link configurable desde admin.
- Vercel como hosting esperado.
- Imagenes publicas dentro de `public/negocios/...`; tambien hay URLs externas de imagen usadas como fallback en la landing.

## 2. Estructura del proyecto

### Carpetas principales

- `app/`: rutas Next.js, layouts, paginas publicas, admin y API routes.
- `components/`: componentes React reutilizables.
- `lib/`: servicios, integraciones, normalizadores y acceso a Firebase.
- `types/`: tipos compartidos.
- `public/`: assets publicos, favicon base e imagenes por negocio.
- `scripts/`: scripts de seed, limpieza, auditoria previa a deploy y preparacion de copia.
- `docs/`: documentacion comercial/operativa.
- `.agents/skills/`: skills locales del entorno Codex.
- `backups/`: backups generados por scripts de limpieza operativa.

### Archivos importantes

- `package.json`: scripts y dependencias.
- `app/layout.tsx`: layout raiz.
- `app/page.tsx`: home publica.
- `app/reservar/page.tsx`: pagina publica de reserva.
- `app/login/page.tsx`: login privado.
- `app/admin/layout.tsx`: proteccion y estructura del panel.
- `app/api/admin/firebase-token/route.ts`: emision de custom token para Firebase client en admin.
- `app/api/reservas/consultar/route.ts`: consulta publica de turnos por celular.
- `app/api/reservas/cancelar/route.ts`: cancelacion publica por celular.
- `components/site/BusinessLanding.tsx`: landing publica.
- `components/booking/BookingFlow.tsx`: flujo principal de reserva, consulta y cancelacion.
- `lib/firebase/booking.ts`: servicio principal de datos, CRUDs, reserva, cancelacion, disponibilidad y metricas.
- `lib/firebase/public-reservations.ts`: logica server-side para consulta/cancelacion publica.
- `lib/firebase/admin.ts`: inicializacion Firebase Admin.
- `lib/firebase/client.ts`: inicializacion Firebase client.
- `lib/firebase/auth-client.ts`: Auth client cargado para reserva/admin.
- `lib/business/current.ts`: negocio actual por default/cookie.
- `lib/business/public-server.ts`: precarga server-side de datos publicos.
- `lib/business/public-cache.ts`: cache local del bootstrap publico.
- `lib/phone.ts`: normalizacion y validacion simple de telefonos.
- `firestore.rules`: reglas de seguridad.
- `scripts/reset-operational-data.mjs`: limpieza de datos operativos por negocio.
- `scripts/prepare-client-copy.mjs`: copia limpia para cliente.
- `scripts/create-client-business.mjs`: alta de negocio/cliente.
- `scripts/seed-business.mjs`: seed de negocio demo.
- `scripts/predeploy-audit.mjs`: chequeo previo a deploy.

### Rutas publicas

- `/`: landing del negocio.
- `/reservar`: flujo de reserva, consulta y cancelacion de turno.
- `/login`: acceso privado al panel.

### Rutas privadas

Todas bajo `/admin`:

- `/admin`: dashboard.
- `/admin/turnos`: gestion de turnos y carga manual.
- `/admin/clientes`: base derivada de clientes.
- `/admin/servicios`: CRUD de servicios.
- `/admin/personal`: CRUD de profesionales/personal.
- `/admin/sucursales`: CRUD de sucursales.
- `/admin/gastos`: CRUD de gastos.
- `/admin/configuracion`: configuracion del negocio, landing, horarios, SEO, textos, imagenes y reglas de reserva.

### Componentes criticos

- `BusinessLanding`: render comercial de la home.
- `BookingFlow`: experiencia completa de reserva publica.
- `BookingOptionCard`: cards seleccionables del flujo de reserva.
- `RevealOnScroll`: animaciones livianas con IntersectionObserver.
- `AdminSidebar`: navegacion del panel.
- `AdminThemeToggle`: modo claro/oscuro del admin.
- `AdminFirebaseAuthGate`: puente entre sesion admin server-side y permisos Firestore client-side.

### Hooks, utils y services importantes

- `lib/firebase/booking.ts`: concentra la mayor parte de la logica de negocio.
- `lib/firebase/public-reservations.ts`: evita exponer lectura de reservas al cliente anonimo.
- `lib/phone.ts`: normaliza telefonos para clientes y consultas.
- `lib/business/current.ts`: seleccion de negocio actual.
- `lib/business/public-server.ts`: reduce flash de carga precargando datos reales.
- `lib/business/public-cache.ts`: cache local para home/reserva.

## 3. Funcionalidades actuales implementadas

### Reserva de turnos

Implementada en `components/booking/BookingFlow.tsx` y `lib/firebase/booking.ts`.

El cliente puede:

- elegir servicio;
- elegir sucursal si existen sucursales activas;
- elegir profesional segun sucursal;
- elegir dia;
- elegir horario;
- cargar nombre, celular y observacion;
- confirmar turno.

La reserva se guarda en `negocios/{negocioId}/reservas`.

### Cancelacion de turnos

Existen dos vias:

- Cliente final desde `/reservar`, consultando por celular.
- Administrador desde `/admin` o `/admin/turnos`.

La cancelacion:

- no borra la reserva;
- cambia `estado` a `cancelado`;
- guarda `cancelledAt`;
- libera los documentos de `horariosOcupados`.

### Gestion de servicios

CRUD en:

- `app/admin/servicios/page.tsx`
- tambien editable parcialmente desde `app/admin/configuracion/page.tsx`

Datos en:

- `negocios/{negocioId}/servicios`

Campos relevantes:

- `nombre`
- `duracionMin`
- `precio`
- `activo`
- `orden`
- timestamps

### Gestion de personal

CRUD en:

- `app/admin/personal/page.tsx`

Datos en:

- `negocios/{negocioId}/personal`

Campos relevantes:

- `nombre`
- `rol`
- `branchIds`
- `activo`
- `orden`
- timestamps

El vinculo con sucursales se resuelve mediante `branchIds`. Si hay sucursales activas, el sistema exige que el profesional tenga sucursal asignada para mostrarse correctamente.

### Gestion de sucursales

CRUD en:

- `app/admin/sucursales/page.tsx`

Datos en:

- `negocios/{negocioId}/sucursales`

Campos relevantes:

- `nombre`
- `direccion`
- `activo`
- `orden`
- timestamps

Si no hay sucursales activas, la reserva funciona sin pedir ubicacion.

### Horarios disponibles

Configuracion en:

- `negocios/{negocioId}/configuracion/general`

Campos relevantes:

- `horarios`
- `intervaloMin`
- `anticipacionMinHoras`
- `diasMaxReserva`
- `timezone`

La disponibilidad se calcula combinando:

- horarios configurados por dia;
- servicio seleccionado;
- duracion del servicio;
- sucursal seleccionada;
- profesional seleccionado;
- documentos de `horariosOcupados`;
- reservas canceladas que ya no bloquean.

### Bloqueo de turnos duplicados

La logica principal esta en `createBookingReservation` dentro de `lib/firebase/booking.ts`.

El sistema usa una transaccion Firestore para:

- construir un ID deterministico por fecha, hora, sucursal y profesional;
- revisar que no exista un turno/slot ocupado;
- escribir uno o varios documentos en `horariosOcupados` si el servicio dura mas que el intervalo base;
- crear la reserva.

Esto evita que dos usuarios reserven el mismo horario simultaneamente.

### Clientes

No hay una coleccion principal de clientes como fuente canonica actual.

La base de clientes se deriva de las reservas en `buildAdminClientsData`:

- agrupa por `telefonoNormalizado`;
- calcula cantidad de turnos;
- ultimo turno;
- estado del cliente;
- historial.

Hay referencias historicas a colecciones `clientes`/`turnos` en scripts de limpieza, pero el modelo activo actual se apoya principalmente en `reservas`.

### Panel administrativo

El panel permite:

- ver dashboard general;
- ver turnos recientes, cancelados y metricas;
- cargar turnos manuales;
- cancelar turnos;
- gestionar servicios;
- gestionar personal;
- gestionar sucursales;
- ver clientes derivados;
- gestionar gastos;
- configurar landing, marca, SEO, imagenes, horarios y reglas de reserva.

### Otras funciones relevantes

- Modo claro/oscuro del panel.
- Favicon/titulo SEO configurables.
- Landing editable con secciones comerciales.
- Footer, redes, mapa y WhatsApp configurables.
- Reset operativo por negocio con backup.
- Scripts para preparar copia limpia.
- Predeploy audit.

## 4. Modelo de datos actual

### Coleccion raiz `negocios`

Ruta:

```txt
negocios/{negocioId}
```

Campos relevantes:

- `slug`
- `nombre`
- `ownerNombre`
- `ownerTelefono`
- `ownerEmail`
- `estado`
- `activo`
- `plan`
- timestamps

El documento representa un negocio/tenant.

### Subcoleccion `configuracion`

Ruta:

```txt
negocios/{negocioId}/configuracion/general
```

Campos importantes:

- identidad:
  - `nombreNegocio`
  - `whatsapp`
  - `direccion`
  - `logoUrl`
  - `faviconUrl`
  - `colorPrimario`
  - `colorSecundario`
  - `reservaTema`
- SEO:
  - `seoTitulo`
  - `seoDescripcion`
- reserva:
  - `timezone`
  - `anticipacionMinHoras`
  - `diasMaxReserva`
  - `intervaloMin`
  - `horarios`
- landing:
  - `heroEtiqueta`
  - `heroTitulo`
  - `heroSubtitulo`
  - `ctaPrincipalTexto`
  - `ctaSecundarioTexto`
  - `heroImageUrl`
  - `galeriaImageUrl1`
  - `galeriaImageUrl2`
  - `seccion5ImageUrl`
  - `seccion7ImageUrl`
  - textos de servicios, paquetes, experiencia, FAQ, footer y mapa.

### Subcoleccion `servicios`

Ruta:

```txt
negocios/{negocioId}/servicios/{servicioId}
```

Campos:

- `nombre`
- `duracionMin`
- `precio`
- `activo`
- `orden`
- `createdAt`
- `updatedAt`

### Subcoleccion `personal`

Ruta:

```txt
negocios/{negocioId}/personal/{staffId}
```

Campos:

- `nombre`
- `rol`
- `branchIds`
- `activo`
- `orden`
- `createdAt`
- `updatedAt`

Relacion:

- `branchIds` contiene IDs de documentos de `sucursales`.
- Esto define en que sucursales atiende cada profesional.

### Subcoleccion `sucursales`

Ruta:

```txt
negocios/{negocioId}/sucursales/{branchId}
```

Campos:

- `nombre`
- `direccion`
- `activo`
- `orden`
- `createdAt`
- `updatedAt`

Relacion:

- La reserva guarda snapshot de `branchId`, `branchNombre` y `branchDireccion`.
- El personal referencia sucursales mediante `branchIds`.

### Subcoleccion `reservas`

Ruta:

```txt
negocios/{negocioId}/reservas/{reservaId}
```

Campos importantes:

- `negocioId`
- `servicioId`
- `servicioNombre`
- `precioEstimado`
- `duracionMin`
- `intervaloMin`
- `staffId`
- `staffNombre`
- `branchId`
- `branchNombre`
- `branchDireccion`
- `fecha`
- `horario`
- `fechaHora`
- `nombre`
- `telefono`
- `telefonoNormalizado`
- `observacion`
- `estado`
- `origen`
- `createdAt`
- `updatedAt`
- `cancelledAt`

Estados esperados:

- `pendiente`
- `confirmado`
- `cancelado`

Actualmente la creacion publica usa `confirmado`.

### Subcoleccion `horariosOcupados`

Ruta:

```txt
negocios/{negocioId}/horariosOcupados/{slotId}
```

Campos relevantes:

- `negocioId`
- `reservaId`
- `fecha`
- `horario`
- `staffId`
- `branchId`
- `createdAt`

Funcion:

- Es la coleccion tecnica que bloquea disponibilidad.
- Permite consultar rapidamente slots tomados por fecha, sucursal y profesional.
- Se escribe dentro de una transaccion al crear reserva.
- Se borra cuando se cancela una reserva.

### Subcoleccion `gastos`

Ruta:

```txt
negocios/{negocioId}/gastos/{gastoId}
```

Campos:

- `concepto`
- `monto`
- `fecha`
- `categoria`
- timestamps

### Coleccion raiz `businessUsers`

Ruta:

```txt
businessUsers/{uid}
```

Campos:

- `negocioId`
- `role`
- `isActive`

Funcion:

- Asocia un usuario Firebase Auth con un negocio.
- Permite validar acceso al panel.

### Como se evita la duplicacion de horarios

El ID de reserva y los IDs de slots ocupados se arman con:

```txt
fecha + sucursal + profesional + horario
```

Patron conceptual:

```txt
{fecha}__branch-{branchId}__staff-{staffId}__{HH-mm}
```

Si no hay sucursal o profesional se usan claves generales.

En `createBookingReservation`:

1. Se calcula la duracion real del servicio.
2. Se expanden los horarios ocupados segun `duracionMin` e `intervaloMin`.
3. Se inicia transaccion Firestore.
4. Se comprueba que no existan los slots.
5. Se crean los documentos en `horariosOcupados`.
6. Se crea la reserva.

Si otro usuario tomo el mismo horario, la transaccion falla y el horario no se duplica.

## 5. Flujo de reserva

### Pasos que sigue el cliente

En `/reservar`, `BookingFlow` ejecuta este flujo:

1. Carga perfil, configuracion, servicios, personal y sucursales.
2. Muestra selector de servicio.
3. Si hay sucursales activas, pide seleccionar sucursal.
4. Muestra profesionales disponibles segun sucursal.
5. Muestra dias disponibles segun reglas de reserva.
6. Al elegir dia, consulta slots ocupados.
7. Calcula horarios libres.
8. Pide datos del cliente:
   - nombre;
   - celular;
   - observacion opcional.
9. Confirma la reserva.
10. Muestra resumen y acciones de WhatsApp/pedir otro turno.

### Validaciones

Frontend:

- servicio obligatorio;
- sucursal obligatoria si existen sucursales activas;
- profesional obligatorio si hay profesionales disponibles/relacionados;
- dia obligatorio;
- horario obligatorio;
- nombre obligatorio;
- celular obligatorio y minimamente valido;
- bloqueo de boton si faltan datos.

Backend/client service:

- `createBookingReservation` vuelve a validar:
  - negocio activo;
  - servicio existente/activo;
  - sucursal requerida si existen sucursales activas;
  - profesional requerido si corresponde;
  - telefono valido;
  - horario no ocupado.

### Como se calcula disponibilidad

Disponibilidad = horarios configurados del dia - horarios ocupados.

Intervienen:

- `BusinessBookingConfig.horarios`
- `intervaloMin`
- `duracionMin` del servicio
- `anticipacionMinHoras`
- `diasMaxReserva`
- `getReservedBookingSlotsByDate`
- sucursal seleccionada
- profesional seleccionado

### Como se confirma el turno

La confirmacion llama a `createBookingReservation`, que:

- normaliza celular;
- obtiene datos del servicio, sucursal y profesional;
- crea reserva con estado `confirmado`;
- crea slots ocupados;
- devuelve el ID de reserva.

### Como se cancela

Cliente:

- ingresa celular en "Consultá tu turno";
- API `/api/reservas/consultar` devuelve turnos activos futuros;
- cliente elige cancelar;
- API `/api/reservas/cancelar` valida celular, reserva activa y fecha futura;
- se marca `cancelado`;
- se liberan slots.

Admin:

- desde dashboard o turnos;
- llama a `cancelBookingReservation`;
- marca estado `cancelado`;
- libera slots.

### Que pasa cuando un horario ya fue tomado

- El horario ocupado deja de aparecer como disponible.
- Si dos usuarios intentan reservar al mismo tiempo, la transaccion Firestore evita doble escritura.
- Si una reserva fue cancelada, sus slots se eliminan de `horariosOcupados` y el horario vuelve a estar disponible.

## 6. Flujo del panel

### Que puede hacer el administrador

- Ingresar con email/password.
- Ver metricas de agenda y cancelaciones.
- Crear turnos manuales.
- Cancelar turnos.
- Buscar turnos.
- Filtrar por estado.
- Ver clientes derivados de reservas.
- Gestionar servicios.
- Gestionar profesionales.
- Gestionar sucursales.
- Gestionar gastos.
- Editar configuracion comercial y visual de la web.
- Editar horarios y reglas de reserva.
- Ver pagina publica.

### Pantallas existentes

- Dashboard: `app/admin/page.tsx`
- Turnos: `app/admin/turnos/page.tsx`
- Clientes: `app/admin/clientes/page.tsx`
- Servicios: `app/admin/servicios/page.tsx`
- Personal: `app/admin/personal/page.tsx`
- Sucursales: `app/admin/sucursales/page.tsx`
- Gastos: `app/admin/gastos/page.tsx`
- Configuracion: `app/admin/configuracion/page.tsx`

### Datos editables

- Perfil interno del negocio.
- Nombre publico del negocio.
- Logo, favicon, imagenes.
- SEO title/description.
- Textos de landing.
- CTAs.
- Redes sociales.
- WhatsApp.
- Direccion.
- Mapa.
- Horarios.
- Anticipacion y rango maximo de reserva.
- Servicios.
- Personal.
- Sucursales.
- Gastos.
- Estado visible/activo de servicios, personal y sucursales.

### Permisos actuales

No hay un sistema avanzado de permisos por modulo.

Actualmente:

- Un usuario autenticado debe existir en `businessUsers/{uid}`.
- Debe tener `isActive: true`.
- Debe tener `negocioId` valido.
- El negocio asociado debe estar activo.
- Las reglas Firestore permiten escritura admin si `businessUsers/{uid}.negocioId` coincide.

El campo `role` existe, pero hoy se usa principalmente como dato de sesion, no como matriz granular de permisos.

## 7. Archivos a reutilizar o adaptar para TuAgendaWeb multi-tenant

### Reutilizar casi directo

- `lib/phone.ts`
- `lib/firebase/admin.ts`
- `lib/firebase/client.ts`
- `lib/firebase/auth-client.ts`
- `components/booking/BookingOptionCard.tsx`
- `components/shared/Card.tsx`
- `components/shared/Container.tsx`
- `components/shared/PageIntro.tsx`
- `components/shared/RevealOnScroll.tsx`
- `firestore.rules`, como base a adaptar.

### Reutilizar adaptando tenant/slug

- `lib/firebase/booking.ts`
- `lib/firebase/public-reservations.ts`
- `lib/business/current.ts`
- `lib/business/public-server.ts`
- `lib/business/public-cache.ts`
- `components/booking/BookingFlow.tsx`
- `components/site/BusinessLanding.tsx`
- `app/page.tsx`
- `app/reservar/page.tsx`
- `app/admin/layout.tsx`
- `app/login/page.tsx`
- `app/api/reservas/consultar/route.ts`
- `app/api/reservas/cancelar/route.ts`
- `app/api/admin/firebase-token/route.ts`

### Reutilizar como referencia, probablemente rediseñar parcialmente

- `app/admin/configuracion/page.tsx`
- `app/admin/page.tsx`
- `app/admin/turnos/page.tsx`
- `app/admin/clientes/page.tsx`
- `app/admin/servicios/page.tsx`
- `app/admin/personal/page.tsx`
- `app/admin/sucursales/page.tsx`
- `app/admin/gastos/page.tsx`
- `components/admin/AdminSidebar.tsx`
- `components/admin/AdminThemeToggle.tsx`

Motivo: funcionan, pero para TuAgendaWeb conviene ordenar roles, rutas tenant-aware, estados, UX de owner y posible Super Admin.

### Scripts utiles para reutilizar/adaptar

- `scripts/create-client-business.mjs`
- `scripts/seed-business.mjs`
- `scripts/reset-operational-data.mjs`
- `scripts/prepare-client-copy.mjs`
- `scripts/predeploy-audit.mjs`
- `scripts/validate-env.mjs`

## 8. Cambios necesarios para soportar multiples negocios

El sistema ya separa datos por `negocios/{negocioId}`, pero no esta completo como multi-tenant publico. Para TuAgendaWeb faltan estas capas.

### Agregar o consolidar `tenantId`

Actualmente el equivalente es `negocioId`.

Recomendacion:

- Mantener `negocioId` si ya existe mucha logica.
- O migrar semanticamente a `tenantId` con una capa de compatibilidad.
- No mezclar ambos nombres sin un plan, porque afectaria reglas, queries, scripts y UI.

### Agregar slug publico real

Hoy existe `slug` en negocio, pero la home y reserva usan:

```ts
DEFAULT_BUSINESS_ID
```

Para multi-tenant real se necesita:

- `/{slug}` o `/n/{slug}` para landing.
- `/{slug}/reservar` o `/n/{slug}/reservar` para reserva.
- Resolver `slug -> negocioId`.
- Cachear esa resolucion.
- Manejar negocio inexistente, suspendido o inactivo.

### Separar datos por negocio

La estructura Firestore ya ayuda:

```txt
negocios/{negocioId}/...
```

Pero hay que revisar:

- que ninguna query use siempre `DEFAULT_BUSINESS_ID`;
- que APIs reciban negocio por slug/tenant validado, no por body libre;
- que admin no pueda cambiar el negocio via cookie manipulable sin validacion server-side.

### Adaptar rutas

Opciones recomendadas:

1. Rutas por subpath:

```txt
/n/{slug}
/n/{slug}/reservar
```

2. Rutas por dominio personalizado:

```txt
cliente.com
cliente.com/reservar
```

3. Rutas mixtas:

```txt
tuagendaweb.com/{slug}
dominio-del-cliente.com
```

Para empezar, la opcion mas segura es subpath por slug y luego dominios personalizados.

### Adaptar queries

Todo servicio deberia recibir `negocioId` ya resuelto y confiable.

Puntos criticos:

- `getPublicLandingInitialData`
- `getPublicBookingInitialData`
- `findActivePublicReservationsByPhone`
- `cancelPublicReservationByPhone`
- `createBookingReservation`
- `getReservedBookingSlotsByDate`
- CRUD admin

### Adaptar reglas de seguridad

Las reglas actuales son una buena base. Para multi-tenant:

- reforzar que toda escritura admin valide `businessUsers/{uid}.negocioId == negocioId`;
- agregar roles si se crea Super Admin;
- evitar que APIs publicas acepten `negocioId` arbitrario sin resolver por slug/dominio;
- definir si Super Admin escribe en cualquier negocio o solo mediante endpoints server-side.

### Adaptar panel para dueño de negocio

El panel actual es de dueño/operador de un negocio.

Para TuAgendaWeb:

- mantener `/admin` como panel del negocio autenticado;
- el negocio se toma de `businessUsers/{uid}.negocioId`;
- no permitir elegir otros negocios desde ese panel;
- mejorar roles:
  - owner;
  - staff;
  - viewer;
  - superadmin.

### Crear panel Super Admin

Necesario para operar TuAgendaWeb como producto.

Funciones sugeridas:

- listar negocios;
- crear negocio;
- suspender/activar negocio;
- asignar usuarios;
- ver estado de plan;
- ver uso basico;
- acceder a configuracion tecnica;
- gestionar dominios/slugs;
- auditar errores;
- reset/seed controlado.

Ruta sugerida:

```txt
/superadmin
```

o un panel separado protegido con rol `superadmin`.

## 9. Riesgos tecnicos

### Partes fragiles

- `lib/firebase/booking.ts` concentra demasiada responsabilidad:
  - CRUD servicios;
  - CRUD personal;
  - CRUD sucursales;
  - configuracion;
  - gastos;
  - reservas;
  - cancelaciones;
  - metricas;
  - clientes derivados.
- `components/booking/BookingFlow.tsx` es grande y mezcla UI, estado, disponibilidad, consulta, cancelacion y reserva.
- `app/admin/configuracion/page.tsx` tambien es muy grande y puede volverse dificil de mantener.
- La consulta publica por celular en `public-reservations.ts` escanea todas las reservas del negocio. Funciona para MVP, pero puede degradarse con muchos turnos.
- Hay mensajes con mojibake en algunos archivos (`ReservÃ¡`, `IngresÃ¡`). Conviene normalizar encoding UTF-8 antes de escalar el producto.

### Dependencias importantes

- Firebase Admin debe estar correctamente configurado en Vercel:
  - `FIREBASE_ADMIN_PROJECT_ID`
  - `FIREBASE_ADMIN_CLIENT_EMAIL`
  - `FIREBASE_ADMIN_PRIVATE_KEY`
- Firebase client env vars son obligatorias:
  - `NEXT_PUBLIC_FIREBASE_API_KEY`
  - `NEXT_PUBLIC_FIREBASE_AUTH_DOMAIN`
  - `NEXT_PUBLIC_FIREBASE_PROJECT_ID`
  - `NEXT_PUBLIC_FIREBASE_STORAGE_BUCKET`
  - `NEXT_PUBLIC_FIREBASE_MESSAGING_SENDER_ID`
  - `NEXT_PUBLIC_FIREBASE_APP_ID`
  - `NEXT_PUBLIC_DEFAULT_BUSINESS_ID`
- Firestore rules son criticas para no exponer reservas.

### Codigo duplicado o mejorable

- Hay mapeos repetidos entre `lib/firebase/booking.ts` y `lib/business/public-server.ts`.
- Hay helpers de slots duplicados entre `booking.ts` y `public-reservations.ts`.
- La direccion del negocio y la direccion de sucursal conviven; ya se guarda snapshot de sucursal en reserva, pero hay que mantener clara la prioridad visual.
- Clientes derivados por reserva es suficiente para MVP, pero para CRM real convendria una coleccion `clientes` canonica.

### Logica que no conviene tocar sin tests

- `createBookingReservation`
- `cancelBookingReservation`
- `cancelPublicReservationByPhone`
- `getReservedBookingSlotsByDate`
- helpers de ID de slots ocupados;
- reglas `validPublicReservation` en `firestore.rules`;
- relacion `personal.branchIds` con `sucursales`;
- filtrado de cancelados en disponibilidad y metricas.

### Cosas que pueden romperse al migrar

- Si cambia el formato de IDs de slots, se rompe el bloqueo de duplicados.
- Si se cambia `negocioId` por `tenantId` sin compatibilidad, se rompen reglas y datos existentes.
- Si se abre lectura publica de reservas en reglas, se compromete privacidad.
- Si APIs aceptan `negocioId` enviado por el cliente sin validacion, un usuario podria consultar/cancelar en otro tenant si conoce datos.
- Si se borran turnos cancelados, se pierde historial y metricas.
- Si se elimina `telefonoNormalizado`, se rompe consulta/cancelacion por celular.

## 10. Recomendacion final

### Conviene copiar modulos, migrar logica o rehacer?

Recomendacion: migrar por capas, no rehacer todo.

El producto ya tiene una base funcional valiosa:

- reserva mobile;
- bloqueo de duplicados;
- cancelacion;
- sucursales;
- profesionales por sucursal;
- admin operativo;
- configuracion comercial;
- Firestore rules razonables.

No conviene reescribir la logica critica de reserva desde cero. Si se migra a TuAgendaWeb, lo mas seguro es extraer y ordenar modulos.

### Que conviene copiar casi tal cual

- Normalizacion telefonica.
- Modelo de slots ocupados.
- Transaccion de creacion de reserva.
- Cancelacion que libera slots.
- Reglas base de Firestore.
- CRUDs basicos de servicios, personal y sucursales.
- Login admin como primera version.

### Que conviene refactorizar antes o durante la migracion

1. Separar `lib/firebase/booking.ts` en servicios:
   - `services.service.ts`
   - `staff.service.ts`
   - `branches.service.ts`
   - `reservations.service.ts`
   - `availability.service.ts`
   - `business-config.service.ts`
   - `metrics.service.ts`
2. Separar `BookingFlow` en componentes por paso.
3. Convertir consulta publica por celular a query indexable:
   - consultar por `telefonoNormalizado`;
   - filtrar estado/fecha;
   - crear indices Firestore.
4. Crear resolucion `slug -> negocioId`.
5. Crear rutas publicas tenant-aware.
6. Crear rol Super Admin.
7. Normalizar encoding de textos.
8. Crear tests de reserva/cancelacion/disponibilidad antes de cambios grandes.

### Orden tecnico mas seguro

1. Congelar comportamiento actual con pruebas manuales y, si es posible, tests automatizados basicos.
2. Documentar schema final de Firestore.
3. Extraer helpers de disponibilidad y slots a un modulo independiente.
4. Extraer servicios CRUD por dominio.
5. Agregar resolucion de negocio por slug sin cambiar todavia la UI.
6. Crear rutas publicas por slug.
7. Adaptar APIs de consulta/cancelacion para usar slug/dominio resuelto server-side.
8. Adaptar admin para usar exclusivamente el negocio del usuario autenticado.
9. Agregar roles y Super Admin.
10. Optimizar consultas publicas por celular con indices.
11. Migrar landing/configuracion si TuAgendaWeb va a tener editor visual mas amplio.
12. Recién despues, considerar mejoras comerciales como planes, pagos, recordatorios o automatizaciones.

### Conclusion

El sistema actual es una buena base MVP para vender webs con turnos online. Ya resuelve lo mas sensible: reserva publica, bloqueo de horarios duplicados, cancelacion sin borrar historial, panel admin, servicios, personal y sucursales.

Para convertirlo en TuAgendaWeb multi-tenant, no conviene duplicar carpetas por cliente como estrategia principal. Conviene evolucionarlo hacia una sola aplicacion con datos separados por negocio, rutas por slug/dominio y permisos por tenant. La parte critica a preservar es la logica de disponibilidad y transacciones de reserva; la parte que mas conviene ordenar es la arquitectura de servicios, panel y resolucion multi-tenant.
