# ENTREGABLE SPRINT 4: PRODUCTO MÍNIMO VIABLE (MVP) FINAL
**PRUEBAS FUNCIONALES, USABILIDAD, CORRECCIÓN DE ERRORES, DESPLIEGUE Y MANUAL**
**PLATAFORMA DE RECICLAJE COMUNITARIO – ECOCOMMUNITY**

- **PRESENTADO POR (APRENDIZ):** PAULA VALENTINA VARGAS ANDRADE
- **INSTRUCTOR:** JAVIER HUMBERTO PINTO
- **FICHA:** 3413988
- **INSTITUCIÓN:** CENTRO DE LA INDUSTRIA, LA EMPRESA Y LOS SERVICIOS – SENA
- **FECHA:** Diciembre de 2026

---

## 1. Resumen General del Sprint 4 – MVP Funcionando

Con este Sprint 4 cerramos la etapa de construcción y validación de **EcoCommunity** como Producto Mínimo Viable (MVP) funcionando. En las entregas anteriores se levantó la base de datos en MySQL, la API REST en Python/Flask y las interfaces en React; ahora nos concentramos en probar cada pantalla y endpoint como un usuario real, ajustar detalles visuales pensando en personas con dificultades de visión, corregir los errores que salieron en el camino, dejar el proyecto desplegado en un servidor accesible por internet y documentar cómo se usa.

El resultado es una plataforma operativa donde un ciudadano puede ver el impacto en portada, iniciar sesión o crear cuenta, escanear envases con IA o código de barras, validar su entrega por GPS y código QR a menos de 20 metros, recibir su comprobante y canjear Ecocoins, mientras recolectores, centros de acopio, marcas aliadas y administradores gestionan todo el ciclo desde sus propios portales conectados a MySQL.

| Entregable del Sprint 4 | Estado | Evidencia concreta en el proyecto |
| :--- | :--- | :--- |
| **1. Pruebas funcionales** | Completado (18/18 API + 12/12 Web) | Suite automatizada en `tests/test_python_mysql.py` (18 casos verificados contra Flask y MySQL) más matriz de 12 pruebas funcionales ejecutadas sobre la interfaz web. |
| **2. Pruebas de usabilidad** | Completado | Evaluación práctica de navegación y accesibilidad visual que llevó a crear un login dividido 60/40 sin barra superior, textos y botones más grandes, foto `.webp` luminosa con filtro cálido y transición radial entre secciones. |
| **3. Corrección de errores** | Completado | Registro documentado de 8 errores reales encontrados durante las pruebas (puertos 3000/5000, acentos UTF-8, login sin clave demo, conflicto `esbuild`/`vite` en Docker, desbordes de pantalla y corte de color) y su solución verificada en GitHub. |
| **4. Despliegue en servidor** | Completado | Aplicación publicada en `https://ecocommunity.ai.studio/` y código preparado para producción en `Dockerfile`, `Procfile`, `requirements.txt` (`gunicorn`) y `app.py` en `https://github.com/vargaspaulavalentina-crypto/ECOCOMUNIDAD`. |
| **5. Documentación y manual** | Completado | Documento final del MVP en Word y Markdown con pruebas, bugs, arquitectura de despliegue y manual breve de usuario para todos los roles. |

---

## 2. Pruebas Funcionales (Backend e Interfaz Web)

Para asegurar que la plataforma no falle en ningún paso crítico, dividimos las pruebas en dos frentes: primero la verificación automática del servidor y la base de datos en MySQL, y luego el recorrido funcional completo desde el navegador sobre cada formulario, botón y portal privado.

### 2.1. Resultados de las 18 Pruebas Automatizadas del Backend (`tests/test_python_mysql.py`)

Las 18 pruebas se ejecutaron con `unittest` directamente contra `app.py` y la base de datos `ecocommunity_db` en MySQL. Todas finalizaron con estado **PASS (OK)**:

| ID | Nombre de la Prueba | Qué verifica en Flask + MySQL | Resultado |
| :--- | :--- | :--- | :--- |
| Test 01 | `test_01_db_status_connection` | `GET /api/db/status`: conexión activa a MySQL y presencia de las 8 tablas. | PASS (OK) |
| Test 02 | `test_02_puntos_limpios_geofencing` | `GET /api/puntos`: cálculo Haversine `<= 20 m` y bandera `dentro_de_geofence`. | PASS (OK) |
| Test 03 | `test_03_classify_barcode_mysql` | `GET /api/materiales` y `POST /api/ai/classify` por código de barras `7791234567890`. | PASS (OK) |
| Test 04 | `test_04_validate_and_deposit_security_and_geofence` | Rechazos HTTP `401` sin token, `403` usuario ajeno y `403` distancia `> 20 m`. | PASS (OK) |
| Test 05 | `test_05_validate_and_deposit_success_mysql` | Inserción transaccional exitosa, generación de recibo `0x...` y paso `depositado`. | PASS (OK) |
| Test 06 | `test_06_antifraud_rate_limit` | Bloqueo HTTP `429` ante entrega repetida del mismo material y punto en menos de 24 h. | PASS (OK) |
| Test 07 | `test_07_custodia_secuencial_y_permisos_roles` | Secuencia obligatoria `depositado -> recolectado -> en_acopio -> transformado` y permisos. | PASS (OK) |
| Test 08 | `test_08_esg_report` | `GET /api/esg/report`: sumatoria de kilogramos reciclados, CO2 y cadena de custodia. | PASS (OK) |
| Test 09 | `test_09_auth_register_login_me_y_crud_usuario` | Registro, login, `/api/auth/me` y consulta, edición y borrado de usuarios. | PASS (OK) |
| Test 10 | `test_10_wallet_y_redeem_seguridad_y_errores` | `GET /api/user/wallet` y `POST /api/rewards/redeem` validando 200, 400, 401, 403 y 404. | PASS (OK) |
| Test 11 | `test_11_crud_materiales_mysql` | Crear, listar, editar tarifa y eliminar materiales en `/api/materiales`. | PASS (OK) |
| Test 12 | `test_12_crud_puntos_limpios_mysql` | Crear, listar, actualizar capacidad y eliminar puntos limpios en `/api/puntos`. | PASS (OK) |
| Test 13 | `test_13_openapi_and_swagger_docs` | Disponibilidad de `/api/openapi.json` y la interfaz interactiva `/api/docs`. | PASS (OK) |
| Test 14 | `test_14_validaciones_de_entrada` | Rechazo HTTP `400` por correo inválido, clave corta, material `No reciclable` y peso `<= 0`. | PASS (OK) |
| Test 15 | `test_15_crud_recompensas_y_roles` | CRUD completo de cupones en `/api/recompensas` bloqueando `403` a ciudadanos. | PASS (OK) |
| Test 16 | `test_16_recolector_transferir_lote` | `POST /api/recolector/transferir`: descuento de tolva por QR y hash de traslado. | PASS (OK) |
| Test 17 | `test_17_acopio_emitir_manifiesto` | `POST /api/acopio/manifiesto`: pesaje en báscula y sello de manifiesto (`201`). | PASS (OK) |
| Test 18 | `test_18_auditoria_en_vivo_admin` | `GET /api/auditoria`: acceso exclusivo a admin y consulta de eventos antifraude. | PASS (OK) |

### 2.2. Matriz de Pruebas Funcionales en la Interfaz Web

| Caso | Módulo / Vista | Acción probada en pantalla | Resultado esperado y obtenido | Estado |
| :--- | :--- | :--- | :--- | :--- |
| PF-01 | Portada Pública (`HeroThreeJS` + `DashboardView`) | Abrir la web sin sesión y desplazarse debajo del planeta 3D. | Muestra el globo 3D interactivo, la transición radial y las secciones de 4 pasos, dona de transparencia y entregas recientes. | Aprobado |
| PF-02 | Registro de Usuario (`AuthModal.tsx`) | Ingresar a *¿No tienes cuenta? Regístrate*, digitar nombre, correo nuevo, contraseña y rol. | Crea la cuenta en MySQL, guarda el token JWT e ingresa directo al portal del rol elegido. | Aprobado |
| PF-03 | Inicio de Sesión y Validación | Intentar ingresar con un correo no registrado o clave incorrecta. | Muestra mensaje claro indicando si el correo no existe para ir a registro o si la contraseña no coincide. | Aprobado |
| PF-04 | Acceso Rápido 1-Clic por Rol | Pulsar cada botón rápido (Ciudadano, Recolector, Centro Acopio, Marca ESG, Admin). | Autentica la cuenta real en Flask/MySQL y abre el portal privado correspondiente. | Aprobado |
| PF-05 | Escáner IA y Código de Barras (`ScannerView.tsx`) | Consultar código `7791234567890`, subir foto o probar bolsa metalizada (`No reciclable`). | Identifica el material, calcula Ecocoins/CO2 y bloquea el depósito si es `No reciclable`. | Aprobado |
| PF-06 | Mapa y Geofencing (`MapView.tsx`) | Probar simulador GPS a 180 m (lejos) y a 10 m (cerca) + código QR correcto. | A 180 m bloquea el botón de entrega; a 10 m con QR válido habilita y registra en MySQL. | Aprobado |
| PF-07 | Recibo Digital (`DigitalReceiptModal.tsx`) | Confirmar una entrega válida en el punto limpio. | Abre certificado con código `0x...`, peso, CO2 evitado, distancia GPS y abono en billetera. | Aprobado |
| PF-08 | Billetera y Canje (`WalletView.tsx`) | Canjear un cupón con saldo suficiente e intentar canjear otro sin saldo. | Generación de voucher QR único y descuento de Ecocoins/stock; deshabilita canje si falta saldo. | Aprobado |
| PF-09 | Histórico BD en Vivo (`HistoricoModal.tsx`) | Abrir *Histórico BD* desde la barra superior y filtrar por texto o etapa. | Muestra estado conectado a MySQL, lista las 22 entregas registradas y permite ver su trazabilidad. | Aprobado |
| PF-10 | Portal Recolector (`CollectorPrivateWeb.tsx`) | Seleccionar contenedor y confirmar vaciado con QR. | Descuenta ocupación de tolva, pasa entregas a `recolectado` y emite hash de traslado. | Aprobado |
| PF-11 | Portal Centro Acopio (`DropoffCenterPrivateWeb.tsx`) | Ingresar peso en báscula digital y emitir manifiesto. | Actualiza capacidad de silos en MySQL, avanza entregas a `en_acopio` y sella el manifiesto. | Aprobado |
| PF-12 | Portales Marca ESG y Super Admin | Publicar cupón nuevo, editar tarifa por kg y revisar auditoría/Swagger. | El cupón aparece en la billetera del ciudadano, la tarifa actualiza MySQL y Swagger UI carga con JWT. | Aprobado |

---

## 3. Pruebas de Usabilidad y Accesibilidad Visual

Más allá de que el sistema funcionara técnicamente, revisamos la aplicación desde los ojos de una persona que entra por primera vez —incluyendo usuarios con problemas de vista o poca experiencia digital—. En esa revisión detectamos varios puntos que generaban cansancio visual, confusión o sensación oscura, y los fuimos ajustando paso a paso.

### 3.1. Criterios Evaluados
- **Claridad desde la primera pantalla:** Que quien visite la web entienda en segundos qué es EcoCommunity, cómo funciona en cuatro pasos y dónde iniciar sesión sin tener que buscar botones escondidos.
- **Accesibilidad para personas con problemas de vista:** Tamaño de letra legible, buen contraste entre texto y fondo, bordes definidos en cajas de texto y botones grandes fáciles de pulsar.
- **Ambiente visual agradable y ecológico:** Evitar fondos deprimentes o cortes bruscos entre negro/verde oscuro y blanco puro, cuidando una paleta coherente de sostenibilidad.
- **Aprovechamiento de pantalla sin scroll molesto:** Que los formularios de entrada quepan completos en una sola vista de computador y también se adapten en celular.

### 3.2. Hallazgos de Usabilidad y Mejoras Aplicadas

| Hallazgo detectado | Mejora aplicada en la interfaz | Respaldo (Commit) |
| :--- | :--- | :--- |
| En el login anterior sobraba la barra superior (`Navbar`) y quitaba espacio y foco al formulario. | Se ocultó `Navbar` y la barra offline en la vista de acceso para dejar una pantalla 100 % limpia. | `5ba5d11` |
| Las pestañas superiores *Iniciar Sesión / Crear Cuenta* repetían la acción del enlace inferior. | Se eliminaron las dos píldoras superiores dejando solo el botón *Volver* y el enlace claro debajo del formulario. | `21d5ff5` |
| El logo de `ecocommunity` en el login quedaba centrado mientras los títulos e inputs estaban a la izquierda. | Se alineó todo el bloque del logo a la izquierda para dar orden visual uniforme. | `01175b3` / `2d78add` |
| Los textos, casillas y botones del login se veían pequeños para personas con dificultad visual. | Se amplió la tipografía (`text-base` en inputs, `text-3xl` en título, `text-lg` en botón principal), bordes más visibles y mejor contraste. | `5ba5d11` |
| La foto de la planta recicladora tenía poca resolución (`626×417`) y un tono frío/oscuro que transmitía pesadez. | Se generó versión mejorada HD (`1376×768`) en formato `.webp` con iluminación cálida y filtro dorado suave. | `5ba5d11` |
| La división 50/50 dejaba poco protagonismo a la fotografía y la de 70/30 dejaba angosto el formulario. | Se ajustó el diseño a 60 % imagen a la izquierda y 40 % panel de acceso a la derecha. | `f4f70a8` |
| Al poner el ciclo en 4 pasos debajo del Hero 3D había un corte brusco de verde muy oscuro a blanco. | Se creó una transición radial orgánica desde el verde bosque hacia un fondo verde salvia luminoso. | `85b0920` / `3522605` / `6c3159b` |

### 3.3. Evaluación Práctica de Tareas con Usuarios

| Tarea evaluada | Pasos requeridos | Facilidad percibida | Observación de mejora lograda |
| :--- | :--- | :--- | :--- |
| Entender la propuesta de EcoCommunity y bajar por la portada | 1 desplazamiento | Muy alta | Con la transición radial y las tarjetas de 4 pasos la lectura fluye sin cortes bruscos. |
| Crear una cuenta nueva o iniciar sesión | 3 campos + 1 clic | Muy alta | Formulario despejado, inputs grandes, botón visible y guía si el correo no existe. |
| Escanear un residuo y encontrar el punto limpio más cercano | 2 clics | Alta | El botón `+ IA Visión` y el listado ordenado por distancia GPS simplifican el flujo. |
| Consultar el histórico real y los pasos de custodia | 1 clic (*Histórico BD*) | Muy alta | Buscador y filtros claros con el estado de conexión visible. |

---

## 4. Corrección de Errores (Registro Real de Bugs)

| ID | Error encontrado | Causa técnica | Solución aplicada | Commit / Estado |
| :--- | :--- | :--- | :--- | :--- |
| BUG-01 | Error *Credenciales inválidas* con usuarios nuevos o confusión con la etiqueta *Clave demo* en pantalla. | Cuentas de prueba con hash ficticio en seed inicial y exposición innecesaria de contraseña demo en el login. | Se sincronizaron hashes reales PBKDF2 en `app.py`/MySQL, se quitó la clave demo de la UI y se agregó mensaje claro cuando un correo no está registrado. | `764a48d` (Cerrado) |
| BUG-02 | En pantallas estándar aparecía scroll vertical indeseado y el logo superior no alineaba con el contenido. | Alturas mínimas rígidas, footer visible sin sesión y contenedores con distinto ancho horizontal. | Se ajustó la portada/login a altura de pantalla limpia, se ocultó el footer sin sesión y se unificó el padding del `Navbar`. | `2d78add` (Cerrado) |
| BUG-03 | Fallo `ERESOLVE` en Docker al ejecutar `npm ci` en el servidor de despliegue. | `vite@8.3.8` requería `peerOptional esbuild ^0.27/^0.28` mientras el proyecto tenía `esbuild ^0.25.0`. | Se actualizó `Dockerfile` y `Procfile` con `npm ci` / `npm install --legacy-peer-deps`. | `150b949` (Cerrado) |
| BUG-04 | Mensaje *No se pudo conectar con el servidor Python/Flask* en local aunque `app.py` estaba encendido. | El archivo `.env` tenía `PORT=3000` y `FLASK_PORT=5000`; `app.py` priorizó `PORT` (3000) y rompió el proxy de Vite y `localhost:5000`. | Se cambió `app.py` para priorizar `FLASK_PORT` sobre `PORT` (manteniendo `PORT` como respaldo automático en la nube). | `155895b` (Cerrado) |
| BUG-05 | Textos con signos de interrogación o caracteres rotos en las primeras filas del histórico (`Pl?stico`, `Cart?n`). | Registros iniciales guardados con codificación inconsistente antes de estandarizar UTF-8. | Se actualizaron las filas `101` y `102` directamente en `ecocommunity_db` con charset `utf8mb4` correcto. | Aplicado en MySQL (Cerrado) |
| BUG-06 | Imagen de login pesada/poco nítida en JPG y aspecto frío/oscuro. | Archivo original de baja resolución (`626×417 px`) sin optimización web moderna. | Se generó versión HD (`1376×768 px`), se convirtió a `.webp` y se aplicó filtro cálido luminoso. | `5ba5d11` (Cerrado) |
| BUG-07 | Contenido de 4 pasos y transparencia quedaba oculto cuando no había sesión activa. | `DashboardView` solo se mostraba después de iniciar sesión y `HeroThreeJS` quedaba aislado. | Se habilitó `DashboardView` (sin hero duplicado) debajo de `HeroThreeJS` con datos reales de entregas. | `85b0920` (Cerrado) |
| BUG-08 | Corte visual brusco de negro/verde oscuro a blanco puro debajo del Hero 3D. | Cambio directo entre el fondo oscuro del canvas 3D y tarjetas claras. | Se implementó transición radial orgánica desde `#06130c` hacia verde salvia claro `#e5f1e3`. | `6c3159b` (Cerrado) |

---

## 5. Despliegue en Servidor y Arquitectura de Producción

- **URL del Despliegue en Línea:** https://ecocommunity.ai.studio/
- **Repositorio Oficial en GitHub (ramas `dev`, `qa` y `main`):** https://github.com/vargaspaulavalentina-crypto/ECOCOMUNIDAD

### 5.1. Archivos y Configuración de Producción en el Repositorio
- **`Dockerfile` multi-etapa:** Primera etapa con Node 22 Alpine que compila el frontend React/Vite hacia `dist/`, y segunda etapa con Python 3.12 Slim que instala dependencias y ejecuta Flask con Gunicorn escuchando en el puerto asignado por el servidor.
- **`requirements.txt` y `Procfile`:** Incluyen `gunicorn>=22.0.0` con 2 workers y 4 threads para atender peticiones concurrentes en producción.
- **Compatibilidad automática en `app.py`:** Soporte para variables de entorno estándar (`MYSQL_HOST`, `MYSQL_PORT`, `MYSQL_USER`, `MYSQL_PASSWORD`, `MYSQL_DATABASE`), variantes sin guion bajo, conexión cifrada opcional `MYSQL_SSL=true` y detección automática de `PORT` / `FLASK_PORT`.
- **Script SQL listo para la nube:** `liquibase/changelog/01-initial-schema-and-seed.sql` permite inicializar las 8 tablas y datos base en cualquier servidor MySQL 8.0 sin permisos especiales de creación de esquema.

---

## 6. Manual Breve de Usuario y Operación

### 6.1. Guía Rápida para el Ciudadano
1. **Explorar la portada:** Al entrar a la plataforma verás la escena 3D del planeta, los cuatro pasos del ciclo de reciclaje, el balance de transparencia y las últimas entregas auditadas.
2. **Iniciar sesión o registrarte:** Pulsa *Iniciar Sesión*. Puedes entrar con tu correo y contraseña, crear una cuenta nueva en el enlace *¿No tienes cuenta? Regístrate* o usar los botones de acceso rápido por rol para pruebas.
3. **Escanear un residuo:** Dentro de tu portal, ve a *Escanear Residuo*. Sube una foto del envase, usa la cámara, digita un código de barras o selecciona la categoría manualmente para confirmar que sea reciclable y ver cómo limpiarlo.
4. **Validar el depósito en el mapa:** Pasa a *Puntos Limpios*, elige el contenedor más cercano (debes estar a 20 metros o menos, o probar el simulador GPS a 10 m) y valida el código QR del punto limpio.
5. **Recibir comprobante y canjear Ecocoins:** Al confirmar, se genera tu recibo digital con código `0x...` y tus Ecocoins suben de inmediato en *Billetera*. Ahí mismo puedes canjearlos por cupones y obtener tu voucher QR.

### 6.2. Guía Rápida para Roles Operativos y Consulta en Vivo
- **Recolector Urbano:** Revisa el porcentaje de llenado de cada punto limpio, lee o selecciona el código QR del contenedor vaciado y registra el traslado de lote hacia acopio.
- **Centro de Acopio:** Registra el peso en la báscula digital, asigna el silo destino y emite el manifiesto de recepción sellado.
- **Marca Aliada ESG:** Consulta el impacto recuperado para metas REP y crea, edita o retira cupones promocionales que aparecen al instante en la billetera ciudadana.
- **Super Administrador:** Monitorea los eventos de seguridad y alertas antifraude en vivo, ajusta las tarifas de Ecocoins por kilogramo y consulta la documentación técnica Swagger UI (`/api/docs`).
- **Histórico BD (disponible en barra superior):** Permite filtrar entregas en tiempo real desde MySQL por material, código UUID/hash o etapa de custodia (`depositado`, `recolectado`, `en_acopio`, `transformado`).

### 6.3. Arranque Técnico en Entorno Local (XAMPP + Python)
1. **Encender MySQL:** Abrir el panel de control de XAMPP e iniciar el servicio MySQL en el puerto `3306` con la base de datos `ecocommunity_db` cargada.
2. **Iniciar el servidor web y API:** Desde la carpeta del proyecto ejecutar `python app.py` y abrir `http://localhost:5000` en el navegador.
3. **Correr pruebas automáticas:** Ejecutar `python -m unittest tests/test_python_mysql.py -v` para comprobar que las 18 pruebas de integración pasan en `OK`.

---

## 7. Conclusiones y Enlaces del Proyecto

Con el cierre del Sprint 4, EcoCommunity cumple todos los requisitos de un Producto Mínimo Viable (MVP) funcional: cuenta con 18 pruebas de backend aprobadas y 12 flujos probados en interfaz web, mejoras concretas de usabilidad y accesibilidad visual, registro real de errores corregidos, despliegue activo en servidor y documentación completa para usuarios y sustentación.

- **Aplicación Web Desplegada (MVP en vivo):** https://ecocommunity.ai.studio/
- **Repositorio Oficial en GitHub:** https://github.com/vargaspaulavalentina-crypto/ECOCOMUNIDAD
- **Servidor Principal (API REST Flask + MySQL):** https://github.com/vargaspaulavalentina-crypto/ECOCOMUNIDAD/blob/main/app.py
- **Frontend React + TypeScript:** https://github.com/vargaspaulavalentina-crypto/ECOCOMUNIDAD/tree/main/src
- **Suite de 18 Pruebas de Integración:** https://github.com/vargaspaulavalentina-crypto/ECOCOMUNIDAD/blob/main/tests/test_python_mysql.py
- **Archivos de Despliegue (Docker / Gunicorn):** https://github.com/vargaspaulavalentina-crypto/ECOCOMUNIDAD/blob/main/Dockerfile
- **Informe Markdown del Sprint 4:** https://github.com/vargaspaulavalentina-crypto/ECOCOMUNIDAD/blob/main/docs/SPRINT4_MVP_FINAL_ECOCOMMUNITY.md
