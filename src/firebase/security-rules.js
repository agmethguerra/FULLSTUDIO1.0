/*
 * FullStudio — Reglas de Seguridad Firestore
 * Copia el contenido de firestore.rules en Firebase Console > Firestore > Reglas
 * O despliega con: firebase deploy --only firestore:rules
 */
/*
rules_version = '2';
service cloud.firestore {
  match /databases/{database}/documents {

    function isAuth() {
      return request.auth != null;
    }
    function getUserData() {
      return get(/databases/$(database)/documents/users/$(request.auth.uid)).data;
    }
    function isSuperAdmin() {
      return isAuth() && getUserData().role == 'superadmin';
    }
    function isMember(salonId) {
      let u = getUserData();
      return isAuth() && u.salonId == salonId;
    }
    function isOwner(salonId) {
      let u = getUserData();
      return isAuth() && u.salonId == salonId && u.role == 'owner';
    }
    function canRead(docSalonId) {
      return isSuperAdmin() || isMember(docSalonId);
    }
    function salonActivo(salonId) {
      return exists(/databases/$(database)/documents/salons/$(salonId))
          && get(/databases/$(database)/documents/salons/$(salonId)).data.active == true;
    }

    match /users/{userId} {
      allow read:  if isAuth() && (request.auth.uid == userId || isSuperAdmin());
      allow write: if isAuth() && (request.auth.uid == userId || isSuperAdmin());
    }

    match /salons/{salonId} {
      allow create: if isAuth();
      allow read:   if isSuperAdmin() || isMember(salonId) || true;
      allow update, delete: if isSuperAdmin() || isOwner(salonId);
    }

    match /transactions/{txId} {
      allow read:   if canRead(resource.data.salonId);
      allow create: if isSuperAdmin() || isMember(request.resource.data.salonId);
      allow delete: if isSuperAdmin() || isOwner(resource.data.salonId);
    }

    match /cash_registers/{cajaId} {
      allow read:   if canRead(resource.data.salonId);
      allow create: if isSuperAdmin() || isMember(request.resource.data.salonId);
      allow update: if isSuperAdmin() || (
                      isMember(resource.data.salonId)
                      && request.resource.data.salonId == resource.data.salonId
                    );
    }

    match /customers/{clienteId} {
      allow read:   if isSuperAdmin() || isMember(resource.data.salonId);
      allow create: if isSuperAdmin()
                    || isMember(request.resource.data.salonId)
                    || (request.resource.data.source == 'booking_link'
                        && salonActivo(request.resource.data.salonId));
      allow update: if isSuperAdmin() || isMember(resource.data.salonId);
      allow delete: if isSuperAdmin() || isOwner(resource.data.salonId);
    }

    match /employees/{empId} {
      allow read:   if isSuperAdmin() || isMember(resource.data.salonId) || true;
      allow create: if isSuperAdmin() || isOwner(request.resource.data.salonId);
      allow update: if isSuperAdmin() || isOwner(resource.data.salonId);
      allow delete: if isSuperAdmin();
    }

    match /services/{srvId} {
      allow read:   if isSuperAdmin() || isMember(resource.data.salonId) || true;
      allow create: if isSuperAdmin() || isOwner(request.resource.data.salonId);
      allow update: if isSuperAdmin() || isOwner(resource.data.salonId);
      allow delete: if isSuperAdmin();
    }

    match /appointments/{citaId} {
      allow read:   if isSuperAdmin() || isMember(resource.data.salonId) || true;
      allow create: if isSuperAdmin()
                    || isMember(request.resource.data.salonId)
                    || (request.resource.data.source == 'booking_link'
                        && salonActivo(request.resource.data.salonId));
      allow update: if isSuperAdmin()
                    || isMember(resource.data.salonId)
                    || (resource.data.source == 'booking_link'
                        && salonActivo(resource.data.salonId)
                        && request.resource.data.status     == 'cancelled'
                        && request.resource.data.salonId    == resource.data.salonId
                        && request.resource.data.employeeId == resource.data.employeeId);
      allow delete: if isSuperAdmin() || isOwner(resource.data.salonId);
    }

    match /subscriptions/{subId} {
      allow read:  if isSuperAdmin() || isOwner(resource.data.salonId);
      allow write: if isSuperAdmin();
    }

    match /slot_locks/{lockId} {
      allow read:   if isSuperAdmin() || isMember(resource.data.salonId) || true;
      allow create: if salonActivo(request.resource.data.salonId)
                    && request.resource.data.estilistaId is string
                    && request.resource.data.fecha       is string
                    && request.resource.data.hora        is string
                    && request.resource.data.expira      is timestamp;
      allow delete: if isSuperAdmin() || isMember(resource.data.salonId) || true;
    }

  }
}
*/