# Procedimiento para copiar la plantilla y adaptar un cliente

Esta guia explica como trabajar con TuAgendaWeb cuando queres llevar una copia en pendrive, adaptar el negocio de un cliente y no pisar la demo de QRtech.

## Idea principal

QRtech debe quedar como demo comercial. Para cada cliente se trabaja en una copia separada del proyecto.

No copies a mano la carpeta completa con todo adentro, porque podrias llevar archivos pesados o peligrosos:

- `node_modules`: pesa mucho y se reinstala.
- `.next`: es build temporal.
- `.vercel`: vincula el proyecto a Vercel. Si lo copias, podes desplegar por error encima de QRtech.
- `.env.local`: contiene claves privadas. No debe quedar en la computadora del cliente.

Usa el comando de copia limpia:

```bash
npm run prepare:client-copy -- E:\tuagendaweb-cliente-estetica
```

Cambia `E:\tuagendaweb-cliente-estetica` por la ruta real del pendrive.

## Que hago desde mi PC antes de ir al cliente

Recomendado si vas a trabajar presencial:

1. Actualizar la plantilla base en tu PC.
2. Ejecutar:

```bash
npm run predeploy
```

3. Crear una copia limpia al pendrive:

```bash
npm run prepare:client-copy -- E:\tuagendaweb-cliente
```

4. Llevar en el pendrive la carpeta limpia.
5. Llevar aparte los datos del cliente en una nota o documento:
   - Nombre del negocio.
   - Rubro.
   - WhatsApp.
   - Direccion.
   - Link y iframe de Google Maps.
   - Redes.
   - Logo.
   - Imagenes.
   - Servicios, precios y duracion.
   - Profesionales.
   - Horarios.
   - Email del dueno.

Lo ideal es hacer la configuracion sensible desde tu PC o desde una notebook propia. Si usas la computadora del cliente, no dejes claves ni sesiones abiertas.

## Si voy con pendrive a la computadora del cliente

En la computadora del cliente:

1. Instalar Node.js LTS si no esta instalado.
2. Copiar la carpeta del pendrive a:

```txt
C:\proyectos\nombre-del-cliente
```

3. Abrir PowerShell dentro de esa carpeta.
4. Instalar dependencias:

```bash
npm install
```

5. Crear `.env.local` a partir de `.env.example`.
6. Completar las variables de Firebase.
7. Cambiar:

```txt
NEXT_PUBLIC_DEFAULT_BUSINESS_ID="nombre-del-cliente"
```

El id debe ser corto, sin espacios, por ejemplo:

```txt
estetica-luna
centro-bella-piel
consultorio-rojas
```

8. Crear el negocio inicial en Firebase:

```bash
npm run seed:client -- --id=estetica-luna --name="Estetica Luna" --preset=estetica
```

Ese comando primero corre en modo prueba y no escribe. Si lo que muestra esta bien:

```bash
npm run seed:client -- --id=estetica-luna --name="Estetica Luna" --preset=estetica --apply
```

9. Levantar la web local:

```bash
npm run dev
```

10. Abrir:

```txt
http://localhost:3000
http://localhost:3000/reservar
http://localhost:3000/login
```

11. Entrar al admin y completar:
   - Menu e identidad.
   - Seccion 1 / Hero.
   - Seccion 2 / Servicios.
   - Seccion 3 / Beneficios con imagen.
   - Seccion 4 / Paquetes y Seccion 5 / Imagen.
   - Seccion 6 / CTA y Seccion 7 / Contacto.
   - Footer / Cierre negro.
   - Pagina y reglas de reserva.
   - Servicios.
   - Personal.
   - Horarios.

12. Al terminar, borrar de la computadora del cliente:

```txt
.env.local
.vercel
```

Si iniciaste sesion en Vercel, Firebase o Google, cerrar sesion tambien.

## Como adaptar el contenido para una estetica

En `/admin/configuracion`, dentro de `Seccion 6 / CTA y Seccion 7 / Contacto`, usa el boton:

```txt
Preset estetica
```

Eso carga textos base de estetica y bienestar. Despues ajustar manualmente:

- Nombre real.
- Colores.
- Logo.
- Imagen principal.
- Imagenes de seccion 3, 5 y 7.
- Tratamientos.
- Beneficios reales.
- WhatsApp.
- Direccion.
- Mapa grande del footer.
- Titulo SEO.
- Descripcion SEO.

Guardar la configuracion y recargar la home.

## Como desplegar sin pisar QRtech

Muy importante: no uses la carpeta que tenga `.vercel` copiado desde QRtech.

Para un cliente nuevo:

1. En la copia del cliente, verificar que no exista `.vercel`.
2. Ejecutar:

```bash
npm run predeploy
```

3. Vincular a un proyecto nuevo de Vercel:

```bash
npx vercel link
```

Elegir crear proyecto nuevo o seleccionar el proyecto correcto del cliente.

4. Cargar variables de entorno en Vercel para ese proyecto.
5. Desplegar:

```bash
npx vercel deploy --prod
```

6. Agregar dominio del cliente en Vercel.
7. Configurar DNS.
8. Agregar el dominio en Firebase Authentication como autorizado.

Si en una copia aparece `.vercel` y no estas seguro a que proyecto apunta, no despliegues. Borra `.vercel` y volve a vincular con `npx vercel link`.

## Puedo hacerlo todo desde mi casa?

Si. De hecho es lo mas recomendable.

Flujo remoto:

1. El cliente te manda datos, logo, imagenes y servicios por WhatsApp o formulario.
2. Vos creas la copia en tu PC.
3. Configuras `.env.local` con el id del cliente.
4. Corres `seed:client`.
5. Personalizas desde el admin.
6. Haces una reserva de prueba.
7. Desplegas en Vercel.
8. Conectas dominio.
9. Le mandas al cliente:
   - Link de la web.
   - Link de reserva.
   - Link de login.
   - Usuario y contrasena temporal.

No hace falta reunirte presencialmente salvo para cargar fotos, capacitarlo o cerrar la venta.

## Que queda configurado al copiar el proyecto

La carpeta del proyecto trae el codigo, el panel, la landing, la reserva y los scripts.

Lo que no queda automaticamente listo para otro negocio:

- Textos reales del cliente.
- Logo e imagenes.
- Servicios, precios y duraciones.
- Personal.
- Horarios.
- Dominio.
- Variables de entorno.
- Cuenta de acceso del cliente.

Eso se configura por cliente. La plantilla esta preparada para hacerlo rapido sin tocar codigo.

## Checklist antes de entregar

- Home carga con datos correctos.
- La landing mantiene menu, 7 secciones y footer.
- Secciones 1, 3, 5 y 7 tienen imagen.
- Footer negro con datos, redes y mapa grande.
- `/reservar` no muestra boton Panel.
- Favicon y titulo de pestana son del negocio.
- Logo se ve en menu y footer.
- Servicios reales cargados.
- Personal real cargado.
- Horarios reales cargados.
- Reserva desde celular funciona.
- El mismo horario no se puede duplicar.
- El turno aparece en admin.
- El cliente puede entrar a `/login`.
- No hay errores visibles en consola.
