/**
 * FullStudio — Generador de Índices Firestore
 * =============================================
 * Pega este script en la consola del navegador con la app abierta en Live Server.
 * Abre cada enlace para crear el índice directamente en Firebase Console.
 *
 * También puedes copiar el JSON de firestore.indexes.json y subirlo con:
 *   firebase deploy --only firestore:indexes
 */

(function generateIndexLinks() {
  // Lee el projectId de la config Firebase ya cargada en la página
  const projectId = firebase?.app()?.options?.projectId || 'TU_PROJECT_ID';
  const base = `https://console.firebase.google.com/project/${projectId}/firestore/indexes`;

  /**
   * Genera el link de creación directa de un índice en Firebase Console.
   * Firebase Console acepta parámetros para pre-rellenar el formulario.
   */
  function indexLink(collection, fields) {
    // Formato de fields: [{field, order}] → "field:order,field:order"
    const fieldStr = fields.map(f => `${f.field}:${f.order}`).join(',');
    return `${base}?create_composite=${encodeURIComponent(collection)}:${encodeURIComponent(fieldStr)}`;
  }

  const indexes = [
    // ── TRANSACTIONS ──────────────────────────────────────────────────────────
    {
      col: 'transactions',
      desc: 'Caja: transacciones por barbershopId + cashRegisterId (tiempo real)',
      fields: [
        { field: 'barbershopId',   order: 'ASCENDING' },
        { field: 'cashRegisterId', order: 'ASCENDING' },
        { field: 'createdAt',      order: 'DESCENDING' }
      ]
    },
    {
      col: 'transactions',
      desc: 'Dashboard KPI + Reportes: ingresos por barbershopId + type + createdAt DESC',
      fields: [
        { field: 'barbershopId', order: 'ASCENDING' },
        { field: 'type',         order: 'ASCENDING' },
        { field: 'createdAt',    order: 'DESCENDING' }
      ]
    },
    {
      col: 'transactions',
      desc: 'Reportes factura: ingresos por período (createdAt ASC)',
      fields: [
        { field: 'barbershopId', order: 'ASCENDING' },
        { field: 'type',         order: 'ASCENDING' },
        { field: 'createdAt',    order: 'ASCENDING' }
      ]
    },

    // ── CASH_REGISTERS ────────────────────────────────────────────────────────
    {
      col: 'cash_registers',
      desc: 'Caja: caja abierta hoy (barbershopId + status + openedAt)',
      fields: [
        { field: 'barbershopId', order: 'ASCENDING' },
        { field: 'status',       order: 'ASCENDING' },
        { field: 'openedAt',     order: 'ASCENDING' }
      ]
    },

    // ── APPOINTMENTS ─────────────────────────────────────────────────────────
    {
      col: 'appointments',
      desc: 'Citas: agenda próxima por barbershopId + date ASC',
      fields: [
        { field: 'barbershopId', order: 'ASCENDING' },
        { field: 'date',         order: 'ASCENDING' }
      ]
    },
    {
      col: 'appointments',
      desc: 'Citas: chequeo de conflicto por employeeId + date + status',
      fields: [
        { field: 'barbershopId', order: 'ASCENDING' },
        { field: 'employeeId',   order: 'ASCENDING' },
        { field: 'date',         order: 'ASCENDING' },
        { field: 'status',       order: 'ASCENDING' }
      ]
    },
    {
      col: 'appointments',
      desc: 'Nóminas: citas completadas por empleado en período (date ASC)',
      fields: [
        { field: 'barbershopId', order: 'ASCENDING' },
        { field: 'employeeId',   order: 'ASCENDING' },
        { field: 'status',       order: 'ASCENDING' },
        { field: 'date',         order: 'ASCENDING' }
      ]
    },
    {
      col: 'appointments',
      desc: 'Notificaciones: citas por source=booking_link + createdAt DESC',
      fields: [
        { field: 'barbershopId', order: 'ASCENDING' },
        { field: 'source',       order: 'ASCENDING' },
        { field: 'createdAt',    order: 'DESCENDING' }
      ]
    },
    {
      col: 'appointments',
      desc: 'Booking público: búsqueda por cancelCode + status',
      fields: [
        { field: 'barbershopId', order: 'ASCENDING' },
        { field: 'cancelCode',   order: 'ASCENDING' },
        { field: 'status',       order: 'ASCENDING' }
      ]
    },

    // ── EMPLOYEES ────────────────────────────────────────────────────────────
    {
      col: 'employees',
      desc: 'Estilistas: listado ordenado por nombre',
      fields: [
        { field: 'barbershopId', order: 'ASCENDING' },
        { field: 'name',         order: 'ASCENDING' }
      ]
    },
    {
      col: 'employees',
      desc: 'Estilistas activos: filtro por barbershopId + active',
      fields: [
        { field: 'barbershopId', order: 'ASCENDING' },
        { field: 'active',       order: 'ASCENDING' }
      ]
    },

    // ── SERVICES ─────────────────────────────────────────────────────────────
    {
      col: 'services',
      desc: 'Servicios activos ordenados por nombre',
      fields: [
        { field: 'barbershopId', order: 'ASCENDING' },
        { field: 'active',       order: 'ASCENDING' },
        { field: 'name',         order: 'ASCENDING' }
      ]
    },
    {
      col: 'services',
      desc: 'Servicios activos (booking público + modal citas)',
      fields: [
        { field: 'barbershopId', order: 'ASCENDING' },
        { field: 'active',       order: 'ASCENDING' }
      ]
    },

    // ── CUSTOMERS ────────────────────────────────────────────────────────────
    {
      col: 'customers',
      desc: 'Clientes: listado ordenado por nombre',
      fields: [
        { field: 'barbershopId', order: 'ASCENDING' },
        { field: 'name',         order: 'ASCENDING' }
      ]
    },
    {
      col: 'customers',
      desc: 'Clientes: búsqueda por teléfono (booking público)',
      fields: [
        { field: 'barbershopId', order: 'ASCENDING' },
        { field: 'phone',        order: 'ASCENDING' }
      ]
    },
    {
      col: 'customers',
      desc: 'Reportes: clientes nuevos del mes',
      fields: [
        { field: 'barbershopId', order: 'ASCENDING' },
        { field: 'createdAt',    order: 'ASCENDING' }
      ]
    },

    // ── SLOT_LOCKS ───────────────────────────────────────────────────────────
    {
      col: 'slot_locks',
      desc: 'Locks temporales de slots: barbershopId + estilistaId + fecha',
      fields: [
        { field: 'barbershopId', order: 'ASCENDING' },
        { field: 'estilistaId',  order: 'ASCENDING' },
        { field: 'fecha',        order: 'ASCENDING' }
      ]
    },

    // ── BARBERSHOPS ──────────────────────────────────────────────────────────
    {
      col: 'barbershops',
      desc: 'Admin: listado de negocios ordenado por createdAt DESC',
      fields: [
        { field: 'createdAt', order: 'DESCENDING' }
      ]
    },
    {
      col: 'barbershops',
      desc: 'Booking público: buscar por token + active',
      fields: [
        { field: 'horario.bookingToken', order: 'ASCENDING' },
        { field: 'active',               order: 'ASCENDING' }
      ]
    },

    // ── USERS ────────────────────────────────────────────────────────────────
    {
      col: 'users',
      desc: 'Admin: listado de usuarios por createdAt DESC',
      fields: [
        { field: 'createdAt', order: 'DESCENDING' }
      ]
    }
  ];

  console.clear();
  console.log('%c🔥 FullStudio — Índices Firestore a crear', 'font-size:16px;font-weight:bold;color:#C9A84C');
  console.log(`%cProyecto: ${projectId}`, 'color:#888');
  console.log(`%c${'─'.repeat(60)}`, 'color:#444');

  indexes.forEach((idx, i) => {
    const n = String(i + 1).padStart(2, '0');
    const fieldsSummary = idx.fields.map(f => `${f.field} ${f.order === 'ASCENDING' ? '↑' : '↓'}`).join(' + ');
    console.groupCollapsed(
      `%c[${n}] ${idx.col} — ${idx.desc}`,
      'color:#fff;background:#1a1a1a;padding:2px 6px;border-radius:3px'
    );
    console.log(`%cCampos: ${fieldsSummary}`, 'color:#C9A84C');
    console.log(`%cLink:`, 'color:#888', indexLink(idx.col, idx.fields));
    console.groupEnd();
  });

  console.log('\n');
  console.log('%c✅ Total de índices:', 'color:#2f9e44;font-weight:bold', indexes.length);
  console.log('%c💡 Alternativa más rápida:', 'color:#888');
  console.log('   firebase deploy --only firestore:indexes');
  console.log('   (requiere Firebase CLI y el archivo firestore.indexes.json)');
  console.log('\n');
  console.log('%c⚠️  Nota:', 'color:#e03131;font-weight:bold',
    'Los índices de 1 campo (solo barbershopId sin .orderBy) los crea Firestore automáticamente.\n' +
    'Solo necesitas crear los índices COMPUESTOS listados arriba.');

  // Abrir todos los links automáticamente (usar con cuidado; el navegador puede bloquear pop-ups)
  // Comenta las siguientes líneas si no deseas que se abran solos.
  // indexes.forEach(idx => window.open(indexLink(idx.col, idx.fields), '_blank'));

  return `${indexes.length} índices listados. Revisa la consola.`;
})();
