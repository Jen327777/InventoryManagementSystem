$(function () {
  'use strict';

  const API_BASE_URL = `${window.location.origin}/inventory-management-system/api`;
  const $body = $('body');
  let currentUser = null;
  let products = [], categories = [], suppliers = [], transactions = [], users = [], roles = [];
  let activeReport = { title: '', rows: [] };

  const roleAliases = {
    administrator: 'Administrator', admin: 'Administrator',
    manager: 'Manager', 'inventory staff': 'Inventory Staff', inventory_staff: 'Inventory Staff', staff: 'Inventory Staff'
  };
  const normalizeRole = value => roleAliases[String(value || '').trim().toLowerCase()] || '';
  const escapeHtml = value => String(value ?? '').replace(/[&<>"']/g, ch => ({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[ch]));
  const money = value => '₱' + Number(value || 0).toLocaleString('en-PH', {minimumFractionDigits:2, maximumFractionDigits:2});
  const dateLabel = value => { if(!value)return '—'; const d=new Date(String(value).replace(' ','T')); return Number.isNaN(d.getTime())?String(value):d.toLocaleString('en-PH',{dateStyle:'medium',timeStyle:'short'}); };
  const isAdmin = () => currentUser?.normalizedRole === 'Administrator';
  const canReview = () => ['Administrator','Manager'].includes(currentUser?.normalizedRole);

  async function apiRequest(endpoint, options = {}) {
    const response = await fetch(API_BASE_URL + endpoint, {
      method: options.method || 'GET', credentials: 'include',
      headers: {'Accept':'application/json', ...(options.body ? {'Content-Type':'application/json'} : {}), ...(options.headers || {})},
      body: options.body ? JSON.stringify(options.body) : undefined
    });
    const result = await response.json().catch(() => ({}));
    if (!response.ok || result.success === false) throw new Error(result.message || `Request failed (${response.status}).`);
    return result;
  }
  const dataOf = result => Array.isArray(result?.data) ? result.data : (result?.data || []);
  function toast(message, type='success') {
    if (!$('#appToast').length) return alert(message);
    $('#appToast .toast-body i').attr('class', `bi ${type === 'error' ? 'bi-exclamation-circle-fill' : 'bi-check-circle-fill'} me-2`);
    $('#toastMessage').text(message);
    bootstrap.Toast.getOrCreateInstance(document.getElementById('appToast'), {delay:3200}).show();
  }
  function setBusy(button, busy, label) {
    if (!button) return;
    $(button).prop('disabled', busy);
    if (label) $(button).text(busy ? 'Please wait…' : label);
  }

  // Theme: light by default, shared by login and workspace.
  if (!$('#loginThemeToggle').length) $('#loginScreen').prepend('<button type="button" id="loginThemeToggle" class="login-theme-toggle"><i class="bi bi-moon-stars-fill"></i><span> Dark Mode</span></button>');
  if (!$('#themeToggle').length) $('.notification-btn').after('<button type="button" id="themeToggle" class="theme-toggle" aria-label="Switch theme"></button>');
  function applyTheme(theme) {
    const dark = theme === 'dark';
    $body.attr('data-theme', dark ? 'dark' : 'light');
    const icon = dark ? '<i class="bi bi-sun-fill"></i>' : '<i class="bi bi-moon-stars-fill"></i>';
    $('#loginThemeToggle').html(icon + `<span>${dark ? ' Light Mode' : ' Dark Mode'}</span>`);
    $('#themeToggle').html(icon).attr({'aria-label': dark ? 'Light Mode' : 'Dark Mode', title: dark ? 'Light Mode' : 'Dark Mode'});
    try { localStorage.setItem('ims-theme', dark ? 'dark' : 'light'); } catch (_) {}
  }
  let savedTheme = 'light';
  try { savedTheme = localStorage.getItem('ims-theme') || 'light'; } catch (_) {}
  applyTheme(savedTheme);
  $(document).on('click', '#themeToggle,#loginThemeToggle', () => applyTheme($body.attr('data-theme') === 'dark' ? 'light' : 'dark'));


   //SAGE LAMP - PULL ONLY THE END CIRCLE

const lampScreen = document.getElementById("loginScreen");
const lampToggle = document.getElementById("lampToggle");
const loginCard = document.getElementById("loginCard");

const lampPull = lampToggle?.querySelector(".lamp-pull");
const lampPullCore = lampToggle?.querySelector(".lamp-pull-core");
const lampCord = lampToggle?.querySelector(".lamp-cord");
const lampSvg = lampToggle?.querySelector(".lamp-art");
const lampPowerSwitch = document.getElementById("lampPowerSwitch");

function toggleLampLogin() {
  if (!lampScreen || !lampToggle || !loginCard) return;

  const open = !lampScreen.classList.contains("lamp-open");

  lampScreen.classList.toggle("lamp-open", open);
  lampToggle.classList.toggle("is-on", open);
  lampToggle.setAttribute("aria-expanded", String(open));
  loginCard.setAttribute("aria-hidden", String(!open));

  if (lampPowerSwitch) {
    lampPowerSwitch.classList.toggle("is-on", open);
    lampPowerSwitch.setAttribute("aria-pressed", String(open));

    const switchText = lampPowerSwitch.querySelector(".lamp-switch-text");
    if (switchText) {
      switchText.textContent = open ? "ON" : "OFF";
    }
  }
}

/* Block clicks on the lamp body.
   The separate power switch remains clickable. */
lampToggle?.addEventListener("click", (event) => {
  event.preventDefault();
  event.stopImmediatePropagation();
}, true);

if (lampPull && lampPullCore && lampCord && lampSvg) {
  const originalHandleY = 232;
  const originalCord = "M158 129 C177 163 168 193 184 222";

  const MAX_PULL = 90;
  const PULL_THRESHOLD = 25;

  let dragging = false;
  let startY = 0;
  let pullDistance = 0;
  let activePointerId = null;

  function getSVGPoint(event) {
    const matrix = lampSvg.getScreenCTM();
    if (!matrix) return null;

    const point = lampSvg.createSVGPoint();
    point.x = event.clientX;
    point.y = event.clientY;

    return point.matrixTransform(matrix.inverse());
  }

  function moveCord(distance) {
    const handleY = originalHandleY + distance;
    const cordEndY = 222 + distance;

    lampPull.setAttribute("cy", handleY);
    lampPullCore.setAttribute("cy", handleY);

    lampCord.setAttribute(
      "d",
      `M158 129 C177 163 168 193 184 ${cordEndY}`
    );
  }

  function resetCord() {
    lampPull.setAttribute("cy", originalHandleY);
    lampPullCore.setAttribute("cy", originalHandleY);
    lampCord.setAttribute("d", originalCord);
    pullDistance = 0;
  }

  lampPull.addEventListener("pointerdown", (event) => {
    if (event.button !== 0 && event.pointerType === "mouse") return;

    const point = getSVGPoint(event);
    if (!point) return;

    event.preventDefault();
    event.stopPropagation();

    dragging = true;
    activePointerId = event.pointerId;
    startY = point.y;
    pullDistance = 0;

    lampSvg.setPointerCapture(event.pointerId);
    lampPull.classList.add("pulling");
  });

  lampSvg.addEventListener("pointermove", (event) => {
    if (!dragging || event.pointerId !== activePointerId) return;

    event.preventDefault();

    const point = getSVGPoint(event);
    if (!point) return;

    pullDistance = Math.max(
      0,
      Math.min(point.y - startY, MAX_PULL)
    );

    moveCord(pullDistance);
  });

  function finishPull(event) {
    if (!dragging || event.pointerId !== activePointerId) return;

    const shouldToggle = pullDistance >= PULL_THRESHOLD;

    dragging = false;
    activePointerId = null;

    lampPull.classList.remove("pulling");
    resetCord();

    if (lampSvg.hasPointerCapture(event.pointerId)) {
      lampSvg.releasePointerCapture(event.pointerId);
    }

    if (shouldToggle) {
      toggleLampLogin();
    }
  }

  lampSvg.addEventListener("pointerup", finishPull);

  lampSvg.addEventListener("pointercancel", (event) => {
    if (!dragging || event.pointerId !== activePointerId) return;

    dragging = false;
    activePointerId = null;

    lampPull.classList.remove("pulling");
    resetCord();

    if (lampSvg.hasPointerCapture(event.pointerId)) {
      lampSvg.releasePointerCapture(event.pointerId);
    }
  });
}

/* Separate ON/OFF switch */
lampPowerSwitch?.addEventListener("click", toggleLampLogin);


  
  function applySession(user) {
    const role = normalizeRole(user?.role?.name || user?.role_name || user?.role);
    if (!role) throw new Error('Your account has an unsupported role.');
    currentUser = {...user, normalizedRole: role};
    const name = user.full_name || user.username || 'User';
    const initials = name.split(/\s+/).slice(0,2).map(x => x[0]?.toUpperCase()).join('');
    $('#loginScreen').prop('hidden', true); $('#appShell').prop('hidden', false);
    $('.profile-info strong').text(name); $('.profile-info small').text(role); $('.avatar,.top-avatar').text(initials);
    $('#page-dashboard .page-heading h1').html(`Good day, ${escapeHtml(name)} <span class="wave">✳</span>`);
    $('#settingsProfile').text(`${name} · ${role}`);
    document.body.dataset.userRole = role;
    ensureAdminPages();
    applyPermissions();
    navigate(location.hash.replace('#','') || 'dashboard');
    refreshAll().catch(err => toast(err.message, 'error'));
  }

  function applyPermissions() {
    const role = currentUser?.normalizedRole;
    $('[data-permission="admin"]').toggle(role === 'Administrator');
    $('[data-permission="review"]').toggle(['Administrator','Manager'].includes(role));
    $('[data-permission="full-reports"]').toggle(['Administrator','Manager'].includes(role));
    $('[data-permission="limited-reports"]').toggle(role === 'Inventory Staff');
    $('#reportStockMovement,#reportPurchases').toggle(['Administrator','Manager'].includes(role));
  }

// PROFILE MENU

function closeHeaderMenus() {
  $('#profileOptionsMenu, #notificationPanel').prop('hidden', true);

  $('#profileOptionsButton, #notificationButton')
    .attr('aria-expanded', 'false');
}

function openAccountModal(mode) {
  if (!currentUser) return;

  const name = currentUser.full_name || currentUser.username || 'User';
  const username = currentUser.username || '—';
  const role = currentUser.normalizedRole || '—';

  let title = 'My Profile';
  let content = '';

  if (mode === 'profile') {
    content = `
      <div class="mb-3">
        <label class="form-label">Full Name</label>
        <input class="form-control" value="${escapeHtml(name)}" readonly>
      </div>
      <div class="mb-3">
        <label class="form-label">Username</label>
        <input class="form-control" value="${escapeHtml(username)}" readonly>
      </div>
      <div class="mb-3">
        <label class="form-label">Role</label>
        <input class="form-control" value="${escapeHtml(role)}" readonly>
      </div>
    `;
  }

  if (mode === 'settings') {
    title = 'Account Settings';
    content = `
      <p>Signed in as <strong>${escapeHtml(username)}</strong></p>
      <button type="button" class="btn btn-outline-soft w-100"
        id="accountThemeButton">
        <i class="bi bi-palette"></i>
        Change Light / Dark Mode
      </button>
      <p class="text-muted small mt-3">
        Contact your administrator for password changes.
      </p>
    `;
  }

  if (mode === 'help') {
    title = 'Help / About';
    content = `
      <div class="text-center py-3">
        <i class="bi bi-box-seam text-success" style="font-size:40px"></i>
        <h5 class="mt-3">Cleanway Inventory Management System</h5>
        <p class="text-muted small">
          Manage products, suppliers, inventory, stock transactions,
          and reports in one system.
        </p>
        <hr>
        <p class="small">
          For assistance, contact your system administrator.
        </p>
      </div>
    `;
  }

  if (!$('#accountInfoModal').length) {
    $('body').append(`
      <div class="modal fade" id="accountInfoModal" tabindex="-1">
        <div class="modal-dialog modal-dialog-centered">
          <div class="modal-content">
            <div class="modal-header">
              <h5 class="modal-title" id="accountInfoTitle"></h5>
              <button type="button" class="btn-close"
                data-bs-dismiss="modal"></button>
            </div>
            <div class="modal-body" id="accountInfoBody"></div>
            <div class="modal-footer">
              <button type="button" class="btn btn-outline-soft"
                data-bs-dismiss="modal">Close</button>
            </div>
          </div>
        </div>
      </div>
    `);
  }

  $('#accountInfoTitle').text(title);
  $('#accountInfoBody').html(content);

  closeHeaderMenus();

  bootstrap.Modal.getOrCreateInstance(
    document.getElementById('accountInfoModal')
  ).show();
}


// NOTIFICATION CENTER

function renderNotifications() {
  const items = [];

  // Low-stock and critical-stock alerts.
  products.filter(p => p.isActive && p.quantity <= p.minimum)
    .forEach(p => {
      const critical = p.quantity <= 0;

      items.push({
        icon: critical ? 'bi-exclamation-octagon' : 'bi-exclamation-triangle',
        type: critical ? 'danger' : 'warning',
        title: critical ? 'Critical Stock Alert' : 'Low Stock Alert',
        description: `${p.name}: ${p.quantity} boxes remaining. Minimum: ${p.minimum} boxes.`,
        page: 'inventory'
      });
    });

  // Pending transactions for Administrator and Manager.
  if (canReview()) {
    transactions
      .filter(t => String(t.status).toLowerCase() === 'pending')
      .forEach(t => {
        items.push({
          icon: 'bi-clock-history',
          type: 'warning',
          title: 'Pending Transaction',
          description: `${t.id} is waiting for review.`,
          page: 'transactions'
        });
      });
  }

  $('#notificationCount')
    .text(items.length > 99 ? '99+' : items.length)
    .prop('hidden', items.length === 0);

  if (items.length === 0) {
    $('#notificationList').html(`
      <div class="notification-empty">
        <i class="bi bi-check-circle text-success"
          style="font-size:25px"></i>
        <p class="mt-2 mb-0">You're all caught up!</p>
        <small>No new inventory alerts.</small>
      </div>
    `);
    return;
  }

  $('#notificationList').html(items.map(item => `
    <button type="button"
      class="notification-item"
      data-notification-page="${escapeHtml(item.page)}">

      <span class="notification-item-icon ${item.type}">
        <i class="bi ${item.icon}"></i>
      </span>

      <span class="notification-item-content">
        <strong>${escapeHtml(item.title)}</strong>
        <p>${escapeHtml(item.description)}</p>
      </span>
    </button>
  `).join(''));
}


// PROFILE BUTTON EVENT

$(document).on('click', '#profileOptionsButton', function(e) {
  e.preventDefault();
  e.stopPropagation();

  const menu = $('#profileOptionsMenu');
  const shouldOpen = menu.prop('hidden');

  closeHeaderMenus();

  menu.prop('hidden', !shouldOpen);
  $(this).attr('aria-expanded', String(shouldOpen));
});


// NOTIFICATION BUTTON EVENT

$(document).on('click', '#notificationButton', function(e) {
  e.preventDefault();
  e.stopPropagation();

  const panel = $('#notificationPanel');
  const shouldOpen = panel.prop('hidden');

  closeHeaderMenus();

  if (shouldOpen) {
    renderNotifications();
    panel.prop('hidden', false);
    $(this).attr('aria-expanded', 'true');
  }
});


// PROFILE MENU OPTIONS

$(document).on('click', '[data-profile-action]', function(e) {
  e.preventDefault();
  e.stopPropagation();

  openAccountModal($(this).attr('data-profile-action'));
});


// ACCOUNT THEME BUTTON

$(document).on('click', '#accountThemeButton', function() {
  $('#themeToggle').trigger('click');
});


// NOTIFICATION NAVIGATION

$(document).on('click', '[data-notification-page]', function() {
  const page = $(this).attr('data-notification-page');

  closeHeaderMenus();
  navigate(page);
});


// REFRESH NOTIFICATIONS

$(document).on('click', '#refreshNotifications', function() {
  const button = $(this);

  button.prop('disabled', true);

  refreshAll()
    .then(() => toast('Notifications refreshed.'))
    .catch(error => toast(error.message, 'error'))
    .finally(() => button.prop('disabled', false));
});


// CLOSE MENUS WHEN CLICKING OUTSIDE

$(document).on('click', function(e) {
  if (!$(e.target).closest(
    '#profileOptionsMenu, #profileOptionsButton, #notificationPanel, #notificationButton'
  ).length) {
    closeHeaderMenus();
  }
});


  function ensureAdminPages() {
    if (!$('#adminNavLinks').length) {
      $('.side-nav').append(`<div id="adminNavLinks" data-permission="admin"><div class="workspace-label nav-section-label">ADMINISTRATION</div><a href="#users" class="nav-link" data-page="users"><i class="bi bi-people"></i><span>User Management</span></a><a href="#roles" class="nav-link" data-page="roles"><i class="bi bi-shield-check"></i><span>Role Management</span></a></div>`);
    }
    if (!$('#page-users').length) $('.page-content').append(`<section class="page-view" id="page-users"><div class="page-heading"><div><div class="eyebrow">ADMINISTRATION</div><h1>User Management</h1><p>Create and maintain system accounts and assigned roles.</p></div><button class="btn btn-primary-green" id="addUserButton"><i class="bi bi-plus-lg"></i> Add user</button></div><section class="panel table-panel"><div class="table-responsive"><table class="table align-middle data-table"><thead><tr><th>NAME</th><th>USERNAME</th><th>ROLE</th><th>MOBILE NUMBER</th><th>STATUS</th><th>ACTION</th></tr></thead><tbody id="usersTable"></tbody></table></div></section></section>`);
    if (!$('#page-roles').length) $('.page-content').append(`<section class="page-view" id="page-roles"><div class="page-heading"><div><div class="eyebrow">ACCESS CONTROL</div><h1>Role Management</h1><p>System roles and their allowed features.</p></div></div><section class="panel table-panel"><div class="table-responsive"><table class="table align-middle data-table"><thead><tr><th>FEATURE</th><th>ADMINISTRATOR</th><th>MANAGER</th><th>INVENTORY STAFF</th></tr></thead><tbody id="rolesTable"></tbody></table></div></section></section>`);
    if (!$('#userModal').length) $('body').append(`<div class="modal fade" id="userModal" tabindex="-1"><div class="modal-dialog modal-dialog-centered"><div class="modal-content"><form id="userForm"><div class="modal-header"><h2 class="modal-title" id="userModalTitle">Add user</h2><button type="button" class="btn-close" data-bs-dismiss="modal"></button></div><div class="modal-body"><input type="hidden" name="id"><div class="mb-3"><label class="form-label">Full name</label><input class="form-control" name="full_name" required maxlength="100"></div><div class="mb-3"><label class="form-label">Username</label><input class="form-control" name="username" required maxlength="50"></div><div class="mb-3"><label class="form-label" for="userMobileNumber">Mobile number <small class="text-muted">(optional · low-stock SMS alerts)</small></label><input class="form-control" id="userMobileNumber" name="mobile_number" type="tel" inputmode="tel" autocomplete="tel" maxlength="20" placeholder="09XXXXXXXXX or +639XXXXXXXXX"><small class="form-text text-muted">Enter a Philippine mobile number. You can leave this blank if not available.</small></div><div class="mb-3"><label class="form-label">Role</label><select class="form-select" name="role_id" id="userRoleSelect" required></select></div><div class="mb-3"><label class="form-label">Password <small class="text-muted" id="passwordHint">(minimum 8 characters)</small></label><input class="form-control" type="password" name="password" minlength="8" autocomplete="new-password"></div><div><label class="form-label">Status</label><select class="form-select" name="status"><option value="active">Active</option><option value="inactive">Inactive</option></select></div></div><div class="modal-footer"><button type="button" class="btn btn-outline-soft" data-bs-dismiss="modal">Cancel</button><button class="btn btn-primary-green" type="submit">Save user</button></div></form></div></div></div>`);
  }

  // Login/logout/session.
  $('#loginForm').on('submit', async function(e) {
    e.preventDefault(); $('#loginError').removeClass('show').text('');
    const btn = $('#loginSubmit').prop('disabled', true);
    const selectedRole = normalizeRole($('input[name="role"]:checked').val());
    try {
      if (!selectedRole) throw new Error('Please select an account type.');
      await apiRequest('/auth/login', {method:'POST', body:{username:$('#loginUsername').val().trim(), password:$('#loginPassword').val()}});
      const response = await apiRequest('/auth/me'); const user = response.data?.user || response.data;
      if (normalizeRole(user.role?.name || user.role_name || user.role) !== selectedRole) { await apiRequest('/auth/logout',{method:'POST'}); throw new Error('The selected account type does not match your account.'); }
      applySession(user); toast(`Welcome, ${user.full_name || user.username}!`);
    } catch (err) { $('#loginError').text(err.message || 'Unable to sign in.').addClass('show'); }
    finally { btn.prop('disabled', false); }
  });
  $('#togglePassword').on('click', function() { const input=$('#loginPassword'); const show=input.attr('type')==='password'; input.attr('type',show?'text':'password'); $(this).html(show?'<i class="bi bi-eye-slash"></i>':'<i class="bi bi-eye"></i>'); });
  $(document).on('click','#logoutButton',async function() {
    if (!confirm('Are you sure you want to log out?')) return;
    try { await apiRequest('/auth/logout',{method:'POST'}); currentUser=null; products=[]; suppliers=[]; transactions=[]; delete document.body.dataset.userRole; $('#appShell').prop('hidden',true); $('#loginScreen').prop('hidden',false); $('#loginForm')[0].reset(); $('#loginError').removeClass('show').text(''); }
    catch(err) { toast(err.message,'error'); }
  });
  if (!$('#logoutButton').length) $('.profile-mini').append('<button type="button" id="logoutButton" class="icon-btn" title="Log out"><i class="bi bi-box-arrow-right"></i></button>');


  async function restoreSession() {
    $('#loginScreen').prop('hidden',false); $('#appShell').prop('hidden',true);
    try { const response=await apiRequest('/auth/me'); const user=response.data?.user || response.data; if (!user?.id) throw new Error('No session'); applySession(user); }
    catch (_) { currentUser=null; }
  }

  // Load live data from the PHP API. No sample data is used in the connected workspace.
  async function refreshAll() {
    const requests = [apiRequest('/dashboard/summary'),apiRequest('/categories'),apiRequest('/products'),apiRequest('/suppliers') ,apiRequest('/inventory')];
    if (canReview()) requests.push(apiRequest('/transactions'));
    if (isAdmin()) requests.push(apiRequest('/users'),apiRequest('/roles'));
    const results = await Promise.all(requests);
    let i=0; const summary=dataOf(results[i++]); const categoryData=dataOf(results[i++]); const productData=dataOf(results[i++]); const supplierData=dataOf(results[i++]); const inventoryData=dataOf(results[i++]);
    categories=categoryData;
    products=productData.map(p=>({id:Number(p.id ?? p.product_id),name:p.product_name,code:p.product_code,category:p.category_name,categoryId:Number(p.category_id),price:Number(p.price||0),minimum:Number(p.minimum_stock||0),quantity:Number(p.quantity_on_hand||0),stockValue:Number(p.stock_value||0),supplierNames:p.supplier_names||'',supplierCount:Number(p.supplier_count||0),isActive:p.is_active===true||Number(p.is_active)===1}));
    suppliers=supplierData.map(s=>({id:Number(s.id),name:s.name,contact:s.contact_person||'',phone:s.phone||'',email:s.email||'',address:s.address||'',isActive:s.is_active===true||Number(s.is_active)===1}));
    // Inventory endpoint is authoritative; map by product id for current balance.
    const inventoryMap=new Map(inventoryData.map(x=>[Number(x.product_id),Number(x.quantity_on_hand||0)]));
    products.forEach(p=>{if(inventoryMap.has(p.id))p.quantity=inventoryMap.get(p.id);});
    transactions=[];
    if (canReview()) transactions=dataOf(results[i++]).map(t=>({id:t.transaction_code||`TRX-${t.transaction_id}`,transactionId:Number(t.transaction_id),type:t.transaction_type,adjustmentDirection:t.adjustment_direction, date:t.transaction_date, reference:t.reference_no||'—',items:Number(t.item_count||0),status:t.status,supplier:t.supplier_name||'',createdBy:t.created_by_name||''}));
    if (isAdmin()) { users=dataOf(results[i++]); roles=dataOf(results[i++]); renderUsers(); renderRoles(); }
    renderCategoryOptions();
renderAll();
renderDashboard(summary);
renderTransactions();
renderMovementChart(summary.movement_last_7_days || []);

// Update notification center using live system data.
renderNotifications(summary);
    renderMovementChart(summary.movement_last_7_days || []);
  }

  function renderCategoryOptions() {
    const options='<option value="">Select category</option>'+categories.map(c=>`<option value="${Number(c.id)}">${escapeHtml(c.name)}</option>`).join('');
    $('#productForm [name="category_id"]').html(options);
    const old=$('#categoryFilter').val()||'';
    $('#categoryFilter').html('<option value="">All categories</option>'+categories.map(c=>`<option value="${escapeHtml(c.name)}">${escapeHtml(c.name)}</option>`).join('')).val(old);
    const supplierProductOptions=products.filter(p=>p.isActive).map(p=>`<option value="${p.id}">${escapeHtml(p.name)} (${escapeHtml(p.code)})</option>`).join('');
    $('#supplierProductIds').html(supplierProductOptions);
    $('#transactionSupplier').html('<option value="">Select supplier</option>'+suppliers.filter(s=>s.isActive).map(s=>`<option value="${s.id}">${escapeHtml(s.name)}</option>`).join(''));
    if ($('#transactionItems .transaction-item-row').length) $('#transactionItems .item-product').each(function(){const old=$(this).val();$(this).html(products.filter(p=>p.isActive).map(p=>`<option value="${p.id}">${escapeHtml(p.name)} · ${escapeHtml(p.code)}</option>`).join('')).val(old);});
  }

  function statusFor(p) { return p.quantity <= 0 ? 'critical' : p.quantity <= p.minimum ? 'low' : 'healthy'; }
  function productCell(p) { return `<div class="product-name-cell"><span class="product-thumb"><i class="bi bi-box"></i></span>${escapeHtml(p.name)}</div>`; }
  function renderMovementChart(rows) {
    const map=new Map(rows.map(r=>[String(r.movement_date).slice(0,10),{in:Number(r.incoming||0),out:Number(r.outgoing||0)}]));
    const days=[]; for(let i=6;i>=0;i--){const d=new Date();d.setHours(12,0,0,0);d.setDate(d.getDate()-i);const key=[d.getFullYear(),String(d.getMonth()+1).padStart(2,'0'),String(d.getDate()).padStart(2,'0')].join('-');days.push({key,label:d.toLocaleDateString('en-PH',{weekday:'short'})});}
    const values=days.map(d=>map.get(d.key)||{in:0,out:0}); const max=Math.max(1,...values.flatMap(v=>[v.in,v.out]));
    $('#movementChart').html(values.map(v=>`<div class="bar-group"><span class="bar in" style="height:${v.in/max*100}%" title="Stock-in: ${v.in}"></span><span class="bar out" style="height:${v.out/max*100}%" title="Stock-out: ${v.out}"></span></div>`).join(''));
    $('.x-labels').html(days.map(d=>`<span>${d.label}</span>`).join(''));
    $('.y-labels').html([max,Math.round(max*.8),Math.round(max*.6),Math.round(max*.4),Math.round(max*.2),0].map(v=>`<span>${v}</span>`).join(''));
  }

  function renderDashboard(summary={}) {
    $('#totalProducts').text(summary.products ?? products.length);
    $('#stockOnHandMetric').text(Number(summary.total_units ?? products.reduce((a,p)=>a+p.quantity,0)).toLocaleString('en-PH'));
    $('#lowStockMetric').text(summary.low_stock ?? products.filter(p=>statusFor(p)!=='healthy').length);
    $('#activeSupplierMetric').text(summary.suppliers ?? suppliers.filter(s=>s.isActive).length);
    $('#productNavCount,#productCount').text(products.length);
    $('#activeProductCount').text(products.filter(p=>p.isActive).length);
    $('#categoryCount').text(categories.length);
    $('#supplierCount').text(suppliers.length); $('#activeSupplierCount').text(suppliers.filter(s=>s.isActive).length);
    $('#productSourceCount').text(products.reduce((n,p)=>n+p.supplierCount,0));
    $('#inventoryTotalMetric').text(products.filter(p=>p.isActive).reduce((a,p)=>a+p.quantity,0).toLocaleString('en-PH'));
    $('#inventoryHealthyMetric').text(products.filter(p=>p.isActive&&statusFor(p)==='healthy').length);
    $('#inventoryLowMetric').text(products.filter(p=>p.isActive&&statusFor(p)!=='healthy').length);
    if (!canReview()) $('#movementChart').empty();
    const low=products.filter(p=>p.isActive&&statusFor(p)!=='healthy');
    $('#lowStockList').html(low.slice(0,5).map(p=>`<div class="low-stock-item">${productCell(p)}<div class="low-stock-info"><strong>${escapeHtml(p.code)}</strong><small>Minimum: ${p.minimum} boxes</small></div><span class="stock-qty">${p.quantity}</span></div>`).join('')||'<p class="text-muted small">No low stock items.</p>');
    const activeProducts=products.filter(p=>p.isActive); const healthy=activeProducts.filter(p=>statusFor(p)==='healthy').length, lowCount=activeProducts.filter(p=>statusFor(p)==='low').length, critical=activeProducts.filter(p=>statusFor(p)==='critical').length;
    $('.donut-center strong').text(activeProducts.length); $('.status-list div:nth-child(1) strong').html(`${healthy} <small>${activeProducts.length?Math.round(healthy/activeProducts.length*100):0}%</small>`); $('.status-list div:nth-child(2) strong').html(`${lowCount} <small>${activeProducts.length?Math.round(lowCount/activeProducts.length*100):0}%</small>`); $('.status-list div:nth-child(3) strong').html(`${critical} <small>${activeProducts.length?Math.round(critical/activeProducts.length*100):0}%</small>`);
    $('.prototype-note').hide();
  }
  function renderProducts() {
    const q=($('#productSearch').val()||'').toLowerCase(), cat=$('#categoryFilter').val()||'';
    const rows=products.filter(p=>(p.name||'').toLowerCase().includes(q)||(p.code||'').toLowerCase().includes(q)).filter(p=>!cat||p.category===cat);
    $('#productsTable').html(rows.map(p=>`<tr><td>${productCell(p)}</td><td>${escapeHtml(p.code)}</td><td>${escapeHtml(p.category||'—')}</td><td>${money(p.price)}</td><td>${p.minimum} boxes</td><td><span class="status-pill ${p.isActive?'completed':'rejected'}">${p.isActive?'Active':'Archived'}</span></td><td><div class="table-actions"><button class="icon-btn" data-edit-product="${p.id}" title="Edit"><i class="bi bi-pencil"></i></button>${p.isActive?`<button class="icon-btn danger-action" data-archive-product="${p.id}" title="Archive"><i class="bi bi-archive"></i></button>`:''}</div></td></tr>`).join('')||'<tr><td colspan="7" class="empty-row">No matching products.</td></tr>');
  }
  function renderInventory() {
    const q=($('#inventorySearch').val()||'').toLowerCase(), filter=$('#stockFilter').val()||'';
    const rows=products.filter(p=>p.isActive&&(p.name.toLowerCase().includes(q)||p.code.toLowerCase().includes(q))).filter(p=>!filter||statusFor(p)===filter);
    $('#inventoryTable').html(rows.map(p=>{const s=statusFor(p),pct=Math.min(100,Math.round(p.quantity/Math.max(p.minimum*2,1)*100));return `<tr><td>${productCell(p)}</td><td>${escapeHtml(p.code)}</td><td><strong>${p.quantity}</strong> boxes</td><td>${p.minimum} boxes</td><td><span class="stock-bar ${s==='healthy'?'':s+'bar'}"><span style="width:${pct}%"></span></span></td><td><span class="status-pill ${s==='healthy'?'completed':'pending'}">${s==='healthy'?'Healthy':s==='low'?'Low stock':'Critical'}</span></td></tr>`;}).join('')||'<tr><td colspan="6" class="empty-row">No inventory records found.</td></tr>');
  }
  function renderSuppliers() {
    const q=($('#supplierSearch').val()||'').toLowerCase();
    const rows=suppliers.filter(s=>(s.name+s.contact+s.email).toLowerCase().includes(q));
    $('#suppliersTable').html(rows.map(s=>`<tr><td>${escapeHtml(s.name)}</td><td>${escapeHtml(s.contact||'—')}</td><td>${escapeHtml(s.phone||'—')}</td><td>${escapeHtml(s.email||'—')}</td><td><span class="status-pill ${s.isActive?'completed':'rejected'}">${s.isActive?'Active':'Archived'}</span></td><td><div class="table-actions"><button class="icon-btn" data-edit-supplier="${s.id}" title="Edit"><i class="bi bi-pencil"></i></button>${s.isActive?`<button class="icon-btn danger-action" data-archive-supplier="${s.id}" title="Archive"><i class="bi bi-archive"></i></button>`:''}</div></td></tr>`).join('')||'<tr><td colspan="6" class="empty-row">No matching suppliers.</td></tr>');
  }
  function renderTransactions() {
    const q=($('#transactionSearch').val()||'').toLowerCase(), type=$('#transactionFilter').val()||'';
    const rows=transactions.filter(t=>(t.id+t.reference+t.supplier+t.createdBy).toLowerCase().includes(q)).filter(t=>!type||t.type===type);
    $('#transactionsTable').html(rows.map(t=>`<tr><td><span class="id-text">${escapeHtml(t.id)}</span></td><td><span class="type-pill ${t.type==='stock_in'?'in':'out'}">${escapeHtml(t.type.replace('_',' '))}${t.type==='adjustment'?' · '+escapeHtml(t.adjustmentDirection||''):''}</span></td><td>${dateLabel(t.date)}</td><td>${escapeHtml(t.reference)}</td><td>${t.items} items</td><td><span class="status-pill ${escapeHtml(t.status)}">${escapeHtml(t.status)}</span></td><td>${t.status==='pending'?`<div class="table-actions"><button class="btn btn-sm btn-primary-green" data-review="approved" data-id="${t.transactionId}">Approve</button><button class="btn btn-sm btn-outline-danger" data-review="rejected" data-id="${t.transactionId}">Reject</button></div>`:'—'}</td></tr>`).join('')||'<tr><td colspan="7" class="empty-row">No transactions found.</td></tr>');
    $('#recentTransactions').html(rows.slice(0,4).map(t=>`<tr><td><span class="id-text">${escapeHtml(t.id)}</span></td><td>${escapeHtml(t.type.replace('_',' '))}</td><td>${dateLabel(t.date)}</td><td>${t.items} items</td><td><span class="status-pill ${escapeHtml(t.status)}">${escapeHtml(t.status)}</span></td></tr>`).join('')||'<tr><td colspan="5" class="empty-row">No transaction records yet.</td></tr>');
  }
  function renderAll() { renderProducts(); renderInventory(); renderSuppliers(); renderTransactions(); }

  function buildReportTable(rows) {
    if (!rows.length) return '<p class="text-muted p-3">No records found for this report.</p>';
    const keys=Object.keys(rows[0]);
    return `<div class="table-responsive"><table class="table align-middle data-table"><thead><tr>${keys.map(k=>`<th>${escapeHtml(k.replaceAll('_',' ').toUpperCase())}</th>`).join('')}</tr></thead><tbody>${rows.map(row=>`<tr>${keys.map(k=>`<td>${escapeHtml(row[k] ?? '—')}</td>`).join('')}</tr>`).join('')}</tbody></table></div>`;
  }
  async function openReport(type) {
    const map={inventory:{path:'/reports/inventory',title:'Inventory report'},movement:{path:'/reports/stock-movements',title:'Stock movement report'},low:{path:'/reports/low-stock',title:'Low stock report'},purchases:{path:'/reports/purchases',title:'Purchase report'}};
    const item=map[type]; if (!item) return;
    try {
      const rows=dataOf(await apiRequest(item.path)); activeReport={title:item.title,rows};
      $('#reportResultsTitle').text(item.title); $('#reportResultsBody').html(buildReportTable(rows));
      bootstrap.Modal.getOrCreateInstance(document.getElementById('reportResultsModal')).show();
    } catch(err) { toast(err.message,'error'); }
  }
  function exportCsv(filename, rows) {
    const csv=rows.map(row=>row.map(v=>'"'+String(v??'').replace(/"/g,'""')+'"').join(',')).join('\r\n');
    const blob=new Blob(['\ufeff'+csv],{type:'text/csv;charset=utf-8;'}); const url=URL.createObjectURL(blob); const a=document.createElement('a'); a.href=url; a.download=filename; a.click(); URL.revokeObjectURL(url);
  }
  function exportReport() { if (!activeReport.rows.length) return toast('Generate a report first.','error'); const keys=Object.keys(activeReport.rows[0]); exportCsv(activeReport.title.toLowerCase().replaceAll(' ','-')+'.csv',[keys,...activeReport.rows.map(r=>keys.map(k=>r[k]))]); }

  // Product create/update/archive.
  $('#productForm').on('submit', async function(e) {
    e.preventDefault(); const form=this, d=Object.fromEntries(new FormData(form)), id=Number(d.id||0), button=$(form).find('[type="submit"]');
    try {
      button.prop('disabled',true);
      const body={category_id:Number(d.category_id),product_code:d.code.trim(),product_name:d.name.trim(),price:Number(d.price),minimum_stock:Number(d.minimum),unit:'box'};
      await apiRequest(id?`/products/${id}`:'/products',{method:id?'PUT':'POST',body});
      bootstrap.Modal.getOrCreateInstance(document.getElementById('productModal')).hide(); form.reset(); $('[name="id"]',form).val(''); $('#productModalTitle').text('Add product'); await refreshAll(); toast(id?'Product updated.':'Product added.');
    } catch(err) { toast(err.message,'error'); } finally { button.prop('disabled',false); }
  });
  $(document).on('click','[data-edit-product]',function(){ const p=products.find(x=>x.id===Number($(this).data('edit-product'))); if(!p)return; const f=$('#productForm'); f[0].reset(); f.find('[name="id"]').val(p.id); f.find('[name="name"]').val(p.name); f.find('[name="code"]').val(p.code); f.find('[name="category_id"]').val(p.categoryId); f.find('[name="price"]').val(p.price); f.find('[name="minimum"]').val(p.minimum); $('#productModalTitle').text('Edit product'); bootstrap.Modal.getOrCreateInstance(document.getElementById('productModal')).show(); });
  $(document).on('click','[data-archive-product]',async function(){const id=Number($(this).data('archive-product'));if(!confirm('Archive this product? It will no longer appear in active catalog lists.'))return;try{await apiRequest(`/products/${id}/archive`,{method:'PATCH'});await refreshAll();toast('Product archived.');}catch(err){toast(err.message,'error');}});

  // Supplier form maintains product_suppliers so stock-in validation can pass.
  $('#supplierForm').on('submit',async function(e){e.preventDefault();const form=this,d=Object.fromEntries(new FormData(form)),id=Number(d.id||0),product_ids=($('#supplierProductIds').val()||[]).map(Number);try{const body={name:d.name.trim(),contact_person:d.contact.trim()||null,phone:d.phone.trim()||null,email:d.email.trim()||null,address:d.address?.trim()||null,product_ids};await apiRequest(id?`/suppliers/${id}`:'/suppliers',{method:id?'PUT':'POST',body});bootstrap.Modal.getOrCreateInstance(document.getElementById('supplierModal')).hide();form.reset();$('#supplierId').val('');$('#supplierModalTitle').text('Add supplier');await refreshAll();toast(id?'Supplier updated.':'Supplier added.');}catch(err){toast(err.message,'error');}});
  $(document).on('click','[data-edit-supplier]',async function(){const id=Number($(this).data('edit-supplier'));try{const s=(await apiRequest(`/suppliers/${id}`)).data;const f=$('#supplierForm');f[0].reset();$('#supplierId').val(s.id);f.find('[name="name"]').val(s.name);f.find('[name="contact"]').val(s.contact_person||'');f.find('[name="phone"]').val(s.phone||'');f.find('[name="email"]').val(s.email||'');f.find('[name="address"]').val(s.address||'');$('#supplierProductIds').val((s.products||[]).map(p=>String(p.id)));$('#supplierModalTitle').text('Edit supplier');bootstrap.Modal.getOrCreateInstance(document.getElementById('supplierModal')).show();}catch(err){toast(err.message,'error');}});
  $(document).on('click','[data-archive-supplier]',async function(){const id=Number($(this).data('archive-supplier'));if(!confirm('Archive this supplier? Existing transaction history will be preserved.'))return;try{await apiRequest(`/suppliers/${id}/archive`,{method:'PATCH'});await refreshAll();toast('Supplier archived.');}catch(err){toast(err.message,'error');}});

  // Multi-line transaction form; stock changes only after review approval.
  function transactionItemRow() { return `<div class="transaction-item-row row g-2 align-items-end mb-2"><div class="col-md-5"><label class="form-label">Product</label><select class="form-select item-product" required>${products.filter(p=>p.isActive).map(p=>`<option value="${p.id}">${escapeHtml(p.name)} · ${escapeHtml(p.code)}</option>`).join('')}</select></div><div class="col-md-3"><label class="form-label">Quantity (boxes)</label><input class="form-control item-quantity" type="number" min="1" step="1" required></div><div class="col-md-3 item-cost-wrap"><label class="form-label">Unit cost (₱)</label><input class="form-control item-cost" type="number" min="0" step="0.01" required placeholder="0.00"></div><div class="col-md-1"><button type="button" class="btn btn-outline-danger remove-transaction-item" title="Remove item"><i class="bi bi-x-lg"></i></button></div></div>`; }
  

function updateTransactionFields() {
    const type = $('#transactionType').val();
    const isStockIn = type === 'stock_in';

    // Show or hide fields depending on transaction type.
    $('#transactionSupplierWrap').toggle(isStockIn);
    $('#transactionDirectionWrap').toggle(type === 'adjustment');
    $('.item-cost-wrap').toggle(isStockIn);

    // Only require supplier and unit cost for Stock-In.
    $('#transactionSupplier').prop('required', isStockIn);
    $('.item-cost').prop('required', isStockIn);

    $('#transactionHint').text(
        'This transaction will be pending until an Administrator or Manager reviews it. Inventory changes only after approval.'
    );
}


  $(document).on('click','#addTransactionItem',()=>$('#transactionItems').append(transactionItemRow()));
  $(document).on('click','.remove-transaction-item',function(){if($('.transaction-item-row').length>1)$(this).closest('.transaction-item-row').remove();else toast('A transaction must contain at least one product.','error');});
  $(document).on('change','#transactionType',updateTransactionFields);
  $(document).on('click','[data-stock-type]',function(){const raw=String($(this).attr('data-stock-type')).toLowerCase().replace(' ','_');$('#transactionType').val(raw==='stock_in'?'stock_in':raw==='stock_out'?'stock_out':raw);updateTransactionFields();});
  $('#transactionModal').on('show.bs.modal',function(){if(!$('#transactionItems .transaction-item-row').length)$('#transactionItems').html(transactionItemRow());updateTransactionFields();});
  $('#transactionForm').on('submit',async function(e){e.preventDefault();const type=$('#transactionType').val(),reference=$('#transactionReference').val().trim(),items=[];$('.transaction-item-row').each(function(){const item={product_id:Number($(this).find('.item-product').val()),quantity:Number($(this).find('.item-quantity').val())};if(type==='stock_in'){const rawCost=$(this).find('.item-cost').val();if(rawCost==='')item.invalidCost=true;item.unit_cost=Number(rawCost);}items.push(item);});if(!reference)return toast('Reference number is required.','error');if(!items.length||items.some(x=>!x.product_id||!x.quantity||x.quantity<1))return toast('Complete each product and quantity.','error');if(type==='stock_in'&&items.some(x=>x.invalidCost))return toast('Enter a unit cost for every stock-in item.','error');items.forEach(x=>delete x.invalidCost);const endpoint=type==='stock_in'?'/transactions/stock-in':type==='stock_out'?'/transactions/stock-out':'/transactions/adjustment';const body={reference_no:reference,items};if(type==='stock_in'){body.supplier_id=Number($('#transactionSupplier').val());if(!body.supplier_id)return toast('Select a supplier for stock-in.','error');}if(type==='adjustment')body.direction=$('#adjustmentDirection').val();try{const response=await apiRequest(endpoint,{method:'POST',body});bootstrap.Modal.getOrCreateInstance(document.getElementById('transactionModal')).hide();this.reset();$('#transactionItems').html(transactionItemRow());updateTransactionFields();await refreshAll();toast(`Transaction ${response.data?.transaction_id||''} submitted for review.`);}catch(err){toast(err.message,'error');}});
  $(document).on('click','[data-review]',async function(){const id=Number($(this).data('id')),decision=$(this).data('review');if(!confirm(`${decision==='approved'?'Approve':'Reject'} this transaction?`))return;try{await apiRequest(`/transactions/${id}/review`,{method:'POST',body:{decision}});await refreshAll();toast(`Transaction ${decision}.`);}catch(err){toast(err.message,'error');}});

  // Admin user management.
  function renderUsers() { $('#usersTable').html(users.map(u=>{const mobile=String(u.mobile_number||'').trim();const displayMobile=mobile.startsWith('63')?'+'+mobile:(mobile||'—');return `<tr><td>${escapeHtml(u.full_name)}</td><td>${escapeHtml(u.username)}</td><td>${escapeHtml(u.role_name)}</td><td>${escapeHtml(displayMobile)}</td><td><span class="status-pill ${u.status==='active'?'completed':'rejected'}">${escapeHtml(u.status)}</span></td><td><button class="icon-btn" data-edit-user="${u.id}" title="Edit user"><i class="bi bi-pencil"></i></button></td></tr>`;}).join('')||'<tr><td colspan="6" class="empty-row">No users found.</td></tr>'); }
  function renderRoles() { const matrix=[['Dashboard',1,1,1],['User Management',1,0,0],['Role Management',1,0,0],['Product Management',1,1,1],['Supplier Management',1,1,1],['View Inventory',1,1,1],['Record Stock-In',1,1,1],['Record Stock-Out',1,1,1],['Review Transactions',1,1,0],['Approve Stock Adjustments',1,1,0],['View Reports',1,1,'Limited'],['System Settings',1,0,0]]; $('#rolesTable').html(matrix.map(r=>`<tr><td>${r[0]}</td>${r.slice(1).map(v=>`<td>${v===1?'<span class="permission-yes">✓</span>':v===0?'<span class="permission-no">—</span>':'<span class="permission-limited">Limited</span>'}</td>`).join('')}</tr>`).join('')); $('#userRoleSelect').html(roles.map(r=>`<option value="${r.id}">${escapeHtml(r.name)}</option>`).join('')); }
  $(document).on('click','#addUserButton',()=>{const f=$('#userForm');f[0].reset();f.find('[name="id"]').val('');$('#passwordHint').text('(required · minimum 8 characters)');$('#userModalTitle').text('Add user');bootstrap.Modal.getOrCreateInstance(document.getElementById('userModal')).show();});
  $(document).on('click','[data-edit-user]',function(){const u=users.find(x=>Number(x.id)===Number($(this).data('edit-user')));if(!u)return;const f=$('#userForm');f[0].reset();f.find('[name="id"]').val(u.id);f.find('[name="full_name"]').val(u.full_name);f.find('[name="username"]').val(u.username);f.find('[name="role_id"]').val(u.role_id);const savedMobile=String(u.mobile_number||'');f.find('[name="mobile_number"]').val(savedMobile.startsWith('63')?'+'+savedMobile:savedMobile);f.find('[name="status"]').val(u.status);$('#passwordHint').text('(leave blank to keep current password)');$('#userModalTitle').text('Edit user');bootstrap.Modal.getOrCreateInstance(document.getElementById('userModal')).show();});
  $(document).on('submit','#userForm',async function(e){e.preventDefault();const d=Object.fromEntries(new FormData(this)),id=Number(d.id||0),body={role_id:Number(d.role_id),full_name:d.full_name.trim(),username:d.username.trim(),mobile_number:(d.mobile_number||'').trim()||null,status:d.status};const mobile=(d.mobile_number||'').trim().replace(/[\s().-]+/g,'');if(mobile&&!/^(?:09[0-9]{9}|\+639[0-9]{9}|639[0-9]{9}|9[0-9]{9})$/.test(mobile))return toast('Enter a valid Philippine mobile number (09XXXXXXXXX or +639XXXXXXXXX).','error');if(d.password)body.password=d.password;if(!id&&!d.password)return toast('A password is required for a new user.','error');try{await apiRequest(id?`/users/${id}`:'/users',{method:id?'PUT':'POST',body});bootstrap.Modal.getOrCreateInstance(document.getElementById('userModal')).hide();await refreshAll();toast(id?'User updated.':'User created.');}catch(err){toast(err.message,'error');}});

  // Navigation and filters.
  function navigate(page) {
    const role=currentUser?.normalizedRole;
    const restricted={users:'Administrator',roles:'Administrator',settings:'Administrator',transactions:'review'};
    if (restricted[page]==='Administrator'&&role!=='Administrator') { toast('You do not have permission to access this page.','error'); page='dashboard'; }
    if (restricted[page]==='review'&&!canReview()) { toast('Only Administrators and Managers can view transaction history.','error'); page='stock-entry'; }
    if (!$('#page-'+page).length) page='dashboard';
    $('.page-view').removeClass('active'); $('#page-'+page).addClass('active'); $('.side-nav .nav-link').removeClass('active'); $(`.side-nav .nav-link[data-page="${page}"]`).addClass('active');
    const titles={dashboard:'Overview',products:'Products',inventory:'Inventory',suppliers:'Suppliers','stock-entry':'Stock In / Out',transactions:'Transactions',reports:'Reports',settings:'Settings',users:'User Management',roles:'Role Management'};
    $('#crumbTitle').text(titles[page]||'Overview'); history.replaceState(null,'','#'+page); $('#sidebar').removeClass('open');
    if(page==='transactions'&&canReview())refreshAll().catch(err=>toast(err.message,'error'));
  }
  $(document).on('click','[data-page]',function(e){e.preventDefault();navigate($(this).data('page'));});
  $('#menuToggle').on('click',()=>$('#sidebar').toggleClass('open'));
  $('#productSearch,#categoryFilter').on('input change',renderProducts); $('#inventorySearch,#stockFilter').on('input change',renderInventory); $('#supplierSearch').on('input',renderSuppliers); $('#transactionSearch,#transactionFilter').on('input change',renderTransactions);
  $(document).on('click','.report-action',function(){openReport($(this).data('report-type'));});
  $('#reportExport').on('click',()=>openReport('inventory')); $('#exportBtn,#productExport').on('click',()=>exportCsv('cleanway-products.csv',[['Product','Code','Category','Price','Minimum stock','Quantity'],...products.map(p=>[p.name,p.code,p.category,p.price,p.minimum,p.quantity])]));
  $('#helpLink').on('click',e=>{e.preventDefault();toast('For assistance, contact your system administrator.');});
  $('#todayLabel').text(new Date().toLocaleDateString('en-PH',{month:'short',day:'numeric',year:'numeric'}));

  // Complete the existing modal forms with fields required by the agreed API.
  $('#productForm').prepend('<input type="hidden" name="id">');
  $('#productForm .modal-header .modal-title').attr('id','productModalTitle');
  $('#supplierForm').prepend('<input type="hidden" id="supplierId" name="id">');
  $('#supplierForm .modal-header .modal-title').attr('id','supplierModalTitle');
  $('#supplierForm [name="contact"],#supplierForm [name="phone"],#supplierForm [name="email"]').attr('required',false);
  $('#supplierForm .modal-body').append('<div class="mb-3"><label class="form-label">Address</label><textarea class="form-control" name="address" rows="2"></textarea></div><div class="mb-3"><label class="form-label">Products supplied</label><select class="form-select" id="supplierProductIds" multiple size="5"></select><small class="form-hint">Hold Ctrl (Windows) or Command (Mac) to select multiple products. Assigning products here enables stock-in validation.</small></div>');
  $('#transactionForm .modal-body').html(`<div class="mb-3"><label class="form-label">Transaction type</label><select class="form-select" id="transactionType"><option value="stock_in">Stock-In</option><option value="stock_out">Stock-Out</option><option value="adjustment">Stock Adjustment</option></select></div><div class="mb-3" id="transactionSupplierWrap"><label class="form-label">Supplier</label><select class="form-select" id="transactionSupplier" required></select></div><div class="mb-3" id="transactionDirectionWrap"><label class="form-label">Adjustment direction</label><select class="form-select" id="adjustmentDirection"><option value="increase">Increase</option><option value="decrease">Decrease</option></select></div><div class="mb-3"><label class="form-label">Reference number</label><input class="form-control" id="transactionReference" required maxlength="100" placeholder="PO-2026-001 / REQ-001"></div><div class="d-flex justify-content-between align-items-center mb-2"><label class="form-label mb-0">Transaction items</label><button type="button" class="btn btn-sm btn-outline-soft" id="addTransactionItem"><i class="bi bi-plus"></i> Add product</button></div><div id="transactionItems"></div><p class="form-hint mt-3" id="transactionHint"></p>`);
  $('#transactionForm .modal-footer [type="submit"]').text('Submit for review');
  $('#transactionsTable').closest('table').find('thead tr').append('<th>ACTION</th>');
  $('#reportResultsModal').remove();
  $('body').append('<div class="modal fade" id="reportResultsModal" tabindex="-1"><div class="modal-dialog modal-xl modal-dialog-scrollable"><div class="modal-content"><div class="modal-header"><h2 class="modal-title" id="reportResultsTitle">Report</h2><button type="button" class="btn-close" data-bs-dismiss="modal"></button></div><div class="modal-body" id="reportResultsBody"></div><div class="modal-footer"><button type="button" class="btn btn-outline-soft" data-bs-dismiss="modal">Close</button><button type="button" class="btn btn-primary-green" id="reportResultsExport">Export CSV</button></div></div></div></div>');
  $('#reportResultsExport').on('click',exportReport);
  $('#reportResultsModal').on('hidden.bs.modal',()=>{activeReport={title:'',rows:[]};});
  $('.report-action[data-report="Stock movement"],.report-action[data-report="Purchase"]').closest('.report-card').attr('data-permission','full-reports');
  $('.report-action[data-report="Inventory"]').attr('data-report-type','inventory');
  $('.report-action[data-report="Stock movement"]').attr({'data-report-type':'movement','id':'reportStockMovement'});
  $('.report-action[data-report="Low stock"]').attr('data-report-type','low');
  $('.report-action[data-report="Purchase"]').attr({'data-report-type':'purchases','id':'reportPurchases'});
  $('#page-dashboard .summary-card:nth-child(2) .metric-value').html('<span id="stockOnHandMetric">0</span> <small>boxes</small>');
  $('#page-dashboard .summary-card:nth-child(4) .metric-value').attr('id','activeSupplierMetric').text('0');
  $('#page-products .summary-strip div:nth-child(2) strong').attr('id','activeProductCount'); $('#page-products .summary-strip div:nth-child(3) strong').attr('id','categoryCount');
  $('#page-suppliers .summary-strip div:nth-child(1) strong').attr('id','supplierCount'); $('#page-suppliers .summary-strip div:nth-child(2) strong').attr('id','activeSupplierCount');
  $('#page-inventory .compact-summary .summary-card:nth-child(1) .metric-value').attr('id','inventoryTotalMetric');
  $('#page-inventory .compact-summary .summary-card:nth-child(2) .metric-value').attr('id','inventoryHealthyMetric');
  $('#page-inventory .compact-summary .summary-card:nth-child(3) .metric-value').attr('id','inventoryLowMetric');
  // Run session restoration after handlers and dynamic controls have been registered.
  restoreSession();
});
