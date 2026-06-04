// FullStudio — Servicio de Salóns (multi-tenant)

const SalonService = {

  // Crear salón al registrarse
  async create(ownerId, data) {
    // Fecha de vencimiento del trial: 14 días desde hoy
    const trialExpires = new Date();
    trialExpires.setDate(trialExpires.getDate() + 14);
    trialExpires.setHours(0, 0, 0, 0); // 00:00 del día 15

    const ref = await db.collection('salons').add({
      ownerId,
      name:           data.name,
      address:        data.address  || '',
      phone:          data.phone    || '',
      plan:           'trial',
      planExpiresAt:  trialExpires,
      planActiveAt:   new Date(),
      active:         true,
      createdAt:      firebase.firestore.FieldValue.serverTimestamp()
    });

    // Crear doc de usuario con teléfono del owner incluido
    await db.collection('users').doc(ownerId).set({
      email:        data.email,
      displayName:  data.displayName,
      phone:        data.phone || '',
      salonId: ref.id,
      role:         'owner',
      createdAt:    firebase.firestore.FieldValue.serverTimestamp()
    });

    return ref.id;
  },

  // Obtener salón por ID
  async getById(salonId) {
    const doc = await db.collection('salons').doc(salonId).get();
    return doc.exists ? { id: doc.id, ...doc.data() } : null;
  },

  // Obtener salón del usuario actual
  async getMyBarbershop(userId) {
    const userDoc = await db.collection('users').doc(userId).get();
    if (!userDoc.exists) return null;
    const { salonId } = userDoc.data();
    return this.getById(salonId);
  },

  // Obtener datos del usuario (rol, salonId)
  async getUserData(userId) {
    const doc = await db.collection('users').doc(userId).get();
    return doc.exists ? { id: doc.id, ...doc.data() } : null;
  },

  // Actualizar salón
  async update(salonId, data) {
    await db.collection('salons').doc(salonId).update({
      ...data,
      updatedAt: firebase.firestore.FieldValue.serverTimestamp()
    });
  }
};
