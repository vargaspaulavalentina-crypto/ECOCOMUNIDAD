# ENTREGABLE SPRINT 3: APLICATIVO WEB INTEGRADA
**PLATAFORMA DE RECICLAJE COMUNITARIO – ECOCOMMUNITY**

- **PRESENTADO POR (APRENDIZ):** PAULA VALENTINA VARGAS ANDRADE
- **INSTRUCTOR:** JAVIER HUMBERTO PINTO
- **FICHA:** 3413988
- **INSTITUCIÓN:** CENTRO DE LA INDUSTRIA, LA EMPRESA Y LOS SERVICIOS – SENA
- **FECHA:** Noviembre de 2026

---

## 1. Resumen General del Sprint 3 – Aplicación Integrada

En este tercer sprint terminamos de conectar toda la aplicación web de **EcoCommunity** para que funcione de punta a punta. La parte visual —hecha con React 19, TypeScript, Tailwind CSS y Three.js— ya conversa en tiempo real con el servidor en Python y Flask (`app.py`), y toda la información queda guardada directamente en nuestra base de datos MySQL (`ecocommunity_db` en XAMPP, controlada con Liquibase).

También aprovechamos este cierre para pulir la experiencia visual: separamos la portada principal en 3D a pantalla completa de la vista de inicio de sesión, diseñamos un login dividido 50/50 con fotografía real de planta de reciclaje, unificamos los colores hacia una paleta ecológica (verde bosque, salvia y lima) y cuadramos los márgenes y logotipos para que todo quepa en pantalla sin tener que hacer scroll innecesario.

En la siguiente tabla se resume lo que se entregó en este Sprint 3:

| Entregable del Sprint 3 | Estado | Cómo se implementó en el proyecto |
| :--- | :--- | :--- |
| **1. Construir interfaces** | Completado | Portada pública con globo 3D a pantalla completa (`DashboardView.tsx`, `HeroThreeJS.tsx`), página dedicada de inicio de sesión dividida 50/50 (`AuthModal.tsx`), 5 portales privados por rol (Ciudadano, Recolector, Centro de Acopio, Marca y Administrador), Escáner IA (`ScannerView.tsx`), Mapa Geofence (`MapView.tsx`), Billetera (`WalletView.tsx`), Histórico en vivo (`HistoricoModal.tsx`) y Recibo Digital (`DigitalReceiptModal.tsx`). |
| **2. Integrar frontend con API** | Completado | Todas las pantallas y los 5 portales consumen los 23 endpoints REST de `app.py` usando `fetch` con token JWT Bearer (HS256), sincronización automática de rol y cola local cuando no hay internet. |
| **3. Implementar validaciones** | Completado | Controles tanto en pantalla como en el servidor: correo válido, contraseña mínima de 6 caracteres, bloqueo de basura no reciclable (HU-02), validación de cercanía GPS <= 20 m (HTTP 403), verificación de código QR (HTTP 400), control antifraude de 24 horas (HTTP 429), orden obligatorio en la cadena de custodia, pesos positivos y verificación de saldo/stock al canjear cupones. |
| **4. Incorporar funcionalidades principales** | Completado | Identificación de residuos por foto con Google Gemini Vision y por código de barras (HU-02), registro de entrega con recibo `0x...` en MySQL (HU-04), historial con filtros y seguimiento paso a paso (HU-05), billetera de Ecocoins, vaciado QR de contenedores, manifiestos de acopio, publicación de cupones y bitácora de auditoría. |
| **5. Ejecutar pruebas de integración** | Completado (18/18 OK) | Batería de 18 pruebas automáticas en `tests/test_python_mysql.py` contra Flask y MySQL, pruebas en TypeScript (`tests/qa-test-suite.ts`) y revisión automática en GitHub Actions (`.github/workflows/ci.yml`). |

---

## 2. Entregable 1: Construcción de Interfaces del Aplicativo Web

Las pantallas se organizaron por componentes en React 19 con TypeScript (`src/types/index.ts`), cuidando que se adapten bien a celular, tablet y computador, y usando una paleta verde bosque y tonos botánicos acorde con la temática ambiental. Para quienes aún no inician sesión, el flujo se divide en dos vistas limpias a pantalla completa; una vez adentro, cada usuario ve el portal que le corresponde según su rol.

### 2.1. Portada Principal con Escena 3D y Página de Acceso Dividida (50/50)

La primera pantalla es la portada pública (`src/components/DashboardView.tsx`), que ocupa el 100 % de la ventana sin desbordarse y muestra el planeta interactivo en 3D hecho con Three.js (`src/components/HeroThreeJS.tsx`), junto con los indicadores de impacto ambiental y el acceso rápido al histórico de MySQL.

Al hacer clic en **Iniciar Sesión** o **Escanear Residuo**, la aplicación pasa a la segunda pantalla dedicada al acceso (`src/components/AuthModal.tsx`). Esta vista tiene un diseño moderno dividido en dos mitades: a la izquierda muestra una fotografía de alta calidad de clasificación en planta de reciclaje (`public/images/login_recycling_plant.jpg`), y a la derecha presenta el formulario con el logo de EcoCommunity alineado a la izquierda, inicio de sesión, registro de cuentas nuevas (con aviso claro si el correo no existe) y botones de acceso rápido de un clic para probar cualquiera de los cinco roles sin mostrar contraseñas en pantalla.

> **[ ESPACIO RESERVADO PARA CAPTURA DE PANTALLA – Portada Principal de EcoCommunity y Escena 3D (`DashboardView.tsx`) ]**
> *Pegar aquí la captura de pantalla de la portada a pantalla completa con el planeta 3D y las métricas iniciales.*

> **[ ESPACIO RESERVADO PARA CAPTURA DE PANTALLA – Página de Inicio de Sesión Dividida 50/50 (`AuthModal.tsx`) ]**
> *Pegar aquí la captura de pantalla del login dividido con la foto de la planta de reciclaje a la izquierda y el formulario alineado a la derecha.*

### 2.2. Portal Privado del Ciudadano: Escáner IA, Mapa Geofencing, Billetera y Recibos

Al entrar como ciudadano, se abre su portal privado (`src/components/portals/CitizenPrivateWeb.tsx`) con cuatro secciones principales:

- **Escáner de Residuos IA y Código de Barras (`src/components/ScannerView.tsx`):** Permite usar la cámara o subir una foto del envase para que la IA de Google Gemini indique qué material es y cómo entregarlo, además de permitir buscar por código de barras o elegir el material manualmente.
- **Mapa de Puntos Limpios y Geofencing (`src/components/MapView.tsx`):** Lista los puntos de reciclaje ordenados del más cercano al más lejano, mide en vivo si estás a 20 metros o menos del contenedor, trae un simulador GPS (a 10 m dentro del rango y a 180 m fuera de rango para probar el bloqueo) y pide validar el código QR del punto limpio.
- **Billetera de Ecocoins y Cupones (`src/components/WalletView.tsx`):** Muestra cuántos Ecocoins lleva acumulados el ciudadano, su nivel (*Novicio Verde*, *Reciclador Activo* o *Guardián Circular*), los cupones disponibles de marcas aliadas, sus movimientos y el código QR del bono cuando realiza un canje.
- **Recibo Digital (`src/components/DigitalReceiptModal.tsx`):** Cada vez que se confirma una entrega, genera un comprobante con código único `0x...`, ubicación, distancia al contenedor, peso reciclado, CO2 evitado y puntos ganados.

> **[ ESPACIO RESERVADO PARA CAPTURA DE PANTALLA – Portal del Ciudadano – Escáner de Residuos con IA Gemini (`ScannerView.tsx`) ]**
> *Pegar aquí la captura del escáner mostrando la clasificación de un residuo.*

> **[ ESPACIO RESERVADO PARA CAPTURA DE PANTALLA – Mapa de Puntos Limpios, Validación Geofencing (<= 20 m) y Recibo Digital (`MapView.tsx`) ]**
> *Pegar aquí la captura del mapa con la validación de cercanía y/o el recibo digital.*

> **[ ESPACIO RESERVADO PARA CAPTURA DE PANTALLA – Billetera de Ecocoins y Voucher QR de Canje (`WalletView.tsx`) ]**
> *Pegar aquí la captura de la billetera mostrando el saldo, los cupones o el voucher canjeado.*

### 2.3. Histórico de Entregas en Vivo MySQL y Cadena de Custodia

Con el modal `src/components/HistoricoModal.tsx` se puede revisar en cualquier momento que la conexión con MySQL en XAMPP esté activa, buscar entregas por material o código, filtrar por categoría o etapa y avanzar el estado del residuo paso a paso directamente desde la web.

> **[ ESPACIO RESERVADO PARA CAPTURA DE PANTALLA – Modal de Histórico en Vivo MySQL (`HistoricoModal.tsx`) ]**
> *Pegar aquí la captura del modal Histórico BD mostrando los registros reales de MySQL y las etapas de custodia.*

### 2.4. Portales Operativos de Recolector, Centro de Acopio, Marca Aliada y Super Administrador

Para que todo el ciclo del reciclaje quede cubierto, cada actor tiene su propia vista privada:

- **Portal de Recolector Urbano (`src/components/portals/CollectorPrivateWeb.tsx`):** Muestra qué tan llenos están los contenedores en tiempo real desde MySQL, incluye un lector QR para registrar el vaciado hacia el camión y guarda el listado de traslados hechos.
- **Portal de Centro de Acopio (`src/components/portals/DropoffCenterPrivateWeb.tsx`):** Cuenta con una báscula digital para registrar peso y tara, elegir el lote y el silo de destino, emitir el manifiesto de recepción y ver la ocupación de cada silo.
- **Portal de Marca Aliada ESG (`src/components/portals/BrandPrivateWeb.tsx`):** Resume los kilos recuperados para metas de Responsabilidad Extendida del Productor (REP) y permite crear, editar o quitar cupones que aparecen de inmediato en la billetera del ciudadano.
- **Consola Super Administrador (`src/components/portals/AdminPrivateWeb.tsx`):** Reúne el monitor antifraude conectado a `registro_auditoria`, permite ajustar cuánto paga cada material por kilo en Ecocoins e incluye una sección desplegable para consultar la documentación interactiva Swagger UI (`/api/docs`).

> **[ ESPACIO RESERVADO PARA CAPTURA DE PANTALLA – Portales de Recolector Urbano y Centro de Acopio ]**
> *Pegar aquí la captura del Portal del Recolector (`CollectorPrivateWeb.tsx`) y/o del Centro de Acopio (`DropoffCenterPrivateWeb.tsx`).*

> **[ ESPACIO RESERVADO PARA CAPTURA DE PANTALLA – Portal de Marca Aliada ESG y Consola Super Administrador ]**
> *Pegar aquí la captura del Portal de Marca Aliada (`BrandPrivateWeb.tsx`) y/o de la Consola de Administrador (`AdminPrivateWeb.tsx`).*

---

## 3. Entregable 2: Integración del Frontend con la API REST (Python / Flask / MySQL)

La comunicación entre React y el backend en Flask (`app.py`) funciona con peticiones `fetch` en formato JSON. Cada operación protegida envía el token JWT (`Authorization: Bearer <token>`) y el servidor guarda los cambios en MySQL usando transacciones completas para que nada quede a medias si ocurre algún fallo.

### 3.1. Sesión con JWT, Cambio de Rol y Modo Sin Conexión

Cuando se abre la página (`src/App.tsx`), se revisa si hay una sesión guardada en el navegador (`ecocommunity_jwt`) y se valida contra `GET /api/auth/me` para traer el perfil actualizado desde MySQL. Si se usa el selector rápido de roles (`RoleSwitcherModal.tsx`), el sistema inicia sesión automáticamente contra `POST /api/auth/login` con la cuenta correspondiente para que los permisos del token siempre coincidan con la vista elegida. Además, si se cae el internet, `OfflineIndicator.tsx` guarda las entregas en el navegador y las envía al servidor apenas vuelve la conexión.

### 3.2. Relación de Pantallas y Endpoints Conectados

| Componente Frontend | Método y Endpoint API REST | Qué hace en MySQL |
| :--- | :--- | :--- |
| `AuthModal.tsx` | `POST /api/auth/register` | Registra al usuario con clave encriptada PBKDF2 en `usuarios`, guarda el evento y entrega su JWT (201). |
| `AuthModal.tsx` / `App.tsx` | `POST /api/auth/login` | Verifica correo y clave en `usuarios` + `roles`, registra el ingreso y devuelve el JWT (200). |
| `App.tsx` | `GET /api/auth/me` | Comprueba el token activo y carga los datos actualizados del usuario desde MySQL (200). |
| `ScannerView.tsx` | `POST /api/ai/classify` | Busca el código de barras en `materiales` o analiza la foto con Google Gemini Vision. |
| `MapView.tsx` / Portales | `GET /api/puntos?userLat=&userLng=` | Lista los `puntos_limpios` activos y calcula la distancia en metros para saber si estás dentro del rango. |
| `MapView.tsx` / `App.tsx` | `POST /api/entregas/validate-and-deposit` | Valida usuario, material reciclable, QR, distancia <= 20 m y regla de 24 h; guarda la entrega y suma los Ecocoins. |
| `App.tsx` / `WalletView.tsx` | `GET /api/user/wallet` | Calcula el saldo actual de Ecocoins, kilos reciclados, historial de movimientos y cupones disponibles. |
| `WalletView.tsx` | `POST /api/rewards/redeem` | Verifica saldo y cupos disponibles, descuenta el stock en `recompensas`, debita los puntos y genera el bono QR. |
| `HistoricoModal.tsx` / `App.tsx` | `GET /api/entregas/history` | Trae el historial de entregas con filtros por texto, material y etapa de custodia. |
| `HistoricoModal.tsx` | `PUT /api/entregas/<id>/custodia` | Verifica el rol autorizado y avanza el estado del residuo en `entregas` dejando rastro en auditoría. |
| `HistoricoModal.tsx` / Admin | `GET /api/db/status` | Comprueba en vivo que MySQL XAMPP responde y cuenta los registros de cada tabla. |
| `CollectorPrivateWeb.tsx` | `POST /api/recolector/transferir` | Resta el peso vaciado del contenedor leído por QR, pasa las entregas a `recolectado` y genera el hash de traslado. |
| `DropoffCenterPrivateWeb.tsx` | `POST /api/acopio/manifiesto` | Registra el pesaje en báscula, actualiza la capacidad del centro, pasa entregas a `en_acopio` y sella el manifiesto. |
| `BrandPrivateWeb.tsx` | `GET / POST / PUT / DELETE /api/recompensas` | Permite crear, listar, modificar y eliminar cupones en la tabla `recompensas`. |
| `AdminPrivateWeb.tsx` | `GET / PUT /api/materiales/<id>` | Consulta y actualiza en tiempo real cuánto paga en Ecocoins cada kilogramo de material. |
| `AdminPrivateWeb.tsx` | `GET /api/auditoria` | Muestra los intentos bloqueados y eventos de seguridad guardados en `registro_auditoria`. |
| `ESGReportView.tsx` / Marca | `GET /api/esg/report` | Suma kilos totales reciclados, CO2 ahorrado, reparto por material y avance de custodia. |
| `AdminPrivateWeb.tsx` | `GET /api/docs` y `/api/openapi.json` | Carga la especificación OpenAPI 3.0 y la interfaz interactiva Swagger UI. |

---

## 4. Entregable 3: Implementación de Validaciones (Frontend y Backend)

Para evitar errores de digitación, accesos indebidos o intentos de trampa para ganar puntos, pusimos filtros tanto en las pantallas de React como en las rutas de Flask.

### 4.1. Controles en el Navegador (React / TypeScript)

- **Acceso y Registro (`AuthModal.tsx`):** Revisa que el nombre tenga mínimo 2 letras, que el correo tenga formato válido y que la contraseña tenga al menos 6 caracteres. Además, si alguien intenta entrar con un correo que todavía no existe, le muestra un mensaje claro invitándolo a crear su cuenta.
- **Escáner y Mapa (`MapView.tsx`):** No deja registrar basura marcada como `No reciclable` (HU-02), exige estar a 20 metros o menos del punto limpio y comprueba que el QR escaneado corresponda al contenedor elegido.
- **Billetera (`WalletView.tsx`):** Bloquea el botón de canje si al usuario no le alcanzan los Ecocoins para ese cupón.
- **Portales de Operación:** Pide pesos mayores a 0 kg en traslados y báscula, nombre de proveedor obligatorio, tarifas que no sean negativas y títulos válidos al crear cupones.

### 4.2. Reglas de Seguridad y Antifraude en el Servidor (`app.py`)

El backend vuelve a revisar cada dato antes de tocar MySQL y responde con el código HTTP correspondiente, dejando registro en `registro_auditoria` cuando bloquea algo sospechoso:

| Validación | Dónde se aplica | Respuesta HTTP | Qué hace el servidor |
| :--- | :--- | :--- | :--- |
| Sesión activa con JWT | Rutas protegidas (`@require_auth`) | `401 Unauthorized` | Revisa la firma del token, que no haya vencido y que el usuario siga activo en MySQL. |
| Permisos por rol y dueño | Custodia, CRUD, Billetera, Depósitos | `403 Forbidden` | Impide que un ciudadano entre a funciones de administrador o registre acciones a nombre de otra persona. |
| Datos de registro y duplicados | `POST /api/auth/register` | `400` / `409 Conflict` | Pide nombre, correo válido y clave de 6+ caracteres; si el correo ya existe en MySQL, devuelve 409. |
| Bloqueo de material no reciclable | `POST /api/entregas/validate-and-deposit` | `400 Bad Request` | Rechaza entregas con categoría `No reciclable` o peso igual o menor a cero. |
| Verificación del QR físico | `POST /api/entregas/validate-and-deposit` | `400 Bad Request` | Comprueba que el código QR enviado coincida con el del punto limpio en base de datos. |
| Cercanía GPS <= 20 metros | `POST /api/entregas/validate-and-deposit` | `403 Forbidden` | Calcula la distancia exacta; si la persona está a más de 20 m, rechaza el depósito y guarda `GEOFENCE_BLOQUEADO` en auditoría. |
| Límite de 1 entrega cada 24 h | `POST /api/entregas/validate-and-deposit` | `429 Too Many Requests` | Evita que el mismo usuario registre el mismo material en el mismo punto dos veces en menos de 24 horas. |
| Orden estricto de custodia | `PUT /api/entregas/<id>/custodia` | `400 Bad Request` | Solo deja avanzar en orden: `depositado` -> `recolectado` -> `en_acopio` -> `transformado`. |
| Saldo y cupos en canjes | `POST /api/rewards/redeem` | `400` / `404` | Verifica que el cupón exista (404), tenga stock disponible y que el usuario tenga los Ecocoins suficientes. |
| Coordenadas y tarifas válidas | `POST`/`PUT` en `/api/puntos` y `/api/materiales` | `400 Bad Request` | Controla rangos válidos de latitud/longitud, capacidades positivas y tarifas mayores o iguales a cero. |

---

## 5. Entregable 4: Incorporación de Funcionalidades Principales del Sprint 3

En este sprint quedaron funcionando las historias de usuario principales del backlog (**HU-02**, **HU-04** y **HU-05**) conectadas con la billetera y los portales operativos:

1. **Identificación de residuos con IA Gemini y código de barras (HU-02):** Al enviar un código de barras a `POST /api/ai/classify`, el sistema consulta directamente la tabla `materiales`. Si se sube una foto, Google Gemini Vision la analiza y la ubica en una de las seis categorías (*Plástico PET*, *Cartón y Papel*, *Vidrio*, *Aluminio / Latas*, *Tetra Pak* o *No reciclable*), estimando peso, puntos y recomendaciones de limpieza. Si no hay respuesta externa, entra un respaldo local para que la prueba nunca se detenga.
2. **Depósito validado y transacción completa en MySQL (HU-04):** En `POST /api/entregas/validate-and-deposit`, todo ocurre dentro de una sola transacción segura (`begin` / `commit` / `rollback`): revisa punto activo, QR, distancia <= 20 m y regla de 24 h; genera el UUID y el código `0x...`; guarda la entrega; abona los Ecocoins al ciudadano; suma el peso al contenedor y deja constancia en auditoría.
3. **Historial filtrable y cadena de custodia (HU-05):** Con `GET /api/entregas/history` y `PUT /api/entregas/<id>/custodia`, cualquiera puede consultar el historial real guardado en MySQL y los operadores pueden hacer avanzar los lotes desde que el ciudadano deposita el envase hasta que se transforma, apoyándose en el vaciado por QR del recolector y la báscula del centro de acopio.

---

## 6. Entregable 5: Ejecución de Pruebas de Integración y Calidad

Para comprobar que nada se rompe al conectar pantallas, API y base de datos, armamos una batería de **18 pruebas automáticas de integración** en `tests/test_python_mysql.py` usando `unittest` y Flask conectado directo a `ecocommunity_db` en MySQL.

### 6.1. Resumen de las 18 Pruebas de Integración (`tests/test_python_mysql.py`)

| ID Prueba | Nombre de la Prueba | Qué comprueba en Flask + MySQL | Resultado |
| :--- | :--- | :--- | :--- |
| Test 01 | `test_01_db_status_connection` | `GET /api/db/status`: confirma conexión viva a MySQL y las 8 tablas listas. | PASS (OK) |
| Test 02 | `test_02_puntos_limpios_geofencing` | `GET /api/puntos`: verifica el cálculo de distancia <= 20 m y la marca `dentro_de_geofence`. | PASS (OK) |
| Test 03 | `test_03_classify_barcode_mysql` | `GET /api/materiales` y `POST /api/ai/classify` leyendo el código `7791234567890`. | PASS (OK) |
| Test 04 | `test_04_validate_and_deposit_security_and_geofence` | `POST /api/entregas/validate-and-deposit`: bloquea 401 sin token, 403 usuario ajeno y 403 fuera de 20 m. | PASS (OK) |
| Test 05 | `test_05_validate_and_deposit_success_mysql` | `POST /api/entregas/validate-and-deposit`: guarda entrega en MySQL, genera recibo `0x...` y estado `depositado`. | PASS (OK) |
| Test 06 | `test_06_antifraud_rate_limit` | `POST /api/entregas/validate-and-deposit`: devuelve HTTP 429 si se repite el mismo depósito antes de 24 h. | PASS (OK) |
| Test 07 | `test_07_custodia_secuencial_y_permisos_roles` | `PUT /api/entregas/<id>/custodia` y `DELETE`: verifica permisos y secuencia `depositado->recolectado->en_acopio->transformado`. | PASS (OK) |
| Test 08 | `test_08_esg_report` | `GET /api/esg/report`: suma las métricas acumuladas y el estado de custodia desde MySQL. | PASS (OK) |
| Test 09 | `test_09_auth_register_login_me_y_crud_usuario` | Prueba registro, login, `/api/auth/me` y consulta/edición/borrado de usuario en MySQL. | PASS (OK) |
| Test 10 | `test_10_wallet_y_redeem_seguridad_y_errores` | `GET /api/user/wallet` y `POST /api/rewards/redeem`: valida respuestas 200, 400, 401, 403 y 404. | PASS (OK) |
| Test 11 | `test_11_crud_materiales_mysql` | Crea, consulta, edita y elimina materiales en `/api/materiales` comprobando el borrado. | PASS (OK) |
| Test 12 | `test_12_crud_puntos_limpios_mysql` | Crea, consulta, actualiza capacidad y elimina puntos limpios en `/api/puntos`. | PASS (OK) |
| Test 13 | `test_13_openapi_and_swagger_docs` | `GET /api/openapi.json` y `GET /api/docs`: comprueba que Swagger UI cargue correctamente. | PASS (OK) |
| Test 14 | `test_14_validaciones_de_entrada` | Comprueba rechazos 400 por correo inválido, clave corta, material no reciclable, peso <= 0 y tarifa negativa. | PASS (OK) |
| Test 15 | `test_15_crud_recompensas_y_roles` | Prueba CRUD de `/api/recompensas`: bloqueo 403 a ciudadano y ciclo completo como marca aliada. | PASS (OK) |
| Test 16 | `test_16_recolector_transferir_lote` | `POST /api/recolector/transferir`: valida permisos, descuenta llenado de tolva y emite `hash_manifiesto`. | PASS (OK) |
| Test 17 | `test_17_acopio_emitir_manifiesto` | `POST /api/acopio/manifiesto`: valida pesaje en báscula y genera `manifiesto_hash` (201). | PASS (OK) |
| Test 18 | `test_18_auditoria_en_vivo_admin` | `GET /api/auditoria`: bloquea roles sin permiso y permite al administrador consultar eventos en vivo. | PASS (OK) |

### 6.2. Ejecución en Local y en GitHub Actions (`.github/workflows/ci.yml`)

En el computador, con MySQL encendido en XAMPP, las pruebas se corren con:

```bash
python -m unittest tests/test_python_mysql.py -v
```

Además, configuramos un flujo automático en GitHub Actions (`.github/workflows/ci.yml`) que cada vez que subimos cambios a `main`, `dev` o `qa`, compila el frontend (`npm run lint` y `npm run build`), levanta un servidor MySQL 8.0, carga el esquema de Liquibase (`01-initial-schema-and-seed.sql`) y corre las 18 pruebas automáticamente.

> **[ ESPACIO RESERVADO PARA CAPTURA DE PANTALLA – Ejecución de las 18 Pruebas de Integración (`tests/test_python_mysql.py` / GitHub Actions CI) ]**
> *Pegar aquí la captura de la terminal o de GitHub Actions mostrando las 18 pruebas aprobadas (`Ran 18 tests ... OK`).*

---

## 7. Conclusiones y Enlaces del Repositorio en GitHub

Con este Sprint 3, EcoCommunity queda funcionando como una aplicación web completa y probada. Logramos unir unas interfaces limpias y adaptadas a pantalla completa (con portada 3D, login dividido 50/50 y cinco portales privados por rol) con una API segura en Flask, clasificación por IA de Google Gemini y almacenamiento real en MySQL.

- **Repositorio Oficial en GitHub:** https://github.com/vargaspaulavalentina-crypto/ECOCOMUNIDAD
- **Backend Principal (API REST Flask + MySQL + Swagger):** [app.py](https://github.com/vargaspaulavalentina-crypto/ECOCOMUNIDAD/blob/main/app.py)
- **Interfaces Frontend y Portales por Rol:** [src/](https://github.com/vargaspaulavalentina-crypto/ECOCOMUNIDAD/tree/main/src)
- **Suite de 18 Pruebas de Integración:** [tests/test_python_mysql.py](https://github.com/vargaspaulavalentina-crypto/ECOCOMUNIDAD/blob/main/tests/test_python_mysql.py)
- **Informe Técnico Markdown del Sprint 3:** [docs/SPRINT3_INTEGRACION_Y_PRUEBAS.md](https://github.com/vargaspaulavalentina-crypto/ECOCOMUNIDAD/blob/main/docs/SPRINT3_INTEGRACION_Y_PRUEBAS.md)
