# Checklist de implementacion para un cliente nuevo

Usa esta guia para configurar un negocio desde cero sin tocar codigo.

## 1. Preparar el negocio

1. Confirmar nombre comercial, rubro, telefono de WhatsApp y direccion principal.
2. Conseguir logo en SVG, PNG o JPG.
3. Conseguir 4 imagenes buenas para la landing: hero, confianza, experiencia y preguntas frecuentes.
4. Definir si el negocio tiene sucursales. Si no tiene, no cargues ninguna.

## 2. Configuracion general

1. Entrar a `/admin/configuracion`.
2. Completar nombre visible, logo, favicon, titulo SEO y descripcion SEO.
3. Revisar colores principales.
4. Editar las secciones de la landing en orden: menu, seccion 1 a 7 y footer.
5. Guardar y revisar la home publica.

## 3. Sucursales

1. Entrar a `/admin/sucursales`.
2. Cargar cada sucursal con nombre claro y direccion real.
3. Si el negocio no tiene sucursales, dejar esta pantalla vacia.

## 4. Servicios

1. Entrar a `/admin/servicios`.
2. Cargar nombre comercial, duracion y precio.
3. Dejar activos solo los servicios que se puedan reservar online.
4. Revisar el orden de aparicion.

## 5. Personal

1. Entrar a `/admin/personal`.
2. Cargar cada profesional.
3. Si hay sucursales, asignar cada profesional solo a las sucursales donde atiende.
4. Si no hay sucursales, el profesional queda disponible sin seleccion de ubicacion.

## 6. Horarios

1. Entrar a `/admin/configuracion`.
2. Configurar horarios semanales.
3. Revisar intervalo, anticipacion minima y dias maximos disponibles.

## 7. Prueba obligatoria

1. Abrir `/reservar` desde celular.
2. Elegir servicio, sucursal si corresponde, profesional, dia y horario.
3. Confirmar una reserva de prueba.
4. Verificar que aparezca en `/admin/turnos`.
5. Intentar reservar el mismo horario otra vez y confirmar que ya no este disponible.
6. Borrar o cancelar la reserva de prueba si el negocio ya va a salir en produccion.

## 8. Antes de publicar

1. Revisar home en celular y escritorio.
2. Revisar que el favicon y titulo de pestana sean del negocio.
3. Revisar WhatsApp, redes, direccion y mapa.
4. Confirmar que no haya datos temporales ni textos de prueba.
5. Confirmar que no haya servicios, personal o sucursales mal asignados.
