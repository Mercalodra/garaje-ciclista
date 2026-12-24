# Garaje Ciclista

Progressive Web App (PWA) moderna, en español y con diseño oscuro/deportivo (**naranja Strava** `#FC4C02` + **azul Garmin** `#007CC3`), diseñada para ciclistas de **Ruta** y **MTB**.

## Módulos principales

1. **Mi Garaje (Dashboard):** Control de 2 bicicletas principales (Ruta y MTB) con nombre, modelo, medida de llantas, peso, kilómetros y horas acumuladas, edición rápida y gráficos de progreso con **Recharts**.
2. **Tracker de Mantenimiento Automático:** Seguimiento de desgaste de componentes (cadena, pastillas de freno, llantas, cables/cambios, más **líquido tubeless** y **servicio de suspensión** para MTB) con barras verde/amarillo/rojo, botón de reinicio rápido e historial de servicios.
3. **Integración con Strava / Importador GPX:**
   - Arquitectura OAuth2 lista (`/api/strava/auth` y `/api/strava/callback`) + modal guía para vincular `Client ID` y `Client Secret`.
   - Importador local de archivos `.GPX` (y ruta de ejemplo en 1 clic) con mapa interactivo **Leaflet**, cálculo de distancia/desnivel, perfil de elevación y asignación directa a la bici de Ruta o MTB sumando automáticamente el desgaste a sus componentes.
4. **Herramientas Pre-Salida:**
   - Calculadora rápida de presión de llantas (**PSI / BAR**) según modalidad, peso del ciclista, ancho de cubierta, tubeless/cámara y condición del terreno.
   - Calculadora de **hidratación, carbohidratos y electrolitos** según distancia, desnivel y clima.
5. **Diario de Rodadas con Amigos:** Registro de salidas favoritas con filtros, compañeros y notas, además de un generador de **Tarjeta para WhatsApp** descargable en PNG o lista para compartir por texto.

## Stack técnico

- **Next.js 15** (App Router) + **React 19** + **TypeScript**
- **Tailwind CSS**
- **Lucide Icons**
- **Leaflet.js** (mapas interactivos GPX)
- **Recharts** (gráficos de progreso y altimetría)
- **localStorage** para persistencia local + PWA (`manifest.json` + Service Worker)

## Ejecución local

```bash
npm install
npm run dev
```

Abre `http://localhost:3000` en tu navegador.

## Configuración opcional de Strava OAuth2

1. Crea una aplicación en [strava.com/settings/api](https://www.strava.com/settings/api).
2. Copia `.env.example` a `.env.local`.
3. Completa tus credenciales:

```env
STRAVA_CLIENT_ID=tu_client_id_aqui
STRAVA_CLIENT_SECRET=tu_client_secret_aqui
NEXT_PUBLIC_STRAVA_REDIRECT_URI=http://localhost:3000/api/strava/callback
```
