# FullStudio — Análisis de Implementación

## 1. Índices Firestore (`firestore.indexes.json`)

Se identificaron **20 índices compuestos** que el código necesita para funcionar sin errores en producción.
Están todos documentados en `src/firebase/firestore.indexes.json`.

### Cómo crearlos

**Opción A — Firebase CLI (recomendado):**
```bash
firebase login
firebase use fullfade
firebase deploy --only firestore:indexes
```

**Opción B — Consola del navegador (con Live Server abierto):**
1. Abre la app en el navegador
2. Abre DevTools → Consola
3. Pega el contenido de `src/firebase/generate-indexes.js`
4. Entra a cada link que aparece en la consola para crear el índice

**Opción C — Firebase Console manual:**
> Firebase Console → Firestore → Índices → Añadir índice

---

## 2. Problemas críticos a corregir antes de despliegue

### 🔴 2.1 Credenciales Firebase expuestas en `config.js`
**Archivo:** `src/firebase/config.js`
**Problema:** El `apiKey` y `appId` reales están hardcodeados en el repositorio.
**Solución recomendada:**
```js
// Usar variables de entorno con un build tool (Vite/Webpack/Parcel)
// O cargar config desde un endpoint propio en producción
// O al menos añadir config.js a .gitignore y usar un config.example.js
```
Si el proyecto se sube a GitHub con estas credenciales, cualquiera puede hacer queries a tu Firestore.

---

### 🔴 2.2 Reglas de seguridad en comentario
**Archivo:** `src/firebase/security-rules.js`
**Problema:** Todo el contenido está dentro de `/* ... */`. En la consola de Firebase solo debe pegarse el contenido sin el bloque de comentario, empezando por `rules_version = '2';`.
**Solución:** Al copiar al panel de Firebase Console → Firestore → Reglas, eliminar la línea `/*` del inicio y `*/` del final.

---

### 🔴 2.3 Inconsistencia de colección: `barbershops` vs `salons`
**Problema:** El código JS usa la colección `barbershops` en todos lados, pero las Security Rules usan `salons`. Esto hace que las reglas no protejan nada en producción.

| Archivo | Colección usada |
|---|---|
| `admin.js`, `barbershop.service.js`, `dashboard.js`, `horarios.js` | `barbershops` |
| `security-rules.js` | `salons` |

**Solución:** Cambiar en `security-rules.js` todas las referencias de `salons` → `barbershops`:
```
match /salons/{salonId}  →  match /barbershops/{barbershopId}
```
Y los helpers `salonActivo()`, `isMember()`, `isOwner()` que hacen `get(...salons/...)` deben apuntar a `barbershops`.

---

### 🔴 2.4 Inconsistencia de campo: `barbershopId` vs `salonId` en Security Rules
**Problema:** El código JS guarda los documentos con campo `barbershopId`, pero las reglas comparan `u.salonId`. Ejemplo en `transactions`:
```js
// Código JS (caja.js) guarda:
{ barbershopId: cajaBarbershopId, ... }

// Reglas chequean:
function isMember(salonId) { return u.salonId == salonId; }
allow create: if isMember(request.resource.data.salonId); // campo que no existe
```
**Solución:** Renombrar en las reglas `salonId` → `barbershopId` en todas las referencias a campos de documentos.

---

### 🟡 2.5 `slot_locks`: campo `barberoId` vs `estilistaId`
**Problema:** Las Security Rules validan `request.resource.data.barberoId` pero el código `book.js` guarda el campo como `estilistaId`.
```js
// book.js guarda:
{ estilistaId: sel.estilistaId, ... }

// security-rules.js valida:
&& request.resource.data.barberoId is string  // campo incorrecto
```
**Solución:** En las reglas, cambiar `barberoId` → `estilistaId`.

---

### 🟡 2.6 `subscribeNotificaciones` sin índice + campo `createdAt` ausente en `slot_locks`
**Problema:** `slot_locks.add()` en `book.js` usa `createdAt: firebase.firestore.FieldValue.serverTimestamp()`, que es correcto. Pero la regla de seguridad valida `request.resource.data.expira is timestamp` — asegúrate de que el campo `expira` se guarda siempre como `Date` o Timestamp de Firestore, no como string.

---

### 🟡 2.7 `getShopName()` nunca definida en contexto de `caja.js` al cerrar
**Archivo:** `caja.js` línea ~194
```js
const shopName = getShopName ? getShopName() : 'FullStudio';
```
La función `getShopName()` se usa también en `nominas.js` y `reportes.js`. Debe definirse en `helpers.js` o `dashboard.js` como función global, de lo contrario el nombre del salón no aparece en los PDFs/Excel.
**Solución:**
```js
// En helpers.js, agregar:
function getShopName() {
  return barbershop?.name || document.getElementById('shopName')?.textContent || 'FullStudio';
}
```

---

### 🟡 2.8 `canExportPDF()`, `canExportCSV()`, `canViewAdvReports()`, `canAddBarber()`, `canAddCliente()` — funciones de plan no definidas en utils
Estas funciones se usan en múltiples módulos (`reportes.js`, `nominas.js`, `barberos.js`, `clientes.js`) pero no están en ningún archivo del proyecto. Deben estar en `helpers.js` o `src/config/plans.js`.
**Solución:** Verificar que `src/config/plans.js` exporte/define `PLANS` y estas funciones globalmente. Si no, añadirlas:
```js
function canExportPDF()       { return ['pro','empresa'].includes(getCurrentPlan()); }
function canExportCSV()       { return ['pro','empresa'].includes(getCurrentPlan()); }
function canViewAdvReports()  { return ['pro','empresa'].includes(getCurrentPlan()); }
function canAddBarber(count)  { return isPlanActive() && count < (getPlan()?.maxBarbers || 2); }
function canAddCliente(count) { return isPlanActive() && count < (getPlan()?.maxClientes || 50); }
function canAddService(count) { return isPlanActive() && count < (getPlan()?.maxServices || 10); }
```

---

### 🟡 2.9 `showProPlaceholder()` — función usada en `reportes.js` pero no definida
Similar al punto anterior. Debe estar en `helpers.js`.

---

### 🟡 2.10 `isPlanActive()`, `getPlan()`, `getPlanName()`, `setPlanContext()` — orden de carga
Estas funciones de `helpers.js` o `plans.js` deben cargarse **antes** de `dashboard.js` en `dashboard.html`. Verificar el orden de los `<script>` tags.

---

## 3. Mejoras recomendadas para producción

### 🔵 3.1 `firestore.rules` separado del JS
Crear un archivo `src/firebase/firestore.rules` (sin la envoltura JS) listo para hacer `firebase deploy --only firestore:rules`.

### 🔵 3.2 Limpieza automática de `slot_locks` expirados
Los locks de 3 minutos se crean pero solo se borran si el usuario completa o cancela el flujo. Si abandona la página, el lock queda en Firestore hasta que otra consulta lo ignore por timestamp. Implementar una **Cloud Function** con `pubsub.schedule` cada 5 minutos para limpiar locks expirados:
```js
// functions/index.js
exports.limpiarLocks = functions.pubsub.schedule('every 5 minutes').onRun(async () => {
  const ahora = admin.firestore.Timestamp.now();
  const snap = await db.collection('slot_locks').where('expira', '<', ahora).get();
  const batch = db.batch();
  snap.docs.forEach(d => batch.delete(d.ref));
  await batch.commit();
});
```

### 🔵 3.3 `vercel.json` para rutas SPA
Sin un `vercel.json`, las URLs directas como `/src/pages/dashboard.html` o `/src/pages/book.html?t=XXX` pueden dar 404 al recargar en Vercel.
```json
// vercel.json
{
  "rewrites": [{ "source": "/(.*)", "destination": "/$1" }],
  "headers": [
    {
      "source": "/(.*)",
      "headers": [{ "key": "X-Content-Type-Options", "value": "nosniff" }]
    }
  ]
}
```

### 🔵 3.4 Índice de `firestore.indexes.json` — campo `horario.bookingToken`
Los campos anidados con punto (`horario.bookingToken`) son válidos en Firestore, pero **solo funcionan si el campo está indexado como field override** además del índice compuesto. Añadir en Firebase Console → Firestore → Índices → Exemptions si hay problemas.

### 🔵 3.5 `localStorage` para notificaciones leídas — sin fallback en Safari privado
`notificaciones.js` usa `localStorage` y tiene el try/catch correcto. ✅ Sin cambios.

### 🔵 3.6 Número de WhatsApp de ventas hardcodeado
`suscripcion.js` línea ~62:
```js
window.open(`https://wa.me/573000000000?text=${msg}`, '_blank');
```
Reemplazar por el número real del negocio antes de desplegar.

---

## 4. Resumen de prioridad

| Prioridad | Item | Impacto |
|---|---|---|
| 🔴 CRÍTICO | 2.1 Credenciales expuestas | Seguridad |
| 🔴 CRÍTICO | 2.2 Reglas en comentario | Sin protección DB |
| 🔴 CRÍTICO | 2.3 barbershops vs salons | Reglas no aplican |
| 🔴 CRÍTICO | 2.4 barbershopId vs salonId | Reglas no aplican |
| 🟡 ALTO | 2.5 barberoId vs estilistaId | Locks no validados |
| 🟡 ALTO | 2.7 getShopName() | PDFs sin nombre |
| 🟡 ALTO | 2.8-2.9 funciones de plan | Módulos rompen en runtime |
| 🔵 MEDIO | 3.2 Cloud Function locks | Limpieza automática |
| 🔵 MEDIO | 3.3 vercel.json | URLs directas en prod |
| 🔵 BAJO | 3.6 WhatsApp hardcodeado | Datos incorrectos |
