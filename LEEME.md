# INZALO, diseña tu traje

Abre `index.html` en el navegador (necesita internet para la vista 3D y el análisis de la foto).

- `js/catalogo.js`: telas, colores, zapatos, ocasiones y consejos. Aquí se adapta al catálogo de la empresa.
- `js/vista3d.js`: modelo 3D, telas y medidas.
- `js/cabello3d.js`: peinados y barba. `js/oreja3d.js`: orejas. `js/frente3d.js`: solapas, botones, chaleco y corbata. `js/zapato3d.js`: zapatos.
- `js/rostro.js`: recorta la cabeza de la foto (pelo, cara y barba) y la moldea en 3D y en el dibujo, dentro del navegador.
- `js/boceto3d.js`: vista Boceto. Convierte el modelo 3D en un figurín a lápiz y acuarela (papel, aguada, trama y líneas están en `DIBUJO`).
- `js/detalles.js`: iniciales, frase del forro, bolsillos, ojal, costuras, ruedo y gafas. Las opciones están al principio.
- `js/salones3d.js`: los lugares (arcos, molduras, listones, ventanal, estuco). Se dibujan en la tarjeta gráfica, sin fotos. Colores, piso y luz de cada uno están en `TIPO`.
- `js/aire3d.js`: reflejo en el piso, pétalos y telón del estudio.
- `js/partes.js`: cada pedazo del traje que se puede tocar (`PARTES`): nombre, acercamiento, punto sobre el cuerpo y lado del letrero. Sus opciones están en `PEDAZO`, en `js/app.js`.
- `js/figura.js`: dibujos pequeños de las tarjetas. También reemplaza al boceto si el equipo no puede abrir el 3D.
- `js/cabeza3d.js`: ajusta la cabeza 3D a la foto de frente y, si hay, a las de los lados (dos de medio giro y dos de perfil). De los perfiles completos lee la línea de frente, nariz, boca y mentón. `TOPE` y `TOPE_LINEA` son el desajuste máximo (cm) para aceptar una foto de lado; si pasa, se deja por fuera.
- Fondos, contexturas, poses y caras del modelo: nombres en `js/catalogo.js` (`hora`, `fondo`, `FONDO_OCASION`, `CONTEXTURAS`, `pose`, `rostro`).

- Las poses apartan los brazos según las medidas (`sumarPose` en `js/vista3d.js`). `LEJOS` en `js/cabeza3d.js` es la distancia en cm a la que se toma la foto de frente: sirve para quitar la deformación de selfie.
- `planchar` y `pechoLiso`, en `js/vista3d.js`, dan la caída del pantalón y suben su pretina hasta la correa.

## Archivos de `modelos/` y sus licencias

- `caballero.js`, `dama.js`, `h2.js`, `h3.js`, `h5.js`, `h11.js`, `poses.js`: Microsoft Rocketbox, licencia MIT (`LICENCIA.txt`).
- `cabeza.js`: Google GNM Head 3.0, licencia Apache 2.0 (`LICENCIA-CABEZA.txt`).
- `tela-*.js`: telas escaneadas de Poly Haven, dominio público CC0. Cuánto se nota cada tejido se ajusta en `TEJIDO`, en `js/vista3d.js`.

## Telas propias, caras de clientes y más modelos

- **Telas de la empresa** (`js/telas.js`, pestaña Mi sastrería): se sube la foto de una tela, la app le quita la sombra, busca cada cuánto se repite el dibujo y arma una muestra sin cortes. Se ajusta nombre, referencia, centímetros que salen en la foto, giro y tono. Se guardan en el navegador (`disenador-telas-v1`).
- **Caras de clientes** (pestaña Persona): cada cara armada con fotos queda en el equipo (IndexedDB `disenador-caras`) y se puede volver a usar o borrar.
- **Modelos 6 a 12**: salen de mezclar los cinco modelos originales (`MEZCLAS` en `js/catalogo.js`). `modelos/caritas.js` tiene las miniaturas.
- **Pelo de la foto**: con fotos de lado se mide qué tan rapados van los lados; con la de frente, dónde nace el pelo y qué tan alto es. Se puede corregir en "Lados del pelo".

## Lectura de fotos, accesibilidad y animaciones

- **Lectura de fotos** (`js/rostro.js`): `leerFrente` busca la cara aunque la foto venga acostada o de cabeza, la endereza y mide los puntos varias veces. `emparejarLuz` corrige fotos oscuras o amarillas guiándose por toda la foto, no por la piel. `revisar` da los consejos que salen en la pestaña Persona (borrosa, girada, con sombra, con lentes).
- **Modelos**: tono, pelo y barba de cada uno en `TONO_ROSTRO`; rasgos en `RASGOS` (los dos en `js/catalogo.js`).
- **Ajustes** (botón arriba): tamaño y tipo de letra, botones grandes, colores, contraste, voz y animaciones. Se guardan en el navegador (`disenador-lectura`, `disenador-quieto`).
- **Teclado**: flechas entre pestañas; con el modelo elegido, flechas giran e inclinan, más y menos acercan, Inicio vuelve al frente. Alt + Mayús + flechas cambia de paso; Ctrl + S guarda; Ctrl + Z deshace.
- **Parpadeo**: `uPar` y `uOjo` en `js/vista3d.js`. Con "Modelo quieto" no parpadea ni respira.

## Recorrido guiado, sugerencias y catálogo de la empresa

- **Pestañas**: El traje, Persona, Ocasión y Pedido (`TABS` en `js/app.js`), más Guardados y Mi sastrería. Cambiar la ocasión cambia el lugar y las sugerencias, pero no toca el traje hecho.
- **Trajes sugeridos** (`js/sugerencias.js`): `TIPOS` son los trajes, `COLORES` el color por tono de piel y gusto, y `CUERPO` lo que le va a cada contextura. Si la empresa tiene una tela de color parecido, la propone primero. `metros` calcula la tela; es una guía.
- **Mi sastrería** (`js/botones.js` y `js/telas.js`): telas, botones, precios y datos de la empresa. Se guardan en el navegador (`disenador-telas-v1`, `disenador-taller-v1`) y se pueden pasar a otro equipo con "Guardar catálogo" y "Abrir catálogo".
- **Personas** (`modelos/persona-p1.js` a `persona-p12.js`): caras hechas con inteligencia artificial, de SFHQ-T2I (David Beniaguev, licencia MIT). No son personas reales. Nombres en `CAT.persona`, en `js/catalogo.js`.
- **Equipos lentos**: `cuidar`, en `js/vista3d.js`, baja la nitidez solo mientras algo se mueve y la devuelve al quedar quieto. `transitar` mezcla las formas del cuerpo sin recalcularlas, y `adelantar` arma las prendas sueltas en un rato libre.
- **Cuentas pesadas**: `js/tintas.js` pinta la tela y la noche en un hilo aparte (si el navegador no deja, lo hace la página por tandas). Los fondos ya armados se guardan en `cuartos` y se preparan al acercar el mouse. `encajar` baja la nitidez sin cambiar el tamaño del lienzo: cambiarlo congela la imagen. Las solapas, la camisa y el chaleco (`js/frente3d.js`) y la apertura de los fondos también se calculan ahí. Lo que no puede ir aparte (cara, pelo, zapatos) se reparte con `Tintas.turno()`.

## El traje por capas y por dentro

- **Capas** (botones sobre el modelo: Completo, Interior, Chaleco, Camisa, Por capas): `d.saco` guarda la que se está viendo. `separar`, en `js/vista3d.js`, saca el saco y el chaleco del cuerpo y los abre; `DONDE` dice a dónde va cada prenda.
- **Interior** (`js/prendas3d.js`): `baldosa` dibuja los estampados del forro, `pintarDentro` el vivo, los bolsillos, la etiqueta y los bordados. Las opciones están al comienzo del archivo.
- **Saco abierto puesto** (`js/prendas3d.js`): `contorno` mide el cuerpo y `vestir` deja caer cada frente del saco sobre él sin atravesarlo. Chalecos: tipos, bolsillos, borde y espalda en `js/frente3d.js` y `CAT` de `js/catalogo.js`.
- **Cuello abierto** (`js/vista3d.js`, `cuelloAbierto`): la camisa se abre en V con piel y puntas de cuello en 3D.
- **Cámara guiada** (`js/camara.js`): toma sola la foto de frente y de lado cuando la cara está bien puesta. La lectura usa MediaPipe FaceLandmarker y los poros salen de la propia mejilla de la foto.
- **Camisa**: `pechoLiso`, en `js/vista3d.js`, quita el relieve de la solapa; la pechera y el cinturón se dibujan en `js/frente3d.js` (modo `camisa`).

## Sitio web

- Está en GitHub Pages: https://jeisonlondono35-cloud.github.io/disenador-de-trajes/ (repositorio `disenador-de-trajes`, rama `main`). Al subir un cambio a `main`, el sitio se actualiza en uno o dos minutos.

## Las diapositivas (lo primero que se ve)

- Explican tipos de traje, piezas, chalecos, pantalones, solapas, botones, cuello y zapatos. Los trajes están en `EXPO` y los demás capítulos en `DIAPOS`, al final de `js/catalogo.js`.
- Cada opción tiene su foto en `img/<capítulo>-<clave>.webp`, sacada del mismo modelo 3D; `img/minis.webp` junta las miniaturas. Si cambias cómo es una prenda, hay que volver a sacar su foto.
- Los colores de la marca están al principio de `css/estilos.css`. El emblema de `index.html` se redibujó a partir de una imagen: conviene cambiarlo por el archivo original del logo.
