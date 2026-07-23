# PokéStore ⚡ - E-commerce Mobile (React Native + Expo)

¡Bienvenido a **PokéStore**! Esta es la versión móvil de nuestra tienda de Pokémon de Kanto. La aplicación está desarrollada con **React Native** y **Expo Go**, consumiendo la API pública de Pokémon (PokeAPI) y persistiendo los datos de stock y órdenes de compra en tiempo real usando **Firebase Firestore**.

---

## 🚀 Características del Proyecto

* **Inicio de Sesión Simulado:** Sesión persistente mediante `AsyncStorage` para recordar al usuario logueado.
* **Catálogo de Pokémon:** Lista en dos columnas con imágenes optimizadas y selector horizontal para filtrar por tipos (Fuego, Agua, Planta, Eléctrico, etc.).
* **Detalle del Pokémon:** Vista interactiva del Pokémon seleccionado con sus estadísticas base representadas en barras visuales y selector de cantidad según stock.
* **Carrito de Compras:**
  * Contador dinámico de productos en la barra de navegación en tiempo real.
  * Modificación de cantidades y eliminación de ítems directamente desde el carrito.
  * **Persistencia Local:** El carrito no se borra si se cierra la app, gracias a la sincronización con `AsyncStorage`.
* **Checkout e Integración con Firebase:** Formulario integrado que registra las órdenes de compra reales en la base de datos de **Firebase Firestore**.
* **Diseño Premium:** Interfaz oscura (dark mode) con colores curados y armoniosos inspirados en el mundo Pokémon.

---

## 🛠️ Tecnologías y Librerías Utilizadas

* **React Native & Expo SDK 57**
* **Expo Router:** Enrutamiento nativo y barra de pestañas inferior (`unstable-native-tabs`).
* **Firebase SDK:** Conexión y persistencia con Firestore Database.
* **AsyncStorage:** Persistencia local para el carrito y sesión del usuario.
* **Expo Image:** Renderizado rápido de imágenes con almacenamiento en caché optimizado.

---

## 📁 Estructura del Proyecto

```text
poke-store/
├── assets/                  # Recursos estáticos (íconos, imágenes de pestañas)
├── src/
│   ├── app/                 # Pantallas principales y rutas (Expo Router)
│   │   ├── _layout.tsx      # Configuración del Stack de navegación y proveedores
│   │   ├── index.tsx        # Pantalla de Catálogo
│   │   ├── explore.tsx      # Pantalla del Carrito (anteriormente Explore)
│   │   └── detail.tsx       # Pantalla de detalles del Pokémon (como subcomponente)
│   ├── components/          # Componentes compartidos de la UI y AppTabs
│   ├── context/             # Proveedores de estado global (AuthContext y CartContext)
│   ├── data/                # Configuración de Firebase y servicios de Firestore
│   └── services/            # Servicios de consumo de PokeAPI y manejo de Stock
├── .env                     # Variables de entorno (Firebase config)
└── app.json                 # Configuración de la App (Splash, iconos, plugins)
```

---

## Ejecutar el proyecto localmente

Requisitos previos, tener instalado Node.js y la app Expo Go en el celular o en el emulador.

crear el .env

```env
EXPO_PUBLIC_FIREBASE_API_KEY="tu-api-key"
EXPO_PUBLIC_FIREBASE_AUTH_DOMAIN="tu-auth-domain"
EXPO_PUBLIC_FIREBASE_PROJECT_ID="tu-project-id"
EXPO_PUBLIC_FIREBASE_STORAGE_BUCKET="tu-storage-bucket"
EXPO_PUBLIC_FIREBASE_MESSAGING_SENDER_ID="tu-sender-id"
EXPO_PUBLIC_FIREBASE_APP_ID="tu-app-id"
```

En la terminal, dentro de la carpeta poke-store, ejecuta:

```bash
npm install
```

Iniciar el Servidor de Desarrollo

```bash
npx expo start
```
### 5. Cargar los Pokémon en Firestore (Seeder)
Si la base de datos de Firestore está vacía, puedes poblar la colección `pokemon_stock` con los 151 Pokémon de Kanto ejecutando el script seeder:

```bash
node --env-file=.env scripts/loadKanto151.mjs
```
