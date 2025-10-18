const $ = (s, r = document) => r.querySelector(s);
const $$ = (s, r = document) => Array.from(r.querySelectorAll(s));

const CATEGORIES = [
  { id: 'burgers', label: 'Burgers' },
  { id: 'sides', label: 'Sides' },
  { id: 'drinks', label: 'Drinks' },
  { id: 'desserts', label: 'Desserts' },
];

const MENU = [
  { id: 'classic-burger', name: 'Classic Burger', desc: 'Beef, cheddar, lettuce, tomato, house sauce', price: 6.99, category: 'burgers', img: '' },
  { id: 'double-stack', name: 'Double Stack', desc: 'Double beef, double cheese, big flavor', price: 8.99, category: 'burgers', img: '' },
  { id: 'veggie-delight', name: 'Veggie Delight', desc: 'Crispy patty, avocado, pickled onion', price: 7.49, category: 'burgers', img: '' },
  { id: 'fries', name: 'Crispy Fries', desc: 'Sea salt, golden, shareable', price: 2.99, category: 'sides', img: '' },
  { id: 'onion-rings', name: 'Onion Rings', desc: 'Thick-cut, crunchy, addictive', price: 3.49, category: 'sides', img: '' },
  { id: 'shake', name: 'Vanilla Shake', desc: 'Creamy, classic, thick', price: 3.99, category: 'drinks', img: '' },
  { id: 'soda', name: 'Soda', desc: 'Cola, Lemon-Lime, Orange', price: 1.99, category: 'drinks', img: '' },
  { id: 'choco-sundae', name: 'Choco Sundae', desc: 'Hot fudge, nuts, cherry', price: 3.49, category: 'desserts', img: '' },
];

const state = {
  filter: 'all',
  query: '',
  cart: loadCart(),
  theme: loadTheme(),
};

function loadCart(){
  try {
    return JSON.parse(localStorage.getItem('swiftbite_cart')||'{}');
  } catch { return {}; }
}
function saveCart(){
  localStorage.setItem('swiftbite_cart', JSON.stringify(state.cart));
}
function loadTheme(){
  const t = localStorage.getItem('swiftbite_theme');
  if (t) return t;
  return window.matchMedia('(prefers-color-scheme: light)').matches ? 'light' : 'dark';
}
function saveTheme(){
  localStorage.setItem('swiftbite_theme', state.theme);
}

function formatCurrency(n){
  return `$${n.toFixed(2)}`;
}

function applyTheme(){
  document.documentElement.classList.toggle('light', state.theme === 'light');
}

function getFocusable(container){
  return Array.from(container.querySelectorAll(
    'button, [href], input, select, textarea, [tabindex]:not([tabindex="-1"])'
  )).filter(el => !el.hasAttribute('disabled'));
}

function trapFocus(container, enable){
  const handler = (e) => {
    if (e.key !== 'Tab') return;
    const focusables = getFocusable(container);
    if (focusables.length === 0) return;
    const first = focusables[0];
    const last = focusables[focusables.length - 1];
    if (e.shiftKey && document.activeElement === first){
      e.preventDefault();
      last.focus();
    } else if (!e.shiftKey && document.activeElement === last){
      e.preventDefault();
      first.focus();
    }
  };
  if (enable){
    container._trapHandler = handler;
    container.addEventListener('keydown', handler);
  } else if (container._trapHandler){
    container.removeEventListener('keydown', container._trapHandler);
    container._trapHandler = null;
  }
}

function renderMenu(){
  const container = $('#menu');
  container.innerHTML = '';
  const items = MENU.filter(item => (state.filter==='all'||item.category===state.filter) &&
    (state.query==='' || (item.name+item.desc).toLowerCase().includes(state.query))
  );

  for (const item of items){
    const card = document.createElement('article');
    card.className='card';
    card.setAttribute('data-id', item.id);
    card.setAttribute('data-category', item.category);

    const img = document.createElement('div');
    img.className='card-img';
    img.style.backgroundImage = `url('data:image/svg+xml;utf8,${encodeURIComponent(placeholderSVG(item.name))}')`;
    img.style.backgroundSize='cover';
    img.style.backgroundPosition='center';

    const title = document.createElement('h3');
    title.textContent = item.name;

    const desc = document.createElement('p');
    desc.className='muted';
    desc.textContent = item.desc;

    const row = document.createElement('div');
    row.className='row';

    const price = document.createElement('div');
    price.className='price';
    price.textContent = formatCurrency(item.price);

    const add = document.createElement('button');
    add.className='add-btn';
    add.textContent='Add';
    add.addEventListener('click', () => addToCart(item.id));

    row.append(price, add);

    card.append(img, title, desc, row);
    container.append(card);
  }
}

function placeholderSVG(label){
  const bg = '101318';
  const fg = '36d399';
  return `<?xml version="1.0" ?><svg xmlns='http://www.w3.org/2000/svg' width='640' height='480'>
    <defs>
      <linearGradient id='g' x1='0' x2='0' y1='0' y2='1'>
        <stop offset='0%' stop-color='#${bg}'/>
        <stop offset='100%' stop-color='#0b0d10'/>
      </linearGradient>
    </defs>
    <rect width='100%' height='100%' fill='url(#g)'/>
    <circle cx='520' cy='80' r='80' fill='#5b8def33'/>
    <circle cx='120' cy='400' r='120' fill='#36d39922'/>
    <text x='50%' y='50%' dominant-baseline='middle' text-anchor='middle' font-family='Inter,system-ui' font-size='36' fill='#${fg}'>${label}</text>
  </svg>`;
}

function addToCart(id){
  state.cart[id] = (state.cart[id]||0) + 1;
  saveCart();
  syncCartUI();
  showToast('Added to cart');
}
function removeFromCart(id){
  if (!state.cart[id]) return;
  state.cart[id] -= 1;
  if (state.cart[id] <= 0) delete state.cart[id];
  saveCart();
  syncCartUI();
}
function setQty(id, qty){
  if (qty <= 0) delete state.cart[id]; else state.cart[id] = qty;
  saveCart();
  syncCartUI();
}

function cartEntries(){
  return Object.entries(state.cart).map(([id, qty]) => ({ item: MENU.find(i=>i.id===id), qty }));
}

function calcSubtotal(){
  return cartEntries().reduce((sum, {item, qty}) => sum + item.price * qty, 0);
}

function syncCartUI(){
  const count = Object.values(state.cart).reduce((a,b)=>a+b,0);
  $('#cartCount').textContent = String(count);

  const list = $('#cartItems');
  list.innerHTML = '';
  const entries = cartEntries();
  if (entries.length === 0){
    list.classList.add('empty');
    list.innerHTML = '<p class="muted">Your cart is empty.</p>';
  } else {
    list.classList.remove('empty');
    for (const {item, qty} of entries){
      const row = document.createElement('div');
      row.className='drawer-item';

      const title = document.createElement('div');
      title.innerHTML = `<div class='title'>${item.name}</div><div class='meta'>${formatCurrency(item.price)} · ${item.category}</div>`;

      const actions = document.createElement('div');
      actions.className='actions';

      const minus = document.createElement('button');
      minus.className='icon-btn';
      minus.textContent='−';
      minus.addEventListener('click',()=>removeFromCart(item.id));

      const qtyBadge = document.createElement('span');
      qtyBadge.className='badge';
      qtyBadge.textContent=String(qty);

      const plus = document.createElement('button');
      plus.className='icon-btn';
      plus.textContent='+';
      plus.addEventListener('click',()=>addToCart(item.id));

      const lineTotal = document.createElement('div');
      lineTotal.className='price';
      lineTotal.textContent = formatCurrency(item.price*qty);

      actions.append(minus, qtyBadge, plus);
      row.append(title, actions);
      row.append(lineTotal);
      list.append(row);
    }
  }

  $('#cartSubtotal').textContent = formatCurrency(calcSubtotal());
  $('#checkoutBtn').disabled = entries.length === 0;
}

function toggleDrawer(open){
  const drawer = $('#cartDrawer');
  const trigger = $('#cartButton');
  if (open){
    drawer.hidden = false;
    trapFocus(drawer, true);
    drawer._prevFocus = document.activeElement;
    requestAnimationFrame(() => {
      trigger?.setAttribute('aria-expanded','true');
      const first = getFocusable(drawer)[0];
      first && first.focus();
    });
  } else {
    drawer.hidden = true;
    trigger?.setAttribute('aria-expanded','false');
    trapFocus(drawer, false);
    if (drawer._prevFocus && drawer._prevFocus.focus) drawer._prevFocus.focus();
  }
}

function toggleModal(open){
  const modal = $('#checkoutModal');
  if (open){
    modal.hidden = false;
    trapFocus(modal, true);
    modal._prevFocus = document.activeElement;
    requestAnimationFrame(() => {
      const first = getFocusable(modal)[0];
      first && first.focus();
    });
  } else {
    modal.hidden = true;
    trapFocus(modal, false);
    if (modal._prevFocus && modal._prevFocus.focus) modal._prevFocus.focus();
  }
}

function showToast(msg){
  const t = $('#toast');
  t.textContent = msg;
  t.hidden = false;
  clearTimeout(showToast._t);
  showToast._t = setTimeout(()=> t.hidden = true, 1600);
}

function initFilters(){
  $$('.chip').forEach(chip => chip.addEventListener('click', () => {
    $$('.chip').forEach(c => { c.classList.remove('active'); c.setAttribute('aria-pressed','false'); });
    chip.classList.add('active');
    chip.setAttribute('aria-pressed','true');
    state.filter = chip.dataset.filter;
    renderMenu();
  }));

  $('#searchInput').addEventListener('input', (e) => {
    state.query = e.target.value.toLowerCase();
    renderMenu();
  });
}

function initHeader(){
  $('#themeToggle').addEventListener('click', () => {
    state.theme = state.theme === 'light' ? 'dark' : 'light';
    applyTheme();
    saveTheme();
  });

  $('#cartButton').addEventListener('click', () => toggleDrawer(true));
  $$('#cartDrawer [data-close]').forEach(el => el.addEventListener('click', () => toggleDrawer(false)));
  document.addEventListener('keydown', (e) => {
    if (e.key === 'Escape'){
      if (!$('#checkoutModal').hidden){ toggleModal(false); }
      else if (!$('#cartDrawer').hidden){ toggleDrawer(false); }
    }
  });
}

function initCheckout(){
  $('#checkoutBtn').addEventListener('click', () => toggleModal(true));
  $$('#checkoutModal [data-close]').forEach(el => el.addEventListener('click', () => toggleModal(false)));
  $('#checkoutForm').addEventListener('submit', (e) => {
    e.preventDefault();
    const data = Object.fromEntries(new FormData(e.target).entries());
    const orderId = Math.random().toString(36).slice(2,8).toUpperCase();
    state.cart = {};
    saveCart();
    syncCartUI();
    toggleModal(false);
    toggleDrawer(false);
    showToast(`Order #${orderId} confirmed. Ready ${data.time||'soon'}!`);
  });
}

function boot(){
  applyTheme();
  renderMenu();
  initFilters();
  initHeader();
  initCheckout();
  syncCartUI();
}

boot();
