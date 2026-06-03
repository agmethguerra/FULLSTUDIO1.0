// FullStudio — Módulo de Estilistas (soft delete, tiempo real, límite de plan, edición, foto)

let estilistasBarbershopId = null;
let _estilistaFotoBase64   = null;   // base64 de la foto pendiente de guardar
let _estilistaFotoQuitada  = false;  // flag: el usuario explícitamente quitó la foto existente

function initEstilistas(barbershopId) {
  estilistasBarbershopId = barbershopId;
  subscribeEstilistas();

  document.getElementById('addEstilistaBtn').addEventListener('click', () => {
    if (!isPlanActive()) { Toast.error('Tu plan ha expirado.'); return; }
    _abrirModalEstilista(null);
  });
  document.getElementById('guardarEstilista').addEventListener('click', guardarEstilista);
}

// ─── Abrir modal ─────────────────────────────────────────────────────────────
function _abrirModalEstilista(estilista) {
  const esEdicion = !!estilista;

  // Título y botón
  document.getElementById('modalEstilistaTitulo').textContent = esEdicion ? 'Editar Estilista' : 'Añadir Estilista';
  document.getElementById('guardarEstilistaTxt').textContent  = esEdicion ? 'Guardar cambios' : 'Guardar estilista';

  // Campos de texto
  document.getElementById('estilistaEditId').value        = esEdicion ? estilista.id : '';
  document.getElementById('estilistaNombre').value        = esEdicion ? (estilista.name        || '') : '';
  document.getElementById('estilistaTelefono').value      = esEdicion ? (estilista.phone       || '') : '';
  document.getElementById('estilistaEspecialidad').value  = esEdicion ? (estilista.specialty   || '') : '';

  // Reset foto
  _estilistaFotoBase64  = null;
  _estilistaFotoQuitada = false;
  document.getElementById('estilistaFotoInput').value = '';
  document.getElementById('estilistaFotoNombre').textContent = 'Sin foto seleccionada';

  const preview  = document.getElementById('estilistaFotoPreview');
  const quitarBtn = document.getElementById('estilistaFotoQuitarBtn');

  if (esEdicion && estilista.photoBase64) {
    preview.innerHTML = `<img src="${estilista.photoBase64}" style="width:100%;height:100%;object-fit:cover;border-radius:50%" />`;
    quitarBtn.style.display = 'block';
    document.getElementById('estilistaFotoNombre').textContent = 'Foto actual';
  } else {
    const initials = esEdicion
      ? (estilista.name || '?').split(' ').map(n => n[0]).slice(0,2).join('').toUpperCase()
      : '?';
    preview.textContent = initials;
    preview.style.fontSize = '1.5rem';
    quitarBtn.style.display = 'none';
  }

  // Limpiar errores de validación
  ['estilistaNombre','estilistaTelefono'].forEach(id =>
    Validate.markField(document.getElementById(id), null));

  openModal('modalEstilista');
}

// ─── Preview de foto al seleccionar archivo ───────────────────────────────────
function previsualizarFoto(input) {
  const file = input.files[0];
  if (!file) return;

  // Validaciones de archivo
  const maxMB = 2;
  if (file.size > maxMB * 1024 * 1024) {
    Toast.error(`La foto no puede superar ${maxMB} MB.`);
    input.value = '';
    return;
  }
  if (!file.type.startsWith('image/')) {
    Toast.error('Solo se permiten archivos de imagen (JPG, PNG, WebP).');
    input.value = '';
    return;
  }

  const reader = new FileReader();
  reader.onload = e => {
    _estilistaFotoBase64  = e.target.result;
    _estilistaFotoQuitada = false;

    const preview = document.getElementById('estilistaFotoPreview');
    preview.innerHTML = `<img src="${_estilistaFotoBase64}" style="width:100%;height:100%;object-fit:cover;border-radius:50%" />`;

    document.getElementById('estilistaFotoNombre').textContent = file.name;
    document.getElementById('estilistaFotoQuitarBtn').style.display = 'block';
  };
  reader.readAsDataURL(file);
}

// ─── Quitar foto ─────────────────────────────────────────────────────────────
function quitarFotoEstilista() {
  _estilistaFotoBase64  = null;
  _estilistaFotoQuitada = true;

  const nombre    = document.getElementById('estilistaNombre').value.trim();
  const initials  = nombre
    ? nombre.split(' ').map(n => n[0]).slice(0,2).join('').toUpperCase()
    : '?';
  const preview   = document.getElementById('estilistaFotoPreview');
  preview.innerHTML   = '';
  preview.textContent = initials;

  document.getElementById('estilistaFotoInput').value   = '';
  document.getElementById('estilistaFotoNombre').textContent = 'Sin foto seleccionada';
  document.getElementById('estilistaFotoQuitarBtn').style.display = 'none';
}

// ─── Suscripción en tiempo real ───────────────────────────────────────────────
let _allEstilistas = [];

function subscribeEstilistas() {
  const unsub = db.collection('employees')
    .where('barbershopId', '==', estilistasBarbershopId)
    .orderBy('name')
    .onSnapshot(snap => {
      const newIds = new Set(snap.docChanges().filter(ch => ch.type === 'added').map(ch => ch.doc.id));
      _allEstilistas = snap.docs.map(d => ({ id: d.id, ...d.data() }));
      renderEstilistas(_allEstilistas, newIds);
    }, err => console.error('Error estilistas realtime:', err));
  RealtimeManager.register('estilistas', unsub);
}

// ─── Render de tarjetas ───────────────────────────────────────────────────────
function renderEstilistas(todos, newIds = new Set()) {
  const activos   = todos.filter(b => b.active);
  const inactivos = todos.filter(b => !b.active);

  let html = '';
  if (activos.length === 0) {
    html += '<div class="empty-state"><i class="bi bi-stars empty-icon"></i><p>No hay estilistas activos.</p></div>';
  } else {
    html += activos.map(d => tarjetaEstilista(d, true, newIds.has(d.id))).join('');
  }
  if (inactivos.length > 0) {
    html += `<div style="margin:24px 0 10px;font-size:0.78rem;font-weight:600;letter-spacing:.07em;
                         text-transform:uppercase;color:var(--muted)">Dados de baja</div>
             ${inactivos.map(d => tarjetaEstilista(d, false)).join('')}`;
  }
  document.getElementById('estilistasList').innerHTML = html;
}

function tarjetaEstilista(d, activo, isNew = false) {
  const initials  = d.name.split(' ').map(n => n[0]).slice(0,2).join('').toUpperCase();
  const avatarBg  = activo ? 'var(--accent-light)' : 'var(--surface2)';
  const avatarC   = activo ? 'var(--accent)'       : 'var(--muted)';
  const nameStyle = activo ? 'font-weight:600'     : 'font-weight:600;color:var(--muted);text-decoration:line-through';
  const opacity   = activo ? '1' : '0.6';

  const avatarHtml = d.photoBase64
    ? `<div style="width:44px;height:44px;border-radius:50%;overflow:hidden;flex-shrink:0;border:1px solid ${activo ? 'rgba(0,0,0,0.08)' : 'var(--border)'}">
         <img src="${d.photoBase64}" style="width:100%;height:100%;object-fit:cover" />
       </div>`
    : `<div style="width:44px;height:44px;border-radius:50%;background:${avatarBg};border:1px solid ${activo ? 'rgba(0,0,0,0.08)' : 'var(--border)'};
                  display:flex;align-items:center;justify-content:center;font-weight:600;color:${avatarC};flex-shrink:0">${initials}</div>`;

  const badge = activo
    ? `<span class="badge badge-success">Activo</span>`
    : `<span class="badge" style="background:var(--surface2);color:var(--muted)">Baja</span>`;

  const editBtn = `<button class="btn btn-ghost" style="font-size:0.8rem;padding:6px 10px;"
                           onclick="editarEstilista('${d.id}')"><i class="bi bi-pencil"></i> Editar</button>`;

  const toggleBtn = activo
    ? `<button class="btn btn-ghost" style="font-size:0.8rem;padding:6px 10px;color:var(--danger)"
               onclick="desactivarEstilista('${d.id}')">Dar de baja</button>`
    : `<button class="btn btn-ghost" style="font-size:0.8rem;padding:6px 10px;color:var(--success)"
               onclick="reactivarEstilista('${d.id}')">Reactivar</button>`;

  return `
    <div class="card ${isNew ? 'card-new' : ''}" style="display:flex;align-items:center;gap:16px;padding:18px 20px;margin-bottom:12px;opacity:${opacity}">
      ${avatarHtml}
      <div style="flex:1;min-width:0">
        <div style="${nameStyle}">${escHtml(d.name)}</div>
        <div style="font-size:0.82rem;color:var(--muted);white-space:nowrap;overflow:hidden;text-overflow:ellipsis">
          ${escHtml(d.specialty) || 'Sin especialidad'} · ${escHtml(d.phone) || 'Sin teléfono'}
        </div>
      </div>
      ${badge}
      <div style="display:flex;gap:6px;flex-shrink:0">${editBtn}${toggleBtn}</div>
    </div>`;
}

// ─── Editar estilista ───────────────────────────────────────────────────────────
function editarEstilista(id) {
  const estilista = _allEstilistas.find(b => b.id === id);
  if (!estilista) { Toast.error('Estilista no encontrado.'); return; }
  _abrirModalEstilista(estilista);
}

// ─── Guardar (crear o actualizar) ─────────────────────────────────────────────
async function guardarEstilista() {
  const editId       = document.getElementById('estilistaEditId').value.trim();
  const esEdicion    = !!editId;
  const nombre       = document.getElementById('estilistaNombre').value.trim();
  const telefono     = document.getElementById('estilistaTelefono').value.trim();
  const especialidad = document.getElementById('estilistaEspecialidad').value.trim();

  // Validaciones
  const errNombre = Validate.name(nombre);
  const errTel    = Validate.phone(telefono);
  Validate.markField(document.getElementById('estilistaNombre'),   errNombre);
  Validate.markField(document.getElementById('estilistaTelefono'), errTel);
  if (errNombre || errTel) { Toast.error(errNombre || errTel); return; }

  // Límite de plan solo al crear
  if (!esEdicion) {
    const activos = _allEstilistas.filter(b => b.active).length;
    if (!canAddBarber(activos)) {
      Toast.error(`Tu plan (${getPlanName()}) permite hasta ${getPlan().maxBarbers} estilistas activos. Mejora tu plan.`);
      return;
    }
  }

  const btn = document.getElementById('guardarEstilista');
  btn.disabled = true;
  btn.innerHTML = '<span class="loader" style="width:14px;height:14px;border-width:2px"></span> Guardando...';

  try {
    // Determinar photoBase64 final
    let photoBase64Final = undefined;  // undefined = no tocar el campo

    if (_estilistaFotoBase64) {
      // Nueva foto seleccionada
      photoBase64Final = _estilistaFotoBase64;
    } else if (_estilistaFotoQuitada) {
      // Usuario quitó la foto explícitamente
      photoBase64Final = '';
    } else if (esEdicion) {
      // No se tocó la foto; mantener la existente (no incluir en update)
      photoBase64Final = undefined;
    }

    if (esEdicion) {
      const updateData = {
        name: nombre, phone: telefono, specialty: especialidad,
        updatedAt: firebase.firestore.FieldValue.serverTimestamp()
      };
      if (photoBase64Final !== undefined) updateData.photoBase64 = photoBase64Final;
      await db.collection('employees').doc(editId).update(updateData);
      Toast.success('Estilista actualizado ✓');
    } else {
      const newData = {
        barbershopId: estilistasBarbershopId,
        name: nombre, phone: telefono, specialty: especialidad,
        role: 'barber', active: true,
        createdAt: firebase.firestore.FieldValue.serverTimestamp()
      };
      if (photoBase64Final) newData.photoBase64 = photoBase64Final;
      await db.collection('employees').add(newData);
      Toast.success('Estilista añadido ✓');
    }

    closeModal('modalEstilista');
  } catch(err) {
    console.error(err);
    Toast.error('Error al guardar la estilista.');
  } finally {
    btn.disabled = false;
    btn.innerHTML = '<i class="bi bi-check-lg"></i> <span id="guardarEstilistaTxt">Guardar estilista</span>';
  }
}

// ─── Desactivar / Reactivar ───────────────────────────────────────────────────
async function desactivarEstilista(id) {
  if (!confirm('¿Dar de baja a esta estilista? Sus registros se conservarán.')) return;
  try {
    await db.collection('employees').doc(id).update({ active: false });
    Toast.success('Estilista dado de baja.');
  } catch(err) { Toast.error('Error al actualizar.'); }
}

async function reactivarEstilista(id) {
  const activos = _allEstilistas.filter(b => b.active).length;
  if (!canAddBarber(activos)) {
    Toast.error('Tu plan no permite más estilistas activos. Mejora tu plan.'); return;
  }
  try {
    await db.collection('employees').doc(id).update({ active: true });
    Toast.success('Estilista reactivado ✓');
  } catch(err) { Toast.error('Error al reactivar.'); }
}

function escHtml(str) {
  if (!str) return '';
  return String(str).replace(/&/g,'&amp;').replace(/</g,'&lt;').replace(/>/g,'&gt;').replace(/"/g,'&quot;');
}
