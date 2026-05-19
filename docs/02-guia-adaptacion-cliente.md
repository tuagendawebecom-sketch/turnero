# Guia de implementacion para vender y entregar un cliente

Esta guia sirve para vos o para un vendedor/implementador. La idea es poder vender, preparar y entregar una web con turnero sin improvisar y sin escribir codigo en la computadora del cliente.

## Resumen de la ruta correcta

El orden recomendado es:

```txt
Cobrar -> pedir datos -> comprar dominio -> preparar proyecto -> configurar Firebase/Vercel/DNS -> crear cuenta del cliente -> personalizar desde admin -> probar -> entregar -> seguimiento
```

No conviene empezar por Cloudflare o Vercel antes de tener el pago y los datos minimos. Tampoco conviene configurar todo en vivo frente al cliente si todavia faltan textos, servicios o imagenes.

## 1. Venta y cobro

Primero se vende el producto base:

- Web propia con dominio.
- Landing personalizada.
- Pagina de reserva online.
- Panel administrativo.
- Carga inicial de datos del negocio.
- Prueba final desde celular.

El dominio puede cobrarse aparte como gestion:

```txt
Gestion de dominio: +$10.000
```

Recomendacion: si es posible, comprar o registrar el dominio a nombre del cliente, aunque lo gestiones vos. Eso genera confianza. Si lo compras vos primero, dejalo claro: despues se puede transferir.

## 2. Datos que se piden al cliente

Antes de configurar, pedir:

- Nombre comercial.
- Rubro.
- Dominio deseado.
- WhatsApp visible.
- Direccion.
- Link de Google Maps.
- Redes sociales.
- Logo o decision de usar iniciales.
- Imagen principal.
- Dos imagenes secundarias.
- Color principal.
- Color secundario.
- Servicios con precio y duracion.
- Personal/profesionales.
- Horarios semanales.
- Email del dueno para entrar al panel.

Si el cliente no tiene todo, se puede avanzar con datos provisorios, pero hay que anotarlo como pendiente.

## 3. Compra y preparacion del dominio

1. Comprar el dominio.
2. Agregar el dominio a Cloudflare.
3. Si el dominio fue comprado en NIC.ar, cambiar nameservers hacia Cloudflare.
4. Esperar que Cloudflare quede activo.

En esta etapa todavia no hace falta que la web funcione. Solo se esta preparando el dominio.

## 4. Preparar archivos del cliente

Dentro del proyecto, crear una carpeta:

```txt
public/negocios/nombre-del-cliente
```

Guardar ahi:

```txt
logo.png
hero.jpg
galeria-1.jpg
galeria-2.jpg
```

En el admin se usan rutas asi:

```txt
/negocios/nombre-del-cliente/logo.png
/negocios/nombre-del-cliente/hero.jpg
/negocios/nombre-del-cliente/galeria-1.jpg
/negocios/nombre-del-cliente/galeria-2.jpg
```

No usar links de Pinterest, Instagram o webs externas si se puede evitar. Muchas veces bloquean la imagen y despues la landing queda rota.

## 5. Preparar Firebase

Firebase guarda usuarios, datos del negocio, reservas, servicios, personal, gastos y configuracion.

Para un cliente nuevo hay dos opciones:

### Opcion simple

Usar el mismo proyecto Firebase mientras estas validando el producto.

Ventaja:

- Mas rapido.
- Menos configuracion.
- Ideal para tus primeros clientes o demos.

Riesgo:

- Los clientes viven en el mismo proyecto, por lo que hay que cuidar bien los IDs y permisos.

### Opcion mas profesional

Crear un proyecto Firebase por cliente.

Ventaja:

- Cada cliente queda aislado.
- Mas ordenado para escalar.

Riesgo:

- Tarda mas.
- Hay mas variables y configuraciones por cliente.

Para la etapa actual, usar la opcion simple es suficiente.

## 6. Crear o preparar el negocio

En `.env.local`, definir:

```txt
NEXT_PUBLIC_DEFAULT_BUSINESS_ID="nombre-del-cliente"
```

Ese valor debe coincidir con el documento:

```txt
negocios/nombre-del-cliente
```

Luego correr:

```bash
npm run seed:business
```

Ese comando revisa que se va a crear.

Si esta todo bien:

```bash
npm run seed:business -- --apply
```

El seed crea o completa:

- Documento del negocio.
- Configuracion general.
- Servicios iniciales.
- Personal inicial.
- Usuario administrador si se configuro.

## 7. Crear cuenta y contrasena del cliente

La cuenta del cliente se crea en Firebase Authentication.

### Forma manual

1. Entrar a Firebase Console.
2. Ir a Authentication.
3. Ir a Users.
4. Crear usuario con el email del cliente.
5. Definir una contrasena temporal.
6. Copiar el UID del usuario.
7. Ir a Firestore.
8. Crear documento:

```txt
businessUsers/{uid}
```

Con estos campos:

```txt
email: email-del-cliente
negocioId: nombre-del-cliente
role: owner
isActive: true
```

Despues el cliente puede entrar a:

```txt
https://dominio.com/login
```

Recomendacion: darle una contrasena temporal y pedirle que la cambie con recuperacion de contrasena.

### Forma recomendada a futuro

Crear una pantalla interna o comando "Crear cliente" que haga todo esto automaticamente. Esto conviene construirlo cuando ya tengas 2 o 3 ventas.

## 8. Configurar Vercel

Vercel publica la web.

1. Entrar a Vercel.
2. Abrir el proyecto.
3. Ir a Settings.
4. Ir a Domains.
5. Agregar:

```txt
dominio.com
www.dominio.com
```

6. Cargar variables de entorno si es un proyecto nuevo.
7. Hacer deploy.

Comando:

```bash
npm run predeploy
npx vercel deploy --prod --yes
```

## 9. Configurar DNS en Cloudflare

En Cloudflare, entrar al dominio y luego a DNS.

Crear o corregir:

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

Para la primera prueba, usar `DNS only`. Cuando todo funcione, se puede evaluar activar proxy.

## 10. Autorizar dominio en Firebase

Para que el login funcione en dominio propio:

1. Entrar a Firebase Console.
2. Ir a Authentication.
3. Ir a Settings.
4. Ir a Authorized domains.
5. Agregar:

```txt
dominio.com
www.dominio.com
turnero-mvp.vercel.app
```

Sin esto, el login puede fallar aunque la web cargue.

## 11. Configurar el negocio desde admin

Entrar a:

```txt
https://dominio.com/login
```

Luego completar:

Entrar a:

```txt
/admin/configuracion
```

- Menu e identidad.
- Seccion 1 / Hero.
- Seccion 2 / Servicios.
- Seccion 3 / Beneficios con imagen.
- Seccion 4 / Paquetes y Seccion 5 / Imagen.
- Seccion 6 / CTA y Seccion 7 / Contacto.
- Footer / Cierre negro.
- Pagina y reglas de reserva.
- Horarios.
- Servicios.
- Personal.

La idea es que el negocio quede editable desde el panel, no desde codigo.

## 12. Prueba final obligatoria

Probar desde celular:

1. Abrir landing.
2. Tocar boton de reservar.
3. Elegir servicio.
4. Elegir profesional si aplica.
5. Elegir dia y horario.
6. Cargar nombre y telefono.
7. Confirmar reserva.
8. Revisar que aparezca en admin.
9. Revisar que aparezca en clientes.
10. Intentar reservar el mismo horario otra vez.
11. Probar WhatsApp.
12. Probar mapa.
13. Probar redes.

Si algo falla, no se entrega todavia.

## 13. Entrega al cliente

Cuando todo esta probado, entregar:

- Dominio final.
- Link directo de reserva.
- Email de acceso.
- Explicacion breve de como entrar al panel.
- Que puede editar.
- Que debe pedirte a vos si quiere cambios mas grandes.

Mensaje sugerido:

```txt
Tu web ya quedo activa. Podes entrar al panel desde /login para ver turnos, clientes, servicios, personal, gastos y configuracion. Ya hicimos una reserva de prueba y verificamos que el sistema bloquea horarios ocupados.
```

## 14. Despues de entregar

A los 7 dias escribirle:

```txt
Hola, queria revisar si los clientes estan pudiendo reservar bien y si queres que ajustemos textos, servicios u horarios.
```

Ese seguimiento sirve para:

- Mejorar la experiencia.
- Detectar errores reales.
- Vender mejoras.

## 15. Mejoras futuras

No mostrar una pagina de "proximamente". Las mejoras se venden por WhatsApp, Instagram, tu web o Meta Ads.

Ejemplos:

- Reportes.
- Reportes avanzados.
- Recordatorios.
- Senas.
- Pagos.
- Automatizaciones.
- Campanas para clientes.

Si compra una mejora, se aplica sobre la misma web ya entregada.
