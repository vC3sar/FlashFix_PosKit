# FlashFix Toolkit (ReparaCell Manager)

![FlashFix Toolkit Banner](./flashfix_banner.png)

**FlashFix Toolkit** es una aplicación de escritorio profesional e integral diseñada para la administración, control y diagnóstico en talleres de reparación de dispositivos móviles, tablets y laptops. Permite llevar un registro meticuloso de órdenes de servicio, abonos, garantías, ventas de mostrador y capturar evidencia fotográfica de forma inalámbrica en tiempo real.

---

## 🚀 Características Clave

### 📊 1. Visión General (Dashboard Analítico)
* **KPIs Financieros y Operativos**: Tarjetas de Caja total, Saldos por cobrar, Trabajos en taller y Garantías vigentes.
* **Gráficas Interactivas**: Rendimiento diario de ingresos y flujo de equipos (ingresados vs. entregados).
* **Distribución de Caja**: Desglose dinámico de métodos de pago (Efectivo, Tarjeta, Transferencia, Mixto) y de estados operativos del taller.
* **Alertas Tempranas**: Tablas con garantías próximas a vencer y equipos listos para entregar.

### 🔧 2. Taller y Control de Órdenes
* **Registro Completo**: Control de folio único, marca, modelo, IMEI/Serie, tipo de dispositivo y falla reportada.
* **Flujo de Caja**: Gestión de costos totales, anticipos (abonos) y saldos pendientes.
* **Ciclo de Vida del Taller**: Actualización de estados (*Recibido, En revisión, En reparación, Listo para entregar, Entregado, En garantía, Cancelado*).
* **Historial e Inhumación**: Opciones para archivar registros viejos, moverlos a la papelera o recuperarlos.

### 💰 3. Caja de Ventas (Punto de Venta)
* Registro rápido de productos o servicios complementarios (micas, cargadores, reparaciones express).
* Soporte para múltiples métodos de pago, descuentos generales y cálculo exacto de cambio.
* Impresión de comprobantes y tickets PDF.

### 📲 4. Servidor de Evidencias Fotográficas (Sincronización Móvil)
* **Captura Inalámbrica**: La aplicación inicia un servidor Express local y muestra un código QR.
* **Cámara Nativa**: El técnico escanea el QR con su teléfono y toma fotos del dispositivo (frente, tapa, daños visibles, etc.) usando el navegador web de su celular.
* **Sincronización en Tiempo Real**: Las fotos se suben y aparecen en la pantalla de escritorio al instante sin cables ni correos.

### 📨 5. Integración con WhatsApp y PDF
* Envío automatizado del estatus de reparación con enlaces de seguimiento nativos para los clientes.
* Generación automática de comprobantes y tickets profesionales en PDF utilizando la librería `pdfkit`.

### 🛡️ 6. Copias de Seguridad y Apariencia
* **Temas**: Soporte para Modo Claro, Modo Oscuro (interfaz neon futurista) y Sincronización con el Sistema.
* **Backups ZIP**: Copias de seguridad automáticas al encender y apagar la aplicación, con configurador de ruta personalizada y límite de almacenamiento para autolimpieza.

---

## 🏗️ Arquitectura del Sistema

La aplicación sigue una arquitectura desacoplada basada en el patrón de **Servicios de Dominio** y **Controlador de Rutas IPC**, separando la ventana de presentación (Renderer) del proceso de Node.js (Main Process).

```
┌─────────────────────────────────────────────────────────┐
│                    RENDERER PROCESS                     │
│  [HTML5 / JavaScript Modular / CSS3 Variable Themes]    │
└────────────────────────────┬────────────────────────────┘
                             │ (IPC Call / Preload)
                             ▼
┌─────────────────────────────────────────────────────────┐
│                    MAIN PROCESS (Node)                  │
│  [main.js] ──► [ipc.handlers.js] (IPC Router)           │
└────────┬───────────────────┬───────────────────┬────────┘
         │                   │                   │
         ▼                   ▼                   ▼
┌────────────────┐  ┌────────────────┐  ┌────────────────┐
│   SERVICES     │  │   LOCAL DB     │  │ EXPRESS SERVER │
│ orders.service │  │ SQLite         │  │ HTTP Port 3850 │
│ sales.service  │  │ (better-       │  │ (Multer Upload)│
│ backup.service │  │  sqlite3)      │  │                │
└────────────────┘  └────────────────┘  └────────────────┘
```

### Flujo de Captura de Evidencias (QR Sync)

```mermaid
sequenceDiagram
    autonumber
    Técnico->>App Escritorio: Iniciar Captura de Evidencia
    App Escritorio->>Express Server: Abrir Sesión con Token Temporal
    Express Server->>App Escritorio: Devolver URL de Red Local
    App Escritorio->>Pantalla Escritorio: Mostrar Código QR
    Técnico->>Teléfono Móvil: Escanear QR
    Teléfono Móvil->>Express Server: Cargar Portal Web de Carga
    Técnico->>Teléfono Móvil: Capturar fotos del equipo (Cámara)
    Teléfono Móvil->>Express Server: Subir payload (Multer)
    Express Server->>File System: Guardar fotos & Actualizar SQLite
    Express Server->>App Escritorio: Notificar actualización (Polling)
    App Escritorio->>Pantalla Escritorio: Mostrar imágenes en tiempo real
```

---

## 🛠️ Configuración y Desarrollo

### Requisitos Previos
* **Node.js** v16.0.0 o superior.
* **npm** v8.0.0 o superior.

### Instalación de Dependencias

1. Clona el repositorio e ingresa a la carpeta del proyecto.
2. Instala los módulos de Node:
   ```bash
   npm install
   ```
3. Recompila la base de datos SQLite nativa para que sea compatible con la versión de Electron instalada:
   ```bash
   npm run postinstall
   ```

### Ejecutar en Desarrollo

Para lanzar la aplicación de Electron localmente en modo desarrollo (con DevTools y opciones de recarga activadas):
```bash
npm start
```

---

## 📦 Tecnologías Utilizadas

* **Runtime**: [Electron](https://www.electronjs.org/) - Ejecución de escritorio multiplataforma.
* **Base de Datos**: [better-sqlite3](https://github.com/WiseLibs/better-sqlite3) - Almacenamiento local ultrarrápido y portable.
* **Servidor Web Interno**: [Express](https://expressjs.com/) - Pasarela local para carga de fotos móviles.
* **Middleware de Carga**: [Multer](https://github.com/expressjs/multer) - Manejador de multipart/form-data.
* **Documentación PDF**: [pdfkit](http://pdfkit.org/) - Motor de diseño de recibos y folios técnicos.
* **Códigos QR**: [qrcode](https://github.com/soldair/node-qrcode) - Generador de QR dinámicos en buffer.
* **Interfaz de Usuario**: HTML5, Vanilla JavaScript, CSS3 (con HSL adaptados, Glassmorphism, Micro-animaciones y soporte responsivo completo).
