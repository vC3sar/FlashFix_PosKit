<div align="center">

![FlashFix Toolkit Banner](./flashfix_banner.png)

# FlashFix Toolkit · ReparaCell Manager

**Gestión profesional para talleres de reparación de dispositivos móviles**

[![Electron](https://img.shields.io/badge/Electron-41.6.1-47848F?style=for-the-badge&logo=electron&logoColor=white)](https://electronjs.org)
[![Node.js](https://img.shields.io/badge/Node.js-v16%2B-339933?style=for-the-badge&logo=node.js&logoColor=white)](https://nodejs.org)
[![SQLite](https://img.shields.io/badge/SQLite-better--sqlite3-003B57?style=for-the-badge&logo=sqlite&logoColor=white)](https://github.com/WiseLibs/better-sqlite3)
[![Express](https://img.shields.io/badge/Express-v5-000000?style=for-the-badge&logo=express&logoColor=white)](https://expressjs.com)
[![License](https://img.shields.io/badge/Licencia-ISC-blue?style=for-the-badge)](./LICENSE)
[![Version](https://img.shields.io/badge/Versión-1.0.0-6366f1?style=for-the-badge)](#)

</div>

---

## ¿Qué es FlashFix Toolkit?

**FlashFix Toolkit** es una aplicación de escritorio integral para la administración, control y diagnóstico de talleres de reparación de celulares, tablets y laptops. Funciona **100% offline** y sin suscripciones: todos los datos se almacenan localmente en una base de datos SQLite embebida.

> 💡 Diseñada para técnicos que necesitan rapidez, confiabilidad y una interfaz que no estorbe el flujo de trabajo.

---

## ✨ Módulos del Sistema

| Módulo | Descripción | Ícono |
|---|---|---|
| **Visión General** | Dashboard con KPIs financieros, gráficas interactivas y alertas tempranas | 📊 |
| **Órdenes de Servicio** | Registro completo por folio, ciclo de vida y control de pagos | 🔧 |
| **Ventas de Mostrador** | Punto de venta con soporte de múltiples métodos de pago y descuentos | 💰 |
| **Evidencias Fotográficas** | Captura inalámbrica desde tu teléfono vía código QR, en tiempo real | 📲 |
| **WhatsApp & PDF** | Envío de estatus automático y generación de tickets profesionales | 📨 |
| **Configuraciones** | Temas claro/oscuro, copias de seguridad automáticas y ajustes generales | ⚙️ |

---

## 🔍 Características por Módulo

<details>
<summary><strong>📊 Visión General (Dashboard Analítico)</strong></summary>

- **KPIs en tiempo real**: Caja total del día, Saldo por cobrar, Equipos en taller y Garantías activas.
- **Gráfica de rendimiento diario**: Ingresos vs. equipos ingresados/entregados (bar + line chart SVG).
- **Distribución de caja**: Desglose de métodos de pago (Efectivo, Tarjeta, Transferencia, Mixto).
- **Alertas operativas**: Tablas con garantías próximas a vencer y equipos listos para entregar.
- **Tops**: Marcas, modelos y tipos de falla más frecuentes del período.

</details>

<details>
<summary><strong>🔧 Control de Órdenes</strong></summary>

- Registro por folio único auto-generado, marca, modelo, IMEI/Serie y falla reportada.
- Control financiero: costo total, abono inicial, abonos adicionales y saldo restante.
- **Ciclo de vida** con 7 estados: `Recibido → En revisión → En reparación → Listo → Entregado → Garantía → Cancelado`.
- Historial completo: papelera, archivado y recuperación de registros.
- Historial de pagos con edición inline y registro de método de cobro.

</details>

<details>
<summary><strong>💰 Caja de Ventas (POS)</strong></summary>

- Registro de productos y servicios complementarios (micas, accesorios, express).
- Soporte para descuento global y cálculo de cambio automático.
- Múltiples métodos de pago y posibilidad de pagos mixtos.
- Impresión de ticket en PDF con diseño de recibo profesional.

</details>

<details>
<summary><strong>📲 Servidor de Evidencias (QR Sync)</strong></summary>

- La app levanta un servidor Express local en el puerto `3850`.
- Genera un código QR dinámico con token de sesión temporal.
- El técnico escanea el QR con su celular y toma fotos con la cámara nativa del navegador.
- Las fotos se sincronizan al instante en la pantalla de escritorio (sin cables ni correos).
- Las imágenes se guardan en disco y se vinculan a la orden de servicio correspondiente.

</details>

<details>
<summary><strong>🛡️ Backups y Temas</strong></summary>

- Backup automático al iniciar y cerrar la aplicación en formato `.zip`.
- Ruta de backup configurable y límite de almacenamiento con autolimpieza de copias antiguas.
- **Tres temas**: Modo Claro, Modo Oscuro (neón futurista) y Sincronizar con el Sistema.

</details>

---

## 🖥️ Consola de Comandos (Web Dashboard)

FlashFix incluye una **Consola Web del Servidor** que permite administrar y monitorear la aplicación de forma remota, ideal para entornos de servidor en segundo plano (headless, Linux 24/7, PM2, etc.).

Para acceder, abre tu navegador web en la misma red local e ingresa a `http://localhost:3861/console.html` (cambiando `localhost` por tu IP local si estás en otra PC). Ahí verás los logs en tiempo real y podrás ingresar estos comandos:

- `status` : Muestra el uptime y la memoria en uso.
- `clients`: Muestra cuántas personas tienen la aplicación web abierta.
- `ping`   : Responde con *pong* para probar latencia.
- `backup` : Obliga a crear un respaldo en ese mismo instante.
- `clear`  : Limpia la pantalla de la consola.
- `mode <nuevo_modo>`: Cambia el modo de arranque de la aplicación y la reinicia. Los modos disponibles son:
  - `mode full`: Interfaz completa con servidor y base de datos local.
  - `mode server-only`: Se ejecuta sin ventana (headless), levantando servidor web y base de datos.
  - `mode client-only <url>`: Solo inicia la interfaz gráfica conectada a un servidor remoto, sin base local. (Ej: `mode client-only http://192.168.1.100:3861`)
- `exit` o `quit`: Apaga el servidor de forma segura.

---

## 🏗️ Arquitectura del Sistema

![Diagrama de Arquitectura](./docs/architecture_diagram.png)

La aplicación sigue una arquitectura en capas basada en **Servicios de Dominio** y un **Enrutador IPC centralizado**, separando la capa de presentación del proceso de sistema.

```
┌──────────────────────────────────────────────────────────────┐
│                     RENDERER PROCESS                         │
│        HTML5  ·  Vanilla JS Modular  ·  CSS3 Temático        │
└───────────────────────────┬──────────────────────────────────┘
                            │  contextBridge / ipcRenderer
                            ▼
┌──────────────────────────────────────────────────────────────┐
│                   MAIN PROCESS  (Node.js)                    │
│          main.js  ──►  ipc.handlers.js  (IPC Router)         │
└──────┬─────────────────────┬────────────────────┬───────────┘
       │                     │                    │
       ▼                     ▼                    ▼
┌─────────────┐    ┌──────────────────┐   ┌───────────────────┐
│  SERVICIOS  │    │  BASE DE DATOS   │   │  SERVIDOR LOCAL   │
│ orders      │    │  SQLite          │   │  Express :3850    │
│ sales       │    │  better-sqlite3  │   │  Multer Upload    │
│ stats       │    │  Portable /data/ │   │  QR + Token Auth  │
│ backup      │    └──────────────────┘   └───────────────────┘
│ pdf · qr   │
└─────────────┘
```

### 📡 Flujo de Captura de Evidencias (QR Sync)

![QR Sync Flow](./docs/qr_sync_flow.png)

```mermaid
sequenceDiagram
    autonumber
    Técnico->>App Escritorio: Iniciar captura de evidencia
    App Escritorio->>Express Server: Abrir sesión con token temporal
    Express Server->>App Escritorio: Devolver URL de red local
    App Escritorio->>Pantalla: Mostrar código QR animado
    Técnico->>Teléfono: Escanear QR con cámara
    Teléfono->>Express Server: Cargar portal web de carga
    Técnico->>Teléfono: Capturar fotos (cámara nativa)
    Teléfono->>Express Server: POST multipart/form-data (Multer)
    Express Server->>Disco: Guardar imágenes + Actualizar SQLite
    Express Server->>App Escritorio: Notificar nueva foto (polling)
    App Escritorio->>Pantalla: Mostrar imágenes en tiempo real
```

---

## 📦 Stack Tecnológico

![Tech Stack](./docs/tech_stack.png)

| Tecnología | Versión | Rol en la App |
|---|---|---|
| [**Electron**](https://electronjs.org) | 41.6.1 | Runtime de escritorio multiplataforma |
| [**better-sqlite3**](https://github.com/WiseLibs/better-sqlite3) | ^12.10.0 | Base de datos local embebida, portable |
| [**Express**](https://expressjs.com) | ^5.2.1 | Servidor HTTP interno para carga de fotos |
| [**Multer**](https://github.com/expressjs/multer) | ^2.1.1 | Middleware para subida de archivos multipart |
| [**pdfkit**](http://pdfkit.org) | ^0.18.0 | Generación de tickets y recibos en PDF |
| [**qrcode**](https://github.com/soldair/node-qrcode) | ^1.5.4 | Generador de QR dinámicos en buffer |
| [**dayjs**](https://day.js.org) | ^1.11.21 | Manipulación y formato de fechas |
| [**nanoid**](https://github.com/ai/nanoid) | ^5.1.11 | Generación de tokens únicos de sesión |

---

## 🚀 Instalación y Desarrollo

### Requisitos Previos

```
Node.js  ≥ v16.0.0
npm      ≥ v8.0.0
```

### Pasos de Instalación

```bash
# 1. Clona el repositorio
git clone <url-del-repositorio>
cd flashfix-toolkit

# 2. Instala las dependencias
npm install

# 3. Recompila la base de datos nativa para Electron
#    (necesario solo la primera vez o al cambiar versión de Electron)
npm run postinstall
```

### Ejecutar en Desarrollo

```bash
npm start
```

> La aplicación se abrirá con las herramientas de desarrollo (`DevTools`) habilitadas. Puedes recargar la interfaz en cualquier momento con `Ctrl + R`.

### Estructura de Archivos

```
flashfix-toolkit/
├── src/
│   ├── main/
│   │   ├── main.js                  # Punto de entrada de Electron
│   │   ├── ipc.handlers.js          # Enrutador centralizado de IPC
│   │   ├── orders.service.js        # Lógica de órdenes de servicio
│   │   ├── sales.service.js         # Lógica de ventas
│   │   ├── stats.service.js         # Consultas del dashboard
│   │   ├── backup.service.js        # Copias de seguridad ZIP
│   │   ├── evidence-server.service.js # Servidor Express + QR
│   │   ├── pdf.service.js           # Generación de PDFs
│   │   └── qr.service.js            # Generación de códigos QR
│   └── renderer/
│       ├── index.html               # Shell principal de la app
│       ├── js/                      # Módulos JS del frontend
│       └── css/
│           ├── styles.css           # Tema claro
│           └── styles.dark.css      # Tema oscuro
├── data/                            # Base de datos SQLite (portable)
├── backups/                         # Copias de seguridad ZIP
├── docs/                            # Recursos gráficos de documentación
└── package.json
```

---

<div align="center">

**Hecho con ❤️ para talleres de reparación que merecen herramientas profesionales**

</div>
