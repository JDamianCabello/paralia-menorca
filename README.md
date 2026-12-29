# Paralia, nueva web (demo)

- `docs/`: la web lista para GitHub Pages. Se genera sola, no la edites a mano.
- `fuente/`: textos, carta, estilos y código.

## Cambiar algo

1. Edita `fuente/datos/carta.json` (platos, precios, alérgenos), `textos.json` (seis idiomas) o `config.json`.
2. Ejecuta `node fuente/build.mjs` (Node 18 o superior, sin instalar nada).
3. Sube los cambios.

## config.json

- `publicada`: con `false` hay avisos de demo y Google no la indexa. Ponlo en `true` solo con todo validado.
- `dominio`: dirección final, sin barra al final. La usan Google y la vista previa de WhatsApp.
- `reservas.canal`: `demo`, `whatsapp` o `correo`. Para WhatsApp, rellena `whatsapp` con prefijo (34...).
- `reservas.comida`: los dos turnos, con sus horas y el máximo de mesas de cada turno (`null` es sin límite). `reservas.cena`: primera y última hora, cada cuántos minutos y máximo de mesas por hora. Una reserva cuenta como una mesa. En la web publicada las mesas no se descuentan solas: hace falta un servidor.
- `reservas.grupoDesde`: a partir de cuántas personas la web pide llamar.

## Antes de publicar en el dominio real

- [ ] El restaurante valida precios, alérgenos, horario y temporada.
- [ ] Resolver los platos con `porConfirmar` en `carta.json`: hamburguesa vegana, bacalao frito y Tiki Paralia.
- [ ] Confirmar los derechos de las fotos de Menorcatour.com.
- [ ] Decidir el canal de reservas.
- [ ] Añadir aviso legal y política de privacidad.
- [ ] Copiar de la web antigua los PDF de `carta/` y `politica-de-cookies.html`, para no romper enlaces.
- [ ] Revisar las traducciones con nativos.

## Panel y tarjetas

- `/panel/`: muestra para enseñar al restaurante. Guarda todo en el dispositivo de quien lo abre y no se genera con `publicada: true`. Uno de verdad necesita servidor y contraseña.
- `fuente/js/agua.js`: ondas de agua en la foto de portada (WebGL). Se carga al final y solo en la portada. Sin WebGL, con ahorro de datos o con «reducir movimiento», queda la foto normal. Para quitarlo, borra en `main.js` la línea que lo carga.
- `/mesa/`: tarjetas con QR para imprimir. El QR usa `dominio`: vuelve a imprimirlas si cambia.

## Reseñas

`fuente/datos/resenas.json`: fragmentos cortos de reseñas reales, con autor, fecha y enlace. No se inventan ni se traducen. El restaurante las cambia desde el panel, en «Reseñas de clientes».

## Uso con una mano en el móvil

- La barra fija de abajo lleva Carta, Cómo llegar, Llamar y Reservar. Al poner un número en `reservas.whatsapp` de `config.json`, «Llamar» pasa a ser «WhatsApp» en los seis idiomas.
- Botones de 44 × 44 px o más y 8 px entre los que van sueltos.
- Si el panel definitivo pide un código por SMS, el campo debe llevar `autocomplete="one-time-code" inputmode="numeric"`.

## Fichas de los platos y filtro de alérgenos

- `fuente/datos/fichas.json`: descripción en seis idiomas, ilustración y `porConfirmar` (alérgenos que la receta habitual podría llevar y la carta no indica).
- **Las descripciones son inventadas.** Solo salen en la demo. Al publicar desaparecen, salvo las que lleven `"validada": true`.
- `foto` en `carta.json` pone la foto del plato. Con `"fotoOrientativa": true` se avisa en la ficha y no sale al publicar. Sin foto, sale la ilustración de `iconos.mjs`.
- El filtro quita los platos que llevan el alérgeno, los que pueden llevarlo, los que tienen trazas y los que no indican nada. La selección no se guarda en el móvil del cliente.
- **Antes de publicar, cocina tiene que revisar los alérgenos de todos los platos.** Al confirmar uno, pásalo de `porConfirmar` a `alergenos` o bórralo.
