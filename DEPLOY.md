# FullStudio — Guía de despliegue completa

## PASO 1 — Configurar Firebase

### 1.1 Crear el proyecto
1. Ve a https://console.firebase.google.com
2. Clic en **Add project** → ponle nombre → continúa
3. En el proyecto, activa:
   - **Authentication** → Sign-in method → **Email/Password** → habilitar
   - **Firestore Database** → Create database → modo **production**
   - Elige región (ej: `us-central1` o `southamerica-east1` para Colombia)

### 1.2 Obtener las credenciales
1. Firebase Console → ⚙️ Project settings → **Your apps** → Add app → Web (`</>`)
2. Registra la app, copia el objeto `firebaseConfig`
3. Abre el archivo `src/firebase/config.js` y pega tus valores:

```js
const firebaseConfig = {
  apiKey:            "TU_API_KEY",
  authDomain:        "TU_PROYECTO.firebaseapp.com",
  projectId:         "TU_PROYECTO",
  storageBucket:     "TU_PROYECTO.appspot.com",
  messagingSenderId: "TU_SENDER_ID",
  appId:             "TU_APP_ID"
};
```

---

## PASO 2 — Reglas de Firestore

1. Firebase Console → **Firestore** → pestaña **Rules**
2. Borra el contenido actual y pega el contenido de `src/firebase/firestore.rules`
3. Clic en **Publish**

---

## PASO 3 — Índices compuestos

Ve a **Firestore → Indexes → Composite → Add index** y crea los 20 índices:

| # | Colección | Campos en orden |
|---|-----------|-----------------|
| 1 | transactions | salonId ASC · cashRegisterId ASC · createdAt DESC |
| 2 | transactions | salonId ASC · type ASC · createdAt DESC |
| 3 | transactions | salonId ASC · type ASC · createdAt ASC |
| 4 | cash_registers | salonId ASC · status ASC · openedAt ASC |
| 5 | appointments | salonId ASC · date ASC |
| 6 | appointments | salonId ASC · employeeId ASC · date ASC · status ASC |
| 7 | appointments | salonId ASC · employeeId ASC · status ASC · date ASC |
| 8 | appointments | salonId ASC · source ASC · createdAt DESC |
| 9 | appointments | salonId ASC · cancelCode ASC · status ASC |
| 10 | employees | salonId ASC · name ASC |
| 11 | employees | salonId ASC · active ASC |
| 12 | services | salonId ASC · active ASC · name ASC |
| 13 | services | salonId ASC · active ASC |
| 14 | customers | salonId ASC · name ASC |
| 15 | customers | salonId ASC · phone ASC |
| 16 | customers | salonId ASC · createdAt ASC |
| 17 | slot_locks | salonId ASC · estilistaId ASC · fecha ASC |
| 18 | salons | createdAt DESC |
| 19 | salons | horario.bookingToken ASC · active ASC |
| 20 | users | createdAt DESC |

> Tip: cuando abras la app por primera vez y uses cada sección, la consola del navegador mostrará errores con **links directos** para crear los índices faltantes con un clic.

---

## PASO 4 — Crear el SuperAdmin

### 4.1 En Authentication
1. Firebase Console → **Authentication → Users → Add user**
   - Email: `admin@fullstudio.com`
   - Contraseña: (mínimo 8 caracteres, guárdala)
2. Copia el **UID** que aparece en la columna User UID

### 4.2 En Firestore
1. **Firestore → users → Add document**
2. **ID del documento** = el UID copiado del paso anterior
3. Agrega estos campos:

| Campo | Tipo | Valor |
|-------|------|-------|
| email | string | admin@fullstudio.com |
| displayName | string | SuperAdmin |
| role | string | superadmin |
| salonId | string | (vacío) |
| createdAt | timestamp | (now) |

---

## PASO 5 — Crear y configurar la cuenta Demo

### 5.1 Registrar desde la app
1. Abre la app → página Register
2. Regístrate con:
   - Email: `demo@fullstudio.com`
   - Contraseña: `demo1234`
   - Nombre del salón: `Salón Demo FullStudio`

### 5.2 Rellenar datos desde el SuperAdmin
1. Inicia sesión como SuperAdmin (`admin@fullstudio.com`)
2. El sistema te redirige al panel `/src/pages/admin.html`
3. Busca la sección **Cuenta Demo**
4. Localiza `demo@fullstudio.com` en la lista
5. Clic en **"Rellenar datos demo"** → carga automáticamente estilistas, servicios, clientes, caja y transacciones

### 5.3 Asignar plan Demo
1. En el panel SuperAdmin → **Gestión de Planes**
2. Busca el salón demo → asigna plan `demo`
3. Así no tiene restricciones de límites

---

## PASO 6 — Despliegue del hosting

### Opción A — Netlify (recomendado, más fácil)
1. Ve a https://netlify.com → New site → **Deploy manually**
2. Arrastra toda la carpeta del proyecto
3. Tu app queda en línea con una URL tipo `https://xxxx.netlify.app`

### Opción B — Firebase Hosting
1. Instala Firebase CLI: `npm install -g firebase-tools`
2. En la carpeta del proyecto: `firebase login`
3. `firebase init hosting` → selecciona tu proyecto → public directory: `.` (raíz)
4. `firebase deploy --only hosting`

### Opción C — GitHub Pages
1. Sube el proyecto a un repositorio en GitHub
2. Settings → Pages → Source: main branch → `/root`
3. Disponible en `https://tuusuario.github.io/tu-repo`

---

## PASO 7 — Verificación final

Abre la app y comprueba:
- [ ] Login con SuperAdmin → redirige al panel admin
- [ ] Login con demo@fullstudio.com → carga el dashboard con datos
- [ ] Sección Citas → muestra agenda
- [ ] Sección Caja → muestra transacciones
- [ ] Link de booking → `/src/pages/book.html?token=XXX` (token en Configuración → Horarios)

---

## Estructura de colecciones Firestore

```
salons/          → datos del salón (plan, horario, bookingToken)
users/           → usuarios con rol y salonId
employees/       → estilistas del salón
services/        → servicios ofrecidos
customers/       → clientes
appointments/    → citas
cash_registers/  → cajas abiertas/cerradas
transactions/    → ingresos y egresos
subscriptions/   → suscripciones de plan
slot_locks/      → bloqueos temporales de horario (booking)
```
