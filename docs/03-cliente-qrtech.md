# Cliente real de prueba: QRtech

## Datos cargados

- Dominio principal: `www.qrtech.com.ar`
- Dominio raiz: `qrtech.com.ar`
- Nombre comercial: `QRtech`
- Rubro: Barberia
- WhatsApp: `3814497092`
- Direccion: `Mariano Moreno 354, PB "A"`
- Instagram: `matias.iq`
- Facebook: `Matias Ivan`
- Logo: iniciales `QR`
- Imagenes: carpeta `public/negocios/miq-barbero-shop`
- Color principal: bordo `#5b1f2a`
- Color secundario: beige `#e8dcc4`
- Email dueno: `miq.matias.quinteros@gmail.com`

## Estado Vercel

Proyecto Vercel:

```txt
turnero-mvp
```

URL activa mientras propaga el dominio:

```txt
https://turnero-mvp.vercel.app
```

Dominios agregados al proyecto:

```txt
www.qrtech.com.ar
qrtech.com.ar
```

## DNS pendiente en Cloudflare

En Cloudflare, DNS del dominio `qrtech.com.ar`, crear o corregir:

```txt
Tipo: A
Nombre: @
Contenido: 76.76.21.21
Proxy: DNS only
```

```txt
Tipo: A
Nombre: www
Contenido: 76.76.21.21
Proxy: DNS only
```

Cuando Vercel confirme el dominio, se puede activar proxy si se desea, pero para la primera prueba conviene dejar `DNS only`.

## Firebase Authentication pendiente

Agregar estos dominios en Firebase Authentication, Authorized domains:

```txt
qrtech.com.ar
www.qrtech.com.ar
turnero-mvp.vercel.app
```

## Prueba final

1. Abrir `https://www.qrtech.com.ar`.
2. Abrir `https://www.qrtech.com.ar/reservar`.
3. Entrar a `https://www.qrtech.com.ar/login`.
4. Crear servicios reales desde `/admin/servicios`.
5. Crear personal real desde `/admin/personal`.
6. Cargar horarios reales desde `/admin/configuracion`.
7. Hacer una reserva desde celular.
8. Confirmar que aparece en `/admin/turnos`.
9. Confirmar que aparece en `/admin/clientes`.
10. Probar que el mismo horario no se duplique.
