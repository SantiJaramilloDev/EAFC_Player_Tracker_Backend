# EAFC Player Tracker - Backend (API)

Este proyecto corresponde a la API y el backend del **EAFC Player Tracker**. Brinda los endpoints necesarios para consultar información sobre jugadores, interactuar desde el frontend y administrar los datos necesarios para formar el "Dream Team".

## 🚀 Tecnologías

- **NestJS**: Framework de desarrollo de Node.js, estructurado y escalable.
- **TypeScript**: Tipado estático para un ecosistema de desarrollo más seguro y robusto.
- **MongoDB / Mongoose**: Base de datos NoSQL usada para el almacenamiento y esquematización de los datos de los jugadores.

---

## ⚙️ Instalación y Configuración

Para correr este proyecto en tu entorno local:

1. **Clona el repositorio y navega al directorio:**
   ```bash
   git clone <url-del-repositorio-backend>
   cd Backend # o el nombre de tu carpeta
   ```

2. **Instala las dependencias:**
   ```bash
   npm install
   ```

3. **Configura las variables de entorno:**
   Crea un archivo llamado `.env` en directorio principal y establece tu cadena de conexión (URL) a la base de datos de MongoDB:
   ```env
   MONGO_URL=mongodb+srv://<usuario>:<password>@<tu-cluster>.mongodb.net/
   ```

4. **Inicia la aplicación en modo desarrollo:**
   ```bash
   npm run start:dev
   ```
   *La API web estará disponible localmente para ser consumida por el Frontend.*
