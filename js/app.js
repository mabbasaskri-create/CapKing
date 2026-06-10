// ════════════════════════════════════════════
// AUTH
// ════════════════════════════════════════════
auth.onAuthStateChanged(function(user) {
  if (user) {
    currentUser = user;
    const email = user.email ? user.email.toLowerCase() : '';
    const adminEmail = 'm.abbas.askri@gmail.com';
    if (email === adminEmail) {
      isAdminUser = true;
      localStorage.setItem('capking_admin', 'true');
      document.getElementById('login-btn').style.display = 'none';
      document.getElementById('admin-btn').style.display = 'flex';
      document.getElementById('user-profile').style.display = 'flex';
      document.getElementById('user-name').textContent = '👑 Admin';
      document.getElementById('user-avatar-box').style.background = 'var(--gold2)';
      document.getElementById('user-avatar-box').textContent = '👑';
      openAdmin();
    } else {
      isAdminUser = false;
      localStorage.removeItem('capking_admin');
      document.getElementById('login-btn').style.display = 'none';
      document.getElementById('admin-btn').style.display = 'none';
      document.getElementById('user-profile').style.display = 'flex';
      document.getElementById('user-name').textContent = user.displayName || user.email.split('@')[0];
      document.getElementById('user-avatar-box').style.background = 'var(--red)';
      document.getElementById('user-avatar-box').textContent = '👤';
    }
  } else {
    currentUser = null;
    isAdminUser = false;
    localStorage.removeItem('capking_admin');
    document.getElementById('login-btn').style.display = 'flex';
    document.getElementById('admin-btn').style.display = 'none';
    document.getElementById('user-profile').style.display = 'none';
    document.getElementById('admin-panel').classList.remove('open');
  }
});

async function signInWithGoogle() {
  try {
    const provider = new firebase.auth.GoogleAuthProvider();
    const result = await auth.signInWithPopup(provider);
    const user = result.user;
    currentUser = user;
    const email = user.email;
    if (email === 'm.abbas.askri@gmail.com') {
      isAdminUser = true;
      closeLogin();
      document.getElementById('login-btn').style.display = 'none';
      document.getElementById('admin-btn').style.display = 'flex';
      showUserProfile(user);
      toast('✅ Welcome Admin!', 'success');
    } else {
      isAdminUser = false;
      closeLogin();
      showUserProfile(user);
      toast('✅ Logged in as ' + user.displayName, 'success');
    }
  } catch(error) {
    toast('❌ Google sign-in failed: ' + error.message);
  }
}

function signOutUser() {
  auth.signOut().then(() => {
    currentUser = null;
    isAdminUser = false;
    document.getElementById('login-btn').style.display = 'flex';
    document.getElementById('admin-btn').style.display = 'none';
    document.getElementById('admin-panel').classList.remove('open');
    hideUserProfile();
    toast('👋 Signed out successfully');
  }).catch(() => {
    toast('❌ Sign out failed');
  });
}

function showUserProfile(user) {
  document.getElementById('login-btn').style.display = 'none';
  document.getElementById('user-profile').style.display = 'flex';
  document.getElementById('user-name').textContent = user.displayName || user.email.split('@')[0];
  if (isAdminUser) {
    document.getElementById('user-avatar-box').style.background = 'var(--gold2)';
    document.getElementById('user-avatar-box').textContent = '👑';
  }
}

function hideUserProfile() {
  document.getElementById('login-btn').style.display = 'flex';
  document.getElementById('user-profile').style.display = 'none';
  document.getElementById('user-avatar-box').style.background = 'var(--red)';
  document.getElementById('user-avatar-box').textContent = '👤';
}

// ════════════════════════════════════════════
// TOAST
// ════════════════════════════════════════════
function toast(msg, type) {
  type = type || '';
  const wrap = document.getElementById('toast');
  const el = document.createElement('div');
  el.className = 'toast-item ' + type;
  el.innerHTML = msg;
  wrap.appendChild(el);
  requestAnimationFrame(() => { el.classList.add('show'); });
  setTimeout(() => { el.classList.remove('show'); setTimeout(()=>el.remove(),400); }, 3000);
}

// ════════════════════════════════════════════
// RENDER PRODUCTS
// ════════════════════════════════════════════
function renderProducts(filter, search) {
  filter = filter || 'all';
  search = search || '';
  const grid = document.getElementById('products-grid');
  const no = document.getElementById('no-products');
  let list = products;
  if(filter !== 'all') list = list.filter(p=>p.cat===filter);
  if(search) list = list.filter(p=>p.name.toLowerCase().includes(search.toLowerCase())||p.cat.toLowerCase().includes(search.toLowerCase()));
  document.getElementById('prod-count').textContent = list.length + ' products';
  if(list.length === 0) { grid.innerHTML=''; no.style.display='block'; return; }
  no.style.display='none';
  grid.innerHTML = list.map(p => {
    const save = p.was ? Math.round((p.was-p.price)/p.was*100) : 0;
    const badgeClass = p.badge==='SALE'||p.badge==='HOT'?'sale':p.badge==='NEW'?'new':'';
    const imgHtml = p.img ? `<img src="${p.img}" alt="${p.name}" loading="lazy" />` : `<span class="prod-emoji">${p.icon}</span>`;
    return `<div class="prod-card" onclick="openProdModal(${p.id})">
      <div class="prod-img-wrap">
        ${p.badge?`<div class="prod-badge ${badgeClass}">${p.badge}</div>`:''}
        ${imgHtml}
        <div class="prod-overlay"><button onclick="event.stopPropagation();addToCart(${p.id})">🛒 Add to Cart</button></div>
      </div>
      <div class="prod-info">
        <div class="prod-cat">${p.cat}</div>
        <div class="prod-name">${p.name}</div>
        <div class="prod-desc">${(p.desc||'').slice(0,60)}${(p.desc||'').length>60?'...':''}</div>
        <div class="prod-prices">
          <span class="prod-price-now">PKR ${p.price.toLocaleString()}</span>
          ${p.was?`<span class="prod-price-was">PKR ${p.was.toLocaleString()}</span>`:''}
          ${save>0?`<span class="prod-save">-${save}%</span>`:''}
        </div>
      </div>
    </div>`;
  }).join('');
}

function renderProductsCatalog(filter, search) {
  filter = filter || 'all';
  search = search || '';
  const grid = document.getElementById('products-grid-catalog');
  const no = document.getElementById('no-products-catalog');
  let list = products;
  if(filter !== 'all') list = list.filter(p=>p.cat===filter);
  if(search) list = list.filter(p=>p.name.toLowerCase().includes(search.toLowerCase())||p.cat.toLowerCase().includes(search.toLowerCase()));
  document.getElementById('prod-count-catalog').textContent = list.length + ' products';
  if(list.length === 0) { grid.innerHTML=''; no.style.display='block'; no.textContent='No products found'; return; }
  no.style.display='none';
  grid.innerHTML = list.map(p => {
    const save = p.was ? Math.round((p.was-p.price)/p.was*100) : 0;
    const badgeClass = p.badge==='SALE'||p.badge==='HOT'?'sale':p.badge==='NEW'?'new':'';
    const imgHtml = p.img ? `<img src="${p.img}" alt="${p.name}" loading="lazy" />` : `<span class="prod-emoji">${p.icon}</span>`;
    return `<div class="prod-card" onclick="openProdModal(${p.id})">
      <div class="prod-img-wrap">
        ${p.badge?`<div class="prod-badge ${badgeClass}">${p.badge}</div>`:''}
        ${imgHtml}
        <div class="prod-overlay"><button onclick="event.stopPropagation();addToCart(${p.id})">🛒 Add to Cart</button></div>
      </div>
      <div class="prod-info">
        <div class="prod-cat">${p.cat}</div>
        <div class="prod-name">${p.name}</div>
        <div class="prod-desc">${(p.desc||'').slice(0,60)}${(p.desc||'').length>60?'...':''}</div>
        <div class="prod-prices">
          <span class="prod-price-now">PKR ${p.price.toLocaleString()}</span>
          ${p.was?`<span class="prod-price-was">PKR ${p.was.toLocaleString()}</span>`:''}
          ${save>0?`<span class="prod-save">-${save}%</span>`:''}
        </div>
      </div>
    </div>`;
  }).join('');
}

function renderHeroVisual() {
  const v = document.getElementById('hero-visual');
  const featured = products.slice(0,4);
  v.innerHTML = featured.map((p,i) => {
    return `<div class="hero-card" onclick="openProdModal(${p.id})" style="${i===0?'margin-top:32px':i===1?'margin-top:-32px':''}">
      <div class="hero-card-img">${p.img?`<img src="${p.img}" alt="${p.name}" style="width:100%;height:100%;object-fit:cover"/>`:p.icon}</div>
      <div class="hero-card-info">
        <div class="hero-card-name">${p.name}</div>
        <div class="hero-card-price">PKR ${p.price.toLocaleString()}</div>
      </div>
    </div>`;
  }).join('');
}

function renderCategories() {
  const cats = ['Most Sales','Premium Quality','Hot'];
  const icons = {'Most Sales':'🏆','Premium Quality':'💎','Hot':'🔥'};
  document.getElementById('cats-grid').innerHTML = cats.map(c => {
    const count = products.filter(p=>p.cat===c).length;
    return `<div onclick="filterProds('${c}')" style="background:var(--surf2);border:1px solid var(--bdr);border-radius:var(--r2);padding:24px 12px;text-align:center;cursor:pointer;transition:var(--trans)" onmouseover="this.style.borderColor='var(--red)'" onmouseout="this.style.borderColor='var(--bdr)'">
      <div style="font-size:36px;margin-bottom:8px">${icons[c]||'🧢'}</div>
      <div style="font-size:14px;font-weight:700;margin-bottom:4px">${c}</div>
      <div style="font-size:12px;color:var(--muted)">${count} items</div>
    </div>`;
  }).join('');
}

function filterProds(cat, btn) {
  document.querySelectorAll('.filter-chip').forEach(b=>b.classList.remove('active'));
  if(btn) btn.classList.add('active');
  renderProducts(cat);
  document.getElementById('shop').scrollIntoView({behavior:'smooth'});
}

function filterProdsCatalog(cat, btn) {
  document.querySelectorAll('#filter-bar-catalog .filter-chip').forEach(b=>b.classList.remove('active'));
  if(btn) btn.classList.add('active');
  renderProductsCatalog(cat);
}

function goToCategory(cat) {
  showPage('catalog');
  setTimeout(() => {
    const btns = document.querySelectorAll('#filter-bar-catalog .filter-chip');
    let btn = null;
    btns.forEach(b => {
      if(b.textContent.trim() === cat) btn = b;
    });
    filterProdsCatalog(cat, btn);
  }, 100);
}

function toggleSearch() {
  document.getElementById('search-dropdown').classList.toggle('hidden');
  if(!document.getElementById('search-dropdown').classList.contains('hidden')) {
    document.querySelector('.search-input').focus();
  }
}

function searchProds(val) {
  const resultsDiv = document.getElementById('search-results');
  if(!val) { resultsDiv.innerHTML = ''; return; }
  val = val.toLowerCase();
  const searchData = [
    {name: 'All Caps', action: "showPage('catalog');closeSearch()"},
    {name: 'Size S', action: "goToCategory('S');closeSearch()"},
    {name: 'Size M', action: "goToCategory('M');closeSearch()"},
    {name: 'Size L', action: "goToCategory('L');closeSearch()"},
    {name: 'Size XL', action: "goToCategory('XL');closeSearch()"},
    {name: 'About Us', action: "showPage('about');closeSearch()"},
    {name: 'Returns & Refunds', action: "showPage('returns');closeSearch()"},
    {name: 'Track Order', action: "showPage('home');closeSearch()"},
    {name: 'Contact Us', action: "showPage('home');closeSearch()"},
  ];
  const productsList = products.map(p => ({name: p.name, action: "openProdModal(" + p.id + ");closeSearch()"}));
  const allData = [...searchData, ...productsList];
  const matches = allData.filter(d => d.name.toLowerCase().includes(val));
  if(matches.length === 0) { resultsDiv.innerHTML = '<div class="search-result-item">No results found</div>'; return; }
  resultsDiv.innerHTML = matches.slice(0, 8).map(m => '<div class="search-result-item" onclick="' + m.action + '">' + m.name + '</div>').join('');
}

function closeSearch() {
  document.getElementById('search-dropdown').classList.add('hidden');
  document.querySelector('.search-input').value = '';
  document.getElementById('search-results').innerHTML = '';
}

// ════════════════════════════════════════════
// ADS
// ════════════════════════════════════════════
function renderAds() {
  const grid = document.getElementById('ads-grid');
  if(ads.length===0){grid.innerHTML='';return;}
  grid.innerHTML = ads.map(a => {
    const imgHtml = a.img ? `<img src="${a.img}" alt="${a.title}" style="width:100%;height:100%;object-fit:cover" />` : `<span>📣</span>`;
    return `<div class="ad-card" onclick="filterProds('${a.link}')">
      ${a.badge?`<div class="ad-badge">${a.badge}</div>`:''}
      <div class="ad-card-img">${imgHtml}</div>
      <div class="ad-card-body">
        <div class="ad-card-title">${a.title}</div>
        <div class="ad-card-sub">${a.sub}</div>
      </div>
    </div>`;
  }).join('');
}

// ════════════════════════════════════════════
// PRODUCT MODAL
// ════════════════════════════════════════════
function openProdModal(id) {
  const p = products.find(x=>x.id===id);
  if(!p) return;
  currentProduct = p;
  const imgSide = document.getElementById('modal-img-side');
  if(p.img) {
    imgSide.innerHTML = `<img src="${p.img}" alt="${p.name}" style="width:100%;height:100%;object-fit:cover" />`;
  } else {
    imgSide.innerHTML = `<span class="prod-emoji">${p.icon}</span>`;
  }
  document.getElementById('modal-cat').textContent = p.cat;
  document.getElementById('modal-name').textContent = p.name;
  document.getElementById('modal-now').textContent = 'PKR ' + p.price.toLocaleString();
  const wasEl = document.getElementById('modal-was');
  const saveEl = document.getElementById('modal-save');
  if(p.was) {
    wasEl.textContent = 'PKR ' + p.was.toLocaleString(); wasEl.style.display='inline';
    const sv = Math.round((p.was-p.price)/p.was*100);
    saveEl.textContent = 'Save '+sv+'%'; saveEl.style.display='inline';
  } else { wasEl.style.display='none'; saveEl.style.display='none'; }
  document.getElementById('modal-desc').textContent = p.desc || '';
  document.getElementById('prod-modal').classList.add('open');
  document.body.style.overflow='hidden';
}

function closeProdModal(e) {
  if(!e||e.target===document.getElementById('prod-modal')) {
    document.getElementById('prod-modal').classList.remove('open');
    document.body.style.overflow='';
  }
}

function selectSize(btn) {
  document.querySelectorAll('.size-chip').forEach(b=>b.classList.remove('active'));
  btn.classList.add('active');
}

function addFromModal() {
  if(currentProduct) { addToCart(currentProduct.id); closeProdModal(); setTimeout(toggleCart,300); }
}

// ════════════════════════════════════════════
// CART
// ════════════════════════════════════════════
function toggleCart() {
  const sb = document.getElementById('cart-sidebar');
  const ov = document.getElementById('cart-overlay');
  const isOpen = sb.classList.toggle('open');
  ov.classList.toggle('open',isOpen);
  if(isOpen) { renderCart(); document.body.style.overflow='hidden'; }
  else document.body.style.overflow='';
}

function addToCart(id) {
  const p = products.find(x=>x.id===id);
  if(!p) return;
  const ex = cart.find(x=>x.id===id);
  if(ex) ex.qty++;
  else cart.push({...p, qty:1});
  updateCartCount();
  toast('✅ <b>'+p.name+'</b> added to cart','success');
}

function removeFromCart(id) { cart=cart.filter(x=>x.id!==id); renderCart(); updateCartCount(); }

function changeQty(id,delta) {
  const item = cart.find(x=>x.id===id);
  if(!item) return;
  item.qty+=delta;
  if(item.qty<=0) removeFromCart(id);
  else { renderCart(); updateCartCount(); }
}

function updateCartCount() {
  const total = cart.reduce((s,x)=>s+x.qty,0);
  document.getElementById('cart-count').textContent = total;
}

function renderCart() {
  const body = document.getElementById('cart-body');
  if(cart.length===0) {
    body.innerHTML='<div class="cart-empty-state"><div class="icon">🛒</div><p style="font-size:16px;font-weight:600;margin-bottom:6px">Your cart is empty</p><p style="font-size:13px;color:var(--muted)">Add some caps to get started!</p></div>';
    document.getElementById('cart-sub-val').textContent='PKR 0';
    document.getElementById('cart-total-val').textContent='PKR 0';
    return;
  }
  body.innerHTML = cart.map(item => {
    return `<div class="cart-item">
      <div class="cart-item-img">${item.img?`<img src="${item.img}" alt="${item.name}" />`:item.icon}</div>
      <div class="cart-item-info">
        <div class="cart-item-name">${item.name}</div>
        <div class="cart-item-price">PKR ${(item.price*item.qty).toLocaleString()}</div>
        <div class="cart-qty-row">
          <button class="qty-btn" onclick="changeQty(${item.id},-1)">−</button>
          <span class="qty-val">${item.qty}</span>
          <button class="qty-btn" onclick="changeQty(${item.id},1)">+</button>
        </div>
      </div>
      <button class="cart-rm" onclick="removeFromCart(${item.id})">✕</button>
    </div>`;
  }).join('');
  const sub = cart.reduce((s,x)=>s+x.price*x.qty,0);
  document.getElementById('cart-sub-val').textContent='PKR '+sub.toLocaleString();
  document.getElementById('cart-total-val').textContent='PKR '+sub.toLocaleString();
}

// ════════════════════════════════════════════
// CHECKOUT
// ════════════════════════════════════════════
function openCheckout() {
  if(cart.length===0){toast('❌ Your cart is empty!','error');return;}
  toggleCart();
  const sum = document.getElementById('checkout-summary');
  const sub = cart.reduce((s,x)=>s+x.price*x.qty,0);
  sum.innerHTML = cart.map(x=>`<div class="order-sum-item"><span>${x.name} × ${x.qty}</span><span>PKR ${(x.price*x.qty).toLocaleString()}</span></div>`).join('') + `<div class="order-sum-item"><span>Total</span><span>PKR ${sub.toLocaleString()}</span></div>`;
  document.getElementById('checkout-modal').classList.add('open');
  document.body.style.overflow='hidden';
}

function closeCheckout() {
  document.getElementById('checkout-modal').classList.remove('open');
  document.body.style.overflow='';
}

function closeCheckoutOutside(e) {
  if(e.target===document.getElementById('checkout-modal')) closeCheckout();
}

function placeOrder() {
  const name=document.getElementById('co-name').value.trim();
  const phone=document.getElementById('co-phone').value.trim();
  const addr=document.getElementById('co-addr').value.trim();
  const city=document.getElementById('co-city').value.trim();
  const pay=document.getElementById('co-pay').value;
  const notes=document.getElementById('co-notes').value;
  if(!name||!phone||!addr||!city){toast('❌ Please fill all required fields!','error');return;}
  const sub=cart.reduce((s,x)=>s+x.price*x.qty,0);
  const orderId='CK-'+nextOrderId++;
  orders.unshift({id:orderId,date:new Date().toISOString().slice(0,10),name,phone,addr,city,pay,items:cart.map(x=>({name:x.name,price:x.price,qty:x.qty})),total:sub,status:'Pending',notes});
  cart=[];
  updateCartCount();
  closeCheckout();
  ['co-name','co-phone','co-addr','co-city','co-notes'].forEach(id=>document.getElementById(id).value='');
  toast('🎉 Order <b>'+orderId+'</b> placed! We\'ll call you soon.','success');
  updateDashboard();
}

// ════════════════════════════════════════════
// ORDER TRACKER
// ════════════════════════════════════════════
function trackOrder() {
  const input = document.getElementById('track-input').value.trim().toUpperCase();
  const key = input.startsWith('CK-') ? input : 'CK-'+input;
  const order = orders.find(o=>o.id.toUpperCase()===key||o.id.toUpperCase()===input);
  const res = document.getElementById('track-result');
  if(!order) { toast('❌ Order not found.','error'); res.classList.remove('open'); return; }
  document.getElementById('tr-id').textContent = order.id;
  document.getElementById('tr-customer').textContent = order.name;
  document.getElementById('tr-items').textContent = order.items.map(i=>i.name+' ×'+i.qty).join(', ');
  document.getElementById('tr-total').textContent = 'Total: PKR '+order.total.toLocaleString();
  const badge = document.getElementById('tr-status-badge');
  badge.textContent = order.status;
  badge.className = 'track-status-badge ' + statusBadge(order.status);
  const stepIcons = {Pending:'🕐',Processing:'⚙️',Shipped:'🚚',Delivered:'✅',Cancelled:'❌'};
  const stepIdx = STATUS_STEPS.indexOf(order.status);
  document.getElementById('track-progress').innerHTML = STATUS_STEPS.map((s,i)=>{
    const done = i<stepIdx || (order.status==='Delivered'&&i<=stepIdx);
    const active = s===order.status;
    return `<div class="track-step ${done||active?done&&!active?'done':'':''} ${active?'active':''}">
      <div class="track-step-dot">${stepIcons[s]||'•'}</div>
      <div class="track-step-label">${s}</div>
    </div>`;
  }).join('');
  res.classList.add('open');
}

function statusBadge(s) {
  return {Pending:'sb-pending',Processing:'sb-processing',Shipped:'sb-shipped',Delivered:'sb-delivered',Cancelled:'sb-cancelled'}[s]||'sb-pending';
}

// ════════════════════════════════════════════
// CONTACT & NEWSLETTER
// ════════════════════════════════════════════
function sendContact() {
  const name=document.getElementById('cf-name').value.trim();
  const phone=document.getElementById('cf-phone').value.trim();
  const msg=document.getElementById('cf-msg').value.trim();
  if(!name||!phone||!msg){toast('❌ Please fill all fields!','error');return;}
  toast('✅ Message sent! We\'ll contact you soon.','success');
  document.getElementById('cf-name').value='';
  document.getElementById('cf-phone').value='';
  document.getElementById('cf-msg').value='';
}

function subscribeNewsletter() {
  const e=document.getElementById('nl-email').value.trim();
  if(!e||!e.includes('@')){toast('❌ Enter a valid email.','error');return;}
  toast('✅ Subscribed! Welcome to CapKing Club.','success');
  document.getElementById('nl-email').value='';
}

// ════════════════════════════════════════════
// ADMIN LOGIN
// ════════════════════════════════════════════
function openLogin(){document.getElementById('admin-login').classList.add('open');}
function closeLogin(){document.getElementById('admin-login').classList.remove('open');}

function openAdminPanel() {
  if(isAdminUser) openAdmin();
  else openLogin();
}

// ════════════════════════════════════════════
// ADMIN PANEL
// ════════════════════════════════════════════
function openAdmin() {
  if (!isAdminUser) { toast('❌ Admin access only'); return; }
  document.getElementById('admin-panel').classList.add('open');
  document.body.style.overflow='hidden';
  updateDashboard();
  renderAdminProducts();
  renderAdminOrders();
  renderAdminAds();
}

function exitAdmin() {
  document.getElementById('admin-panel').classList.remove('open');
  document.body.style.overflow='';
}

function showAdminTab(tab,btn) {
  document.querySelectorAll('.atab-content').forEach(t=>t.classList.remove('active'));
  document.querySelectorAll('.atab').forEach(b=>b.classList.remove('active'));
  document.getElementById('atab-'+tab).classList.add('active');
  if(btn) btn.classList.add('active');
  else document.querySelectorAll('.atab').forEach(b=>{ if(b.getAttribute('onclick')&&b.getAttribute('onclick').includes("'"+tab+"'")) b.classList.add('active'); });
  if(tab==='dashboard'||tab==='dash') updateDashboard();
  if(tab==='products') renderAdminProducts();
  if(tab==='orders') renderAdminOrders();
  if(tab==='ads') renderAdminAds();
  if(tab==='add-prod'&&!document.getElementById('ep-id').value) clearProductForm();
}

// ── DASHBOARD ──
function updateDashboard() {
  document.getElementById('d-products').textContent=products.length;
  document.getElementById('d-orders').textContent=orders.length;
  const rev=orders.filter(o=>o.status==='Delivered').reduce((s,o)=>s+o.total,0);
  document.getElementById('d-revenue').textContent=(rev/1000).toFixed(1)+'K';
  document.getElementById('d-delivered').textContent=orders.filter(o=>o.status==='Delivered').length;
  document.getElementById('dash-recent').innerHTML=orders.slice(0,5).map(o=>`
    <tr><td style="font-family:'DM Mono',monospace;color:var(--red);font-size:13px">${o.id}</td><td>${o.name}</td><td style="font-weight:700">PKR ${o.total.toLocaleString()}</td><td><span class="status-badge ${statusBadge(o.status)}">${o.status}</span></td><td style="color:var(--muted);font-size:13px">${o.date}</td></tr>
  `).join('');
  document.getElementById('dash-top-prod').innerHTML=products.slice(0,6).map(p=>`
    <tr><td style="font-size:22px">${p.img?`<img src="${p.img}" style="width:32px;height:32px;object-fit:cover;border-radius:4px">`:p.icon}</td><td style="font-weight:600">${p.name}</td><td><span style="font-size:11px;font-weight:700;color:var(--red)">${p.cat}</span></td><td style="color:var(--red);font-weight:700">PKR ${p.price.toLocaleString()}</td><td>${p.stock}</td></tr>
  `).join('');
}

// ── ADMIN PRODUCTS ──
function renderAdminProducts(list) {
  const items = list||products;
  document.getElementById('admin-prod-list').innerHTML = items.map(p=>`
    <tr>
      <td>${p.img?`<img src="${p.img}" style="width:44px;height:44px;object-fit:cover;border-radius:var(--r);border:1px solid var(--bdr)">`:p.icon}</td>
      <td style="font-weight:600;max-width:180px">${p.name}</td>
      <td><span style="font-size:11px;font-weight:700;color:var(--red)">${p.cat}</span></td>
      <td style="color:var(--red);font-weight:700">PKR ${p.price.toLocaleString()}</td>
      <td style="color:var(--muted)">${p.was?'PKR '+p.was.toLocaleString():'—'}</td>
      <td>${p.stock}</td>
      <td><div class="action-row">
        <button class="abtn abtn-edit" onclick="editProduct(${p.id})">Edit</button>
        <button class="abtn abtn-del" onclick="deleteProduct(${p.id})">Delete</button>
      </div></td>
    </tr>
  `).join('');
}

function searchProducts(q) {
  const filtered = products.filter(p=>p.name.toLowerCase().includes(q.toLowerCase())||p.cat.toLowerCase().includes(q.toLowerCase()));
  renderAdminProducts(filtered);
}

function editProduct(id) {
  const p = products.find(x=>x.id===id);
  if(!p) return;
  document.getElementById('ep-id').value=id;
  document.getElementById('ep-name').value=p.name;
  document.getElementById('ep-cat').value=p.cat;
  document.getElementById('ep-price').value=p.price;
  document.getElementById('ep-was').value=p.was||'';
  document.getElementById('ep-badge').value=p.badge||'';
  document.getElementById('ep-stock').value=p.stock;
  document.getElementById('ep-desc').value=p.desc||'';
  document.getElementById('ep-icon').value=p.icon;
  if(p.img) {
    document.getElementById('img-preview').src=p.img;
    document.getElementById('upload-placeholder').style.display='none';
    document.getElementById('img-preview-wrap').style.display='inline-block';
  } else {
    document.getElementById('img-preview-wrap').style.display='none';
    document.getElementById('upload-placeholder').style.display='block';
  }
  document.getElementById('add-prod-title').textContent='Edit Product';
  updatePricePreview();
  showAdminTab('add-prod');
}

function deleteProduct(id) {
  if(!confirm('Delete this product? This cannot be undone.')) return;
  products=products.filter(p=>p.id!==id);
  renderAdminProducts();
  renderProducts();
  renderHeroVisual();
  updateDashboard();
  toast('🗑️ Product deleted.','');
}

// ── SAVE PRODUCT ──
function handleImageUpload(input) {
  const file = input.files[0];
  if(!file) return;
  const reader = new FileReader();
  reader.onload = e => {
    currentProdImg = e.target.result;
    document.getElementById('img-preview').src=currentProdImg;
    document.getElementById('upload-placeholder').style.display='none';
    document.getElementById('img-preview-wrap').style.display='inline-block';
  };
  reader.readAsDataURL(file);
}

function removeImage(e) {
  e.stopPropagation();
  currentProdImg=null;
  document.getElementById('img-preview-wrap').style.display='none';
  document.getElementById('upload-placeholder').style.display='block';
  document.getElementById('prod-img-input').value='';
}

function onDrag(e, isOver, areaId) {
  areaId = areaId || 'upload-area';
  e.preventDefault();
  document.getElementById(areaId).classList.toggle('drag-over',isOver);
}

function onDrop(e) {
  e.preventDefault();
  document.getElementById('upload-area').classList.remove('drag-over');
  const file = e.dataTransfer.files[0];
  if(file&&file.type.startsWith('image/')) {
    const reader = new FileReader();
    reader.onload = ev => {
      currentProdImg=ev.target.result;
      document.getElementById('img-preview').src=currentProdImg;
      document.getElementById('upload-placeholder').style.display='none';
      document.getElementById('img-preview-wrap').style.display='inline-block';
    };
    reader.readAsDataURL(file);
  }
}

function updatePricePreview() {
  const now=parseInt(document.getElementById('ep-price').value)||0;
  const was=parseInt(document.getElementById('ep-was').value)||0;
  const prev=document.getElementById('price-preview');
  if(now>0) {
    prev.style.display='flex';
    document.getElementById('pp-now').textContent='PKR '+now.toLocaleString();
    if(was>now) {
      document.getElementById('pp-was').textContent='PKR '+was.toLocaleString();
      document.getElementById('pp-was').style.display='inline';
      const sv=Math.round((was-now)/was*100);
      document.getElementById('pp-save').textContent='Save '+sv+'%';
      document.getElementById('pp-save').style.display='inline';
    } else {
      document.getElementById('pp-was').style.display='none';
      document.getElementById('pp-save').style.display='none';
    }
  } else { prev.style.display='none'; }
}

function saveProduct() {
  const name=document.getElementById('ep-name').value.trim();
  const cat=document.getElementById('ep-cat').value;
  const price=parseInt(document.getElementById('ep-price').value);
  const was=parseInt(document.getElementById('ep-was').value)||null;
  const badge=document.getElementById('ep-badge').value.trim()||null;
  const stock=parseInt(document.getElementById('ep-stock').value)||0;
  const desc=document.getElementById('ep-desc').value.trim();
  const icon=document.getElementById('ep-icon').value;
  const editId=parseInt(document.getElementById('ep-id').value)||null;
  if(!name||!cat||!price){toast('❌ Please fill required fields (Name, Category, Price).','error');return;}
  if(editId) {
    const idx=products.findIndex(p=>p.id===editId);
    if(idx!==-1) products[idx]={...products[idx],name,cat,price,was,badge,stock,desc,icon,img:currentProdImg!==null?currentProdImg:products[idx].img};
    toast('✅ Product updated!','success');
  } else {
    products.push({id:nextProdId++,name,cat,price,was,badge,stock,desc,icon,img:currentProdImg});
    toast('✅ Product added!','success');
  }
  currentProdImg=null;
  renderProducts();
  renderHeroVisual();
  renderAdminProducts();
  renderCategories();
  updateDashboard();
  clearProductForm();
  showAdminTab('products');
}

function clearProductForm() {
  document.getElementById('ep-id').value='';
  document.getElementById('ep-name').value='';
  document.getElementById('ep-price').value='';
  document.getElementById('ep-was').value='';
  document.getElementById('ep-badge').value='';
  document.getElementById('ep-stock').value='50';
  document.getElementById('ep-desc').value='';
  document.getElementById('ep-cat').value='Most Sales';
  document.getElementById('ep-icon').value='🧢';
  document.getElementById('img-preview-wrap').style.display='none';
  document.getElementById('upload-placeholder').style.display='block';
  document.getElementById('prod-img-input').value='';
  document.getElementById('add-prod-title').textContent='Add New Product';
  document.getElementById('price-preview').style.display='none';
  currentProdImg=null;
}

// ── ADMIN ORDERS ──
function renderAdminOrders(list) {
  let items = list||orders;
  if(currentOrderFilter!=='all') items=items.filter(o=>o.status===currentOrderFilter);
  if(currentOrderSearch) items=items.filter(o=>o.id.toLowerCase().includes(currentOrderSearch)||o.name.toLowerCase().includes(currentOrderSearch));
  document.getElementById('admin-orders-list').innerHTML = items.map(o=>`
    <tr>
      <td style="font-family:'DM Mono',monospace;color:var(--red);font-weight:600;font-size:13px">${o.id}</td>
      <td style="color:var(--muted);font-size:13px">${o.date}</td>
      <td style="font-weight:600">${o.name}</td>
      <td><a href="tel:${o.phone}" style="color:var(--gold2)">${o.phone}</a></td>
      <td style="color:var(--muted);font-size:13px;max-width:150px;overflow:hidden;text-overflow:ellipsis;white-space:nowrap">${o.items.map(i=>i.name+' ×'+i.qty).join(', ')}</td>
      <td style="font-weight:700">PKR ${o.total.toLocaleString()}</td>
      <td><span class="status-badge ${statusBadge(o.status)}">${o.status}</span></td>
      <td>
        <select class="order-status-select" onchange="updateOrderStatus('${o.id}',this.value)">
          <option ${o.status==='Pending'?'selected':''} value="Pending">Pending</option>
          <option ${o.status==='Processing'?'selected':''} value="Processing">Processing</option>
          <option ${o.status==='Shipped'?'selected':''} value="Shipped">Shipped</option>
          <option ${o.status==='Delivered'?'selected':''} value="Delivered">Delivered</option>
          <option ${o.status==='Cancelled'?'selected':''} value="Cancelled">Cancelled</option>
        </select>
      </td>
    </tr>
  `).join('')||'<tr><td colspan="8" style="text-align:center;color:var(--muted);padding:32px">No orders found</td></tr>';
}

function searchOrders(q) {
  currentOrderSearch=q.toLowerCase();
  renderAdminOrders();
}

function filterOrdersByStatus(status) {
  currentOrderFilter=status;
  renderAdminOrders();
}

function updateOrderStatus(orderId, newStatus) {
  const o=orders.find(x=>x.id===orderId);
  if(o) { o.status=newStatus; renderAdminOrders(); updateDashboard(); toast('✅ Order '+orderId+' → '+newStatus,'success'); }
}

// ── ADMIN ADS ──
function handleAdImage(input) {
  const file=input.files[0];
  if(!file) return;
  const reader=new FileReader();
  reader.onload=e=>{
    currentAdImg=e.target.result;
    document.getElementById('ad-img-preview').src=currentAdImg;
    document.getElementById('ad-upload-placeholder').style.display='none';
    document.getElementById('ad-img-preview-wrap').style.display='block';
  };
  reader.readAsDataURL(file);
}

function removeAdImage(e) {
  e.stopPropagation();
  currentAdImg=null;
  document.getElementById('ad-img-preview-wrap').style.display='none';
  document.getElementById('ad-upload-placeholder').style.display='block';
  document.getElementById('ad-img-input').value='';
}

function onDropAd(e) {
  e.preventDefault();
  document.getElementById('ad-upload-area').classList.remove('drag-over');
  const file=e.dataTransfer.files[0];
  if(file&&file.type.startsWith('image/')) {
    const reader=new FileReader();
    reader.onload=ev=>{
      currentAdImg=ev.target.result;
      document.getElementById('ad-img-preview').src=currentAdImg;
      document.getElementById('ad-upload-placeholder').style.display='none';
      document.getElementById('ad-img-preview-wrap').style.display='block';
    };
    reader.readAsDataURL(file);
  }
}

function saveAd() {
  const title=document.getElementById('ea-title').value.trim();
  const sub=document.getElementById('ea-sub').value.trim();
  const badge=document.getElementById('ea-badge').value.trim()||null;
  const link=document.getElementById('ea-link').value;
  const editId=parseInt(document.getElementById('ea-id').value)||null;
  if(!title){toast('❌ Banner title is required!','error');return;}
  if(editId) {
    const idx=ads.findIndex(a=>a.id===editId);
    if(idx!==-1) ads[idx]={...ads[idx],title,sub,badge,link,img:currentAdImg!==null?currentAdImg:ads[idx].img};
    toast('✅ Banner updated!','success');
  } else {
    ads.push({id:nextAdId++,title,sub,badge,link,img:currentAdImg});
    toast('✅ Banner added!','success');
  }
  currentAdImg=null;
  renderAds();
  renderAdminAds();
  clearAdForm();
}

function clearAdForm() {
  document.getElementById('ea-id').value='';
  document.getElementById('ea-title').value='';
  document.getElementById('ea-sub').value='';
  document.getElementById('ea-badge').value='';
  document.getElementById('ea-link').value='all';
  document.getElementById('ad-img-preview-wrap').style.display='none';
  document.getElementById('ad-upload-placeholder').style.display='block';
  document.getElementById('ad-img-input').value='';
  currentAdImg=null;
}

function editAd(id) {
  const a=ads.find(x=>x.id===id);
  if(!a) return;
  document.getElementById('ea-id').value=id;
  document.getElementById('ea-title').value=a.title;
  document.getElementById('ea-sub').value=a.sub||'';
  document.getElementById('ea-badge').value=a.badge||'';
  document.getElementById('ea-link').value=a.link||'all';
  if(a.img){
    document.getElementById('ad-img-preview').src=a.img;
    document.getElementById('ad-upload-placeholder').style.display='none';
    document.getElementById('ad-img-preview-wrap').style.display='block';
    currentAdImg=a.img;
  }
}

function deleteAd(id) {
  if(!confirm('Delete this banner?')) return;
  ads=ads.filter(a=>a.id!==id);
  renderAds(); renderAdminAds();
  toast('🗑️ Banner deleted.','');
}

function renderAdminAds() {
  document.getElementById('admin-ads-list').innerHTML = ads.map(a=>`
    <tr>
      <td>${a.img?`<img src="${a.img}" style="width:80px;height:32px;object-fit:cover;border-radius:4px;border:1px solid var(--bdr)">`:'-'}</td>
      <td style="font-weight:600">${a.title}</td>
      <td style="color:var(--muted);font-size:13px">${a.sub||'—'}</td>
      <td>${a.badge?`<span class="status-badge sb-shipped">${a.badge}</span>`:'—'}</td>
      <td><div class="action-row">
        <button class="abtn abtn-edit" onclick="editAd(${a.id})">Edit</button>
        <button class="abtn abtn-del" onclick="deleteAd(${a.id})">Delete</button>
      </div></td>
    </tr>
  `).join('')||'<tr><td colspan="5" style="text-align:center;color:var(--muted);padding:24px">No banners yet</td></tr>';
}

// ════════════════════════════════════════════
// MISC
// ════════════════════════════════════════════
function scrollTop(){window.scrollTo({top:0,behavior:'smooth'});}

function showPage(page){
  currentPage=page;
  document.querySelectorAll('.page-section').forEach(s=>s.classList.add('hidden'));
  document.getElementById('page-'+page).classList.remove('hidden');
  document.querySelectorAll('.nav-link').forEach(l=>{l.classList.remove('active');if(l.getAttribute('data-page')===page)l.classList.add('active')});
  if(page==='catalog')renderProductsCatalog('all');
  window.scrollTo({top:0,behavior:'smooth'});
}

function scrollToShop(){showPage('catalog');}
function toggleMobNav(){document.getElementById('mob-nav').classList.toggle('open');}
