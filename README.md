# App Citas

Aplicación híbrida desarrollada con **Ionic + Angular** para visualizar y gestionar citas famosas. El proyecto fue construido como solución para un taller académico enfocado en navegación, comunicación entre componentes, validación de formularios y persistencia local.

## Características

- Visualización de una **cita aleatoria** en la pantalla principal.
- Gestión de citas: **agregar** y **eliminar** registros.
- Pantalla de **configuración** con preferencia persistente.
- Comunicación entre componentes usando **`@Input`** y **`@Output`**.
- Validación de formularios con Angular.
- Persistencia local con **Preferences**.
- Soporte para **SQLite nativo** en Android/iOS mediante Capacitor.

## Tecnologías utilizadas

- **Ionic 8**
- **Angular 20**
- **Capacitor**
- **@capacitor/preferences**
- **@capacitor-community/sqlite**

## Estructura principal

```text
src/app/
├── components/
│   ├── quote-card/
│   ├── quote-form/
│   ├── quote-list-item/
│   └── settings-toggle/
├── home/
├── quotes-management/
├── settings/
├── models/
└── services/
```

## Funcionalidad por pantalla

### Inicio
- Muestra una cita aleatoria.
- Evita repetir la misma cita dos veces seguidas cuando hay más de una disponible.
- Permite navegar a gestión de citas y configuración.

### Gestión de citas
- Formulario para registrar nuevas citas.
- Validaciones:
  - cita obligatoria
  - mínimo 5 caracteres para la cita
  - autor obligatorio
  - mínimo 2 caracteres para el autor
- Listado dinámico de citas con opción de eliminar.

### Configuración
- Permite activar o desactivar la opción **“permitir eliminar citas en el inicio”**.
- La preferencia queda guardada entre ejecuciones.

## Persistencia

El proyecto usa una estrategia híbrida según el entorno:

- **Web / navegador:** las citas y configuraciones se almacenan con **`@capacitor/preferences`**.
- **Android / iOS nativo:** las citas usan **SQLite real** mediante **`@capacitor-community/sqlite`**.
- **Fallback:** si SQLite nativo no está disponible, la aplicación continúa funcionando con **Preferences**.

## Requisitos previos

Para ejecución web:

- Node.js 20+
- npm

Para ejecución Android nativa:

- Android Studio
- Android SDK

## Ejecución local (web)

```bash
npm install
npm start
```

Luego abrí:

```text
http://localhost:4200
```

## Ejecución en Android

Generar artefactos web:

```bash
npm run build
```

Sincronizar Capacitor con Android:

```bash
npx cap sync android
```

Abrir el proyecto nativo:

```bash
npx cap open android
```

## Scripts disponibles

```bash
npm start   # Levanta servidor de desarrollo
npm run build   # Genera salida web en /www
npm test    # Ejecuta pruebas
npm run lint # Ejecuta análisis estático
```

## Estado del proyecto

El flujo completo fue probado exitosamente en entorno web:

- navegación entre pantallas
- validaciones del formulario
- alta y baja de citas
- persistencia de configuraciones
- persistencia de citas

## Repositorio

- GitHub: <https://github.com/VictorSepulveda1994/app-citas>

## Autor

**Víctor Sepúlveda**
