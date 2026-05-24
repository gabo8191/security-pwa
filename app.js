const form = document.getElementById('contact-form');
const errorsList = document.getElementById('errors');
const feedback = document.getElementById('feedback');
const safeOutput = document.getElementById('safe-output');
const resetBtn = document.getElementById('reset-btn');
const swStatus = document.getElementById('sw-status');

const fields = [
  { el: document.getElementById('name'), label: 'Nombre', max: 40 },
  { el: document.getElementById('email'), label: 'Correo', max: 100 },
  { el: document.getElementById('message'), label: 'Mensaje', max: 300 },
];

const escapeMap = {
  '&': '&amp;',
  '<': '&lt;',
  '>': '&gt;',
  '"': '&quot;',
  "'": '&#39;',
};

function normalize(value) {
  return value
    .replace(/[\u0000-\u001F\u007F]/g, '')
    .replace(/\s+/g, ' ')
    .trim();
}

function escapeHtml(value) {
  return value.replace(/[&<>"']/g, (ch) => escapeMap[ch]);
}

function sanitizeText(value, maxLen) {
  const normalized = normalize(value);
  const limited = normalized.slice(0, maxLen);
  return escapeHtml(limited);
}

function setFieldState(field, isValid) {
  field.setAttribute('aria-invalid', isValid ? 'false' : 'true');
}

function renderErrors(items) {
  errorsList.innerHTML = '';
  errorsList.hidden = items.length === 0;
  items.forEach((item) => {
    const li = document.createElement('li');
    li.textContent = item;
    errorsList.appendChild(li);
  });
}

function collectErrors() {
  const errors = [];

  fields.forEach(({ el, label }) => {
    if (el.validity.valid) {
      setFieldState(el, true);
      return;
    }

    setFieldState(el, false);

    if (el.validity.valueMissing) {
      errors.push(`${label} es obligatorio.`);
    } else if (el.validity.typeMismatch) {
      errors.push(`${label} no tiene formato valido.`);
    } else if (el.validity.patternMismatch) {
      errors.push(`${label} tiene formato no permitido.`);
    } else if (el.validity.tooShort) {
      errors.push(`${label} es muy corto.`);
    } else if (el.validity.tooLong) {
      errors.push(`${label} supera el maximo permitido.`);
    } else {
      errors.push(`${label} no es valido.`);
    }
  });

  return errors;
}

form.addEventListener('submit', (event) => {
  event.preventDefault();
  feedback.textContent = '';
  feedback.className = 'feedback';

  const errors = collectErrors();
  renderErrors(errors);

  if (errors.length > 0) {
    feedback.textContent = 'Corrige los campos y vuelve a intentar.';
    feedback.className = 'feedback error';
    return;
  }

  const safeValues = {};
  fields.forEach(({ el, max }) => {
    safeValues[el.name] = sanitizeText(el.value, max);
  });

  safeOutput.textContent = JSON.stringify(safeValues, null, 2);
  feedback.textContent = 'Datos validados y saneados correctamente.';
  feedback.className = 'feedback ok';
});

resetBtn.addEventListener('click', () => {
  form.reset();
  renderErrors([]);
  feedback.textContent = '';
  feedback.className = 'feedback';
  safeOutput.textContent = JSON.stringify(
    { name: '', email: '', message: '' },
    null,
    2,
  );
  fields.forEach(({ el }) => setFieldState(el, true));
});

fields.forEach(({ el }) => setFieldState(el, true));
renderErrors([]);

if ('serviceWorker' in navigator) {
  navigator.serviceWorker
    .register('/sw.js')
    .then(() => {
      swStatus.textContent = 'Service worker: registrado y listo.';
    })
    .catch(() => {
      swStatus.textContent = 'Service worker: fallo el registro.';
    });
}
