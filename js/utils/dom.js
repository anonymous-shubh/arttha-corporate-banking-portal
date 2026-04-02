// ============================================
// DOM Helpers
// ============================================

export function $(selector, parent = document) {
  return parent.querySelector(selector);
}

export function $$(selector, parent = document) {
  return [...parent.querySelectorAll(selector)];
}

export function createElement(tag, attrs = {}, children = '') {
  const el = document.createElement(tag);
  for (const [key, val] of Object.entries(attrs)) {
    if (key === 'className') el.className = val;
    else if (key === 'dataset') Object.assign(el.dataset, val);
    else if (key.startsWith('on')) el.addEventListener(key.slice(2).toLowerCase(), val);
    else el.setAttribute(key, val);
  }
  if (typeof children === 'string') el.innerHTML = children;
  else if (children instanceof Node) el.appendChild(children);
  else if (Array.isArray(children)) children.forEach(c => {
    if (typeof c === 'string') el.innerHTML += c;
    else if (c instanceof Node) el.appendChild(c);
  });
  return el;
}

export function html(strings, ...values) {
  return strings.reduce((acc, str, i) => acc + str + (values[i] ?? ''), '');
}

export function setContent(selector, content) {
  const el = typeof selector === 'string' ? $(selector) : selector;
  if (!el) return;
  if (typeof content === 'string') el.innerHTML = content;
  else if (content instanceof Node) { el.innerHTML = ''; el.appendChild(content); }
}

export function show(el) { if (typeof el === 'string') el = $(el); if (el) el.classList.remove('hidden'); }
export function hide(el) { if (typeof el === 'string') el = $(el); if (el) el.classList.add('hidden'); }
export function toggle(el, cls) { if (typeof el === 'string') el = $(el); if (el) el.classList.toggle(cls); }

export function delegate(parent, eventType, selector, handler) {
  const el = typeof parent === 'string' ? $(parent) : parent;
  if (!el) return;
  el.addEventListener(eventType, (e) => {
    const target = e.target.closest(selector);
    if (target && el.contains(target)) handler(e, target);
  });
}

export function getInitials(name) {
  if (!name) return '?';
  return name.split(' ').map(w => w[0]).join('').toUpperCase().slice(0, 2);
}