# Turnero MVP

Plantilla vendible para negocios que necesitan una web propia con reserva online y panel administrativo.

## Estado

El proyecto ya esta publicado en Vercel y listo para probar un primer cliente real.

URL actual de prueba:

- https://turnero-mvp.vercel.app
- https://turnero-mvp.vercel.app/reservar
- https://turnero-mvp.vercel.app/login

## Stack

- Next.js App Router
- React
- TypeScript
- Tailwind CSS
- Firebase Auth
- Firestore
- Firebase Admin SDK
- Vercel

## Rutas

Publicas:

- `/`
- `/reservar`

Admin:

- `/login`
- `/admin`
- `/admin/turnos`
- `/admin/clientes`
- `/admin/personal`
- `/admin/servicios`
- `/admin/gastos`
- `/admin/configuracion`

## Verificacion

Antes de publicar o entregar:

```bash
npm run predeploy
```

Ese comando valida entorno, QA estatico, auditoria basica, lint y build.

## Variables necesarias

Copiar `.env.example` a `.env.local` y completar:

- `NEXT_PUBLIC_FIREBASE_API_KEY`
- `NEXT_PUBLIC_FIREBASE_AUTH_DOMAIN`
- `NEXT_PUBLIC_FIREBASE_PROJECT_ID`
- `NEXT_PUBLIC_FIREBASE_STORAGE_BUCKET`
- `NEXT_PUBLIC_FIREBASE_MESSAGING_SENDER_ID`
- `NEXT_PUBLIC_FIREBASE_APP_ID`
- `NEXT_PUBLIC_DEFAULT_BUSINESS_ID`
- `FIREBASE_ADMIN_PROJECT_ID`
- `FIREBASE_ADMIN_CLIENT_EMAIL`
- `FIREBASE_ADMIN_PRIVATE_KEY`

Opcional para crear o vincular usuario inicial:

- `ADMIN_SEED_EMAIL`
- `ADMIN_SEED_PASSWORD`

## Documentos utiles

Solo se mantienen dos guias principales:

- [docs/01-guia-comercial.md](docs/01-guia-comercial.md)
- [docs/02-guia-adaptacion-cliente.md](docs/02-guia-adaptacion-cliente.md)
- [docs/03-cliente-qrtech.md](docs/03-cliente-qrtech.md)

## Datos que necesito para armar el primer cliente real

- Dominio exacto.
- Nombre comercial.
- Rubro.
- WhatsApp visible.
- Direccion.
- Link de Google Maps.
- Iframe o src de mapa embebido.
- Instagram, Facebook, TikTok o web si aplica.
- Logo o decision de usar iniciales.
- Imagen principal.
- Dos imagenes secundarias.
- Color principal y color secundario.
- Servicios con precio y duracion.
- Personal/profesionales.
- Horarios semanales.
- Dias no laborables conocidos.
- Email del dueno para login.
