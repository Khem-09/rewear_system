/* ReWear Interactive Prototype Application Logic
   Persists all state in localStorage for smooth live demos & Vercel static deployment.
*/

const STORAGE_KEY = "rewear_wmsu_prototype_v5";
const CART_STORAGE_KEY = "rewear_wmsu_cart_v1";
let state = loadState();
let cart = loadCart();

let ui = {
  view: "home", // home | browse | detail | sell | donate | account | council | admin
  selectedListingId: "itm-1",
  detailImgIdx: 0,
  browseScrollTop: 0,
  browseFiltersOpen: false,
  cartOpen: false,
  cartReservationQueue: [],
  accountTab: "reservations", // reservations | listings | schedule | donations | receipts | messages | saved
  accountListingsFilter: "All",
  accountListingsSearch: "",
  mobileAccountSubViewOpen: false,
  wasMobileViewport: typeof window !== "undefined" ? window.innerWidth <= 768 : false,
  accountPageState: {
    reservations: 1,
    listings: 1,
    schedule: 1,
    donations: 1,
    receipts: 1,
    messages: 1,
    saved: 1
  },
  customSchedDayOpen: null,
  accountScheduleTimeEditor: null,
  sellTab: "create", // create | listings | orders | history
  sellOrderHistoryFilter: "All",
  donateTab: "create", // create | history
  listingsFilter: "All", // All | Active | Reserved | Completed | Donated | Deleted
  editingListingId: null,
  listingScheduleDraft: null,
  listingScheduleDraftKey: null,
  listingDisabledDays: {},
  listingOneOffOpen: false,
  listingCopySourceId: null,
  selectedNegoListingId: "itm-10",
  selectedNegoBuyerId: "u-mika",
  negoChatOpen: false,
  counterOfferOpenId: null,
  propCounterOpenId: null,
  buyerProposalMode: null, // null | price | spot | time
  reserveSelectedSlotIdx: 0,
  councilTab: "overview", // overview | pledges | inventory | schedule
  councilSearch: "",
  councilInvCategory: "All",
  councilInvSize: "All",
  councilInvStatus: "Collected", // Collected | Distributed | All
  councilSidebarOpen: false,
  adminTab: "overview", // overview | verification | moderation | disputes | commission
  adminSearch: "",
  adminVerFilter: "Pending", // Pending | Approved | Rejected | All
  adminModFilter: "All", // All | Active | Reserved | Flagged
  adminOrderFilter: "All", // All | Active | Window | Cancelled | Completed
  adminSidebarOpen: false,
  chatListingId: null,
  chatPeerId: null,
  uploadedSellImage: null,
  uploadedDonateImage: null,
  filters: {
    search: "",
    category: "All",
    size: "All",
    condition: "All",
    pickup: "All",
    maxPrice: 1500,
    availableOnly: false,
    sort: "recent"
  }
};

function loadState() {
  try {
    const raw = localStorage.getItem(STORAGE_KEY);
    if (raw) return JSON.parse(raw);
  } catch (e) {
    console.warn("Could not load state, using seed.", e);
  }
  const seed = getInitialSeedState();
  localStorage.setItem(STORAGE_KEY, JSON.stringify(seed));
  return seed;
}

function saveState() {
  localStorage.setItem(STORAGE_KEY, JSON.stringify(state));
}

function loadCart() {
  try {
    const raw = localStorage.getItem(CART_STORAGE_KEY);
    const parsed = raw ? JSON.parse(raw) : [];
    if (!Array.isArray(parsed)) return [];
    const entries = [];
    parsed.forEach(entry => {
      const id = typeof entry === "string" ? entry : entry && entry.id;
      if (typeof id !== "string" || entries.some(cartItem => cartItem.id === id)) return;
      entries.push({ id, selected: !entry || typeof entry !== "object" || entry.selected !== false });
    });
    return entries;
  } catch (e) {
    console.warn("Could not load cart, using an empty cart.", e);
    return [];
  }
}

function saveCart() {
  localStorage.setItem(CART_STORAGE_KEY, JSON.stringify(cart));
  updateCartBadge();
}

function resetDemoData() {
  localStorage.removeItem(STORAGE_KEY);
  localStorage.removeItem(CART_STORAGE_KEY);
  state = getInitialSeedState();
  cart = [];
  ui.cartOpen = false;
  ui.cartReservationQueue = [];
  ui.accountPageState = { reservations: 1, listings: 1, schedule: 1, donations: 1, receipts: 1, messages: 1, saved: 1 };
  saveState();
  ui.view = "home";
  ui.sellTab = "create";
  ui.donateTab = "create";
  ui.editingListingId = null;
  ui.listingScheduleDraft = null;
  ui.listingScheduleDraftKey = null;
  ui.listingDisabledDays = {};
  ui.listingOneOffOpen = false;
  ui.customSchedDayOpen = null;
  ui.accountScheduleTimeEditor = null;
  ui.propCounterOpenId = null;
  ui.buyerProposalMode = null;
  ui.listingsFilter = "All";
  ui.selectedNegoListingId = "itm-10";
  ui.selectedNegoBuyerId = "u-mika";
  ui.negoChatOpen = false;
  ui.counterOfferOpenId = null;
  ui.councilTab = "overview";
  ui.councilSearch = "";
  ui.councilInvCategory = "All";
  ui.councilInvSize = "All";
  ui.councilInvStatus = "Collected";
  ui.councilSidebarOpen = false;
  ui.adminTab = "overview";
  ui.adminSearch = "";
  ui.adminVerFilter = "Pending";
  ui.adminModFilter = "All";
  ui.adminOrderFilter = "All";
  ui.adminSidebarOpen = false;
  ui.uploadedSellImage = null;
  ui.filters = { search: "", category: "All", size: "All", condition: "All", pickup: "All", maxPrice: 1500, availableOnly: false, sort: "recent" };
  document.getElementById("globalSearchInput").value = "";
  updateChrome();
  render();
  showToast("Demo data reset to clean initial state.", "info");
}

function formatPhp(num) {
  return "₱" + Number(num || 0).toLocaleString("en-PH", { minimumFractionDigits: 0, maximumFractionDigits: 2 });
}

function getActiveUser() {
  if (state.currentRole === "guest") return null;
  return state.users[state.activeUserId] || state.users["u-zhia"];
}

function showToast(message, type = "success") {
  const container = document.getElementById("toastContainer");
  const bg = type === "danger" ? "text-bg-danger" : type === "warning" ? "text-bg-warning" : type === "info" ? "text-bg-dark" : "";
  const customStyle = type === "success" ? "background:#56475C;color:#fff;" : "";
  const el = document.createElement("div");
  el.className = `toast align-items-center border-0 rounded-4 shadow ${bg}`;
  el.style = customStyle;
  el.innerHTML = `
    <div class="d-flex">
      <div class="toast-body small fw-semibold">${message}</div>
      <button type="button" class="btn-close btn-close-white me-2 m-auto" data-bs-dismiss="toast"></button>
    </div>`;
  container.appendChild(el);
  const t = new bootstrap.Toast(el, { delay: 3200 });
  t.show();
  el.addEventListener("hidden.bs.toast", () => el.remove());
}

function switchRole(role) {
  state.currentRole = role;
  saveState();
  if (role === "council") ui.view = "council";
  else if (role === "admin") ui.view = "admin";
  else if (ui.view === "council" || ui.view === "admin") ui.view = "home";
  updateChrome();
  render();
  const labels = {
    student: "Switched to Verified WMSU Student (Zhia S. Mcbee)",
    council: "Switched to WMSU Student Council Donation Portal",
    admin: "Switched to ReWear Admin Moderation & Pilot KPIs",
    guest: "Switched to Unverified Guest View (actions prompt WMSU ID verification)"
  };
  showToast(labels[role], "info");
}

function updateChrome() {
  // Update role switcher pills
  document.querySelectorAll("#roleSwitcher .role-pill").forEach(btn => {
    btn.classList.toggle("active", btn.dataset.role === state.currentRole);
  });

  // Hide student marketplace navbar & footer when inside the dedicated Council or Admin sidebar layout
  const isSidebarPortal = ui.view === "council" || ui.view === "admin";
  const studentNav = document.querySelector(".rw-navbar");
  const studentFooter = document.querySelector(".rw-footer");
  if (studentNav) {
    studentNav.classList.toggle("d-none", isSidebarPortal);
    if (!isSidebarPortal) syncNavbarStickyOffset();
  }
  if (studentFooter) {
    studentFooter.classList.toggle("d-none", isSidebarPortal);
  }

  // Update navbar active link
  document.querySelectorAll("#mainNavLinks .rw-nav-link").forEach(a => {
    a.classList.toggle("active", a.dataset.view === ui.view);
  });

  // Update avatar & label
  const avatar = document.getElementById("navAvatar");
  const label = document.getElementById("navAccountLabel");
  updateCartBadge();
  if (state.currentRole === "student") {
    const u = getActiveUser();
    avatar.textContent = u.initials;
    avatar.style.backgroundColor = "var(--rw-rose)";
    label.innerHTML = `My account <span class="d-block text-muted" style="font-size:0.68rem;">Verified WMSU</span>`;
  } else if (state.currentRole === "council") {
    avatar.textContent = "SC";
    avatar.style.backgroundColor = "var(--rw-sage)";
    label.innerHTML = `Student Council <span class="d-block text-muted" style="font-size:0.68rem;">Donation Portal</span>`;
  } else if (state.currentRole === "admin") {
    avatar.textContent = "AD";
    avatar.style.backgroundColor = "var(--rw-peach)";
    label.innerHTML = `ReWear Admin <span class="d-block text-muted" style="font-size:0.68rem;">Ops &amp; KPIs</span>`;
  } else {
    avatar.textContent = "?";
    avatar.style.backgroundColor = "#E0D9E3";
    label.innerHTML = `Verify WMSU ID <span class="d-block text-muted" style="font-size:0.68rem;">Guest mode</span>`;
  }
}

function handleAccountClick() {
  if (state.currentRole === "guest") {
    navigate("account");
  } else if (state.currentRole === "council") {
    navigate("council");
  } else if (state.currentRole === "admin") {
    navigate("admin");
  } else {
    ui.mobileAccountSubViewOpen = false;
    navigate("account");
  }
}

function requireVerifiedStudent() {
  if (state.currentRole === "guest") {
    openVerifyModal();
    return false;
  }
  if (state.currentRole !== "student") {
    showToast("Switch to Student (Zhia M.) in the top bar to test student buyer/seller actions.", "warning");
    return false;
  }
  return true;
}

function navigate(view, param = null) {
  if (state.currentRole === "guest" && (view === "sell" || view === "account")) {
    openVerifyModal();
    return;
  }
  if (view === "donate" && state.currentRole === "guest") {
    openVerifyModal();
    return;
  }
  if (ui.view === "browse" && view === "detail") {
    ui.browseScrollTop = window.scrollY;
  }
  ui.view = view;
  if (view === "detail" && param) {
    ui.selectedListingId = param;
    ui.detailImgIdx = 0;
  }
  if (view === "browse" && param && typeof param === "string") {
    ui.filters.category = param;
  }
  if (view === "sell" && param && typeof param === "string") {
    ui.sellTab = param;
    if (param !== "create") {
      ui.editingListingId = null;
      ui.listingCopySourceId = null;
      ui.uploadedSellImage = null;
    } else {
      ui.listingCopySourceId = null;
    }
  }
  if (view === "account") {
    if (param) {
      ui.accountTab = param;
      ui.mobileAccountSubViewOpen = true;
    } else {
      ui.mobileAccountSubViewOpen = false;
    }
  }
  const navCollapse = document.getElementById("rwNav");
  if (navCollapse && navCollapse.classList.contains("show") && typeof bootstrap !== "undefined") {
    bootstrap.Collapse.getInstance(navCollapse)?.hide();
  }
  updateChrome();
  render();
  window.scrollTo({ top: 0, behavior: "smooth" });
}

function backToBrowse() {
  ui.view = "browse";
  updateChrome();
  render();
  window.scrollTo({ top: ui.browseScrollTop, behavior: "smooth" });
}

function handleGlobalSearch(val) {
  ui.filters.search = val.trim();
  if (ui.view !== "browse" && val.trim().length > 0) {
    ui.view = "browse";
    updateChrome();
  }
  if (ui.view === "browse") render();
}

function openTermsModal() {
  new bootstrap.Modal(document.getElementById("termsModal")).show();
}

function openVerifyModal() {
  const modal = document.getElementById("verifyAccountModal");
  if (modal.classList.contains("show")) return;
  const sel = document.getElementById("verCollege");
  sel.innerHTML = REWEAR_CONFIG.wmsuColleges.map(c => `<option value="${c}">${c}</option>`).join("");
  new bootstrap.Modal(modal).show();
}

function updateVerificationPhotoName(input) {
  const fileLabel = document.getElementById("verPhotoFileName");
  const file = input && input.files ? input.files[0] : null;
  if (!fileLabel) return;
  fileLabel.textContent = file ? file.name : "Choose File";
  fileLabel.title = file ? file.name : "";
}

function handleVerificationPhotoDragOver(e) {
  e.preventDefault();
  e.currentTarget.classList.add("is-dragging");
}

function handleVerificationPhotoDragLeave(e) {
  if (e.currentTarget.contains(e.relatedTarget)) return;
  e.currentTarget.classList.remove("is-dragging");
}

function handleVerificationPhotoDrop(e) {
  e.preventDefault();
  e.currentTarget.classList.remove("is-dragging");
  const input = document.getElementById("verStudentIdPhoto");
  if (input && e.dataTransfer && e.dataTransfer.files.length) {
    input.files = e.dataTransfer.files;
    updateVerificationPhotoName(input);
  }
}

function submitVerificationRequest(e) {
  e.preventDefault();
  const name = document.getElementById("verName").value.trim();
  const email = document.getElementById("verEmail").value.trim();
  const sid = document.getElementById("verStudentId").value.trim();
  const college = document.getElementById("verCollege").value;
  if (!email.toLowerCase().endsWith("@wmsu.edu.ph")) {
    showToast("Please use a valid @wmsu.edu.ph student email.", "warning");
    return;
  }
  state.pendingVerifications.unshift({
    id: "ver-" + Math.floor(300 + Math.random() * 699),
    name,
    email,
    studentId: sid,
    college,
    submittedAt: "Just now",
    status: "Pending"
  });
  saveState();
  bootstrap.Modal.getInstance(document.getElementById("verifyAccountModal")).hide();
  e.target.reset();
  updateVerificationPhotoName(document.getElementById("verStudentIdPhoto"));
  showToast("Verification submitted! Switch to ReWear Admin to approve it live.", "success");
}

function render() {
  const prevListingsScroll = document.getElementById("sellerListingsScroll")?.scrollTop || 0;
  const root = document.getElementById("appRoot");
  if (ui.view === "home") root.innerHTML = renderHome();
  else if (ui.view === "browse") root.innerHTML = renderBrowse();
  else if (ui.view === "detail") root.innerHTML = renderDetail();
  else if (ui.view === "sell") root.innerHTML = renderSell();
  else if (ui.view === "donate") root.innerHTML = renderDonate();
  else if (ui.view === "account") root.innerHTML = renderAccount();
  else if (ui.view === "council") root.innerHTML = renderCouncilPortal();
  else if (ui.view === "admin") root.innerHTML = renderAdminPortal();
  document.getElementById("cartDrawerRoot").innerHTML = ui.cartOpen ? renderCartDrawer() : "";
  const selectAll = document.getElementById("cartSelectAll");
  if (selectAll) {
    const itemCheckboxes = Array.from(document.querySelectorAll(".rw-cart-checkbox"));
    const selectedCount = itemCheckboxes.filter(checkbox => checkbox.checked).length;
    selectAll.indeterminate = selectedCount > 0 && selectedCount < itemCheckboxes.length;
  }
  afterRender(prevListingsScroll);
}

function updateCartBadge() {
  const badge = document.getElementById("navCartCount");
  if (!badge) return;
  badge.textContent = String(cart.length);
  badge.classList.toggle("d-none", cart.length === 0);
}

function openCartDrawer() {
  const navCollapse = document.getElementById("rwNav");
  if (navCollapse && navCollapse.classList.contains("show") && typeof bootstrap !== "undefined") {
    bootstrap.Collapse.getInstance(navCollapse)?.hide();
  }
  ui.cartOpen = true;
  render();
}

function closeCartDrawer() {
  ui.cartOpen = false;
  render();
}

function addToCart(itemId) {
  const item = state.listings.find(listing => listing.id === itemId);
  if (!item || item.status !== "Available") {
    showToast("This item is no longer available to add to your cart.", "warning");
    return;
  }
  if (cart.some(entry => entry.id === itemId)) {
    showToast("This single-stock item is already in your cart.", "info");
    return;
  }
  cart.push({ id: itemId, selected: true });
  saveCart();
  render();
  showToast("Added to your cart.");
}

function removeCartItem(itemId) {
  cart = cart.filter(entry => entry.id !== itemId);
  ui.cartReservationQueue = ui.cartReservationQueue.filter(id => id !== itemId);
  saveCart();
  render();
}

function clearCart() {
  cart = [];
  ui.cartReservationQueue = [];
  saveCart();
  render();
  showToast("Cart cleared.", "info");
}

function renderCartDrawer() {
  const items = cart.map(entry => ({
    entry,
    item: state.listings.find(listing => listing.id === entry.id)
  })).filter(cartItem => cartItem.item);
  const selectedAvailableItems = items.filter(({ entry, item }) => entry.selected && item.status === "Available");
  const subtotal = selectedAvailableItems.reduce((sum, { item }) => sum + Number(item.price || 0), 0);
  const allSelected = items.length > 0 && items.every(({ entry }) => entry.selected);

  return `
    <div class="rw-cart-backdrop" onclick="closeCartDrawer()">
      <aside class="rw-cart-drawer" role="dialog" aria-modal="true" aria-labelledby="cartDrawerTitle" onclick="event.stopPropagation()">
        <div class="rw-cart-drawer-header d-flex justify-content-between align-items-center">
          <div>
            <span class="rw-eyebrow">YOUR REWEAR FINDS</span>
            <h4 class="fw-bold mb-0 mt-1" id="cartDrawerTitle" style="color:var(--rw-plum);">Shopping Cart (${cart.length})</h4>
          </div>
          <button type="button" class="btn-close" aria-label="Close cart" onclick="closeCartDrawer()"></button>
        </div>
        <div class="rw-cart-drawer-items">
          ${items.length ? `
            <label class="rw-cart-select-all">
              <input type="checkbox" id="cartSelectAll" onchange="setAllCartItemsSelected(this.checked)" ${allSelected ? "checked" : ""} aria-label="Select all cart items">
              <span>Select All (${items.length} items)</span>
            </label>
            ${items.map(({ entry, item }) => {
            const seller = state.users[item.sellerId] || { name: "WMSU Student", college: "WMSU" };
            const isAvailable = item.status === "Available";
            return `
              <article class="rw-cart-item mb-3">
                <label class="rw-cart-checkbox-wrap">
                  <input type="checkbox" class="rw-cart-checkbox" onchange="setCartItemSelected('${item.id}', this.checked)" ${entry.selected ? "checked" : ""} aria-label="Select ${escapeHtml(item.title)} for reservation">
                </label>
                <img src="${escapeHtml(item.images[0])}" alt="${escapeHtml(item.title)}" />
                <div class="flex-grow-1 min-w-0">
                  <div class="d-flex justify-content-between align-items-start gap-2">
                    <h6 class="fw-bold mb-1">${escapeHtml(item.title)}</h6>
                    <span class="fw-bold text-nowrap" style="color:var(--rw-plum);">${formatPhp(item.price)}</span>
                  </div>
                  <div class="small text-muted">Size ${escapeHtml(item.size)} · ${escapeHtml(seller.name)}</div>
                  <div class="small text-muted">${escapeHtml(seller.college)}</div>
                  ${isAvailable ? "" : `<div class="small text-warning-emphasis fw-semibold mt-1">No longer available</div>`}
                  <button type="button" class="btn btn-link btn-sm p-0 mt-2 text-decoration-none" style="color:var(--rw-muted);" onclick="removeCartItem('${item.id}')">Remove</button>
                </div>
              </article>
            `;
          }).join("")}
          ` : `
            <div class="text-center py-5">
              <i class="bi bi-bag fs-1" style="color:var(--rw-sand);"></i>
              <p class="fw-semibold mt-3 mb-1" style="color:var(--rw-plum);">Your cart is empty</p>
              <p class="small text-muted mb-0">Add a pre-loved find to get started.</p>
            </div>
          `}
        </div>
        <div class="rw-cart-drawer-footer">
          <div class="d-flex justify-content-between align-items-center fw-bold mb-3" style="color:var(--rw-ink);">
            <span>Selected Subtotal (${selectedAvailableItems.length} items)</span><span>${formatPhp(subtotal)}</span>
          </div>
          <button type="button" class="btn btn-rw-primary w-100 mb-2" onclick="proceedToCampusReservation()" ${selectedAvailableItems.length ? "" : "disabled"}>
            Proceed to Campus Reservation (${selectedAvailableItems.length})
          </button>
          <button type="button" class="btn btn-link btn-sm w-100 text-decoration-none" style="color:var(--rw-muted);" onclick="clearCart()" ${items.length ? "" : "disabled"}>Clear Cart</button>
        </div>
      </aside>
    </div>
  `;
}

function setCartItemSelected(itemId, selected) {
  cart = cart.map(entry => entry.id === itemId ? Object.assign({}, entry, { selected }) : entry);
  saveCart();
  render();
}

function setAllCartItemsSelected(selected) {
  cart = cart.map(entry => Object.assign({}, entry, { selected }));
  saveCart();
  render();
}

function proceedToCampusReservation() {
  if (!requireVerifiedStudent()) return;
  const buyer = getActiveUser();
  ui.cartReservationQueue = cart.filter(entry => entry.selected).map(entry => entry.id).filter(id => {
    const item = state.listings.find(listing => listing.id === id);
    return item && item.status === "Available" && item.sellerId !== buyer.id;
  });
  if (!ui.cartReservationQueue.length) {
    showToast("There are no available items in your cart to reserve.", "warning");
    return;
  }
  ui.cartOpen = false;
  render();
  startNextCartReservation();
}

function startNextCartReservation() {
  while (ui.cartReservationQueue.length) {
    const itemId = ui.cartReservationQueue[0];
    const item = state.listings.find(listing => listing.id === itemId);
    if (item && item.status === "Available") {
      openReserveModal(itemId);
      return;
    }
    ui.cartReservationQueue.shift();
  }
  showToast("All available cart items have been reserved.", "success");
}

function continueCartReservation() {
  const modalEl = document.getElementById("handoffSlipModal");
  modalEl.addEventListener("hidden.bs.modal", startNextCartReservation, { once: true });
  bootstrap.Modal.getInstance(modalEl).hide();
}

function afterRender(prevListingsScroll = 0) {
  if (ui.view === "sell" && state.currentRole !== "guest" && ui.sellTab === "create") {
    syncSellLivePreview();
  }
  if (ui.view === "sell" && state.currentRole !== "guest" && ui.sellTab === "listings") {
    const listingsBox = document.getElementById("sellerListingsScroll");
    if (listingsBox && prevListingsScroll > 0) {
      listingsBox.scrollTop = prevListingsScroll;
    }
    const feed = document.getElementById("negoChatFeed");
    if (feed) feed.scrollTop = feed.scrollHeight;
  }
}

/* =========================================================
   01 — HOMEPAGE
   ========================================================= */
function renderHome() {
  const activeUser = state.currentRole === "student" ? getActiveUser() : null;
  const featured = state.listings
    .filter(l => l.status === "Available" && (!activeUser || l.sellerId !== activeUser.id))
    .slice(0, 3);
  const openDrives = state.drives.filter(d => d.status === "Open");

  return `
    <!-- Hero (Figma 01 + WMSU Positioning) -->
    <section class="rw-hero py-5">
      <div class="container py-lg-3">
        <div class="row align-items-center g-4 rw-home-hero-row">
          <div class="col-lg-6">
            <span class="badge badge-verified mb-3 py-2 px-3">
              <i class="bi bi-patch-check-fill me-1"></i>VERIFIED WMSU CAMPUS MARKETPLACE · ZAMBOANGA CITY
            </span>
            <h1 class="rw-hero-title mb-3">Good clothes.<br>New stories.</h1>
            <p class="lead mb-4" style="color:var(--rw-ink); font-size:1.05rem;">
              Buy and sell pre-loved clothes with other WMSU students. Listings include measurements and condition notes, and meetups happen on campus.
            </p>
            <div class="d-flex flex-wrap gap-2">
              <button class="btn btn-rw-primary px-4 py-2" onclick="navigate('browse')">Explore the collection</button>
              <button class="btn btn-rw-outline px-4 py-2" onclick="navigate('sell')">Sell your clothes</button>
            </div>
            <div class="d-flex flex-wrap gap-4 mt-4 pt-2 small" style="color:var(--rw-plum);">
              <span><i class="bi bi-shield-check me-1 fw-bold"></i><strong>WMSU ID</strong> Verified Only</span>
              <span><i class="bi bi-rulers me-1"></i><strong>Exact Sizing</strong> Required</span>
              <span><i class="bi bi-receipt me-1"></i><strong>Free to List</strong> · 10% on Sale</span>
            </div>
          </div>
          <div class="col-lg-6">
            <div class="row g-3 align-items-end">
              <div class="col-5">
                <div class="hero-collage-card">
                  <img src="${state.listings[0].images[0]}" class="w-100" alt="Linen blouse">
                  <div class="p-2 px-3 small fw-semibold d-flex justify-content-between">
                    <span>Linen Blouse</span><span style="color:var(--rw-plum);">₱280</span>
                  </div>
                </div>
              </div>
              <div class="col-4">
                <div class="hero-collage-card">
                  <img src="${state.listings[2].images[0]}" class="w-100" alt="Midi dress">
                  <div class="p-2 small fw-semibold d-flex justify-content-between">
                    <span>Midi Dress</span><span style="color:var(--rw-plum);">₱420</span>
                  </div>
                </div>
              </div>
              <div class="col-3">
                <div class="hero-collage-card">
                  <img src="${state.listings[3].images[0]}" class="w-100" alt="Cardigan">
                  <div class="p-2 small fw-semibold text-center" style="color:var(--rw-plum);">₱350</div>
                </div>
              </div>
            </div>
          </div>
        </div>
      </div>
    </section>

    <!-- How Safe WMSU Campus Handoffs Work -->
    <section class="container py-5">
      <div class="row g-3 rw-home-steps-row">
        <div class="col-md-3 col-6">
          <div class="rw-card p-3 h-100">
            <div class="fw-bold fs-4 mb-1" style="color:var(--rw-plum);">01</div>
            <div class="fw-bold small mb-1">Verified WMSU Profiles</div>
            <div class="text-muted" style="font-size:0.8rem;">Students verify with @wmsu.edu.ph email &amp; ID—no anonymous strangers.</div>
          </div>
        </div>
        <div class="col-md-3 col-6">
          <div class="rw-card p-3 h-100">
            <div class="fw-bold fs-4 mb-1" style="color:var(--rw-plum);">02</div>
            <div class="fw-bold small mb-1">Measurements &amp; Hygiene</div>
            <div class="text-muted" style="font-size:0.8rem;">Every listing requires exact sizing, flaw notes, and a sanitized checklist.</div>
          </div>
        </div>
        <div class="col-md-3 col-6">
          <div class="rw-card p-3 h-100">
            <div class="fw-bold fs-4 mb-1" style="color:var(--rw-plum);">03</div>
            <div class="fw-bold small mb-1">Campus Meetups</div>
            <div class="text-muted" style="font-size:0.8rem;">Meet at an approved WMSU spot. Cancel for free up to 4 hours before.</div>
          </div>
        </div>
        <div class="col-md-3 col-6">
          <div class="rw-card p-3 h-100">
            <div class="fw-bold fs-4 mb-1" style="color:var(--rw-plum);">04</div>
            <div class="fw-bold small mb-1">Handoff Code &amp; Receipt</div>
            <div class="text-muted" style="font-size:0.8rem;">Use the 6-digit code to confirm the meetup and get a receipt showing the 10% service fee.</div>
          </div>
        </div>
      </div>
    </section>

    <!-- Category Browse (Matched to Figma 01) -->
    <section class="container pb-5">
      <div class="d-flex justify-content-between align-items-end mb-3">
        <div>
          <h2 class="fw-bold mb-1" style="color:var(--rw-plum);">Find your next favourite</h2>
          <p class="text-muted mb-0 small">Better finds, less waste across WMSU.</p>
        </div>
        <button class="btn btn-sm btn-rw-outline" onclick="navigate('browse', 'All')">View all finds →</button>
      </div>
      <div class="row g-3">
        <div class="col-6 col-md-3">
          <div class="cat-card cat-tops" onclick="navigate('browse', 'Tops & shirts')">
            <h5 class="fw-bold mb-1" style="color:var(--rw-plum);">Tops &amp; shirts</h5>
            <span class="small" style="color:var(--rw-ink);">Explore pieces →</span>
          </div>
        </div>
        <div class="col-6 col-md-3">
          <div class="cat-card cat-dresses" onclick="navigate('browse', 'Dresses')">
            <h5 class="fw-bold mb-1" style="color:var(--rw-plum);">Dresses</h5>
            <span class="small" style="color:var(--rw-ink);">Explore pieces →</span>
          </div>
        </div>
        <div class="col-6 col-md-3">
          <div class="cat-card cat-bottoms" onclick="navigate('browse', 'Pants & skirts')">
            <h5 class="fw-bold mb-1" style="color:var(--rw-plum);">Pants &amp; skirts</h5>
            <span class="small" style="color:var(--rw-ink);">Explore pieces →</span>
          </div>
        </div>
        <div class="col-6 col-md-3">
          <div class="cat-card cat-outerwear" onclick="navigate('browse', 'Outerwear')">
            <h5 class="fw-bold mb-1" style="color:var(--rw-plum);">Outerwear</h5>
            <span class="small" style="color:var(--rw-ink);">Explore pieces →</span>
          </div>
        </div>
      </div>
    </section>

    <!-- Featured Listings -->
    <section class="container pb-5">
      <h4 class="fw-bold mb-3" style="color:var(--rw-plum);">Fresh Verified Campus Finds</h4>
      <div class="rw-home-featured-grid">
        ${featured.map(item => `<div class="rw-grid-item">${renderProductCard(item)}</div>`).join("")}
      </div>
    </section>

    <!-- Optional Student Council Donation Banner -->
    <section class="container pb-4">
      <div class="rw-card-plum p-4 p-lg-5 d-flex flex-column flex-lg-row align-items-lg-center justify-content-between gap-4">
        <div>
          <span class="rw-eyebrow" style="color:var(--rw-peach);">OPTIONAL CAMPUS GIVING · VIA WMSU STUDENT COUNCIL</span>
          <h3 class="fw-bold mt-1 mb-2">Have wearable clothes you just want to pass on?</h3>
          <p class="mb-0 text-white-50 small" style="max-width:640px;">
            Donate clean, wearable items at ${openDrives.length} active campus booth(s). Drop them off at the Student Council booth; the Council handles sorting and community distribution.
          </p>
        </div>
        <div class="flex-shrink-0">
          <button class="btn px-4 py-2 fw-bold rounded-pill" style="background:var(--rw-peach); color:var(--rw-ink);" onclick="navigate('donate')">
            <i class="bi bi-box2-heart me-1"></i>Donate via Student Council
          </button>
        </div>
      </div>
    </section>
  `;
}

/* =========================================================
   02 — BROWSE CLOTHES
   ========================================================= */
function getFilteredListings() {
  const f = ui.filters;
  const activeStudent = state.currentRole === "student" ? getActiveUser() : null;

  let items = state.listings.filter(item => {
    // 1. Exclude Completed ("Sold") and "Donated" items from the Browse marketplace
    if (item.status === "Sold" || item.status === "Completed" || item.status === "Donated") return false;
    // 2. Exclude the currently active student's own listings so they only browse peers' items
    if (activeStudent && item.sellerId === activeStudent.id) return false;
    // 3. Apply user-selected Browse filters
    if (f.category !== "All" && item.category !== f.category) return false;
    if (f.size !== "All" && item.size !== f.size) return false;
    if (f.condition !== "All" && item.condition !== f.condition) return false;
    if (f.pickup !== "All" && !item.pickupPoints.includes(f.pickup)) return false;
    if (item.price > Number(f.maxPrice)) return false;
    if (f.availableOnly && item.status !== "Available") return false;
    if (f.search) {
      const q = f.search.toLowerCase();
      const hay = `${item.title} ${item.category} ${item.color} ${item.description}`.toLowerCase();
      if (!hay.includes(q)) return false;
    }
    return true;
  });

  if (f.sort === "price-asc") items.sort((a, b) => a.price - b.price);
  else if (f.sort === "price-desc") items.sort((a, b) => b.price - a.price);
  else items.sort((a, b) => (b.createdAt > a.createdAt ? 1 : -1));
  return items;
}

function renderProductCard(item) {
  const seller = state.users[item.sellerId] || { name: "WMSU Student", college: "WMSU", rating: 5.0 };
  const activeUser = getActiveUser();
  const isSaved = activeUser && activeUser.wishlist.includes(item.id);
  const isReserved = item.status === "Reserved";
  const isInCart = cart.some(entry => entry.id === item.id);
  const statusClass = item.status === "Available"
    ? "status-available"
    : isReserved
    ? "status-reserved-muted"
    : "status-sold";

  return `
    <div class="product-card ${isReserved ? "is-reserved" : ""}" onclick="navigate('detail', '${item.id}')">
      <div class="product-thumb">
        <img src="${item.images[0]}" alt="${item.title}" />
        <span class="tag-status ${statusClass}">${isReserved ? '<i class="bi bi-lock-fill me-1"></i>Reserved' : item.status}</span>
        <span class="tag-preloved">PRE-LOVED</span>
        <button type="button" class="btn-wishlist ${isSaved ? "saved" : ""}" onclick="event.stopPropagation(); toggleWishlist('${item.id}')" title="Save item">
          <i class="bi ${isSaved ? "bi-heart-fill" : "bi-heart"}"></i>
        </button>
        ${item.status === "Available" ? `
          <button type="button" class="btn-cart-quick" onclick="event.stopPropagation(); addToCart('${item.id}')" aria-label="${isInCart ? "Already in cart" : "Add to cart"}" title="${isInCart ? "In cart" : "Add to cart"}" ${isInCart ? "disabled" : ""}>
            <i class="bi ${isInCart ? "bi-check-lg" : "bi-bag-plus"}"></i>
          </button>
        ` : ""}
      </div>
      <div class="p-3 d-flex flex-column flex-grow-1">
        <div class="d-flex justify-content-between align-items-start gap-2 mb-1">
          <h6 class="fw-bold mb-0" style="color:var(--rw-ink);">${item.title}</h6>
          <span class="fw-bold" style="color:${isReserved ? "var(--rw-muted)" : "var(--rw-plum)"};">${formatPhp(item.price)}</span>
        </div>
        <div class="small text-muted mb-2">${item.condition} condition · Size ${item.size}</div>
        ${isReserved ? `
          <div class="reserved-reopen-note mb-2">
            <i class="bi bi-clock-history me-1"></i>Reserved · May reopen if canceled within 4h window
          </div>
        ` : ""}
        <div class="mt-auto pt-2 border-top d-flex align-items-center justify-content-between" style="font-size:0.75rem;">
          <span class="text-truncate" style="color:var(--rw-plum);">
            <i class="bi bi-patch-check-fill me-1"></i>${seller.name.split(" ")[0]} · ${seller.college.match(/\(([^)]+)\)/)?.[1] || "WMSU"}
          </span>
          ${isReserved ? `
            <span class="text-muted fw-semibold">On hold</span>
          ` : `
            <span class="text-muted"><i class="bi bi-geo-alt me-1"></i>WMSU</span>
          `}
        </div>
      </div>
    </div>
  `;
}

function toggleWishlist(itemId) {
  if (!requireVerifiedStudent()) return;
  const u = getActiveUser();
  const idx = u.wishlist.indexOf(itemId);
  if (idx >= 0) {
    u.wishlist.splice(idx, 1);
    showToast("Removed from Saved items.", "info");
  } else {
    u.wishlist.push(itemId);
    showToast("Saved to your wishlist!");
  }
  saveState();
  render();
}

function updateFilter(key, val) {
  ui.filters[key] = val;
  render();
}

function clearFilters() {
  ui.filters = { search: "", category: "All", size: "All", condition: "All", pickup: "All", maxPrice: 1500, availableOnly: false, sort: "recent" };
  document.getElementById("globalSearchInput").value = "";
  render();
}

function toggleBrowseFilters() {
  ui.browseFiltersOpen = !ui.browseFiltersOpen;
  const panel = document.getElementById("browseFilterSidebarWrap");
  const btn = document.getElementById("browseMobileFilterBtn");
  if (panel) panel.classList.toggle("is-open", ui.browseFiltersOpen);
  if (btn) btn.setAttribute("aria-expanded", String(ui.browseFiltersOpen));
}

function getActiveBrowseFilterCount() {
  const f = ui.filters;
  let count = 0;
  if (f.category !== "All") count++;
  if (f.size !== "All") count++;
  if (f.condition !== "All") count++;
  if (f.pickup !== "All") count++;
  if (Number(f.maxPrice) < 1500) count++;
  if (f.availableOnly) count++;
  if (f.search) count++;
  return count;
}

function renderBrowse() {
  const f = ui.filters;
  const items = getFilteredListings();
  const cats = ["All", "Tops & shirts", "Dresses", "Pants & skirts", "Outerwear", "Accessories"];
  const sizes = ["All", "XS", "S", "M", "L", "XL", "Free Size"];
  const activeFilterCount = getActiveBrowseFilterCount();

  return `
    <section class="container py-4">
      <div class="mb-4">
        <span class="rw-eyebrow">THE REWEAR EDIT · WMSU CAMPUS</span>
        <h1 class="fw-bold mt-1 mb-1 rw-page-title" style="color:var(--rw-plum);">Pre-loved, well-loved.</h1>
        <p class="text-muted mb-0">Verified student finds with exact measurements and safe on-campus handoffs.</p>
      </div>

      <!-- Mobile / Tablet (<= 900px) Collapsible Filter Drawer Toggle -->
      <div class="rw-browse-filter-toggle-bar mb-3">
        <button type="button" class="btn btn-rw-outline d-inline-flex align-items-center justify-content-between gap-2 rw-filter-drawer-btn" id="browseMobileFilterBtn" aria-expanded="${ui.browseFiltersOpen}" onclick="toggleBrowseFilters()">
          <span class="d-inline-flex align-items-center gap-2">
            <i class="bi bi-sliders"></i>
            <span>Filter by</span>
            ${activeFilterCount > 0 ? `<span class="rw-cart-count">${activeFilterCount}</span>` : ""}
          </span>
          <i class="bi bi-chevron-down rw-filter-chevron"></i>
        </button>
        ${activeFilterCount > 0 ? `
          <button type="button" class="btn btn-link btn-sm text-decoration-none fw-semibold" style="color:var(--rw-plum);" onclick="clearFilters()">Reset filters</button>
        ` : ""}
      </div>

      <div class="rw-browse-layout">
        <!-- Left Filter Sidebar (Collapsible Drawer <= 900px, Sticky Sidebar > 900px) -->
        <aside class="rw-browse-sidebar-col ${ui.browseFiltersOpen ? "is-open" : ""}" id="browseFilterSidebarWrap">
          <div class="rw-card p-4 rw-sticky-sidebar">
            <div class="d-flex justify-content-between align-items-center mb-3">
              <h5 class="fw-bold mb-0" style="color:var(--rw-plum);">Filter by</h5>
              <div class="d-flex align-items-center gap-2">
                <button class="btn btn-link btn-sm p-0 text-decoration-none" style="color:var(--rw-muted);" onclick="clearFilters()">Reset</button>
                <button type="button" class="btn-close rw-filter-close-mobile" aria-label="Close filters" onclick="toggleBrowseFilters()"></button>
              </div>
            </div>

            <div class="mb-4">
              <div class="rw-form-label">Category</div>
              ${cats.map(c => `
                <div class="form-check mb-1">
                  <input class="form-check-input" type="radio" name="catFilter" id="cat-${c.replace(/\W/g,'')}" ${f.category === c ? "checked" : ""} onchange="updateFilter('category', '${c}')">
                  <label class="form-check-label small" for="cat-${c.replace(/\W/g,'')}">${c === "All" ? "All clothing" : c}</label>
                </div>
              `).join("")}
            </div>

            <hr class="my-3 opacity-25" />

            <div class="mb-4">
              <div class="rw-form-label mb-2">Size</div>
              <div class="d-flex flex-wrap gap-2">
                ${sizes.map(s => `
                  <button type="button" class="size-pill ${f.size === s ? "active" : ""}" style="${s.length > 2 ? "width:auto;padding:0 11px;border-radius:999px;" : ""}" onclick="updateFilter('size', '${s}')">${s}</button>
                `).join("")}
              </div>
            </div>

            <hr class="my-3 opacity-25" />

            <div class="mb-3">
              <div class="d-flex justify-content-between align-items-center">
                <span class="rw-form-label mb-0">Max Price</span>
                <span class="small fw-bold" style="color:var(--rw-plum);">₱100 — ${formatPhp(f.maxPrice)}</span>
              </div>
              <input type="range" class="form-range mt-2" min="150" max="1500" step="50" value="${f.maxPrice}" oninput="updateFilter('maxPrice', this.value)" />
            </div>

            <div class="mb-3">
              <label class="rw-form-label">Condition</label>
              <select class="form-select rw-select form-select-sm" onchange="updateFilter('condition', this.value)">
                ${["All", "Like new", "Very good", "Good"].map(c => `<option value="${c}" ${f.condition === c ? "selected" : ""}>${c === "All" ? "Any condition" : c}</option>`).join("")}
              </select>
            </div>

            <div class="mb-3">
              <label class="rw-form-label">WMSU Pickup Point</label>
              <select class="form-select rw-select form-select-sm" onchange="updateFilter('pickup', this.value)">
                <option value="All" ${f.pickup === "All" ? "selected" : ""}>Any WMSU spot</option>
                ${REWEAR_CONFIG.wmsuHandoffPoints.map(p => `<option value="${p}" ${f.pickup === p ? "selected" : ""}>${p}</option>`).join("")}
              </select>
            </div>

            <div class="form-check form-switch mt-3">
              <input class="form-check-input" type="checkbox" id="availOnly" ${f.availableOnly ? "checked" : ""} onchange="updateFilter('availableOnly', this.checked)">
              <label class="form-check-label small fw-semibold" for="availOnly">Available items only</label>
            </div>
          </div>
        </aside>

        <!-- Product Grid (3 cols Desktop -> 2 cols Tablet <= 1024px -> 1 col Mobile <= 480px) -->
        <div class="rw-browse-main-col">
          <div class="d-flex flex-wrap justify-content-between align-items-center gap-2 mb-3">
            <div class="text-muted small fw-semibold">${items.length} thoughtful find${items.length === 1 ? "" : "s"}</div>
            <div class="d-flex align-items-center gap-2">
              <select class="form-select rw-select form-select-sm rounded-pill px-3" style="width:auto;" onchange="updateFilter('sort', this.value)">
                <option value="recent" ${f.sort === "recent" ? "selected" : ""}>Sort: Recently listed</option>
                <option value="price-asc" ${f.sort === "price-asc" ? "selected" : ""}>Price: Low to High</option>
                <option value="price-desc" ${f.sort === "price-desc" ? "selected" : ""}>Price: High to Low</option>
              </select>
            </div>
          </div>

          ${items.length === 0 ? `
            <div class="rw-card p-5 text-center">
              <i class="bi bi-search fs-1 text-muted"></i>
              <h5 class="fw-bold mt-2">No matching items found</h5>
              <p class="small text-muted">Try adjusting your size, category, or max price filter.</p>
              <button class="btn btn-rw-primary btn-sm" onclick="clearFilters()">Clear all filters</button>
            </div>
          ` : `
            <div class="rw-browse-grid">
              ${items.map(item => `<div class="rw-grid-item">${renderProductCard(item)}</div>`).join("")}
            </div>
          `}
        </div>
      </div>
    </section>
  `;
}

/* =========================================================
   03 — PRODUCT DETAILS
   ========================================================= */
function renderDetail() {
  const item = state.listings.find(l => l.id === ui.selectedListingId) || state.listings[0];
  const seller = state.users[item.sellerId] || state.users["u-mia"];
  const activeUser = getActiveUser();
  const isOwnListing = activeUser && activeUser.id === item.sellerId;
  const isInCart = cart.some(entry => entry.id === item.id);
  const statusClass = item.status === "Available" ? "status-available" : item.status === "Reserved" ? "status-reserved" : "status-sold";

  return `
    <section class="container py-4">
      <button type="button" class="btn btn-rw-outline btn-sm py-1 px-3 mb-2" onclick="backToBrowse()">
        <i class="bi bi-arrow-left me-1"></i>Back to Browse
      </button>
      <nav class="small mb-3">
        <a href="#" class="text-muted text-decoration-none" onclick="navigate('browse'); return false;">Browse</a>
        <span class="mx-2 text-muted">/</span>
        <a href="#" class="text-muted text-decoration-none" onclick="navigate('browse', '${item.category}'); return false;">${item.category}</a>
        <span class="mx-2 text-muted">/</span>
        <span class="fw-semibold" style="color:var(--rw-plum);">${item.title}</span>
      </nav>

      <div class="rw-detail-layout">
        <!-- Left Photo Gallery -->
        <div class="rw-detail-col">
          <img src="${item.images[ui.detailImgIdx] || item.images[0]}" class="detail-main-img mb-3" alt="${item.title}" />
          <div class="d-flex gap-2 flex-wrap">
            ${item.images.map((src, idx) => `
              <img src="${src}" class="detail-thumb ${idx === ui.detailImgIdx ? "active" : ""}" onclick="ui.detailImgIdx=${idx}; render();" alt="Thumbnail ${idx + 1}" />
            `).join("")}
          </div>

          <!-- Hygiene & Condition Checklist Card -->
          <div class="rw-card p-4 mt-4">
            <div class="d-flex justify-content-between align-items-center mb-2">
              <h6 class="fw-bold mb-0" style="color:var(--rw-plum);"><i class="bi bi-stars me-1"></i>Hygiene &amp; Condition Verification</h6>
              <span class="badge-condition">SELLER DECLARED</span>
            </div>
            <div class="row g-2 small mt-1">
              ${item.hygiene.map(h => `
                <div class="col-sm-6"><i class="bi bi-check-circle-fill me-1" style="color:var(--rw-sage-dark);"></i>${h}</div>
              `).join("")}
            </div>
            <div class="mt-3 p-2 px-3 rounded-3 small" style="background:var(--rw-cream);">
              <strong>Flaw Disclosure:</strong> ${item.flaws}
            </div>
          </div>
        </div>

        <!-- Right Details & Trust Actions -->
        <div class="rw-detail-col">
          <div class="d-flex align-items-center gap-2 mb-2 flex-wrap">
            <span class="tag-status position-static ${statusClass}">${item.status}</span>
            <span class="badge-condition text-uppercase">${item.condition}</span>
          </div>
          <h1 class="fw-bold mb-1 rw-page-title" style="color:var(--rw-plum);">${item.title}</h1>
          <div class="fs-3 fw-bold mb-3" style="color:var(--rw-ink);">${formatPhp(item.price)}</div>
          <p class="text-muted mb-4">${item.description}</p>

          <!-- Exact Measurements Table -->
          <div class="rw-card p-3 px-4 mb-4">
            <h6 class="fw-bold mb-2" style="color:var(--rw-plum);"><i class="bi bi-rulers me-2"></i>Exact Garment Measurements</h6>
            <div class="row g-2 small">
              <div class="col-6 text-muted">Tag Size</div><div class="col-6 fw-semibold">${item.size}</div>
              <div class="col-6 text-muted">Color</div><div class="col-6 fw-semibold">${item.color}</div>
              ${Object.entries(item.measurements).map(([k, v]) => `
                <div class="col-6 text-muted">${k}</div><div class="col-6 fw-semibold">${v}</div>
              `).join("")}
            </div>
          </div>

          <!-- Approved WMSU Pickup Points & Seller Meetup Schedule -->
          <div class="mb-4">
            <div class="rw-form-label">Seller's Preferred WMSU Handoff Points</div>
            <div class="d-flex flex-wrap gap-2 mb-3">
              ${item.pickupPoints.map(p => `<span class="badge rounded-pill py-2 px-3 fw-semibold" style="background:var(--rw-cream-deep); color:var(--rw-ink);"><i class="bi bi-geo-alt-fill me-1" style="color:var(--rw-plum);"></i>${p}</span>`).join("")}
            </div>
            ${renderDetailScheduleMatchPreview(item, activeUser, isOwnListing)}
          </div>

          ${!isOwnListing && activeUser && getApprovedTermsForBuyer(item.id, activeUser.id) ? (() => {
            const appr = getApprovedTermsForBuyer(item.id, activeUser.id);
            return `
              <div class="approved-cta-card mb-3">
                <div class="d-flex flex-wrap justify-content-between align-items-center gap-2">
                  <div class="small">
                    <div class="fw-bold" style="color:var(--rw-sage-dark);"><i class="bi bi-patch-check-fill me-1"></i>Seller Approved Your Negotiated Terms</div>
                    <div class="text-muted" style="font-size:0.77rem;">
                      ${appr.agreedPrice ? `Price: <strong>${formatPhp(appr.agreedPrice)}</strong> · ` : ""}
                      ${appr.agreedSpot ? `Spot: <strong>${escapeHtml(appr.agreedSpot)}</strong> · ` : ""}
                      ${appr.agreedTime ? `Meetup: <strong>${escapeHtml(appr.agreedDate ? `${appr.agreedDate} · ` : "")}${escapeHtml(appr.agreedTime)}</strong>` : ""}
                    </div>
                  </div>
                  ${item.status === "Available" ? `
                    <button type="button" class="btn btn-sm btn-rw-primary" onclick="openReserveModal('${item.id}')">
                      Reserve with Approved Terms →
                    </button>
                  ` : ""}
                </div>
              </div>
            `;
          })() : ""}

          <!-- Primary CTAs -->
          <div class="mb-4">
            ${isOwnListing ? `
              <div class="rw-detail-actions">
                <button class="btn btn-rw-primary flex-grow-1" onclick="navigate('sell', 'listings')">Manage in Seller Dashboard</button>
                <button class="btn btn-rw-outline" onclick="startEditListing('${item.id}')"><i class="bi bi-pencil me-1"></i>Edit Listing</button>
              </div>
            ` : item.status === "Available" ? `
              <div class="rw-detail-actions">
                <button class="btn btn-rw-primary rw-detail-cta-primary" onclick="openReserveModal('${item.id}')">
                  <i class="bi bi-calendar-check me-1"></i>Reserve for Campus Handoff
                </button>
                <button class="btn btn-rw-outline rw-detail-cta-secondary" onclick="openChatModal('${item.id}', '${item.sellerId}')">
                  <i class="bi bi-chat-dots me-1"></i>Message / Offer
                </button>
                <button class="btn btn-rw-outline rw-detail-cta-secondary" onclick="addToCart('${item.id}')" ${isInCart ? "disabled" : ""}>
                  <i class="bi ${isInCart ? "bi-check-lg" : "bi-bag-plus"} me-1"></i>${isInCart ? "In Cart ✓" : "Add to Cart"}
                </button>
              </div>
            ` : item.status === "Reserved" ? `
              <div class="d-flex flex-wrap gap-2 mb-2">
                <button class="btn btn-secondary rounded-pill flex-grow-1" disabled>
                  <i class="bi bi-lock-fill me-1"></i>Reserved for Campus Handoff
                </button>
                <button class="btn btn-outline-secondary rounded-pill px-3" disabled>
                  Make Offer Unavailable
                </button>
              </div>
              <div class="reserved-reopen-note">
                <i class="bi bi-clock-history me-1"></i>Currently reserved by another WMSU student — this item may reopen if canceled within the 4-hour cancellation window. Tap the heart icon to save and check back.
              </div>
            ` : `
              <div class="d-flex flex-wrap gap-2">
                <button class="btn btn-secondary rounded-pill flex-grow-1" disabled>Item ${item.status}</button>
              </div>
            `}
          </div>

          <!-- Verified WMSU Seller Card -->
          <div class="rw-card p-3 px-4 mb-3">
            <div class="d-flex align-items-center justify-content-between gap-3">
              <div class="d-flex align-items-center gap-3">
                <div class="rw-avatar rw-avatar-lg" style="background:var(--rw-peach);">${seller.initials}</div>
                <div>
                  <div class="fw-bold d-flex align-items-center gap-2">
                    ${seller.name}
                    <span class="badge-verified"><i class="bi bi-patch-check-fill me-1"></i>WMSU Verified</span>
                  </div>
                  <div class="small text-muted">${seller.college}</div>
                  <div class="small mt-1">
                    <span class="fw-bold" style="color:#C8890D;">★ ${seller.rating}</span>
                    <span class="text-muted">(${seller.ratingCount} ratings)</span> ·
                    <span class="fw-semibold" style="color:var(--rw-sage-dark);">${seller.handoffRate}% successful meetups · ${seller.strikes} missed meetups</span>
                  </div>
                </div>
              </div>
            </div>
          </div>

          <div class="d-flex justify-content-between align-items-center small text-muted">
            <span><i class="bi bi-shield-lock me-1"></i>Cancel for free up to 4 hours before; missed meetups may pause reservations</span>
            <button class="btn btn-link btn-sm text-muted p-0 text-decoration-none" onclick="reportListing('${item.id}')">
              <i class="bi bi-flag me-1"></i>Report listing
            </button>
          </div>
        </div>
      </div>
    </section>
  `;
}

function reportListing(itemId) {
  if (!requireVerifiedStudent()) return;
  const item = state.listings.find(l => l.id === itemId);
  const reason = prompt(`Report "${item.title}" to ReWear Admin moderation. Enter brief reason:`, "Needs clearer condition/sizing info");
  if (!reason) return;
  state.moderationReports.unshift({
    id: "rep-" + Math.floor(10 + Math.random() * 90),
    type: "Listing Flag",
    targetTitle: item.title,
    targetId: item.id,
    reportedBy: getActiveUser().name,
    reason: reason.trim(),
    status: "Open",
    createdAt: "Just now"
  });
  saveState();
  showToast("Report sent to ReWear Admin Moderation Queue.", "info");
}

/* =========================================================
   SMART SCHEDULE MATCHING + CLEAN BUYER RESERVATION FLOW
   ========================================================= */
let currentReserveSlots = [];

function getApprovedTermsKey(listingId, buyerId) {
  return `${listingId}__${buyerId}`;
}

function getApprovedTermsForBuyer(listingId, buyerId) {
  if (!state.approvedTerms) state.approvedTerms = {};
  return state.approvedTerms[getApprovedTermsKey(listingId, buyerId)] || null;
}

function parseClockToMinutes(token) {
  const m = String(token || "").trim().match(/(\d{1,2})(?::(\d{2}))?\s*(AM|PM)/i);
  if (!m) return null;
  let hr = parseInt(m[1], 10);
  const min = parseInt(m[2] || "0", 10);
  const ampm = m[3].toUpperCase();
  if (ampm === "PM" && hr !== 12) hr += 12;
  if (ampm === "AM" && hr === 12) hr = 0;
  return hr * 60 + min;
}

function parseTimeRangeMinutes(slotStr) {
  const parts = String(slotStr || "").split(/–|-|to/i);
  if (parts.length >= 2) {
    // Extract last time-like pattern from left part and first from right part
    const leftMatch = parts[0].match(/(\d{1,2}(?::\d{2})?\s*(?:AM|PM))\s*$/i);
    const rightMatch = parts[1].match(/(\d{1,2}(?::\d{2})?\s*(?:AM|PM))/i);
    const start = leftMatch ? parseClockToMinutes(leftMatch[1]) : null;
    const end = rightMatch ? parseClockToMinutes(rightMatch[1]) : null;
    if (start !== null && end !== null && end > start) return [start, end];
  }
  const single = String(slotStr || "").match(/(\d{1,2}(?::\d{2})?\s*(?:AM|PM))/i);
  if (single) {
    const t = parseClockToMinutes(single[1]);
    if (t !== null) return [t, t + 60];
  }
  return null;
}

function doTimeSlotsOverlap(slotA, slotB) {
  if (!slotA || !slotB) return false;
  if (slotA.trim().toLowerCase() === slotB.trim().toLowerCase()) return true;
  const rA = parseTimeRangeMinutes(slotA);
  const rB = parseTimeRangeMinutes(slotB);
  if (!rA || !rB) return false;
  return Math.max(rA[0], rB[0]) < Math.min(rA[1], rB[1]);
}

function getNextDateForCampusDay(dayCode) {
  const dayIdxMap = { Sun: 0, Mon: 1, Tue: 2, Wed: 3, Thu: 4, Fri: 5, Sat: 6 };
  const targetIdx = dayIdxMap[dayCode] ?? 1;
  const base = new Date();
  let diff = (targetIdx - base.getDay() + 7) % 7;
  if (diff === 0) diff = 7; // next upcoming day
  const d = new Date(base.getTime() + diff * 86400000);
  const iso = d.toISOString().split("T")[0];
  const pretty = d.toLocaleDateString("en-US", { weekday: "short", month: "short", day: "numeric" });
  return { iso, pretty, diff };
}

function computeSmartMeetupSlots(item, buyer, approved) {
  const sellerWindows = getListingMeetupWindows(item);
  const buyerWindows = buyer ? ensureUserSchedule(buyer) : {};
  const slots = [];

  // If seller approved a specific custom date/time for this buyer in Negotiation Chat, put it first!
  if (approved && approved.agreedTime) {
    slots.push({
      day: "Approved",
      dateLabel: approved.agreedDate || "Approved Date",
      dateValue: approved.agreedDate || new Date(Date.now() + 86400000).toISOString().split("T")[0],
      timeLabel: approved.agreedTime,
      isBestMatch: true,
      isApprovedCustom: true,
      sortOrder: -10
    });
  }

  (REWEAR_CONFIG.campusDays || ["Mon", "Tue", "Wed", "Thu", "Fri", "Sat"]).forEach(day => {
    const daySlots = sellerWindows[day] || [];
    if (!daySlots.length) return;
    const nextDate = getNextDateForCampusDay(day);
    const buyerDaySlots = buyerWindows[day] || [];

    daySlots.forEach(slot => {
      const overlaps = buyerDaySlots.some(bSlot => doTimeSlotsOverlap(slot, bSlot));
      slots.push({
        day,
        dateLabel: nextDate.pretty,
        dateValue: nextDate.pretty,
        timeLabel: slot,
        isBestMatch: overlaps,
        isApprovedCustom: false,
        sortOrder: (overlaps ? 0 : 100) + nextDate.diff
      });
    });
  });

  slots.sort((a, b) => a.sortOrder - b.sortOrder);
  return slots;
}

function renderDetailScheduleMatchPreview(item, activeUser, isOwnListing) {
  const sellerWins = getListingMeetupWindows(item);
  const daysWithSlots = (REWEAR_CONFIG.campusDays || []).filter(d => (sellerWins[d] || []).length > 0);
  if (!daysWithSlots.length) return "";

  const buyerWins = !isOwnListing && activeUser ? ensureUserSchedule(activeUser) : {};
  let overlapCount = 0;

  const pills = daysWithSlots.map(d => {
    const sSlots = sellerWins[d] || [];
    const bSlots = buyerWins[d] || [];
    const dayHasMatch = !isOwnListing && activeUser && sSlots.some(s => bSlots.some(b => doTimeSlotsOverlap(s, b)));
    if (dayHasMatch) overlapCount++;
    return `
      <span class="badge rounded-pill py-1 px-2 fw-semibold" style="${dayHasMatch ? "background:var(--rw-sage-soft);color:var(--rw-sage-dark);border:1px solid #C2D7BC;" : "background:#fff;color:var(--rw-ink);border:1px solid var(--rw-border);"}" title="${escapeHtml(sSlots.join(", "))}">
        ${dayHasMatch ? '<i class="bi bi-stars me-1"></i>' : ""}${d}: ${sSlots.length} slot${sSlots.length > 1 ? "s" : ""}
      </span>
    `;
  }).join("");

  return `
    <div class="rw-form-label mt-2">Seller's Campus Meetup Availability</div>
    <div class="d-flex flex-wrap align-items-center gap-1">
      ${pills}
      ${overlapCount > 0 ? `<span class="badge-best-match ms-1"><i class="bi bi-check2-all"></i>${overlapCount} day${overlapCount > 1 ? "s" : ""} match your schedule</span>` : ""}
    </div>
  `;
}

function openReserveModal(itemId, prefill = null) {
  if (!requireVerifiedStudent()) return;
  const buyer = getActiveUser();
  if (buyer.strikes >= REWEAR_CONFIG.maxNoShowStrikes) {
    showToast("Your account has 2 missed meetups, so you can't reserve items right now.", "danger");
    return;
  }
  const item = state.listings.find(l => l.id === itemId);
  if (!item) return;

  const savedApproved = getApprovedTermsForBuyer(item.id, buyer.id);
  const approved = Object.assign({}, savedApproved || {}, prefill || {});
  const effectivePrice = Number(approved.agreedPrice || item.price);
  const isDiscounted = effectivePrice !== item.price && Boolean(approved.agreedPrice);

  document.getElementById("resListingId").value = item.id;
  document.getElementById("resAgreedPrice").value = effectivePrice;

  document.getElementById("resItemSummary").innerHTML = `
    <div class="d-flex align-items-center gap-3">
      <img src="${item.images[0]}" style="width:62px;height:54px;object-fit:cover;border-radius:10px;">
      <div>
        <div class="fw-bold small">${escapeHtml(item.title)}</div>
        <div class="text-muted" style="font-size:0.78rem;">
          Size ${escapeHtml(item.size)} · ${escapeHtml(item.condition)} ·
          <strong style="color:var(--rw-plum);">${formatPhp(effectivePrice)}</strong>
          ${isDiscounted ? `<span class="text-decoration-line-through ms-1">${formatPhp(item.price)}</span>` : ""}
        </div>
      </div>
    </div>
    ${approved.agreedPrice || approved.agreedSpot || approved.agreedTime ? `
      <span class="rw-badge-active"><i class="bi bi-patch-check-fill me-1"></i>Approved Chat Terms Applied</span>
    ` : ""}
  `;

  // Populate Handoff Points (including any custom spot approved by seller!)
  const spotOptions = Array.from(new Set([
    ...(approved.agreedSpot ? [approved.agreedSpot] : []),
    ...(item.pickupPoints || [])
  ]));
  const sel = document.getElementById("resHandoffPoint");
  sel.innerHTML = spotOptions.map(p => `
    <option value="${escapeHtml(p)}" ${approved.agreedSpot === p ? "selected" : ""}>
      ${escapeHtml(p)}${approved.agreedSpot === p && !(item.pickupPoints || []).includes(p) ? " (Approved Custom Spot)" : ""}
    </option>
  `).join("");

  // Smart Schedule Overlap Slots
  currentReserveSlots = computeSmartMeetupSlots(item, buyer, approved);
  const overlapMatches = currentReserveSlots.filter(s => s.isBestMatch && !s.isApprovedCustom).length;
  const overlapSummaryEl = document.getElementById("resOverlapSummary");
  if (overlapSummaryEl) {
    overlapSummaryEl.innerHTML = overlapMatches > 0
      ? `<span class="badge-best-match"><i class="bi bi-stars"></i>${overlapMatches} Best Match slot${overlapMatches > 1 ? "s" : ""} with your saved schedule</span>`
      : `<span class="text-muted">Configure your schedule in My Account for automatic overlap matching</span>`;
  }

  document.getElementById("resManualTimeRow")?.classList.add("d-none");
  const tomorrowIso = new Date(Date.now() + 86400000).toISOString().split("T")[0];
  const manDate = document.getElementById("resManualDateInput");
  const manTime = document.getElementById("resManualTimeInput");
  if (manDate) manDate.value = tomorrowIso;
  if (manTime) manTime.value = "";

  ui.reserveSelectedSlotIdx = 0;
  renderReserveSlotCards();

  document.getElementById("resAgreeTerms").checked = false;

  // Clean Buyer-Side Pricing: strictly NO mention of 10% seller service fee or net seller payout!
  document.getElementById("resBreakdownBox").innerHTML = `
    <div class="fw-bold mb-2" style="color:var(--rw-plum);">Order &amp; Receipt Preview</div>
    <div class="d-flex justify-content-between mb-1">
      <span>${isDiscounted ? "Approved Offer Price" : "Item Price"}</span>
      <span>
        ${isDiscounted ? `<span class="text-muted text-decoration-line-through me-1">${formatPhp(item.price)}</span>` : ""}
        <strong>${formatPhp(effectivePrice)}</strong>
      </span>
    </div>
    <div class="d-flex justify-content-between mb-1">
      <span>Item Hold Fee</span>
      <span class="text-success fw-semibold">₱0 (Free)</span>
    </div>
    <hr class="my-2">
    <div class="d-flex justify-content-between fw-bold fs-6" style="color:var(--rw-ink);">
      <span>Total Buyer Pays at Handoff</span>
      <span>${formatPhp(effectivePrice)}</span>
    </div>
  `;

  new bootstrap.Modal(document.getElementById("reserveModal")).show();
}

function renderReserveSlotCards() {
  const box = document.getElementById("resScheduleSlotsBox");
  if (!box) return;

  if (!currentReserveSlots.length) {
    const tomorrow = new Date(Date.now() + 86400000).toISOString().split("T")[0];
    document.getElementById("resDate").value = tomorrow;
    document.getElementById("resTime").value = "Lunch Break (12:00 PM – 1:30 PM)";
    box.innerHTML = `<div class="small text-muted p-2">Seller hasn't set preset blocks — pick a date and time below.</div>`;
    document.getElementById("resManualTimeRow")?.classList.remove("d-none");
    return;
  }

  const chosen = currentReserveSlots[ui.reserveSelectedSlotIdx] || currentReserveSlots[0];
  if (chosen) {
    document.getElementById("resDate").value = chosen.dateValue;
    document.getElementById("resTime").value = chosen.timeLabel;
  }

  box.innerHTML = currentReserveSlots.map((slot, idx) => {
    const isActive = idx === ui.reserveSelectedSlotIdx;
    return `
      <button
        type="button"
        class="res-slot-card ${slot.isBestMatch ? "best-match" : ""} ${isActive ? "active" : ""}"
        onclick="selectReserveSlot(${idx})"
      >
        <div class="d-flex justify-content-between align-items-center w-100 gap-1">
          <span class="fw-bold small" style="color:var(--rw-ink);">${escapeHtml(slot.dateLabel)}</span>
          ${slot.isApprovedCustom ? `
            <span class="badge-best-match"><i class="bi bi-patch-check-fill"></i>Approved Time</span>
          ` : slot.isBestMatch ? `
            <span class="badge-best-match"><i class="bi bi-stars"></i>Best Match · Both Free</span>
          ` : ""}
        </div>
        <div class="text-muted" style="font-size:0.76rem;"><i class="bi bi-clock me-1"></i>${escapeHtml(slot.timeLabel)}</div>
      </button>
    `;
  }).join("");
}

function selectReserveSlot(idx) {
  ui.reserveSelectedSlotIdx = idx;
  document.getElementById("resManualTimeRow")?.classList.add("d-none");
  renderReserveSlotCards();
}

function toggleManualReserveTime() {
  const row = document.getElementById("resManualTimeRow");
  if (!row) return;
  row.classList.toggle("d-none");
  if (!row.classList.contains("d-none")) {
    ui.reserveSelectedSlotIdx = -1;
    renderReserveSlotCards();
    applyManualReserveTime();
  }
}

function applyManualReserveTime() {
  const d = document.getElementById("resManualDateInput")?.value || new Date(Date.now() + 86400000).toISOString().split("T")[0];
  const t = (document.getElementById("resManualTimeInput")?.value || "").trim() || "1:30 PM – 2:30 PM";
  document.getElementById("resDate").value = d;
  document.getElementById("resTime").value = t;
}

function submitReservation(e) {
  e.preventDefault();
  const itemId = document.getElementById("resListingId").value;
  const item = state.listings.find(l => l.id === itemId);
  if (!item) return;
  const buyer = getActiveUser();
  const agreedPrice = Number(document.getElementById("resAgreedPrice").value || item.price);
  const chosenSpot = document.getElementById("resHandoffPoint").value;
  const chosenDate = document.getElementById("resDate").value || "Tomorrow";
  const chosenTime = document.getElementById("resTime").value || "1:30 PM";
  const pin = String(Math.floor(100000 + Math.random() * 900000));
  const fee = Math.round(agreedPrice * REWEAR_CONFIG.platformFeeRate);

  const res = {
    id: "res-" + Math.floor(200 + Math.random() * 799),
    listingId: item.id,
    buyerId: buyer.id,
    sellerId: item.sellerId,
    handoffPoint: chosenSpot,
    handoffDate: chosenDate,
    handoffTime: chosenTime,
    insideFourHourWindow: false,
    paymentMethod: document.getElementById("resPayment").value,
    pin,
    agreedTerms: true,
    status: "Reserved",
    price: agreedPrice,
    platformFee: fee,
    sellerPayout: Math.max(0, agreedPrice - fee),
    createdAt: "Just now",
    receiptId: null,
    rated: false
  };

  item.status = "Reserved";
  item.price = agreedPrice;
  if (chosenSpot && !item.pickupPoints.includes(chosenSpot)) {
    item.pickupPoints.push(chosenSpot);
  }
  state.reservations.unshift(res);
  cart = cart.filter(entry => entry.id !== item.id);
  ui.cartReservationQueue = ui.cartReservationQueue.filter(id => id !== item.id);
  saveState();
  saveCart();

  bootstrap.Modal.getInstance(document.getElementById("reserveModal")).hide();
  render();
  openHandoffSlip(res.id);
  showToast("Item reserved! Show your 6-digit handoff code at the campus meetup.");
}

function openHandoffSlip(resId) {
  const res = state.reservations.find(r => r.id === resId);
  const item = state.listings.find(l => l.id === res.listingId);
  const seller = state.users[res.sellerId];
  const buyer = state.users[res.buyerId];

  document.getElementById("handoffSlipBody").innerHTML = `
    <span class="badge-verified mb-2 d-inline-block">LOCKED RESERVATION · ${res.id.toUpperCase()}</span>
    <h5 class="fw-bold mb-1">${item.title}</h5>
    <div class="text-muted small mb-3">${formatPhp(res.price)} · ${res.paymentMethod}</div>
    <div class="qr-box mb-3">${makeQrSvg(res.pin + res.id)}</div>
    <div class="small text-muted mb-1">6-DIGIT HANDOFF CODE</div>
    <div class="pin-display mb-3">${res.pin}</div>
    <div class="text-start p-3 rounded-4 small mb-3" style="background:var(--rw-cream);">
      <div><strong>Pickup Point:</strong> ${res.handoffPoint}</div>
      <div><strong>Schedule:</strong> ${res.handoffDate} at ${res.handoffTime}</div>
      <div><strong>Buyer:</strong> ${buyer.name}</div>
      <div><strong>Seller:</strong> ${seller.name}</div>
    </div>
    <div class="d-grid gap-2">
      ${ui.cartReservationQueue.length ? `
        <button class="btn btn-rw-primary" onclick="continueCartReservation()">Reserve Next Cart Item (${ui.cartReservationQueue.length} left)</button>
        <button class="btn btn-rw-outline" data-bs-dismiss="modal" onclick="navigate('account', 'reservations')">Go to My Reservations</button>
      ` : `
        <button class="btn btn-rw-primary" data-bs-dismiss="modal" onclick="navigate('account', 'reservations')">Go to My Reservations</button>
      `}
    </div>
  `;
  new bootstrap.Modal(document.getElementById("handoffSlipModal")).show();
}

/* =========================================================
   04 — SELLER DASHBOARD & ORDER MANAGEMENT SYSTEM
   (Create/Edit Listing + My Listings & Negotiation Chat + Orders to Complete)
   ========================================================= */

function redirectGuestToVerification() {
  ui.view = "home";
  updateChrome();
  openVerifyModal();
  return renderHome();
}

function getSellerStats(userId) {
  const myListings = state.listings.filter(l => l.sellerId === userId);
  const deletedListings = (state.archivedListings || []).filter(l => l.sellerId === userId);
  const incomingRes = state.reservations.filter(r => r.sellerId === userId);
  const pendingOrders = incomingRes.filter(r => r.status === "Reserved");
  const completedOrders = incomingRes.filter(r => r.status === "Completed");
  const historyOrders = incomingRes
    .filter(r => ["Completed", "Cancelled", "No-Show"].includes(r.status))
    .sort((a, b) => getOrderHistoryTimestamp(b) - getOrderHistoryTimestamp(a));
  const activeCount = myListings.filter(l => l.status === "Available").length;
  const reservedCount = myListings.filter(l => l.status === "Reserved").length;
  const completedPayouts = completedOrders.reduce((sum, r) => sum + Number(r.sellerPayout || 0), 0);
  return { myListings, deletedListings, incomingRes, pendingOrders, completedOrders, historyOrders, activeCount, reservedCount, completedPayouts };
}

function getOrderHistoryTimestamp(res) {
  const timestamp = Date.parse(res.completedAt || res.closedAt || res.createdAt || "");
  return Number.isNaN(timestamp) ? 0 : timestamp;
}

function setSellOrderHistoryFilter(filter) {
  ui.sellOrderHistoryFilter = filter;
  render();
}

function switchSellTab(tab) {
  ui.sellTab = tab;
  if (tab !== "create") {
    ui.editingListingId = null;
    ui.listingScheduleDraft = null;
    ui.listingScheduleDraftKey = null;
    ui.listingDisabledDays = {};
    ui.listingOneOffOpen = false;
    ui.uploadedSellImage = null;
  }
  render();
}

function switchDonateTab(tab) {
  ui.donateTab = tab;
  render();
}

function goToDonateStep(targetStep) {
  const form = document.getElementById("donationForm");
  if (!form) return;

  const sections = Array.from(form.querySelectorAll(".rw-sell-form-section"));
  const currentStep = Number(form.dataset.donateStep || 0);
  const nextStep = Math.max(0, Math.min(sections.length - 1, Number(targetStep)));
  if (!Number.isInteger(nextStep) || nextStep === currentStep) return;

  if (nextStep > currentStep) {
    for (let step = currentStep; step < nextStep; step += 1) {
      const invalidControl = Array.from(sections[step].querySelectorAll("input, select, textarea"))
        .find(control => !control.checkValidity());
      if (invalidControl) {
        setDonateStep(step, false);
        invalidControl.reportValidity();
        return;
      }
    }
  }

  setDonateStep(nextStep, true);
}

function setDonateStep(step, focusHeading) {
  const form = document.getElementById("donationForm");
  if (!form) return;

  const sections = Array.from(form.querySelectorAll(".rw-sell-form-section"));
  const stepIndex = Math.max(0, Math.min(sections.length - 1, step));
  form.dataset.donateStep = String(stepIndex);

  sections.forEach((section, index) => {
    section.classList.toggle("is-active-step", index === stepIndex);
    section.hidden = index !== stepIndex;
  });

  form.querySelectorAll(".rw-sell-step-tab, .rw-sell-page-dot").forEach(button => {
    const index = Number(button.dataset.donateStep);
    const active = index === stepIndex;
    button.classList.toggle("is-active", active);
    button.classList.toggle("is-done", index < stepIndex);
    if (active) button.setAttribute("aria-current", "step");
    else button.removeAttribute("aria-current");
  });

  const progress = form.querySelector(".rw-sell-stepper-track");
  const progressFill = document.getElementById("donationStepperFill");
  if (progress) progress.setAttribute("aria-valuenow", String(stepIndex + 1));
  if (progressFill) progressFill.style.width = `${((stepIndex + 1) / sections.length) * 100}%`;

  const status = document.getElementById("donationStepStatus");
  if (status) status.textContent = `Step ${stepIndex + 1} of ${sections.length} · ${sections[stepIndex].dataset.stepLabel}`;

  const previous = document.getElementById("donationStepPrevious");
  const next = document.getElementById("donationStepNext");
  const finalActions = document.getElementById("donationFinalActions");
  if (previous) previous.hidden = stepIndex === 0;
  if (next) next.hidden = stepIndex === sections.length - 1;
  if (finalActions) finalActions.classList.toggle("rw-sell-submit-hidden", stepIndex !== sections.length - 1);

  if (focusHeading) {
    const heading = sections[stepIndex].querySelector("h6");
    heading?.focus({ preventScroll: true });
    const top = sections[stepIndex].getBoundingClientRect().top + window.scrollY - 110;
    window.scrollTo({ top, behavior: "smooth" });
  }
}

/* ---------- CAMPUS SCHEDULE UTILITIES ---------- */
function cloneScheduleMap(src) {
  const out = {};
  (REWEAR_CONFIG.campusDays || ["Mon", "Tue", "Wed", "Thu", "Fri", "Sat"]).forEach(d => {
    out[d] = Array.isArray(src && src[d]) ? [...src[d]] : [];
  });
  return out;
}

function ensureUserSchedule(user) {
  if (!user) return cloneScheduleMap({});
  if (!user.campusSchedule) {
    user.campusSchedule = cloneScheduleMap({
      Mon: ["Lunch Break (12:00 PM – 1:30 PM)"],
      Wed: ["Lunch Break (12:00 PM – 1:30 PM)"],
      Fri: ["Afternoon Vacant (2:00 PM – 4:00 PM)"]
    });
  } else {
    user.campusSchedule = cloneScheduleMap(user.campusSchedule);
  }
  return user.campusSchedule;
}

function countScheduleBlocks(schedMap, disabledDays = {}) {
  if (!schedMap) return 0;
  return (REWEAR_CONFIG.campusDays || []).reduce((sum, day) => {
    if (disabledDays && disabledDays[day]) return sum;
    return sum + ((schedMap[day] && schedMap[day].length) || 0);
  }, 0);
}

function getScheduleSlotName(slot) {
  const match = String(slot || "").match(/^(.+?)\s*\([^)]+\)\s*$/);
  return match ? match[1] : String(slot || "");
}

function getScheduleTimeInputValue(minutes) {
  const hour = Math.floor(minutes / 60);
  const minute = minutes % 60;
  return `${String(hour).padStart(2, "0")}:${String(minute).padStart(2, "0")}`;
}

function getScheduleTimeInputValues(slot) {
  const range = parseTimeRangeMinutes(slot);
  return range ? { start: getScheduleTimeInputValue(range[0]), end: getScheduleTimeInputValue(range[1]) } : { start: "", end: "" };
}

function formatScheduleClock(value) {
  const [hourValue, minuteValue] = value.split(":").map(Number);
  const hour = hourValue % 12 || 12;
  return `${hour}:${String(minuteValue).padStart(2, "0")} ${hourValue >= 12 ? "PM" : "AM"}`;
}

function getScheduleRangeFromInputs(day) {
  const start = document.getElementById(`accountScheduleStart-${day}`)?.value || "";
  const end = document.getElementById(`accountScheduleEnd-${day}`)?.value || "";
  if (!start || !end || start >= end) {
    showToast("Choose an end time that is later than the start time.", "warning");
    return null;
  }
  return `${formatScheduleClock(start)} – ${formatScheduleClock(end)}`;
}

function getListingMeetupWindows(item) {
  if (item && item.meetupWindows) return cloneScheduleMap(item.meetupWindows);
  const seller = item ? state.users[item.sellerId] : null;
  return cloneScheduleMap(seller ? ensureUserSchedule(seller) : {});
}

function ensureListingScheduleDraft(editItem) {
  const key = editItem ? editItem.id : "new";
  if (ui.listingScheduleDraftKey !== key || !ui.listingScheduleDraft) {
    const u = getActiveUser();
    const base = editItem ? getListingMeetupWindows(editItem) : ensureUserSchedule(u);
    ui.listingScheduleDraft = cloneScheduleMap(base);
    ui.listingScheduleDraftKey = key;
    ui.listingDisabledDays = {};
    ui.listingOneOffOpen = false;
  }
  return ui.listingScheduleDraft;
}

function getEffectiveListingWindowsFromDraft() {
  const out = {};
  const draft = ui.listingScheduleDraft || {};
  (REWEAR_CONFIG.campusDays || []).forEach(d => {
    out[d] = ui.listingDisabledDays && ui.listingDisabledDays[d] ? [] : [...(draft[d] || [])];
  });
  return out;
}

function renderListingMeetupWindowsEditor() {
  const u = getActiveUser();
  const profileSched = ensureUserSchedule(u);
  const draft = ui.listingScheduleDraft || cloneScheduleMap(profileSched);
  const activeCount = countScheduleBlocks(draft, ui.listingDisabledDays);

  return `
    <div class="d-flex flex-wrap justify-content-between align-items-center gap-2 mb-2">
      <div>
        <label class="rw-form-label mb-0"><i class="bi bi-calendar2-week me-1"></i>Preferred Campus Meetup Windows (${activeCount} active) *</label>
        <div class="text-muted" style="font-size:0.74rem;">Auto-filled from your saved My Account schedule. Toggle days or slots for this item only.</div>
      </div>
      <div class="d-flex flex-wrap gap-2">
        <button type="button" class="btn btn-sm btn-rw-soft py-1 px-2" style="font-size:0.73rem;" onclick="toggleListingOneOffForm()">
          <i class="bi bi-plus-circle me-1"></i>One-Off Vacant Slot
        </button>
        <button type="button" class="btn btn-sm btn-link p-0 text-decoration-none" style="color:var(--rw-plum);font-size:0.73rem;" onclick="resetListingScheduleFromProfile()">
          Reset to My Schedule
        </button>
      </div>
    </div>

    ${ui.listingOneOffOpen ? `
      <div class="p-3 rounded-3 mb-2 border bg-white">
        <div class="small fw-bold mb-2" style="color:var(--rw-plum);">Add One-Off Vacant Time (This Listing Only)</div>
        <div class="row g-2 align-items-center">
          <div class="col-sm-4">
            <select class="form-select rw-select form-select-sm" id="listingOneOffDay">
              ${REWEAR_CONFIG.campusDays.map(d => `<option value="${d}">${REWEAR_CONFIG.campusDayLabels[d]} (${d})</option>`).join("")}
            </select>
          </div>
          <div class="col-sm-5">
            <input type="text" class="form-control rw-input form-control-sm" id="listingOneOffTime" placeholder="e.g., 10:30 AM – 11:30 AM" />
          </div>
          <div class="col-sm-3 d-flex gap-1">
            <button type="button" class="btn btn-sm btn-rw-primary flex-grow-1" onclick="addListingOneOffSlot()">Add</button>
            <button type="button" class="btn btn-sm btn-rw-outline px-2" onclick="toggleListingOneOffForm()">×</button>
          </div>
        </div>
      </div>
    ` : ""}

    <div class="d-flex flex-column gap-2">
      ${REWEAR_CONFIG.campusDays.map(day => {
        const daySlots = draft[day] || [];
        const isDayDisabled = Boolean(ui.listingDisabledDays && ui.listingDisabledDays[day]);
        // Combine standard presets + any custom slots currently in profile or draft for this day
        const allCandidateSlots = Array.from(new Set([
          ...REWEAR_CONFIG.campusSchedulePresets,
          ...(profileSched[day] || []),
          ...daySlots
        ]));

        return `
          <div class="sched-day-row ${isDayDisabled ? "day-disabled" : ""}">
            <label class="sched-day-badge mb-0" style="cursor:pointer;">
              <input type="checkbox" class="form-check-input mt-0" ${!isDayDisabled && daySlots.length > 0 ? "checked" : ""} onchange="toggleListingScheduleDay('${day}', this.checked)" />
              <span>${day}</span>
            </label>
            <div class="d-flex flex-wrap gap-1 flex-grow-1">
              ${allCandidateSlots.map(slot => {
                const isSelected = !isDayDisabled && daySlots.includes(slot);
                const isCustom = !REWEAR_CONFIG.campusSchedulePresets.includes(slot);
                const shortLabel = slot.replace(" (", " · ").replace(")", "");
                return `
                  <button
                    type="button"
                    class="sched-chip ${isSelected ? (isCustom ? "custom-active" : "active") : ""}"
                    onclick="toggleListingScheduleBlock('${day}', '${escapeHtml(slot)}')"
                  >
                    ${isSelected ? '<i class="bi bi-check2"></i>' : ""}${escapeHtml(shortLabel)}
                  </button>
                `;
              }).join("")}
            </div>
          </div>
        `;
      }).join("")}
    </div>
  `;
}

function refreshListingMeetupEditorDom() {
  const box = document.getElementById("sellMeetupWindowsBox");
  if (box) box.innerHTML = renderListingMeetupWindowsEditor();
  syncSellLivePreview();
}

function toggleListingScheduleDay(day, enabled) {
  if (!ui.listingScheduleDraft) return;
  if (!enabled) {
    ui.listingDisabledDays[day] = true;
  } else {
    delete ui.listingDisabledDays[day];
    if (!ui.listingScheduleDraft[day] || ui.listingScheduleDraft[day].length === 0) {
      const profileDay = ensureUserSchedule(getActiveUser())[day] || [];
      ui.listingScheduleDraft[day] = profileDay.length ? [...profileDay] : [REWEAR_CONFIG.campusSchedulePresets[1]];
    }
  }
  refreshListingMeetupEditorDom();
}

function toggleListingScheduleBlock(day, slot) {
  if (!ui.listingScheduleDraft) return;
  if (ui.listingDisabledDays[day]) {
    delete ui.listingDisabledDays[day];
    ui.listingScheduleDraft[day] = [slot];
  } else {
    const arr = ui.listingScheduleDraft[day] || [];
    const idx = arr.indexOf(slot);
    if (idx >= 0) arr.splice(idx, 1);
    else arr.push(slot);
    ui.listingScheduleDraft[day] = arr;
  }
  refreshListingMeetupEditorDom();
}

function resetListingScheduleFromProfile() {
  ui.listingScheduleDraft = cloneScheduleMap(ensureUserSchedule(getActiveUser()));
  ui.listingDisabledDays = {};
  ui.listingOneOffOpen = false;
  refreshListingMeetupEditorDom();
  showToast("Reset meetup windows to your saved My Account schedule.", "info");
}

function toggleListingOneOffForm() {
  ui.listingOneOffOpen = !ui.listingOneOffOpen;
  refreshListingMeetupEditorDom();
}

function addListingOneOffSlot() {
  const day = document.getElementById("listingOneOffDay")?.value || "Mon";
  const raw = (document.getElementById("listingOneOffTime")?.value || "").trim();
  if (!raw) {
    showToast("Enter a custom vacant time window (e.g., 10:30 AM – 11:30 AM).", "warning");
    return;
  }
  const label = raw.includes("(") ? raw : `Custom Vacant (${raw})`;
  delete ui.listingDisabledDays[day];
  if (!ui.listingScheduleDraft[day]) ui.listingScheduleDraft[day] = [];
  if (!ui.listingScheduleDraft[day].includes(label)) {
    ui.listingScheduleDraft[day].push(label);
  }
  ui.listingOneOffOpen = false;
  refreshListingMeetupEditorDom();
  showToast(`Added one-off ${day} slot to this listing only!`);
}

function renderSell() {
  if (state.currentRole === "guest") {
    return redirectGuestToVerification();
  }
  const u = getActiveUser();
  if (!u) return redirectGuestToVerification();

  const stats = getSellerStats(u.id);
  const isEditing = ui.sellTab === "create" && Boolean(ui.editingListingId);
  const subtitle = ui.sellTab === "listings"
    ? "Manage your clothes, talk with buyers, and arrange campus meetups."
    : ui.sellTab === "orders"
    ? "Review reserved items, confirm meetups with a 6-digit handoff code, and track your earnings."
    : ui.sellTab === "history"
    ? "Review completed sales, cancelled orders, and missed meetups."
    : "List for free. ReWear charges a 10% service fee only after a campus meetup is complete.";

  return `
    <section class="container py-4 rw-sell-page">
      <div class="rw-sell-page-hero mb-4">
        <div class="rw-sell-page-header">
          <h1 class="fw-bold mb-1" style="color:var(--rw-plum); letter-spacing:-0.02em;">Sell your clothes</h1>
          <p class="text-muted mb-0">${subtitle}</p>
        </div>

        <div class="rw-sell-page-tabs">
          <div class="rw-segmented-toggle" role="tablist">
            <button type="button" class="rw-seg-btn ${ui.sellTab === "create" ? "active" : ""}" onclick="switchSellTab('create')">
              ${isEditing ? '<i class="bi bi-pencil-square"></i> Edit Listing' : '<i class="bi bi-plus-lg me-1"></i>Create Listing'}
            </button>
            <button type="button" class="rw-seg-btn ${ui.sellTab === "listings" ? "active" : ""}" onclick="switchSellTab('listings')">
              My Listings (${stats.myListings.length + stats.deletedListings.length})
            </button>
            <button type="button" class="rw-seg-btn ${ui.sellTab === "orders" ? "active" : ""}" onclick="switchSellTab('orders')">
              Orders &amp; Handoffs (${stats.pendingOrders.length})
              ${stats.pendingOrders.length ? '<span class="rw-seg-badge" aria-hidden="true"></span>' : ""}
            </button>
            <button type="button" class="rw-seg-btn ${ui.sellTab === "history" ? "active" : ""}" onclick="switchSellTab('history')">
              Order History (${stats.historyOrders.length})
            </button>
          </div>
          ${state.currentRole !== "student" ? `
            <span class="badge rounded-pill px-3 py-2" style="background:var(--rw-peach-soft);color:var(--rw-ink);">
              <i class="bi bi-info-circle me-1"></i>Viewing Zhia M.'s Seller Dashboard
            </span>
          ` : ""}
        </div>
      </div>

      ${ui.sellTab === "create" ? renderSellCreateTab() : ""}
      ${ui.sellTab === "listings" ? renderSellMyListingsTab(u, stats) : ""}
      ${ui.sellTab === "orders" ? renderSellOrdersTab(u, stats) : ""}
      ${ui.sellTab === "history" ? renderSellOrderHistoryTab(stats) : ""}
    </section>
  `;
}

/* ---------- TAB 1: CREATE / EDIT LISTING + LIVE RIGHT PREVIEW ---------- */
function renderSellCreateTab() {
  const editItem = ui.editingListingId ? state.listings.find(l => l.id === ui.editingListingId) : null;
  const copyItem = ui.listingCopySourceId ? state.listings.find(l => l.id === ui.listingCopySourceId) : null;
  const templateItem = editItem || copyItem;
  const isEdit = Boolean(editItem);
  ensureListingScheduleDraft(editItem);

  const titleVal = editItem ? editItem.title : "";
  const catVal = templateItem ? templateItem.category : "Tops & shirts";
  const sizeVal = templateItem ? templateItem.size : "M";
  const condVal = templateItem ? templateItem.condition : "Very good";
  const colorVal = templateItem ? templateItem.color : "";
  const priceVal = templateItem ? (templateItem.price || "") : "";
  const flawsVal = templateItem ? templateItem.flaws : "None — clean and intact.";
  const descVal = templateItem ? templateItem.description : "";

  const measEntries = templateItem ? Object.values(templateItem.measurements || {}) : ["", "", ""];
  const m1Val = measEntries[0] || "";
  const m2Val = measEntries[1] || "";
  const m3Val = measEntries[2] || "";

  const mLabels = catVal === "Pants & skirts"
    ? ["Waist (e.g., 28 in)", "Hips (e.g., 38 in)", "Length (e.g., 39 in)"]
    : catVal === "Accessories"
    ? ["Width (e.g., 14 in)", "Height (e.g., 15 in)", "Strap / Depth (e.g., 10 in)"]
    : ["Chest / Bust (e.g., 38 in)", "Length (e.g., 23 in)", "Shoulder / Waist (e.g., 16 in)"];

  const currentPhoto = ui.uploadedSellImage || (templateItem ? templateItem.images[0] : null);
  const listingHandoffPoints = [
    { value: "WMSU Student Council Booth", label: "WMSU Student Council Booth (USC)", icon: "bi-geo-alt" },
    { value: "WMSU Main Gate (Normal Rd.)", label: "WMSU Main Gate (Normal Rd.)", icon: "bi-geo-alt" },
    { value: "University Library Lobby", label: "University Library Lobby", icon: "bi-geo-alt" },
    { value: "CCS Building Ground Lobby", label: "CCS Building Ground Lobby", icon: "bi-house" }
  ];
  if (templateItem) {
    templateItem.pickupPoints.forEach(point => {
      if (!listingHandoffPoints.some(option => option.value === point)) {
        listingHandoffPoints.push({ value: point, label: point, icon: "bi-geo-alt" });
      }
    });
  }
  const selectedPickups = templateItem
    ? templateItem.pickupPoints
    : ["WMSU Student Council Booth", "WMSU Main Gate (Normal Rd.)", "CCS Building Ground Lobby"];

  const sizeOptions = ["XS", "S", "M", "L", "XL", "28", "30", "32", "Free Size"];

  return `
    <div class="rw-create-listing-layout">
      <!-- Left Column Form -->
      <div class="rw-create-form-col">
        <form class="rw-card p-3 p-sm-4 p-lg-5 rw-sell-paginated" id="sellForm" data-sell-step="0" onsubmit="saveOrPublishListing(event)">
          <div class="d-flex flex-wrap justify-content-between align-items-center gap-2 mb-4">
            <h4 class="fw-bold mb-0" style="color:var(--rw-plum);">${isEdit ? "Edit listing" : "Create a clothing listing"}</h4>
            ${isEdit ? `<span class="badge-verified"><i class="bi bi-pencil me-1"></i>Editing: ${editItem.title}</span>` : `<span class="badge bg-light text-muted border rounded-pill px-3 py-1 small">Free to list · 10% fee on sale</span>`}
          </div>

          <div class="rw-sell-stepper" aria-label="Listing steps">
            <div class="rw-sell-stepper-track" role="progressbar" aria-label="Listing form progress" aria-valuemin="1" aria-valuemax="4" aria-valuenow="1">
              <div class="rw-sell-stepper-fill" id="sellStepperFill"></div>
            </div>
            <div class="rw-sell-stepper-tabs" role="group" aria-label="Navigate listing steps">
              ${["Photos & pricing", "Fit & condition", "Campus handoff", "Review & publish"].map((label, index) => `
                <button type="button" class="rw-sell-step-tab ${index === 0 ? "is-active" : ""}" data-sell-step="${index}" aria-controls="sellStepSection-${index}" ${index === 0 ? 'aria-current="step"' : ""} onclick="goToSellStep(${index})">
                  <span class="rw-sell-step-num">${index + 1}</span>
                  <span class="rw-sell-step-label">${label}</span>
                </button>
              `).join("")}
            </div>
          </div>

          <section class="rw-sell-form-section is-active-step" id="sellStepSection-0" aria-labelledby="sellStepTitle-0">
            <div class="rw-sell-form-section-title"><span>01</span><h5 id="sellStepTitle-0" tabindex="-1">Photos, details &amp; pricing</h5></div>
          <div class="row g-3 mb-3">
            <div class="col-md-5">
              <label class="rw-form-label">Photos *</label>
              <div class="upload-box p-3" onclick="document.getElementById('sellPhotoInput').click()">
                <div id="sellPhotoPreview">
                  ${currentPhoto ? `
                    <div class="d-flex align-items-center gap-3 text-start">
                      <img src="${currentPhoto}" style="width:74px;height:74px;object-fit:cover;border-radius:10px;border:1px solid var(--rw-border);" />
                      <div>
                        <div class="fw-bold small" style="color:var(--rw-ink);">Listing photo</div>
                        <div class="text-muted" style="font-size:0.74rem;">${ui.uploadedSellImage ? "Uploaded image" : "Current image"} · Click to replace</div>
                      </div>
                    </div>
                  ` : `
                    <i class="bi bi-plus-lg fs-4 text-muted"></i>
                    <div class="fw-semibold small mt-1">Add photos</div>
                    <div class="text-muted" style="font-size:0.72rem;">Upload JPG/PNG photo</div>
                  `}
                </div>
                <input type="file" id="sellPhotoInput" class="d-none" accept="image/*" onchange="handleSellPhotoUpload(event)" />
              </div>
              <div class="mt-2 d-flex gap-2">
                <button type="button" class="btn btn-sm btn-rw-soft py-1 px-2 flex-grow-1" style="font-size:0.74rem;" onclick="useSampleGarmentPhoto()">
                  <i class="bi bi-image me-1"></i>Use Sample Photo
                </button>
                ${currentPhoto ? `<button type="button" class="btn btn-sm btn-link text-muted py-1 px-2 text-decoration-none" style="font-size:0.74rem;" onclick="clearSellPhoto()">Remove</button>` : ""}
              </div>
            </div>

            <div class="col-md-7">
              <div class="mb-3">
                <label class="rw-form-label">Item Title *</label>
                <input type="text" class="form-control rw-input" id="sellTitle" value="${escapeHtml(titleVal)}" placeholder="e.g., Relaxed linen blouse" oninput="syncSellLivePreview()" required />
              </div>
              <div class="row g-2">
                <div class="col-6">
                  <label class="rw-form-label">Category *</label>
                  <select class="form-select rw-select" id="sellCategory" onchange="updateMeasurementLabels(); syncSellLivePreview();" required>
                    ${["Tops & shirts", "Dresses", "Pants & skirts", "Outerwear", "Accessories"].map(c => `<option value="${c}" ${catVal === c ? "selected" : ""}>${c}</option>`).join("")}
                  </select>
                </div>
                <div class="col-6">
                  <label class="rw-form-label">Size *</label>
                  <select class="form-select rw-select" id="sellSize" onchange="syncSellLivePreview()" required>
                    ${sizeOptions.map(s => `<option value="${s}" ${sizeVal === s ? "selected" : ""}>${s}</option>`).join("")}
                  </select>
                </div>
              </div>
            </div>
          </div>

          <div class="row g-3 mb-3 rw-sell-row-3">
            <div class="col-md-4 rw-sell-col-3">
              <label class="rw-form-label">Condition *</label>
              <select class="form-select rw-select" id="sellCondition" onchange="syncSellLivePreview()" required>
                ${["Like new", "Very good", "Good"].map(c => `<option value="${c}" ${condVal === c ? "selected" : ""}>${c}</option>`).join("")}
              </select>
            </div>
            <div class="col-md-4 rw-sell-col-3">
              <label class="rw-form-label">Color *</label>
              <input type="text" class="form-control rw-input" id="sellColor" value="${escapeHtml(colorVal)}" placeholder="e.g., Sage green" oninput="syncSellLivePreview()" required />
            </div>
            <div class="col-md-4 rw-sell-col-3">
              <label class="rw-form-label">Price (PHP) *</label>
              <input type="number" class="form-control rw-input" id="sellPrice" min="50" max="5000" value="${priceVal}" placeholder="e.g., 280" oninput="syncSellLivePreview()" required />
            </div>
          </div>

          <!-- Live 10% Service Fee & Earnings Calculator -->
          <div class="fee-box mb-4" id="sellFeeBox">
            <div class="d-flex justify-content-between align-items-center mb-1">
              <span class="small fw-bold" style="color:var(--rw-plum);"><i class="bi bi-calculator me-1"></i>Transparent 10% Platform Fee Breakdown</span>
              <span class="badge bg-white text-dark border small">Free to List</span>
            </div>
            <div class="row g-2 small mt-1 text-center">
              <div class="col-4"><div class="text-muted">Selling Price</div><div class="fw-bold" id="feePriceVal">₱0</div></div>
              <div class="col-4"><div class="text-muted">ReWear Fee (10%)</div><div class="fw-bold text-danger" id="feeCutVal">−₱0</div></div>
              <div class="col-4"><div class="text-muted">You Earn</div><div class="fw-bold text-success" id="feeNetVal">₱0</div></div>
            </div>
          </div>

          </section>

          <section class="rw-sell-form-section" id="sellStepSection-1" aria-labelledby="sellStepTitle-1">
            <div class="rw-sell-form-section-title"><span>02</span><h5 id="sellStepTitle-1" tabindex="-1">Fit, condition &amp; description</h5></div>
          <!-- Required Exact Measurements -->
          <div class="mb-4">
            <label class="rw-form-label"><i class="bi bi-rulers me-1"></i>Required Exact Measurements (reduces sizing uncertainty) *</label>
            <div class="row g-2 rw-sell-row-3">
              <div class="col-md-4 rw-sell-col-3">
                <input type="text" class="form-control rw-input" id="meas1" value="${escapeHtml(m1Val)}" placeholder="${mLabels[0]}" oninput="syncSellLivePreview()" required />
              </div>
              <div class="col-md-4 rw-sell-col-3">
                <input type="text" class="form-control rw-input" id="meas2" value="${escapeHtml(m2Val)}" placeholder="${mLabels[1]}" oninput="syncSellLivePreview()" required />
              </div>
              <div class="col-md-4 rw-sell-col-3">
                <input type="text" class="form-control rw-input" id="meas3" value="${escapeHtml(m3Val)}" placeholder="${mLabels[2]}" oninput="syncSellLivePreview()" required />
              </div>
            </div>
          </div>

          <!-- Mandatory Hygiene Checklist (4 Checkboxes) -->
          <div class="mb-4 p-3 rounded-4" style="background:#EDF3E9;">
            <label class="rw-form-label" style="color:var(--rw-sage-dark);"><i class="bi bi-stars me-1"></i>Mandatory Hygiene &amp; Condition Checklist *</label>
            <div class="row g-2 small">
              <div class="col-sm-6"><div class="form-check"><input class="form-check-input sell-hyg-chk" type="checkbox" id="hyg1" ${isEdit ? "checked" : ""} onchange="syncSellLivePreview()" required><label class="form-check-label" for="hyg1">Freshly washed &amp; sanitized</label></div></div>
              <div class="col-sm-6"><div class="form-check"><input class="form-check-input sell-hyg-chk" type="checkbox" id="hyg2" ${isEdit ? "checked" : ""} onchange="syncSellLivePreview()" required><label class="form-check-label" for="hyg2">No heavy stains, odors, or tears</label></div></div>
              <div class="col-sm-6"><div class="form-check"><input class="form-check-input sell-hyg-chk" type="checkbox" id="hyg3" ${isEdit ? "checked" : ""} onchange="syncSellLivePreview()" required><label class="form-check-label" for="hyg3">Smoke-free &amp; clean storage</label></div></div>
              <div class="col-sm-6"><div class="form-check"><input class="form-check-input sell-hyg-chk" type="checkbox" id="hyg4" ${isEdit ? "checked" : ""} onchange="syncSellLivePreview()" required><label class="form-check-label" for="hyg4">All flaws honestly disclosed below</label></div></div>
            </div>
          </div>

          <div class="mb-3">
            <label class="rw-form-label">Flaw Disclosure *</label>
            <input type="text" class="form-control rw-input" id="sellFlaws" value="${escapeHtml(flawsVal)}" placeholder="e.g., None, or minor fade near pocket" oninput="syncSellLivePreview()" required />
          </div>

          <div class="mb-4">
            <label class="rw-form-label">Description *</label>
            <textarea class="form-control rw-textarea" id="sellDesc" rows="3" placeholder="Share fabric, fit, and styling details buyers should know..." oninput="syncSellLivePreview()" required>${escapeHtml(descVal)}</textarea>
          </div>

          </section>

          <section class="rw-sell-form-section" id="sellStepSection-2" aria-labelledby="sellStepTitle-2">
            <div class="rw-sell-form-section-title"><span>03</span><h5 id="sellStepTitle-2" tabindex="-1">Campus handoff &amp; availability</h5></div>
          <div class="sell-meetup-spots mb-3">
            <label class="rw-form-label sell-meetup-spots-label">Meetup spots</label>
            <div class="sell-meetup-spots-list">
              ${listingHandoffPoints.map((point, i) => `
                <label class="sell-meetup-spot" for="sp-${i}">
                  <input class="form-check-input sell-pickup-chk" type="checkbox" value="${escapeHtml(point.value)}" id="sp-${i}" ${selectedPickups.includes(point.value) ? "checked" : ""} onchange="syncSellLivePreview()">
                  <i class="bi ${point.icon}" aria-hidden="true"></i>
                  <span>${escapeHtml(point.label)}</span>
                </label>
              `).join("")}
            </div>
          </div>

          <!-- Auto-Populated Preferred Campus Meetup Windows (Per-Listing Toggles) -->
          <div class="mb-4 p-3 rounded-4 border" style="background:#FCFBF9;" id="sellMeetupWindowsBox">
            ${renderListingMeetupWindowsEditor()}
          </div>

          </section>

          <section class="rw-sell-form-section rw-sell-review-section" id="sellStepSection-3" aria-labelledby="sellStepTitle-3">
            <div class="rw-sell-form-section-title"><span>04</span><h5 id="sellStepTitle-3" tabindex="-1">Review &amp; publish</h5></div>
          <!-- Seller Terms & Agreement Checkbox -->
          <div class="form-check p-3 rounded-3 mb-4" style="background:var(--rw-peach-soft); padding-left:2.2rem !important;">
            <input class="form-check-input" type="checkbox" id="sellAgreeTerms" ${isEdit ? "checked" : ""} onchange="syncSellLivePreview()" required />
            <label class="form-check-label small" for="sellAgreeTerms">
              I agree to the <a href="#" class="fw-bold text-decoration-underline" style="color:var(--rw-plum);" onclick="openTermsModal(); return false;">ReWear Seller Terms &amp; Agreement</a>, including the <strong>10% service fee</strong> after a completed campus meetup and the <strong>4-hour cancellation and missed meetup rules</strong>.
            </label>
          </div>

          </section>

          <div class="rw-sell-pagination" aria-label="Listing form pagination">
            <div class="rw-sell-page-status" id="sellStepStatus" aria-live="polite">Step 1 of 4 · Photos, details &amp; pricing</div>
            <div class="rw-sell-page-dots" role="group" aria-label="Go to listing step">
              ${["Photos & pricing", "Fit & condition", "Campus handoff", "Review & publish"].map((label, index) => `
                <button type="button" class="rw-sell-page-dot ${index === 0 ? "is-active" : ""}" data-sell-step="${index}" aria-label="Step ${index + 1}: ${label}" ${index === 0 ? 'aria-current="step"' : ""} onclick="goToSellStep(${index})">${index + 1}</button>
              `).join("")}
            </div>
            <div class="d-flex flex-wrap align-items-center gap-2">
              <button type="button" class="btn btn-rw-outline rw-sell-pagination-btn" id="sellStepPrevious" onclick="goToSellStep(Number(document.getElementById('sellForm').dataset.sellStep) - 1)" hidden>
                <i class="bi bi-arrow-left"></i>Previous
              </button>
              <button type="button" class="btn btn-rw-primary rw-sell-pagination-btn" id="sellStepNext" onclick="goToSellStep(Number(document.getElementById('sellForm').dataset.sellStep) + 1)">
                Next<i class="bi bi-arrow-right"></i>
              </button>
              <div id="sellFinalActions" class="d-flex flex-wrap align-items-center gap-2 rw-sell-submit-hidden">
            ${isEdit ? `
              <button type="button" class="btn btn-rw-outline" onclick="cancelEditListing()">Cancel</button>
              <button type="submit" class="btn btn-rw-primary" id="sellSubmitBtn">Save Changes</button>
            ` : `
              <button type="submit" class="btn btn-rw-primary" id="sellSubmitBtn" disabled>Publish Listing</button>
            `}
            <span class="small text-muted ms-1" id="sellGuardrailHint"></span>
              </div>
          </div>
          </div>
        </form>
      </div>

      <!-- Right Column: Dynamic Live Buyer Preview + Readiness Checklist -->
      <div class="rw-create-preview-col">
        <div class="rw-sticky-sidebar rw-sell-preview-sidebar">
          <!-- 1. Live Buyer Preview -->
          <div class="rw-card p-3 p-lg-4 mb-3">
            <div class="d-flex justify-content-between align-items-center mb-3">
              <div>
                <span class="rw-eyebrow d-block">LIVE BUYER PREVIEW</span>
                <div class="small text-muted" style="font-size:0.75rem;">Updates as you type</div>
              </div>
              <span class="badge rounded-pill" style="background:var(--rw-sage-soft);color:var(--rw-sage-dark);font-size:0.7rem;">Browse Card</span>
            </div>
            <div id="liveBuyerPreviewCard"></div>
          </div>

          <!-- 2. Listing Readiness Checklist -->
          <div class="rw-card p-3 p-lg-4">
            <div class="d-flex justify-content-between align-items-center mb-2">
              <h6 class="fw-bold mb-0" style="color:var(--rw-plum);"><i class="bi bi-clipboard2-check me-1"></i>Listing Readiness</h6>
              <span class="small fw-bold" id="readinessScoreText" style="color:var(--rw-plum);">0 / 5</span>
            </div>
            <div class="progress mb-3" style="height:7px;border-radius:999px;background:var(--rw-cream-deep);">
              <div class="progress-bar" id="readinessProgressBar" style="width:0%;background:var(--rw-plum);border-radius:999px;transition:width 0.2s ease;"></div>
            </div>
            <div class="d-flex flex-column gap-2" id="listingReadinessChecklist"></div>
          </div>
        </div>
      </div>
    </div>
  `;
}

function escapeHtml(str) {
  return String(str || "")
    .replace(/&/g, "&amp;")
    .replace(/</g, "&lt;")
    .replace(/>/g, "&gt;")
    .replace(/"/g, "&quot;");
}

function goToSellStep(targetStep) {
  const form = document.getElementById("sellForm");
  if (!form) return;

  const sections = Array.from(form.querySelectorAll(".rw-sell-form-section"));
  const currentStep = Number(form.dataset.sellStep || 0);
  const nextStep = Math.max(0, Math.min(sections.length - 1, Number(targetStep)));
  if (!Number.isInteger(nextStep) || nextStep === currentStep) return;

  if (nextStep > currentStep) {
    for (let step = currentStep; step < nextStep; step += 1) {
      setSellStep(step, false);
      const section = sections[step];
      const invalidControl = Array.from(section.querySelectorAll("input, select, textarea"))
        .find(control => !control.checkValidity());
      if (invalidControl) {
        invalidControl.reportValidity();
        return;
      }

      if (step === 0) {
        const photo = document.querySelector("#sellPhotoPreview img");
        if (!photo) {
          showToast("Add a listing photo or choose the sample photo before continuing.", "warning");
          return;
        }
      } else if (step === 2) {
        const pickupCount = document.querySelectorAll(".sell-pickup-chk:checked").length;
        const meetupCount = countScheduleBlocks(ui.listingScheduleDraft, ui.listingDisabledDays);
        if (!pickupCount || !meetupCount) {
          showToast("Choose at least one campus meetup spot and one available meetup time before continuing.", "warning");
          return;
        }
      }
    }
  }

  setSellStep(nextStep, true);
}

function setSellStep(step, focusHeading) {
  const form = document.getElementById("sellForm");
  if (!form) return;

  const sections = Array.from(form.querySelectorAll(".rw-sell-form-section"));
  const stepIndex = Math.max(0, Math.min(sections.length - 1, step));
  form.dataset.sellStep = String(stepIndex);

  sections.forEach((section, index) => {
    section.classList.toggle("is-active-step", index === stepIndex);
    section.hidden = index !== stepIndex;
  });

  form.querySelectorAll(".rw-sell-step-tab, .rw-sell-page-dot").forEach(button => {
    const index = Number(button.dataset.sellStep);
    const active = index === stepIndex;
    button.classList.toggle("is-active", active);
    button.classList.toggle("is-done", index < stepIndex);
    if (active) button.setAttribute("aria-current", "step");
    else button.removeAttribute("aria-current");
  });

  const progress = form.querySelector(".rw-sell-stepper-track");
  const progressFill = document.getElementById("sellStepperFill");
  if (progress) progress.setAttribute("aria-valuenow", String(stepIndex + 1));
  if (progressFill) progressFill.style.width = `${((stepIndex + 1) / sections.length) * 100}%`;

  const stepTitle = sections[stepIndex].querySelector("h5")?.textContent || "";
  const status = document.getElementById("sellStepStatus");
  if (status) status.textContent = `Step ${stepIndex + 1} of ${sections.length} · ${stepTitle}`;

  const previous = document.getElementById("sellStepPrevious");
  const next = document.getElementById("sellStepNext");
  const finalActions = document.getElementById("sellFinalActions");
  if (previous) previous.hidden = stepIndex === 0;
  if (next) next.hidden = stepIndex === sections.length - 1;
  if (finalActions) finalActions.classList.toggle("rw-sell-submit-hidden", stepIndex !== sections.length - 1);

  if (focusHeading) {
    const heading = sections[stepIndex].querySelector("h5");
    heading?.focus({ preventScroll: true });
    const top = sections[stepIndex].getBoundingClientRect().top + window.scrollY - 110;
    window.scrollTo({ top, behavior: "smooth" });
  }
}

function handleSellPhotoUpload(e) {
  const file = e.target.files[0];
  if (!file) return;
  const reader = new FileReader();
  reader.onload = ev => {
    ui.uploadedSellImage = ev.target.result;
    const prev = document.getElementById("sellPhotoPreview");
    if (prev) {
      prev.innerHTML = `
        <div class="d-flex align-items-center gap-3 text-start">
          <img src="${ev.target.result}" style="width:74px;height:74px;object-fit:cover;border-radius:10px;border:1px solid var(--rw-border);" />
          <div>
            <div class="fw-bold small text-success">Photo attached</div>
            <div class="text-muted" style="font-size:0.74rem;">Click box to replace photo</div>
          </div>
        </div>
      `;
    }
    syncSellLivePreview();
  };
  reader.readAsDataURL(file);
}

function useSampleGarmentPhoto() {
  const cat = document.getElementById("sellCategory")?.value || "Tops & shirts";
  const svgMap = { "Tops & shirts": "blouse", "Dresses": "dress", "Pants & skirts": "pants", "Outerwear": "cardigan", "Accessories": "tote" };
  ui.uploadedSellImage = makeGarmentSvg(svgMap[cat] || "blouse", "#EDE7DC", "#9BA98B", "#7E8E6F", "FRONT VIEW");
  const prev = document.getElementById("sellPhotoPreview");
  if (prev) {
    prev.innerHTML = `
      <div class="d-flex align-items-center gap-3 text-start">
        <img src="${ui.uploadedSellImage}" style="width:74px;height:74px;object-fit:cover;border-radius:10px;border:1px solid var(--rw-border);" />
        <div>
          <div class="fw-bold small text-success">Sample photo ready</div>
          <div class="text-muted" style="font-size:0.74rem;">Click box to upload your own</div>
        </div>
      </div>
    `;
  }
  syncSellLivePreview();
}

function clearSellPhoto() {
  ui.uploadedSellImage = null;
  if (ui.editingListingId) {
    // Allow re-uploading
    const prev = document.getElementById("sellPhotoPreview");
    if (prev) {
      prev.innerHTML = `
        <i class="bi bi-plus-lg fs-4 text-muted"></i>
        <div class="fw-semibold small mt-1">Add photos</div>
        <div class="text-muted" style="font-size:0.72rem;">Upload JPG/PNG photo</div>
      `;
    }
  } else {
    render();
    return;
  }
  syncSellLivePreview();
}

function updateMeasurementLabels() {
  const cat = document.getElementById("sellCategory")?.value || "Tops & shirts";
  const m1 = document.getElementById("meas1");
  const m2 = document.getElementById("meas2");
  const m3 = document.getElementById("meas3");
  if (!m1 || !m2 || !m3) return;
  if (cat === "Pants & skirts") {
    m1.placeholder = "Waist (e.g., 28 in)";
    m2.placeholder = "Hips (e.g., 38 in)";
    m3.placeholder = "Length (e.g., 39 in)";
  } else if (cat === "Accessories") {
    m1.placeholder = "Width (e.g., 14 in)";
    m2.placeholder = "Height (e.g., 15 in)";
    m3.placeholder = "Strap / Depth (e.g., 10 in)";
  } else {
    m1.placeholder = "Chest / Bust (e.g., 38 in)";
    m2.placeholder = "Length (e.g., 23 in)";
    m3.placeholder = "Shoulder / Waist (e.g., 16 in)";
  }
}

function syncSellLivePreview() {
  const titleEl = document.getElementById("sellTitle");
  if (!titleEl) return;

  const editItem = ui.editingListingId ? state.listings.find(l => l.id === ui.editingListingId) : null;
  const title = titleEl.value.trim();
  const cat = document.getElementById("sellCategory").value;
  const size = document.getElementById("sellSize").value;
  const condition = document.getElementById("sellCondition").value;
  const color = document.getElementById("sellColor").value.trim();
  const price = Number(document.getElementById("sellPrice").value || 0);
  const meas1 = document.getElementById("meas1").value.trim();
  const meas2 = document.getElementById("meas2").value.trim();
  const meas3 = document.getElementById("meas3").value.trim();
  const flaws = document.getElementById("sellFlaws").value.trim();
  const desc = document.getElementById("sellDesc").value.trim();
  const agreeTerms = document.getElementById("sellAgreeTerms").checked;

  const hygChecked = document.querySelectorAll(".sell-hyg-chk:checked").length;
  const pickups = Array.from(document.querySelectorAll(".sell-pickup-chk:checked")).map(c => c.value);

  // 1. Update 10% Fee Breakdown
  const cut = Math.round(price * REWEAR_CONFIG.platformFeeRate);
  const net = Math.max(0, price - cut);
  document.getElementById("feePriceVal").textContent = formatPhp(price);
  document.getElementById("feeCutVal").textContent = "−" + formatPhp(cut);
  document.getElementById("feeNetVal").textContent = formatPhp(net);

  // 2. Determine photo state
  const photoSrc = ui.uploadedSellImage || (editItem ? editItem.images[0] : null);
  const svgMap = { "Tops & shirts": "blouse", "Dresses": "dress", "Pants & skirts": "pants", "Outerwear": "cardigan", "Accessories": "tote" };
  const previewImg = photoSrc || makeGarmentSvg(svgMap[cat] || "blouse", "#F2ECE3", "#DDD4C6", "#C3B7A6", "ADD PHOTO");

  // 3. Render Live Buyer Preview Card
  const u = getActiveUser() || { name: "Zhia S. Mcbee", college: "College of Computing Studies (CCS)" };
  const previewBox = document.getElementById("liveBuyerPreviewCard");
  if (previewBox) {
    previewBox.innerHTML = `
      <div class="product-card" style="cursor:default; transform:none; box-shadow:none;">
        <div class="product-thumb">
          <img src="${previewImg}" alt="${escapeHtml(title || "Preview")}" />
          <span class="tag-status status-available">Active</span>
          <span class="tag-preloved">PRE-LOVED</span>
        </div>
        <div class="p-3 d-flex flex-column">
          <div class="d-flex justify-content-between align-items-start gap-2 mb-1">
            <h6 class="fw-bold mb-0" style="color:var(--rw-ink);">${escapeHtml(title || "Your item title")}</h6>
            <span class="fw-bold" style="color:var(--rw-plum);">${price > 0 ? formatPhp(price) : "₱0"}</span>
          </div>
          <div class="small text-muted mb-2">${condition} · Size ${size}${color ? ` · ${escapeHtml(color)}` : ""}</div>
          ${(meas1 || meas2 || meas3) ? `
            <div class="px-2 py-1 rounded-3 mb-2" style="background:var(--rw-cream);font-size:0.73rem;color:var(--rw-ink);">
              <i class="bi bi-rulers me-1" style="color:var(--rw-plum);"></i>${[meas1, meas2, meas3].filter(Boolean).join(" · ")}
            </div>
          ` : ""}
          <div class="pt-2 border-top d-flex align-items-center justify-content-between" style="font-size:0.74rem;">
            <span class="text-truncate" style="color:var(--rw-plum);">
              <i class="bi bi-patch-check-fill me-1"></i>${u.name.split(" ")[0]} · ${u.college.match(/\(([^)]+)\)/)?.[1] || "WMSU"}
            </span>
            <span class="text-muted text-truncate ms-2" style="max-width:130px;">
              <i class="bi bi-geo-alt me-1"></i>${pickups[0] ? pickups[0].split(" (")[0] : "Pick spot"}
            </span>
          </div>
        </div>
      </div>
      <div class="mt-2 px-2 py-1 rounded-3 d-flex justify-content-between align-items-center" style="background:var(--rw-cream);font-size:0.74rem;">
        <span class="text-muted">Estimated earnings (after 10% fee):</span>
        <strong style="color:var(--rw-sage-dark);">${formatPhp(net)}</strong>
      </div>
    `;
  }

  // 4. Listing Readiness Checklist
  const activeMeetupCount = countScheduleBlocks(ui.listingScheduleDraft, ui.listingDisabledDays);
  const hasPhoto = Boolean(photoSrc);
  const hasMeasurements = Boolean(meas1 && meas2 && meas3);
  const hasHygiene = hygChecked === 4;
  const hasHandoff = pickups.length >= 1 && activeMeetupCount >= 1;
  const hasDetailsAndTerms = Boolean(title && color && price >= 50 && flaws && desc && agreeTerms);

  const checks = [
    { label: "Required Photos", ok: hasPhoto, hint: hasPhoto ? "Ready" : "Upload or pick sample", step: 0 },
    { label: "Exact Measurements", ok: hasMeasurements, hint: hasMeasurements ? "3/3 filled" : "Fill all 3", step: 1 },
    { label: "Hygiene Checklist", ok: hasHygiene, hint: `${hygChecked}/4 checked`, step: 1 },
    { label: "Handoff & Schedule", ok: hasHandoff, hint: hasHandoff ? `${pickups.length} spot · ${activeMeetupCount} slot${activeMeetupCount === 1 ? "" : "s"}` : "Spot + meetup slot", step: 2 },
    { label: "Details, Price & Terms", ok: hasDetailsAndTerms, hint: hasDetailsAndTerms ? "Complete" : "Required fields", step: 3 }
  ];

  const readyCount = checks.filter(c => c.ok).length;
  const scoreEl = document.getElementById("readinessScoreText");
  const barEl = document.getElementById("readinessProgressBar");
  const listEl = document.getElementById("listingReadinessChecklist");

  if (scoreEl) scoreEl.textContent = `${readyCount} / ${checks.length}`;
  if (barEl) {
    barEl.style.width = `${Math.round((readyCount / checks.length) * 100)}%`;
    barEl.style.background = readyCount === checks.length ? "var(--rw-sage-dark)" : "var(--rw-plum)";
  }
  if (listEl) {
    listEl.innerHTML = checks.map(c => `
      <button type="button" class="readiness-item ${c.ok ? "ready" : ""}" style="font:inherit;text-align:left;width:100%;" onclick="goToSellStep(${c.step})" aria-label="Go to step ${c.step + 1}: ${c.label}">
        <span><i class="bi ${c.ok ? "bi-check-circle-fill" : "bi-circle"} me-2"></i>${c.label}</span>
        <span class="fw-semibold" style="font-size:0.72rem;">${c.hint}</span>
      </button>
    `).join("");
  }

  // 5. Form Guardrails (disable submit until all mandatory checks pass)
  const allReady = readyCount === checks.length;
  const submitBtn = document.getElementById("sellSubmitBtn");
  const hintEl = document.getElementById("sellGuardrailHint");
  if (submitBtn) submitBtn.disabled = !allReady;
  if (hintEl) {
    if (allReady) {
      hintEl.innerHTML = `<i class="bi bi-check-circle-fill text-success me-1"></i>All requirements met.`;
    } else {
      const missing = checks.filter(c => !c.ok).map(c => c.label).slice(0, 2).join(", ");
      hintEl.textContent = `Complete: ${missing}${checks.filter(c => !c.ok).length > 2 ? "..." : ""}`;
    }
  }
}

function startEditListing(listingId) {
  ui.view = "sell";
  ui.sellTab = "create";
  ui.editingListingId = listingId;
  ui.listingCopySourceId = null;
  ui.listingScheduleDraft = null;
  ui.listingScheduleDraftKey = null;
  ui.listingDisabledDays = {};
  ui.listingOneOffOpen = false;
  ui.uploadedSellImage = null;
  updateChrome();
  render();
  window.scrollTo({ top: 0, behavior: "smooth" });
}

function startSellSimilarListing(listingId) {
  const item = state.listings.find(listing => listing.id === listingId);
  if (!item) {
    showToast("That listing could not be found.", "warning");
    return;
  }
  ui.view = "sell";
  ui.sellTab = "create";
  ui.editingListingId = null;
  ui.listingCopySourceId = item.id;
  ui.listingScheduleDraft = null;
  ui.listingScheduleDraftKey = null;
  ui.listingDisabledDays = {};
  ui.listingOneOffOpen = false;
  ui.uploadedSellImage = item.images[0] || null;
  updateChrome();
  render();
  window.scrollTo({ top: 0, behavior: "smooth" });
}

function cancelEditListing() {
  ui.editingListingId = null;
  ui.listingCopySourceId = null;
  ui.listingScheduleDraft = null;
  ui.listingScheduleDraftKey = null;
  ui.listingDisabledDays = {};
  ui.listingOneOffOpen = false;
  ui.uploadedSellImage = null;
  ui.sellTab = "listings";
  render();
}

function saveOrPublishListing(e) {
  e.preventDefault();
  if (!requireVerifiedStudent()) return;

  const cat = document.getElementById("sellCategory").value;
  const pickups = Array.from(document.querySelectorAll(".sell-pickup-chk:checked")).map(c => c.value);
  if (!pickups.length) {
    showToast("Please select at least one WMSU campus handoff point.", "warning");
    return;
  }

  const m1Label = cat === "Pants & skirts" ? "Waist" : cat === "Accessories" ? "Width" : "Chest/Bust";
  const m2Label = cat === "Pants & skirts" ? "Hips" : cat === "Accessories" ? "Height" : "Length";
  const m3Label = cat === "Pants & skirts" ? "Length" : cat === "Accessories" ? "Strap/Depth" : "Shoulder/Waist";

  const payload = {
    title: document.getElementById("sellTitle").value.trim(),
    category: cat,
    size: document.getElementById("sellSize").value,
    color: document.getElementById("sellColor").value.trim(),
    condition: document.getElementById("sellCondition").value,
    price: Number(document.getElementById("sellPrice").value || 0),
    description: document.getElementById("sellDesc").value.trim(),
    flaws: document.getElementById("sellFlaws").value.trim(),
    measurements: {
      [m1Label]: document.getElementById("meas1").value.trim(),
      [m2Label]: document.getElementById("meas2").value.trim(),
      [m3Label]: document.getElementById("meas3").value.trim()
    },
    hygiene: ["Freshly washed & sanitized", "No heavy stains, odors, or tears", "Smoke-free & clean storage", "All flaws honestly disclosed below"],
    pickupPoints: pickups,
    meetupWindows: getEffectiveListingWindowsFromDraft()
  };

  if (ui.editingListingId) {
    const existing = state.listings.find(l => l.id === ui.editingListingId);
    if (existing) {
      Object.assign(existing, payload);
      if (ui.uploadedSellImage) existing.images = [ui.uploadedSellImage];
    }
    ui.editingListingId = null;
    ui.listingScheduleDraft = null;
    ui.listingScheduleDraftKey = null;
    ui.listingDisabledDays = {};
    ui.listingOneOffOpen = false;
    ui.uploadedSellImage = null;
    ui.sellTab = "listings";
    saveState();
    render();
    showToast(`Saved changes to "${payload.title}".`);
  } else {
    const svgMap = { "Tops & shirts": "blouse", "Dresses": "dress", "Pants & skirts": "pants", "Outerwear": "cardigan", "Accessories": "tote" };
    const img = ui.uploadedSellImage || makeGarmentSvg(svgMap[cat] || "blouse", "#EDE7DC", "#9BA98B", "#7E8E6F", "NEW LISTING");
    const newItem = {
      id: "itm-" + Date.now(),
      ...payload,
      sellerId: getActiveUser().id,
      status: "Available",
      createdAt: new Date().toISOString().split("T")[0],
      images: [img]
    };
    state.listings.unshift(newItem);
    ui.listingCopySourceId = null;
    ui.listingScheduleDraft = null;
    ui.listingScheduleDraftKey = null;
    ui.listingDisabledDays = {};
    ui.listingOneOffOpen = false;
    ui.uploadedSellImage = null;
    ui.selectedNegoListingId = newItem.id;
    ui.listingsFilter = "All";
    ui.sellTab = "listings";
    saveState();
    render();
    showToast(`"${newItem.title}" is now live for WMSU buyers and added to My Listings!`);
  }
}

/* ---------- TAB 2: MY LISTINGS (SPLIT-VIEW INVENTORY & NEGOTIATION CHAT) ---------- */
function mapListingDisplayStatus(status) {
  if (status === "Available") return "Active";
  if (status === "Sold") return "Completed";
  return status; // Reserved | Donated
}

function getPendingOffersForListing(listingId) {
  const priceOffers = (state.offers || []).filter(o => o.listingId === listingId && (o.status === "Pending" || o.status === "Countered"));
  const structProps = (state.proposals || []).filter(p => p.listingId === listingId && (p.status === "Pending" || p.status === "Countered"));
  return [...priceOffers, ...structProps];
}

function setListingsFilter(filterName) {
  ui.listingsFilter = filterName;
  if (filterName === "Deleted") ui.negoChatOpen = false;
  const listingsBox = document.getElementById("sellerListingsScroll");
  if (listingsBox) listingsBox.scrollTop = 0;
  render();
}

function selectNegoListing(listingId, buyerId = null, scrollToChatOnMobile = false) {
  ui.negoChatOpen = true;
  ui.selectedNegoListingId = listingId;
  ui.counterOfferOpenId = null;
  if (buyerId) {
    ui.selectedNegoBuyerId = buyerId;
  } else {
    const offers = (state.offers || []).filter(o => o.listingId === listingId);
    const props = (state.proposals || []).filter(p => p.listingId === listingId);
    const msgs = state.messages.filter(m => m.listingId === listingId);
    const u = getActiveUser();
    if (offers.length) {
      ui.selectedNegoBuyerId = offers[0].buyerId;
    } else if (props.length) {
      ui.selectedNegoBuyerId = props[0].buyerId;
    } else if (msgs.length) {
      const m = msgs[0];
      ui.selectedNegoBuyerId = m.fromId === u.id ? m.toId : m.fromId;
    } else {
      const res = state.reservations.find(r => r.listingId === listingId);
      ui.selectedNegoBuyerId = res ? res.buyerId : null;
    }
  }
  render();
  if (scrollToChatOnMobile && window.innerWidth < 992) {
    const panelEl = document.getElementById("negoPanelAnchor");
    if (panelEl) panelEl.scrollIntoView({ behavior: "smooth", block: "start" });
  }
}

function closeNegotiationChat() {
  const row = document.querySelector(".rw-sell-page .seller-split-row");
  if (!row || !ui.negoChatOpen) return;

  ui.negoChatOpen = false;
  document.getElementById("negoPanelAnchor")?.setAttribute("aria-hidden", "true");
  row.classList.remove("nego-chat-open");
  row.classList.add("nego-chat-closing");

  const finishClose = () => {
    if (ui.negoChatOpen || !row.isConnected) return;
    row.classList.remove("nego-chat-closing");
    row.classList.add("nego-chat-closed");
  };
  const handleTransitionEnd = event => {
    if (event.target !== row || event.propertyName !== "grid-template-columns") return;
    row.removeEventListener("transitionend", handleTransitionEnd);
    finishClose();
  };

  row.addEventListener("transitionend", handleTransitionEnd);
  window.setTimeout(() => {
    row.removeEventListener("transitionend", handleTransitionEnd);
    finishClose();
  }, 350);
}

function renderSellMyListingsTab(u, stats) {
  const filters = ["All", "Active", "Reserved", "Completed", "Donated", "Deleted"];
  const showingDeleted = ui.listingsFilter === "Deleted";
  const filtered = showingDeleted ? stats.deletedListings : stats.myListings.filter(item => {
    if (ui.listingsFilter === "All") return true;
    return mapListingDisplayStatus(item.status) === ui.listingsFilter;
  });
  const completedCount = stats.myListings.filter(item => mapListingDisplayStatus(item.status) === "Completed").length;
  const donatedCount = stats.myListings.filter(item => mapListingDisplayStatus(item.status) === "Donated").length;
  const countForFilter = filter => filter === "All" ? stats.myListings.length
    : filter === "Active" ? stats.activeCount
    : filter === "Reserved" ? stats.reservedCount
    : filter === "Completed" ? completedCount
    : filter === "Donated" ? donatedCount
    : stats.deletedListings.length;

  // Ensure a valid selected listing for the right-hand chat panel
  let selectedItem = showingDeleted ? null : stats.myListings.find(l => l.id === ui.selectedNegoListingId);
  if (!showingDeleted && !selectedItem && stats.myListings.length) {
    selectedItem = stats.myListings[0];
    ui.selectedNegoListingId = selectedItem.id;
  }

  return `
    <div class="rw-summary-strip rw-sell-summary-strip mb-3">
      <div class="summary-cell summary-active">
        <div class="summary-label"><span class="summary-indicator"></span>Active</div>
        <div class="summary-val">${stats.activeCount} ${stats.activeCount === 1 ? "Item Listed" : "Items Listed"}</div>
        <div class="summary-caption">Visible in student catalog</div>
      </div>
      <div class="summary-cell summary-reserved">
        <div class="summary-label"><span class="summary-indicator"></span>Reserved</div>
        <div class="summary-val">${stats.pendingOrders.length} Pending Handoff${stats.pendingOrders.length === 1 ? "" : "s"}</div>
        <div class="summary-caption">${stats.pendingOrders.length ? "Meetup scheduled" : "No pending meetups"}</div>
      </div>
      <div class="summary-cell summary-completed">
        <div class="summary-label"><span class="summary-indicator"></span>Completed</div>
        <div class="summary-val">${formatPhp(stats.completedPayouts)} Earned</div>
        <div class="summary-caption">${stats.completedOrders.length} item${stats.completedOrders.length === 1 ? "" : "s"} successfully sold</div>
      </div>
    </div>

    <div class="seller-split-row ${ui.negoChatOpen && !showingDeleted ? "nego-chat-open" : "nego-chat-closed"}">
      <!-- Left Column: Pinned Summary/Filters + Independently Scrollable Inventory List -->
      <div class="seller-left-pane">
        <div class="seller-left-fixed">
          <div class="d-flex flex-wrap align-items-center justify-content-between gap-2 mb-3">
            <h5 class="fw-bold mb-0" style="color:var(--rw-plum);">My Listings <span class="seller-listing-count">(${stats.myListings.length + stats.deletedListings.length})</span></h5>
            <div class="d-flex flex-wrap gap-2">
            ${filters.map(f => `
              <button type="button" class="rw-filter-pill ${ui.listingsFilter === f ? "active" : ""}" aria-pressed="${ui.listingsFilter === f}" onclick="setListingsFilter('${f}')">${f} (${countForFilter(f)})</button>
            `).join("")}
            </div>
          </div>
        </div>

        <!-- Independently Scrollable Listing Cards Container -->
        <div class="seller-listings-scroll" id="sellerListingsScroll">
          ${filtered.length === 0 ? `
            <div class="rw-card p-5 text-center">
              <i class="bi ${showingDeleted ? "bi-archive" : "bi-bag-x"} fs-2 text-muted"></i>
              <h6 class="fw-bold mt-2 mb-1">${showingDeleted ? "No deleted listings" : `No ${ui.listingsFilter === "All" ? "" : ui.listingsFilter.toLowerCase() + " "}listings`}</h6>
              <p class="small text-muted mb-3">${showingDeleted ? "Listings you delete will remain available here for reference." : "Create a new listing or switch status filters above."}</p>
              ${showingDeleted ? `<button type="button" class="btn btn-sm btn-rw-outline" onclick="setListingsFilter('All')">View Active Listings</button>` : `<button class="btn btn-sm btn-rw-primary" onclick="switchSellTab('create')">Create Listing</button>`}
            </div>
          ` : filtered.map(item => showingDeleted
            ? renderArchivedListingCard(item)
            : renderSellerInventoryCard(item, stats, selectedItem && selectedItem.id === item.id)).join("")}
        </div>
      </div>

      <!-- Right Column: Bounded Negotiation Chat Panel (Pinned Header & Bottom Composer, Scrollable Feed) -->
      <div class="seller-right-pane" id="negoPanelAnchor" aria-hidden="${ui.negoChatOpen && !showingDeleted ? "false" : "true"}">
        ${selectedItem && !showingDeleted ? renderNegotiationPanel(selectedItem, u) : `
          <div class="rw-card p-5 text-center text-muted small h-100 d-flex align-items-center justify-content-center">
            ${showingDeleted ? "Deleted listings are archived for reference and are no longer visible to buyers." : "Select a listing on the left to view buyer messages and offers."}
          </div>
        `}
      </div>
    </div>
  `;
}

function renderSellerInventoryCard(item, stats, isSelected) {
  const dispStatus = mapListingDisplayStatus(item.status);
  const badgeClass = dispStatus === "Active" ? "rw-badge-active"
    : dispStatus === "Reserved" ? "rw-badge-reserved"
    : dispStatus === "Completed" ? "rw-badge-completed"
    : "rw-badge-donated";

  const fee = Math.round(item.price * REWEAR_CONFIG.platformFeeRate);
  const net = Math.max(0, item.price - fee);
  const pendingOffers = getPendingOffersForListing(item.id);
  const activeRes = stats.incomingRes.find(r => r.listingId === item.id && r.status === "Reserved");
  const doneRes = stats.incomingRes.find(r => r.listingId === item.id && r.status === "Completed");

  return `
    <div class="seller-listing-card ${isSelected ? "selected" : ""}" onclick="selectNegoListing('${item.id}')" style="cursor:pointer;">
      <div class="seller-listing-main">
        <img src="${item.images[0]}" class="seller-listing-thumb" alt="${escapeHtml(item.title)}" />
        <div class="seller-listing-copy">
          <span class="${badgeClass} seller-listing-status">${dispStatus}</span>
          <h6 class="fw-bold mb-0 text-truncate" style="color:var(--rw-ink);">${escapeHtml(item.title)}</h6>
          <div class="small text-muted">${escapeHtml(item.category)} · Size ${escapeHtml(item.size)} · ${escapeHtml(item.condition)}</div>
          <div class="seller-listing-price-line">
            ${dispStatus === "Donated" ? `
              <span class="fw-semibold" style="color:var(--rw-sage-dark);">Donation · ₱0 payout</span>
            ` : `
              <strong style="color:var(--rw-ink);">${formatPhp(item.price)}</strong>
              <span class="text-muted"> (−${formatPhp(fee)} platform fee · ${formatPhp(net)} net payout)</span>
            `}
          </div>
          <div class="seller-listing-handoff text-truncate">
            <i class="bi bi-geo-alt"></i> ${(item.pickupPoints || []).join(" · ")}
          </div>

          ${pendingOffers.length > 0 && dispStatus === "Active" ? `
            <div class="seller-listing-offers">
              <span class="rw-offer-alert-pill"><i class="bi bi-tag-fill"></i>${pendingOffers.length} Offer${pendingOffers.length > 1 ? "s" : ""} Pending</span>
              <button type="button" class="btn-seller-action btn-seller-sage" onclick="event.stopPropagation(); selectNegoListing('${item.id}', null, true)">
                <i class="bi bi-chat-dots me-1"></i>View Chat &amp; Offers (${pendingOffers.length})
              </button>
            </div>
          ` : ""}
        </div>
      </div>

      <div class="seller-listing-actions" onclick="event.stopPropagation()">
        <div class="seller-listing-action-stack">
        ${dispStatus === "Active" ? `
          ${pendingOffers.length > 0 ? `<button type="button" class="btn-seller-action btn-seller-plum" onclick="selectNegoListing('${item.id}', null, true)">Review Offers (${pendingOffers.length})</button>` : ""}
          <button type="button" class="btn-seller-action" onclick="openMarkReservedModal('${item.id}')">Mark Reserved</button>
          <button type="button" class="btn-seller-action" onclick="openConvertDonationModal('${item.id}')">Donate Item Instead</button>
        ` : dispStatus === "Reserved" ? `
          <button type="button" class="btn-seller-action btn-seller-plum" onclick="switchSellTab('orders')">Manage Order</button>
          <button type="button" class="btn-seller-action" onclick="selectNegoListing('${item.id}', null, true)">Message Buyer</button>
        ` : dispStatus === "Completed" ? `
          ${doneRes && doneRes.receiptId ? `<button type="button" class="btn-seller-action btn-seller-plum" onclick="openReceiptModal('${doneRes.receiptId}')"><i class="bi bi-receipt me-1"></i>View Digital Receipt</button>` : ""}
          <button type="button" class="btn-seller-action" onclick="navigate('detail', '${item.id}')">View Item</button>
        ` : `
          ${item.donationRefId ? `<button type="button" class="btn-seller-action btn-seller-sage" onclick="openDonationSlip('${item.donationRefId}')"><i class="bi bi-qr-code me-1"></i>View Drop-Off Slip</button>` : ""}
        `}
        </div>
        <div class="seller-listing-secondary-actions">
          ${dispStatus !== "Donated" ? `<button type="button" class="btn-seller-text" onclick="startEditListing('${item.id}')">Edit Details</button>` : ""}
          <button type="button" class="btn-seller-text btn-seller-text-danger" onclick="openDeleteListingModal('${item.id}')">Delete Listing</button>
        </div>
      </div>
    </div>
  `;
}

function renderArchivedListingCard(item) {
  const image = item.images && item.images[0];
  const deletedAt = item.deletedAt || "Date unavailable";
  const originalStatus = item.statusAtDeletion || mapListingDisplayStatus(item.status);

  return `
    <article class="seller-listing-card">
      <div class="seller-listing-main">
        ${image
          ? `<img src="${image}" class="seller-listing-thumb" alt="${escapeHtml(item.title)}" />`
          : `<div class="seller-listing-thumb d-flex align-items-center justify-content-center bg-light text-muted"><i class="bi bi-image"></i></div>`}
        <div class="seller-listing-copy">
          <span class="badge bg-secondary-subtle text-secondary seller-listing-status">Deleted</span>
          <h6 class="fw-bold mb-0 text-truncate" style="color:var(--rw-ink);">${escapeHtml(item.title)}</h6>
          <div class="small text-muted">${escapeHtml(item.category)} · Size ${escapeHtml(item.size)} · ${escapeHtml(item.condition)}</div>
          <div class="seller-listing-price-line">
            <strong style="color:var(--rw-ink);">${formatPhp(item.price)}</strong>
            <span class="text-muted"> · Was ${escapeHtml(originalStatus)}</span>
          </div>
          <div class="seller-listing-handoff text-truncate">
            <i class="bi bi-archive"></i> Removed ${escapeHtml(deletedAt)} · ${escapeHtml(item.deletionReason || "Deleted by seller")}
          </div>
        </div>
      </div>
      <div class="seller-listing-actions">
        <span class="small text-muted"><i class="bi bi-clock-history me-1"></i>Archived for reference</span>
      </div>
    </article>
  `;
}

function renderNegotiationPanel(item, sellerUser) {
  const itemOffers = (state.offers || []).filter(o => o.listingId === item.id);
  const itemProposals = (state.proposals || []).filter(p => p.listingId === item.id);
  const itemMsgs = state.messages.filter(m => m.listingId === item.id);
  const activeRes = state.reservations.find(r => r.listingId === item.id && r.status === "Reserved");

  // Collect distinct buyers who have offers, proposals, messages, or reservation on this item
  const buyerIdsSet = new Set();
  itemOffers.forEach(o => buyerIdsSet.add(o.buyerId));
  itemProposals.forEach(p => buyerIdsSet.add(p.buyerId));
  itemMsgs.forEach(m => {
    const peer = m.fromId === sellerUser.id ? m.toId : m.fromId;
    if (peer && peer !== sellerUser.id) buyerIdsSet.add(peer);
  });
  if (activeRes) buyerIdsSet.add(activeRes.buyerId);
  const buyerIds = Array.from(buyerIdsSet);

  let activeBuyerId = ui.selectedNegoBuyerId;
  if (!activeBuyerId || !buyerIds.includes(activeBuyerId)) {
    activeBuyerId = buyerIds[0] || null;
    ui.selectedNegoBuyerId = activeBuyerId;
  }

  const buyer = activeBuyerId ? state.users[activeBuyerId] : null;
  const activeOffer = activeBuyerId
    ? itemOffers.find(o => o.buyerId === activeBuyerId)
    : null;
  const buyerProposals = activeBuyerId
    ? itemProposals.filter(p => p.buyerId === activeBuyerId)
    : [];
  const approvedForBuyer = activeBuyerId ? getApprovedTermsForBuyer(item.id, activeBuyerId) : null;

  const threadMsgs = activeBuyerId
    ? itemMsgs.filter(m => (m.fromId === activeBuyerId && m.toId === sellerUser.id) || (m.fromId === sellerUser.id && m.toId === activeBuyerId))
    : [];

  const proposedHandoff = (approvedForBuyer && approvedForBuyer.agreedSpot)
    || (activeOffer && activeOffer.proposedHandoff)
    || (activeRes && activeRes.handoffPoint)
    || (item.pickupPoints && item.pickupPoints[0])
    || REWEAR_CONFIG.wmsuHandoffPoints[0];

  const hasPendingAny = (activeOffer && activeOffer.status === "Pending") || buyerProposals.some(p => p.status === "Pending");
  const hasCounterAny = (activeOffer && activeOffer.status === "Countered") || buyerProposals.some(p => p.status === "Countered");
  const hasApprovedAny = Boolean(approvedForBuyer) || (activeOffer && activeOffer.status === "Accepted") || buyerProposals.some(p => p.status === "Approved");

  const offerBadge = activeRes ? `<span class="rw-badge-reserved">Reserved</span>`
    : hasPendingAny ? `<span class="rw-badge-active">Proposal Pending</span>`
    : hasCounterAny ? `<span class="rw-badge-reserved">Counter Sent</span>`
    : hasApprovedAny ? `<span class="rw-badge-completed">Terms Approved</span>`
    : "";

  const shortSpot = proposedHandoff.split(" (")[0];

  return `
    <div class="nego-panel">
      <!-- Anchored Top Title Bar -->
      <div class="nego-top-bar d-flex justify-content-between align-items-center gap-2">
        <span class="fw-bold" style="color:var(--rw-plum);font-size:0.95rem;">Negotiation Chat</span>
        <div class="nego-top-actions">
          <span class="small text-muted" style="font-size:0.75rem;">${buyerIds.length} active thread${buyerIds.length === 1 ? "" : "s"}</span>
          <button type="button" class="nego-close-button" aria-label="Close Negotiation Chat" title="Close chat" onclick="closeNegotiationChat()">×</button>
        </div>
      </div>

      <!-- Anchored Item & Buyer Info Header -->
      <div class="nego-header d-flex align-items-center justify-content-between gap-2">
        <div class="d-flex align-items-center gap-3 min-w-0">
          <img src="${item.images[0]}" style="width:48px;height:48px;object-fit:cover;border-radius:10px;border:1px solid var(--rw-border);flex-shrink:0;" alt="${escapeHtml(item.title)}" />
          <div class="min-w-0">
            <div class="fw-bold text-truncate" style="color:var(--rw-ink);font-size:0.9rem;">${escapeHtml(item.title)}</div>
            <div class="text-muted text-truncate" style="font-size:0.76rem;">
              Size ${item.size} · ${item.price > 0 ? `Asking price ${formatPhp(item.price)}` : "Donation"}
            </div>
            ${buyer ? `
              <div class="text-truncate mt-1" style="font-size:0.73rem;color:var(--rw-sage-dark);">
                <strong>${buyer.name}</strong> · Verified WMSU Student · <span style="color:#B87D0A;">★ ${buyer.rating}</span>
              </div>
            ` : `
              <div class="text-muted mt-1" style="font-size:0.73rem;">No buyer inquiries on this item yet</div>
            `}
          </div>
        </div>
        <div class="flex-shrink-0">${offerBadge}</div>
      </div>

      <!-- Anchored Multi-Buyer Switcher Tabs (if multiple buyers) -->
      ${buyerIds.length > 1 ? `
        <div class="nego-buyer-tabs">
          ${buyerIds.map(bid => {
            const b = state.users[bid];
            const bOff = itemOffers.find(o => o.buyerId === bid);
            const bPropCount = itemProposals.filter(p => p.buyerId === bid && p.status === "Pending").length;
            const amtLabel = bOff
              ? ` · ${formatPhp(bOff.status === "Countered" && bOff.counterAmount ? bOff.counterAmount : bOff.amount)}`
              : bPropCount > 0 ? ` · ${bPropCount} req` : "";
            return `
              <button type="button" class="nego-buyer-tab ${bid === activeBuyerId ? "active" : ""}" onclick="selectNegoListing('${item.id}', '${bid}')">
                ${b ? b.name.split(" ")[0] : "Buyer"}${amtLabel}
              </button>
            `;
          }).join("")}
        </div>
      ` : ""}

      <!-- Independently Scrollable Message History & Proposal Feed -->
      <div class="nego-feed" id="negoChatFeed">
        ${!buyer ? `
          <div class="text-center my-auto py-4">
            <i class="bi bi-chat-square-heart fs-2 text-muted"></i>
            <div class="fw-semibold small mt-2" style="color:var(--rw-plum);">No active offers or messages yet</div>
            <div class="text-muted" style="font-size:0.76rem;">When a verified WMSU student messages or proposes a price, handoff spot, or time, you can approve or counter right here.</div>
          </div>
        ` : `
          <div class="text-center text-muted" style="font-size:0.68rem;letter-spacing:0.06em;text-transform:uppercase;">
            TODAY · ${threadMsgs[0]?.timestamp || "CAMPUS CHAT"}
          </div>

          ${threadMsgs.map(m => {
            if (m.metaType === "approved_terms_cta") {
              return `
                <div class="approved-cta-card small">
                  <div class="fw-bold mb-1" style="color:var(--rw-sage-dark);"><i class="bi bi-patch-check-fill me-1"></i>Approved Terms Sent to ${escapeHtml(buyer.name.split(" ")[0])}</div>
                  <div class="text-muted mb-2" style="font-size:0.76rem;">${escapeHtml(m.text)}</div>
                  ${item.status === "Available" ? `
                    <button type="button" class="btn-seller-action btn-seller-plum" onclick="sellerLockApprovedOrder('${item.id}', '${buyer.id}')">
                      <i class="bi bi-lock-fill me-1"></i>Lock Order Directly for ${escapeHtml(buyer.name.split(" ")[0])}
                    </button>
                  ` : `<span class="rw-badge-reserved">Item Reserved</span>`}
                </div>
              `;
            }
            const isSeller = m.fromId === sellerUser.id;
            const initials = isSeller ? sellerUser.initials : (buyer.initials || "B");
            return `
              <div class="nego-msg-row ${isSeller ? "from-seller" : ""}">
                <span class="nego-avatar-sm" style="${isSeller ? "background:var(--rw-plum-soft);color:var(--rw-plum);" : ""}">${initials}</span>
                <div>
                  <div class="nego-bubble ${isSeller ? "seller" : "buyer"}">${escapeHtml(m.text)}</div>
                  <div class="text-muted mt-1 ${isSeller ? "text-end" : ""}" style="font-size:0.66rem;">${m.timestamp}</div>
                </div>
              </div>
            `;
          }).join("")}

          ${activeOffer ? renderInteractiveOfferCard(activeOffer, item, buyer) : ""}
          ${buyerProposals.map(prop => renderSellerProposalCard(prop, item, buyer)).join("")}
        `}
      </div>

      <!-- Anchored Bottom Message Composer & Quick Replies -->
      <div class="nego-footer">
        <div class="d-flex flex-wrap gap-1 mb-2">
          <button type="button" class="nego-quick-chip" ${!buyer ? "disabled" : ""} onclick="sendQuickNegoReply('${item.id}', 'Thanks for your offer!')">Thanks for your offer!</button>
          <button type="button" class="nego-quick-chip" ${!buyer ? "disabled" : ""} onclick="sendQuickNegoReply('${item.id}', 'See you at ${escapeHtml(shortSpot)}.')">See you at ${escapeHtml(shortSpot)}.</button>
        </div>
        <form class="d-flex gap-2" onsubmit="sendNegoChatMessage(event, '${item.id}')">
          <input type="text" class="form-control rw-input py-2" id="negoChatInput" placeholder="Type a message or counter-offer..." ${!buyer ? "disabled" : ""} required />
          <button type="submit" class="btn btn-rw-primary px-3 rounded-3" ${!buyer ? "disabled" : ""} title="Send message">
            Send
          </button>
        </form>
      </div>

      <!-- Anchored Bottom Meetup & 4-Hour Cancellation Policy Reminder -->
      <div class="nego-policy-banner" onclick="openTermsModal()">
        <div class="d-flex align-items-center gap-2 min-w-0">
          <i class="bi bi-calendar2-check" style="color:var(--rw-plum);font-size:1rem;"></i>
          <div class="min-w-0">
            <div class="text-truncate" style="font-size:0.74rem;color:var(--rw-ink);">
              <strong>Proposed:</strong> ${escapeHtml(proposedHandoff)} · <span class="text-muted">4-Hour Cancellation Policy Applies</span>
            </div>
          </div>
        </div>
        <i class="bi bi-chevron-right text-muted" style="font-size:0.8rem;"></i>
      </div>
    </div>
  `;
}

function renderSellerProposalCard(prop, item, buyer) {
  const canAct = (prop.status === "Pending" || prop.status === "Countered") && item.status === "Available";
  const isCounterOpen = ui.propCounterOpenId === prop.id;

  let headerLabel = "BUYER PROPOSAL";
  let mainDisplay = "";
  let sellerFeeHtml = "";

  if (prop.type === "price") {
    const amt = prop.status === "Countered" && prop.counterAmount ? prop.counterAmount : prop.amount;
    const fee = Math.round(amt * REWEAR_CONFIG.platformFeeRate);
    const net = Math.max(0, amt - fee);
    headerLabel = prop.status === "Countered" ? "COUNTER PRICE SENT" : "PRICE OFFER";
    mainDisplay = `<div class="d-flex justify-content-between align-items-baseline mb-2"><span class="text-muted" style="font-size:0.74rem;">Orig. ${formatPhp(item.price)}</span><span class="fw-bold fs-4" style="color:var(--rw-ink);">${formatPhp(amt)}</span></div>`;
    sellerFeeHtml = `
      <div class="nego-offer-breakdown d-flex justify-content-between align-items-center mb-3 small">
        <div><div class="text-muted" style="font-size:0.7rem;">ReWear fee (10%)</div><div class="fw-bold text-danger">−${formatPhp(fee)}</div></div>
        <div class="text-end"><div class="text-muted" style="font-size:0.7rem;">Your net payout</div><div class="fw-bold" style="color:var(--rw-sage-dark);">${formatPhp(net)}</div></div>
      </div>
    `;
  } else if (prop.type === "spot") {
    const spot = prop.status === "Countered" && prop.counterValue ? prop.counterValue : prop.proposedSpot;
    headerLabel = prop.status === "Countered" ? "COUNTER HANDOFF SPOT" : "SUGGESTED HANDOFF SPOT";
    mainDisplay = `
      <div class="nego-handoff-spot p-2 px-3 rounded-3 mb-3 small">
        <i class="bi bi-geo-alt-fill me-1" style="color:var(--rw-plum);"></i><strong>${escapeHtml(spot)}</strong>
        <div class="text-muted" style="font-size:0.71rem;">Verified WMSU campus handoff hub</div>
      </div>
    `;
  } else {
    const dt = prop.status === "Countered" && prop.counterValue ? prop.counterValue : `${prop.proposedDate} · ${prop.proposedTime}`;
    headerLabel = prop.status === "Countered" ? "COUNTER MEETUP TIME" : "SUGGESTED MEETUP TIME";
    mainDisplay = `
      <div class="p-2 px-3 rounded-3 mb-3 small" style="background:var(--rw-cream);border:1px solid var(--rw-border);">
        <i class="bi bi-clock-fill me-1" style="color:var(--rw-plum);"></i><strong>${escapeHtml(dt)}</strong>
        <div class="text-muted" style="font-size:0.71rem;">Custom vacant campus meetup window</div>
      </div>
    `;
  }

  return `
    <div class="nego-msg-row">
      <span class="nego-avatar-sm">${buyer.initials || "B"}</span>
      <div class="nego-offer-card">
        <div class="d-flex justify-content-between align-items-center mb-2">
          <span class="nego-offer-label">${headerLabel}</span>
          ${prop.status === "Approved" ? `<span class="rw-badge-active" style="font-size:0.66rem;">Approved</span>`
            : prop.status === "Declined" ? `<span class="badge bg-secondary-subtle text-secondary rounded-pill" style="font-size:0.66rem;">Declined</span>` : ""}
        </div>
        ${mainDisplay}
        ${sellerFeeHtml}

        ${canAct ? `
          <div class="d-flex flex-wrap align-items-center gap-2">
            <button type="button" class="btn btn-sm btn-rw-primary px-3 py-1" style="border-radius:9px;" onclick="sellerApproveProposal('${prop.id}')">Approve</button>
            <button type="button" class="btn btn-sm btn-rw-outline px-3 py-1" style="border-radius:9px;" onclick="toggleSellerPropCounter('${prop.id}')">Counter</button>
            <button type="button" class="btn btn-sm btn-link text-decoration-none px-2 py-1 fw-semibold" style="color:#9B3B2E;" onclick="sellerDeclineProposal('${prop.id}')">Decline</button>
          </div>

          ${isCounterOpen ? renderSellerPropCounterForm(prop, item) : ""}
        ` : prop.status === "Approved" ? `
          <div class="small fw-semibold" style="color:var(--rw-sage-dark);">
            <i class="bi bi-check-circle-fill me-1"></i>Approved &amp; synced to buyer's Reserve modal.
          </div>
        ` : `
          <div class="small text-muted"><i class="bi bi-x-circle me-1"></i>Proposal declined.</div>
        `}
      </div>
    </div>
  `;
}

function renderSellerPropCounterForm(prop, item) {
  if (prop.type === "price") {
    return `
      <form class="mt-3 pt-2 border-top" onsubmit="submitSellerPropCounter(event, '${prop.id}')">
        <label class="rw-form-label" style="font-size:0.68rem;">Counter Price (PHP)</label>
        <div class="input-group input-group-sm">
          <span class="input-group-text bg-white">₱</span>
          <input type="number" class="form-control" id="propCounterVal-${prop.id}" min="50" max="5000" value="${Math.min(item.price, (prop.amount || item.price) + 20)}" required />
          <button type="submit" class="btn btn-rw-primary">Send</button>
        </div>
      </form>
    `;
  }
  if (prop.type === "spot") {
    return `
      <form class="mt-3 pt-2 border-top" onsubmit="submitSellerPropCounter(event, '${prop.id}')">
        <label class="rw-form-label" style="font-size:0.68rem;">Counter WMSU Campus Hub</label>
        <div class="d-flex gap-1">
          <select class="form-select form-select-sm rw-select" id="propCounterVal-${prop.id}">
            ${REWEAR_CONFIG.wmsuHandoffPoints.map(p => `<option value="${escapeHtml(p)}">${escapeHtml(p)}</option>`).join("")}
          </select>
          <button type="submit" class="btn btn-sm btn-rw-primary">Send</button>
        </div>
      </form>
    `;
  }
  return `
    <form class="mt-3 pt-2 border-top" onsubmit="submitSellerPropCounter(event, '${prop.id}')">
      <label class="rw-form-label" style="font-size:0.68rem;">Counter Date &amp; Meetup Time</label>
      <div class="d-flex gap-1">
        <input type="text" class="form-control form-control-sm rw-input" id="propCounterVal-${prop.id}" placeholder="e.g., Thu, Dec 17 · 2:00 PM – 4:00 PM" required />
        <button type="submit" class="btn btn-sm btn-rw-primary">Send</button>
      </div>
    </form>
  `;
}

function toggleSellerPropCounter(propId) {
  ui.propCounterOpenId = ui.propCounterOpenId === propId ? null : propId;
  render();
}

function submitSellerPropCounter(e, propId) {
  e.preventDefault();
  const prop = (state.proposals || []).find(p => p.id === propId);
  if (!prop) return;
  const raw = (document.getElementById(`propCounterVal-${propId}`)?.value || "").trim();
  if (!raw) return;

  prop.status = "Countered";
  if (prop.type === "price") {
    prop.counterAmount = Number(raw);
  } else {
    prop.counterValue = raw;
  }
  ui.propCounterOpenId = null;

  state.messages.push({
    id: "msg-" + Date.now(),
    listingId: prop.listingId,
    fromId: prop.sellerId,
    toId: prop.buyerId,
    text: prop.type === "price"
      ? `Counter-offer: Would ${formatPhp(prop.counterAmount)} work for you?`
      : prop.type === "spot"
      ? `Could we meet at ${raw} instead?`
      : `How about meeting on ${raw} instead?`,
    timestamp: new Date().toLocaleTimeString([], { hour: "2-digit", minute: "2-digit" })
  });

  saveState();
  render();
  if (document.getElementById("chatModal")?.classList.contains("show")) renderChatThread();
  showToast("Counter-proposal sent to buyer!");
}

function applyApprovedNegotiationTerms(listingId, buyerId, sellerId, patch) {
  if (!state.approvedTerms) state.approvedTerms = {};
  const key = getApprovedTermsKey(listingId, buyerId);
  const existing = state.approvedTerms[key] || {};
  const updated = Object.assign({}, existing, patch, { updatedAt: "Just now" });
  state.approvedTerms[key] = updated;

  const item = state.listings.find(l => l.id === listingId);
  if (item && patch.agreedSpot && !item.pickupPoints.includes(patch.agreedSpot)) {
    item.pickupPoints.push(patch.agreedSpot);
  }

  const summaryParts = [];
  if (updated.agreedPrice) summaryParts.push(`Agreed Price: ${formatPhp(updated.agreedPrice)}`);
  if (updated.agreedSpot) summaryParts.push(`Handoff Spot: ${updated.agreedSpot}`);
  if (updated.agreedTime) summaryParts.push(`Meetup: ${updated.agreedDate ? `${updated.agreedDate} · ` : ""}${updated.agreedTime}`);

  const ctaLabel = patch.agreedSpot
    ? `Reserve at ${patch.agreedSpot.split(" (")[0]} →`
    : "Reserve Now with Approved Terms →";

  state.messages.push({
    id: "msg-" + Date.now(),
    listingId,
    fromId: sellerId,
    toId: buyerId,
    metaType: "approved_terms_cta",
    ctaLabel,
    text: summaryParts.join(" · "),
    timestamp: new Date().toLocaleTimeString([], { hour: "2-digit", minute: "2-digit" })
  });
}

function sellerApproveProposal(propId) {
  const prop = (state.proposals || []).find(p => p.id === propId);
  if (!prop) return;
  prop.status = "Approved";
  ui.propCounterOpenId = null;

  const patch = {};
  if (prop.type === "price") {
    patch.agreedPrice = prop.counterAmount || prop.amount;
  } else if (prop.type === "spot") {
    patch.agreedSpot = prop.counterValue || prop.proposedSpot;
  } else if (prop.type === "time") {
    if (prop.counterValue) {
      const parts = prop.counterValue.split("·").map(s => s.trim());
      patch.agreedDate = parts[0] || "Approved Day";
      patch.agreedTime = parts[1] || prop.counterValue;
    } else {
      patch.agreedDate = prop.proposedDate;
      patch.agreedTime = prop.proposedTime;
    }
  }

  applyApprovedNegotiationTerms(prop.listingId, prop.buyerId, prop.sellerId, patch);
  saveState();
  render();
  if (document.getElementById("chatModal")?.classList.contains("show")) renderChatThread();
  showToast("Proposal approved! Deep-linked Reserve CTA sent to buyer's chat.");
}

function sellerDeclineProposal(propId) {
  const prop = (state.proposals || []).find(p => p.id === propId);
  if (!prop) return;
  prop.status = "Declined";
  ui.propCounterOpenId = null;
  state.messages.push({
    id: "msg-" + Date.now(),
    listingId: prop.listingId,
    fromId: prop.sellerId,
    toId: prop.buyerId,
    text: "Thanks for suggesting! That option doesn't quite fit my schedule/spot—feel free to pick another slot or counter.",
    timestamp: new Date().toLocaleTimeString([], { hour: "2-digit", minute: "2-digit" })
  });
  saveState();
  render();
  if (document.getElementById("chatModal")?.classList.contains("show")) renderChatThread();
  showToast("Proposal declined.", "info");
}

function sellerLockApprovedOrder(listingId, buyerId) {
  const item = state.listings.find(l => l.id === listingId);
  if (!item || item.status !== "Available") return;
  const appr = getApprovedTermsForBuyer(listingId, buyerId) || {};
  const agreedPrice = Number(appr.agreedPrice || item.price);
  const fee = Math.round(agreedPrice * REWEAR_CONFIG.platformFeeRate);
  const pin = String(Math.floor(100000 + Math.random() * 900000));

  item.status = "Reserved";
  item.price = agreedPrice;
  state.reservations.unshift({
    id: "res-" + Math.floor(200 + Math.random() * 799),
    listingId: item.id,
    buyerId,
    sellerId: item.sellerId,
    handoffPoint: appr.agreedSpot || item.pickupPoints[0] || REWEAR_CONFIG.wmsuHandoffPoints[0],
    handoffDate: appr.agreedDate || "Tomorrow",
    handoffTime: appr.agreedTime || "4:00 PM",
    insideFourHourWindow: true,
    paymentMethod: "Cash on Handoff",
    pin,
    agreedTerms: true,
    status: "Reserved",
    price: agreedPrice,
    platformFee: fee,
    sellerPayout: Math.max(0, agreedPrice - fee),
    createdAt: "Just now",
    receiptId: null,
    rated: false
  });
  saveState();
  render();
  showToast(`Order locked for ${state.users[buyerId]?.name || "buyer"} and added to Orders to Complete!`);
}

function renderInteractiveOfferCard(offer, item, buyer) {
  const offerAmt = offer.status === "Countered" && offer.counterAmount ? offer.counterAmount : offer.amount;
  const fee = Math.round(offerAmt * REWEAR_CONFIG.platformFeeRate);
  const net = Math.max(0, offerAmt - fee);
  const isCounterOpen = ui.counterOfferOpenId === offer.id;
  const canAct = (offer.status === "Pending" || offer.status === "Countered") && item.status === "Available";

  return `
    <div class="nego-msg-row">
      <span class="nego-avatar-sm">${buyer.initials || "B"}</span>
      <div class="nego-offer-card">
        <div class="d-flex justify-content-between align-items-baseline mb-2">
          <div>
            <span class="nego-offer-label d-block">${offer.status === "Countered" ? "COUNTER OFFER SENT" : "BUYER OFFER"}</span>
            <span class="text-muted" style="font-size:0.73rem;">Orig. ${formatPhp(item.price || offer.originalPrice)}</span>
          </div>
          <div class="text-end">
            <span class="fw-bold fs-4" style="color:var(--rw-ink);">${formatPhp(offerAmt)}</span>
          </div>
        </div>

        <div class="nego-offer-breakdown d-flex justify-content-between align-items-center mb-3 small">
          <div>
            <div class="text-muted" style="font-size:0.7rem;">ReWear fee (10%)</div>
            <div class="fw-bold text-danger">−${formatPhp(fee)}</div>
          </div>
          <div class="text-end">
            <div class="text-muted" style="font-size:0.7rem;">Your net payout</div>
            <div class="fw-bold" style="color:var(--rw-sage-dark);">${formatPhp(net)}</div>
          </div>
        </div>

        ${canAct ? `
          <div class="d-flex flex-wrap align-items-center gap-2">
            <button type="button" class="btn btn-sm btn-rw-primary px-3 py-1" style="border-radius:9px;" onclick="acceptBuyerOffer('${offer.id}')">Accept Offer</button>
            <button type="button" class="btn btn-sm btn-rw-outline px-3 py-1" style="border-radius:9px;" onclick="toggleCounterOfferInput('${offer.id}')">Counter Offer</button>
            <button type="button" class="btn btn-sm btn-link text-decoration-none px-2 py-1 fw-semibold" style="color:#9B3B2E;" onclick="declineBuyerOffer('${offer.id}')">Decline</button>
          </div>

          ${isCounterOpen ? `
            <form class="mt-3 pt-2 border-top" onsubmit="submitCounterOffer(event, '${offer.id}')">
              <label class="rw-form-label" style="font-size:0.68rem;">Your Counter Offer (PHP)</label>
              <div class="input-group input-group-sm mb-2">
                <span class="input-group-text bg-white">₱</span>
                <input type="number" class="form-control" id="counterInput-${offer.id}" min="50" max="5000" value="${Math.min(item.price, offer.amount + 20)}" oninput="updateCounterPreview('${offer.id}')" required />
                <button type="submit" class="btn btn-rw-primary">Send Counter</button>
              </div>
              <div class="text-muted" id="counterPreview-${offer.id}" style="font-size:0.72rem;"></div>
            </form>
          ` : ""}
        ` : offer.status === "Accepted" ? `
          <div class="small fw-semibold" style="color:var(--rw-sage-dark);">
            <i class="bi bi-check-circle-fill me-1"></i>Offer accepted! Item moved to Reserved &amp; added to
            <a href="#" class="text-decoration-underline fw-bold" style="color:var(--rw-plum);" onclick="switchSellTab('orders'); return false;">Orders to Complete</a>.
          </div>
        ` : offer.status === "Declined" ? `
          <div class="small text-muted"><i class="bi bi-x-circle me-1"></i>Offer declined.</div>
        ` : ""}
      </div>
    </div>
  `;
}

function toggleCounterOfferInput(offerId) {
  ui.counterOfferOpenId = ui.counterOfferOpenId === offerId ? null : offerId;
  render();
  if (ui.counterOfferOpenId) updateCounterPreview(offerId);
}

function updateCounterPreview(offerId) {
  const inp = document.getElementById(`counterInput-${offerId}`);
  const out = document.getElementById(`counterPreview-${offerId}`);
  if (!inp || !out) return;
  const val = Number(inp.value || 0);
  const fee = Math.round(val * REWEAR_CONFIG.platformFeeRate);
  const net = Math.max(0, val - fee);
  out.innerHTML = `10% service fee: <strong>−${formatPhp(fee)}</strong> · You earn: <strong class="text-success">${formatPhp(net)}</strong>`;
}

function submitCounterOffer(e, offerId) {
  e.preventDefault();
  const offer = state.offers.find(o => o.id === offerId);
  const inp = document.getElementById(`counterInput-${offerId}`);
  const val = Number(inp.value || 0);
  if (!offer || val < 50) return;

  offer.status = "Countered";
  offer.counterAmount = val;
  ui.counterOfferOpenId = null;

  const u = getActiveUser();
  state.messages.push({
    id: "msg-" + Date.now(),
    listingId: offer.listingId,
    fromId: u.id,
    toId: offer.buyerId,
    text: `Thanks for your offer! Would you meet me at ${formatPhp(val)}? Happy to hand it off at ${offer.proposedHandoff}.`,
    timestamp: new Date().toLocaleTimeString([], { hour: "2-digit", minute: "2-digit" })
  });

  saveState();
  render();
  showToast(`Counter-offer of ${formatPhp(val)} sent to buyer!`);
}

function acceptBuyerOffer(offerId) {
  const offer = state.offers.find(o => o.id === offerId);
  if (!offer) return;
  const item = state.listings.find(l => l.id === offer.listingId);
  const agreedPrice = offer.status === "Countered" && offer.counterAmount ? offer.counterAmount : offer.amount;

  offer.status = "Accepted";
  const patch = { agreedPrice };
  if (offer.proposedHandoff) patch.agreedSpot = offer.proposedHandoff;
  if (offer.proposedTime) {
    patch.agreedDate = offer.proposedDate || "Tomorrow";
    patch.agreedTime = offer.proposedTime;
  }

  applyApprovedNegotiationTerms(item.id, offer.buyerId, offer.sellerId, patch);
  ui.counterOfferOpenId = null;
  saveState();
  render();
  showToast(`Approved ${formatPhp(agreedPrice)} offer! Deep-linked Reserve CTA posted to buyer's chat.`);
}

function declineBuyerOffer(offerId) {
  const offer = state.offers.find(o => o.id === offerId);
  if (!offer) return;
  offer.status = "Declined";
  ui.counterOfferOpenId = null;
  state.messages.push({
    id: "msg-" + Date.now(),
    listingId: offer.listingId,
    fromId: offer.sellerId,
    toId: offer.buyerId,
    text: `Hi! Thank you for the offer, though I can't go that low right now. Feel free to send another offer!`,
    timestamp: new Date().toLocaleTimeString([], { hour: "2-digit", minute: "2-digit" })
  });
  saveState();
  render();
  showToast("Offer declined.", "info");
}

function sendNegoChatMessage(e, listingId) {
  e.preventDefault();
  const inp = document.getElementById("negoChatInput");
  const text = inp ? inp.value.trim() : "";
  if (!text || !ui.selectedNegoBuyerId) return;
  pushNegoChatMessage(listingId, text);
}

function sendQuickNegoReply(listingId, text) {
  if (!text || !ui.selectedNegoBuyerId) return;
  pushNegoChatMessage(listingId, text);
}

function pushNegoChatMessage(listingId, text) {
  const u = getActiveUser();
  state.messages.push({
    id: "msg-" + Date.now(),
    listingId,
    fromId: u.id,
    toId: ui.selectedNegoBuyerId,
    text,
    timestamp: new Date().toLocaleTimeString([], { hour: "2-digit", minute: "2-digit" })
  });
  saveState();
  render();
}

/* ---------- INVENTORY MODALS (DONATE, MARK RESERVED, DELETE) ---------- */
function openConvertDonationModal(listingId) {
  const item = state.listings.find(l => l.id === listingId);
  if (!item) return;
  const openDrives = state.drives.filter(d => d.status === "Open");
  document.getElementById("convertDonListingId").value = listingId;
  document.getElementById("convertDonSummary").innerHTML = `
    <div class="d-flex align-items-center gap-3">
      <img src="${item.images[0]}" style="width:54px;height:54px;object-fit:cover;border-radius:10px;" />
      <div>
        <div class="fw-bold">${escapeHtml(item.title)}</div>
        <div class="text-muted">Size ${item.size} · ${item.condition} · Listed at ${formatPhp(item.price)}</div>
      </div>
    </div>
  `;
  document.getElementById("convertDonDrive").innerHTML = (openDrives.length ? openDrives : state.drives)
    .map(d => `<option value="${d.id}">${d.title} (${d.boothLocation})</option>`).join("");
  new bootstrap.Modal(document.getElementById("convertDonationModal")).show();
}

function confirmConvertToDonation(e) {
  e.preventDefault();
  const listingId = document.getElementById("convertDonListingId").value;
  const driveId = document.getElementById("convertDonDrive").value;
  const slot = document.getElementById("convertDonSlot").value;
  const item = state.listings.find(l => l.id === listingId);
  if (!item) return;

  const drive = state.drives.find(d => d.id === driveId) || state.drives[0];
  const boothLoc = drive ? drive.boothLocation : "WMSU Student Council Booth";
  const refId = "USC-DON-" + Math.floor(1000 + Math.random() * 8999);
  item.status = "Donated";
  item.price = 0;
  item.pickupPoints = [boothLoc];
  item.donationRefId = refId;

  // Close any open offers on this listing
  (state.offers || []).forEach(o => {
    if (o.listingId === item.id && (o.status === "Pending" || o.status === "Countered")) o.status = "Declined";
  });

  state.donations.unshift({
    id: refId,
    driveId,
    donorId: getActiveUser().id,
    itemName: item.title,
    size: item.size || "Free Size",
    category: item.category,
    condition: item.condition,
    source: "Converted Listing",
    boothLocation: boothLoc,
    dropOffSlot: slot,
    note: "Converted from ReWear listing for WMSU Student Council drop-off.",
    status: "Pledged",
    turnoverNote: "",
    createdAt: new Date().toISOString().split("T")[0],
    image: item.images && item.images[0] ? item.images[0] : null
  });

  saveState();
  bootstrap.Modal.getInstance(document.getElementById("convertDonationModal")).hide();
  render();
  openDonationSlip(refId);
  showToast(`"${item.title}" donated to the Student Council. Your Drop-Off Slip is ready.`);
}

function openMarkReservedModal(listingId) {
  const item = state.listings.find(l => l.id === listingId);
  if (!item) return;
  const u = getActiveUser();
  const buyers = Object.values(state.users).filter(x => x.id !== u.id && x.verified);

  document.getElementById("markResListingId").value = listingId;
  document.getElementById("markResSummary").innerHTML = `
    <div class="d-flex align-items-center gap-3">
      <img src="${item.images[0]}" style="width:52px;height:52px;object-fit:cover;border-radius:10px;" />
      <div>
        <div class="fw-bold">${escapeHtml(item.title)}</div>
        <div class="text-muted">Size ${item.size} · ${item.condition}</div>
      </div>
    </div>
  `;
  document.getElementById("markResBuyer").innerHTML = buyers.map(b => `<option value="${b.id}">${b.name} (${b.college.match(/\(([^)]+)\)/)?.[1] || "WMSU"})</option>`).join("");
  document.getElementById("markResPrice").value = item.price;
  document.getElementById("markResPoint").innerHTML = (item.pickupPoints.length ? item.pickupPoints : REWEAR_CONFIG.wmsuHandoffPoints)
    .map(p => `<option value="${p}">${p}</option>`).join("");
  new bootstrap.Modal(document.getElementById("markReservedModal")).show();
}

function submitMarkReserved(e) {
  e.preventDefault();
  const listingId = document.getElementById("markResListingId").value;
  const buyerId = document.getElementById("markResBuyer").value;
  const price = Number(document.getElementById("markResPrice").value || 0);
  const point = document.getElementById("markResPoint").value;
  const dateStr = document.getElementById("markResDate").value.trim() || "Today";
  const timeStr = document.getElementById("markResTime").value;
  const item = state.listings.find(l => l.id === listingId);
  if (!item) return;

  const fee = Math.round(price * REWEAR_CONFIG.platformFeeRate);
  const pin = String(Math.floor(100000 + Math.random() * 900000));

  item.status = "Reserved";
  item.price = price;
  state.reservations.unshift({
    id: "res-" + Math.floor(200 + Math.random() * 799),
    listingId: item.id,
    buyerId,
    sellerId: getActiveUser().id,
    handoffPoint: point,
    handoffDate: dateStr,
    handoffTime: timeStr,
    insideFourHourWindow: true,
    paymentMethod: "Cash on Handoff",
    pin,
    agreedTerms: true,
    status: "Reserved",
    price,
    platformFee: fee,
    sellerPayout: Math.max(0, price - fee),
    createdAt: "Just now",
    receiptId: null,
    rated: false
  });

  saveState();
  bootstrap.Modal.getInstance(document.getElementById("markReservedModal")).hide();
  render();
  showToast(`"${item.title}" marked Reserved and added to Orders to Complete!`);
}

function openDeleteListingModal(listingId) {
  const item = state.listings.find(l => l.id === listingId);
  if (!item) return;
  document.getElementById("deleteListingId").value = listingId;
  document.getElementById("deleteListingName").textContent = `Remove "${item.title}" from active listings and Browse? It will remain in your Deleted history.`;
  new bootstrap.Modal(document.getElementById("deleteListingModal")).show();
}

function archiveListing(item, deletionReason, deletedAt) {
  const archivedItem = JSON.parse(JSON.stringify(item));
  archivedItem.statusAtDeletion = mapListingDisplayStatus(item.status);
  archivedItem.deletionReason = deletionReason;
  archivedItem.deletedAt = deletedAt;
  if (!Array.isArray(state.archivedListings)) state.archivedListings = [];
  state.archivedListings.unshift(archivedItem);
}

function confirmDeleteListing() {
  const listingId = document.getElementById("deleteListingId").value;
  const idx = state.listings.findIndex(l => l.id === listingId);
  if (idx >= 0) {
    const item = state.listings[idx];
    const closedAt = new Date().toLocaleString("en-PH", { dateStyle: "medium", timeStyle: "short" });
    archiveListing(item, "Deleted by seller", closedAt);
    state.reservations.forEach(reservation => {
      if (reservation.listingId === listingId && reservation.status === "Reserved") {
        reservation.status = "Cancelled";
        reservation.cancellationReason = "Listing deleted by seller";
        reservation.closedAt = closedAt;
      }
    });
    state.listings.splice(idx, 1);
    if (state.offers) state.offers = state.offers.filter(o => o.listingId !== listingId);
    if (ui.selectedNegoListingId === listingId) ui.selectedNegoListingId = null;
    ui.listingsFilter = "Deleted";
    ui.negoChatOpen = false;
    saveState();
    bootstrap.Modal.getInstance(document.getElementById("deleteListingModal")).hide();
    render();
    showToast("Listing removed from Browse and saved in Deleted history.", "info");
  }
}

/* ---------- TAB 3: ORDERS TO COMPLETE (PENDING HANDOFF QUEUE) ---------- */
function renderSellOrdersTab(u, stats) {
  return `
    <div class="row g-4 align-items-start">
      <div class="col-lg-8">
        <div class="mb-3">
          <h4 class="fw-bold mb-1" style="color:var(--rw-plum);">Orders to Complete</h4>
          <p class="small text-muted mb-0">Review reserved items, confirm campus meetups with the 6-digit handoff code, and track your earnings.</p>
        </div>

        <!-- Summary Strip -->
        <div class="rw-summary-strip rw-sell-summary-strip mb-4">
          <div class="summary-cell summary-reserved">
            <div class="summary-label"><span class="summary-indicator"></span>Awaiting handoff</div>
            <div class="summary-val">${stats.pendingOrders.length}</div>
            <div class="summary-caption">Items scheduled to meet</div>
          </div>
          <div class="summary-cell summary-completed">
            <div class="summary-label"><span class="summary-indicator"></span>You Earned</div>
            <div class="summary-val">${formatPhp(stats.completedPayouts)}</div>
            <div class="summary-caption">${stats.completedOrders.length} completed meetup${stats.completedOrders.length === 1 ? "" : "s"}</div>
          </div>
          <div class="summary-cell summary-active">
            <div class="summary-label"><span class="summary-indicator"></span>Missed meetups</div>
            <div class="summary-val ${u.strikes > 0 ? "text-danger" : ""}">${u.strikes} <span class="fs-6 fw-normal text-muted">/ ${REWEAR_CONFIG.maxNoShowStrikes}</span></div>
            <div class="summary-caption">Strikes before account pause</div>
          </div>
        </div>

        <!-- Pending Orders Queue -->
        ${stats.pendingOrders.length === 0 ? `
          <div class="rw-card p-5 text-center mb-4">
            <i class="bi bi-check2-circle fs-1" style="color:var(--rw-sage-dark);"></i>
            <h5 class="fw-bold mt-2 mb-1" style="color:var(--rw-plum);">All caught up!</h5>
            <p class="small text-muted mb-3">No pending campus handoffs right now. Accept an offer or wait for a verified WMSU buyer to reserve an item.</p>
            <button class="btn btn-sm btn-rw-primary" onclick="switchSellTab('listings')">View My Listings &amp; Offers</button>
          </div>
        ` : `
          <div class="d-flex flex-column gap-3 mb-4">
            ${stats.pendingOrders.map(res => {
              const item = state.listings.find(l => l.id === res.listingId);
              const buyer = state.users[res.buyerId] || { name: "WMSU Student" };
              if (!item) return "";
              return `
                <div class="order-queue-card">
                  <div class="d-flex flex-wrap justify-content-between align-items-start gap-2 mb-3">
                    <div class="d-flex gap-3">
                      <img src="${item.images[0]}" class="seller-listing-thumb" alt="${escapeHtml(item.title)}" />
                      <div>
                        <h5 class="fw-bold mb-1" style="color:var(--rw-ink);">${escapeHtml(item.title)}</h5>
                        <div class="small text-muted mb-1">Size ${item.size}</div>
                        <div class="small">
                          <strong style="color:var(--rw-ink);">${formatPhp(res.price)} item price</strong>
                          <span class="text-muted"> · </span>
                          <span class="text-danger fw-semibold">−${formatPhp(res.platformFee)} service fee (10%)</span>
                          <span class="text-muted"> · </span>
                          <strong style="color:var(--rw-sage-dark);">${formatPhp(res.sellerPayout)} you earn</strong>
                        </div>
                      </div>
                    </div>
                    ${res.insideFourHourWindow !== false ? `
                      <span class="rw-warning-pill"><i class="bi bi-clock-history me-1"></i>Inside the 4-hour window</span>
                    ` : `
                      <span class="rw-badge-active">Free cancel window (&gt;4h)</span>
                    `}
                  </div>

                  <div class="order-info-box mb-3">
                    <div class="row g-3 small">
                      <div class="col-sm-4">
                        <div class="text-muted" style="font-size:0.73rem;">Buyer</div>
                        <div class="fw-bold" style="color:var(--rw-ink);">${buyer.name}</div>
                        <div style="font-size:0.73rem;color:var(--rw-sage-dark);"><i class="bi bi-patch-check-fill me-1"></i>Verified WMSU student</div>
                      </div>
                      <div class="col-sm-4">
                        <div class="text-muted" style="font-size:0.73rem;">Handoff location</div>
                        <div class="fw-bold" style="color:var(--rw-ink);">${res.handoffPoint}</div>
                      </div>
                      <div class="col-sm-4">
                        <div class="text-muted" style="font-size:0.73rem;">Scheduled meetup</div>
                        <div class="fw-bold" style="color:var(--rw-ink);">${res.handoffDate} · ${res.handoffTime}</div>
                      </div>
                    </div>
                  </div>

                  <div class="d-flex flex-wrap gap-2">
                    <button type="button" class="btn btn-rw-primary btn-sm px-4 py-2" onclick="openVerifyPinModal('${res.id}')">
                      <i class="bi bi-shield-check me-1"></i>Confirm Handoff
                    </button>
                    <button type="button" class="btn btn-rw-outline btn-sm px-3 py-2" onclick="openCancelOrderModal('${res.id}')">
                      Cancel Order
                    </button>
                  </div>
                </div>
              `;
            }).join("")}
          </div>
        `}

      </div>

      <!-- Right Column: Handoff & Policy Guide -->
      <div class="col-lg-4">
        <div class="rw-card-peach p-4 mb-3">
          <span class="rw-eyebrow">SELL WITH CARE</span>
          <h4 class="fw-bold mt-2 mb-2" style="color:var(--rw-plum);">Safe campus meetups.</h4>
          <p class="small mb-0">Check the item and payment, then enter the buyer's 6-digit handoff code to create a receipt.</p>
        </div>
        <div class="rw-card-sage p-4 mb-3">
          <div class="fs-4 fw-bold" style="color:var(--rw-plum);">Meetup Rules</div>
          <h6 class="fw-bold mb-1">Cancel or Reschedule</h6>
          <p class="small mb-0">Cancel at least 4 hours before the meetup. Missing a meetup without a valid reason counts as a missed meetup; after 2, your ability to reserve items may be paused.</p>
        </div>
        <div class="rw-card p-4">
          <h6 class="fw-bold mb-2" style="color:var(--rw-plum);">How the 10% fee works</h6>
          <p class="small text-muted mb-3">Listing is free. After the buyer checks the item and confirms the handoff code, ReWear creates a receipt showing the 10% service fee.</p>
          <button class="btn btn-sm btn-rw-soft w-100" onclick="openTermsModal()">Read full Terms &amp; Agreement</button>
        </div>
      </div>
    </div>
  `;
}

function renderSellOrderHistoryTab(stats) {
  const historyFilters = [
    { key: "All", label: "All", count: stats.historyOrders.length },
    { key: "Completed", label: "Completed", count: stats.historyOrders.filter(res => res.status === "Completed").length },
    { key: "Cancelled", label: "Cancelled", count: stats.historyOrders.filter(res => res.status === "Cancelled").length },
    { key: "No-Show", label: "No-shows", count: stats.historyOrders.filter(res => res.status === "No-Show").length }
  ];
  const visibleHistory = stats.historyOrders.filter(res => ui.sellOrderHistoryFilter === "All" || res.status === ui.sellOrderHistoryFilter);

  return `
    <div class="rw-card p-4">
      <div class="d-flex flex-wrap align-items-center justify-content-between gap-2 mb-3">
        <div>
          <h4 class="fw-bold mb-0" style="color:var(--rw-plum);"><i class="bi bi-archive me-1"></i>Order History <span class="seller-listing-count">(${stats.historyOrders.length})</span></h4>
          <p class="small text-muted mb-0 mt-1">Completed, cancelled, and missed meetups stay here for reference.</p>
        </div>
        <div class="d-flex flex-wrap gap-2" role="group" aria-label="Filter order history">
          ${historyFilters.map(filter => `
            <button type="button" class="rw-filter-pill ${ui.sellOrderHistoryFilter === filter.key ? "active" : ""}" aria-pressed="${ui.sellOrderHistoryFilter === filter.key}" onclick="setSellOrderHistoryFilter('${filter.key}')">
              ${filter.label} (${filter.count})
            </button>
          `).join("")}
        </div>
      </div>
      ${visibleHistory.length ? `
        <div class="d-flex flex-column gap-2">
          ${visibleHistory.map(res => {
            const item = state.listings.find(l => l.id === res.listingId)
              || (state.archivedListings || []).find(l => l.id === res.listingId);
            const buyer = state.users[res.buyerId] || { name: "WMSU Student" };
            const statusClass = res.status === "Completed"
              ? "rw-badge-completed"
              : res.status === "No-Show"
              ? "badge bg-warning-subtle text-warning-emphasis"
              : "badge bg-secondary-subtle text-secondary";
            const historyDate = res.completedAt || res.closedAt || res.createdAt || res.handoffDate || "Date unavailable";
            const historyDetail = res.status === "Completed"
              ? `Buyer: ${escapeHtml(buyer.name)} · You earned: <strong style="color:var(--rw-sage-dark);">${formatPhp(res.sellerPayout)}</strong>`
              : `${res.status === "No-Show" ? "Buyer missed the meetup" : escapeHtml(res.cancellationReason || "Order cancelled")} · Buyer: ${escapeHtml(buyer.name)}`;
            return `
              <div class="p-3 rounded-4 d-flex flex-wrap align-items-center justify-content-between gap-2" style="background:var(--rw-cream);">
                <div class="small">
                  <div class="fw-bold">${item ? escapeHtml(item.title) : "Item"} <span class="${statusClass} ms-1">${escapeHtml(res.status)}</span></div>
                  <div class="text-muted">${historyDetail} · ${escapeHtml(historyDate)}</div>
                  <div class="text-muted">Meetup: ${escapeHtml(res.handoffPoint || "Campus location unavailable")} · ${escapeHtml(res.handoffDate || "Date unavailable")} ${escapeHtml(res.handoffTime || "")}</div>
                </div>
                ${res.status === "Completed" && res.receiptId ? `<button type="button" class="btn btn-sm btn-rw-soft" onclick="openReceiptModal('${res.receiptId}', 'seller')"><i class="bi bi-receipt me-1"></i>Digital Receipt</button>` : ""}
              </div>
            `;
          }).join("")}
        </div>
      ` : `
        <div class="py-3 text-center">
          <i class="bi bi-clock-history fs-4 text-muted"></i>
          <p class="small text-muted mb-0 mt-1">${stats.historyOrders.length ? `No ${ui.sellOrderHistoryFilter.toLowerCase()} order history yet.` : "Completed, cancelled, and missed meetups will appear here."}</p>
        </div>
      `}
    </div>
  `;
}

function openCancelOrderModal(resId) {
  const res = state.reservations.find(r => r.id === resId);
  if (!res) return;
  const item = state.listings.find(l => l.id === res.listingId);
  const buyer = state.users[res.buyerId] || { name: "WMSU Student" };

  document.getElementById("cancelOrderResId").value = resId;
  document.getElementById("cancelOrderSummary").innerHTML = `
    <div class="d-flex align-items-center gap-3">
      <img src="${item ? item.images[0] : ""}" style="width:52px;height:52px;object-fit:cover;border-radius:10px;" />
      <div>
        <div class="fw-bold">${item ? escapeHtml(item.title) : "Order"} (${formatPhp(res.price)})</div>
        <div class="text-muted">Buyer: ${buyer.name} · ${res.handoffPoint} · ${res.handoffDate} ${res.handoffTime}</div>
      </div>
    </div>
  `;
  const firstRadio = document.querySelector('input[name="cancelReason"][value="Buyer No-Show"]');
  if (firstRadio) firstRadio.checked = true;
  updateCancelStrikeNotice();
  new bootstrap.Modal(document.getElementById("cancelOrderModal")).show();
}

function updateCancelStrikeNotice() {
  const resId = document.getElementById("cancelOrderResId").value;
  const res = state.reservations.find(r => r.id === resId);
  const buyer = res ? state.users[res.buyerId] : null;
  const seller = getActiveUser();
  const reason = document.querySelector('input[name="cancelReason"]:checked')?.value || "Buyer No-Show";
  const box = document.getElementById("cancelStrikeNotice");
  if (!box) return;

  if (reason === "Buyer No-Show") {
    const nextStrikes = Math.min(2, (buyer ? buyer.strikes : 0) + 1);
    box.innerHTML = `
      <div class="fw-bold mb-1" style="color:#8A5300;"><i class="bi bi-exclamation-triangle-fill me-1"></i>2-Strike Cancellation Policy Notice</div>
      <div>Reporting that ${buyer ? buyer.name : "the buyer"} missed the meetup adds 1 missed meetup (${nextStrikes}/2) to their account. Your record stays at ${seller.strikes}/2 missed meetups.</div>
    `;
  } else {
    const insideWin = res && res.insideFourHourWindow !== false;
    const nextSellerStrikes = insideWin ? Math.min(2, seller.strikes + 1) : seller.strikes;
    box.innerHTML = `
      <div class="fw-bold mb-1" style="color:#9B3B2E;"><i class="bi bi-exclamation-triangle-fill me-1"></i>2-Strike Cancellation Policy Notice</div>
      <div>${insideWin
        ? `Because this meetup is <strong>less than 4 hours away</strong>, cancelling adds <strong>1 missed meetup</strong> to your account (${nextSellerStrikes}/2). After 2 missed meetups, you may not reserve or sell items for a while.`
        : `This meetup is more than 4 hours away, so cancelling will not count as a missed meetup.`
      }</div>
    `;
  }
}

function submitSellerCancelOrder(e) {
  e.preventDefault();
  const resId = document.getElementById("cancelOrderResId").value;
  const reason = document.querySelector('input[name="cancelReason"]:checked')?.value || "Buyer No-Show";
  const res = state.reservations.find(r => r.id === resId);
  if (!res) return;

  const item = state.listings.find(l => l.id === res.listingId);
  const buyer = state.users[res.buyerId];
  const seller = state.users[res.sellerId];
  res.closedAt = new Date().toLocaleString("en-PH", { dateStyle: "medium", timeStyle: "short" });

  if (reason === "Buyer No-Show") {
    res.status = "No-Show";
    res.cancellationReason = "Buyer No-Show";
    if (buyer) {
      buyer.strikes = Math.min(REWEAR_CONFIG.maxNoShowStrikes, buyer.strikes + 1);
      buyer.handoffRate = Math.max(50, buyer.handoffRate - 12);
    }
    state.moderationReports.unshift({
      id: "rep-" + Math.floor(10 + Math.random() * 90),
      type: "Buyer No-Show",
      targetTitle: `${buyer ? buyer.name : "Buyer"} (${item ? item.title : "Item"})`,
      targetId: res.id,
      reportedBy: seller ? seller.name : "Seller",
      reason: `Buyer missed the meetup at ${res.handoffPoint}. Missed meetup ${buyer ? buyer.strikes : 1} recorded.`,
      status: "Missed Meetup Recorded",
      createdAt: "Just now"
    });
  } else {
    res.status = "Cancelled";
    res.cancellationReason = reason === "Seller Conflict" ? "Seller cancelled the order" : reason;
    if (res.insideFourHourWindow !== false && seller) {
      seller.strikes = Math.min(REWEAR_CONFIG.maxNoShowStrikes, seller.strikes + 1);
      seller.handoffRate = Math.max(50, seller.handoffRate - 10);
      state.moderationReports.unshift({
        id: "rep-" + Math.floor(10 + Math.random() * 90),
        type: "Late Seller Cancellation",
        targetTitle: `${seller.name} (${item ? item.title : "Item"})`,
        targetId: res.id,
        reportedBy: "System (4-Hr Rule)",
        reason: `Seller cancelled within 4 hours of the meetup. Missed meetup ${seller.strikes} recorded.`,
        status: "Missed Meetup Recorded",
        createdAt: "Just now"
      });
    }
  }

  // Automatically return item to Active (Available) on Browse and My Listings
  if (item) item.status = "Available";

  saveState();
  bootstrap.Modal.getInstance(document.getElementById("cancelOrderModal")).hide();
  render();
  showToast(`Order cancelled (${reason}). "${item ? item.title : "Item"}" is now Active again on Browse & My Listings.`, "warning");
}

/* =========================================================
   05 — DONATE CLOTHES (WMSU Student Council Coordinated)
   ========================================================= */
function renderDonate() {
  const openDrives = state.drives.filter(d => d.status === "Open");
  const activeUser = getActiveUser();
  const myDonations = activeUser ? state.donations.filter(d => d.donorId === activeUser.id) : [];
  const donationVisual = makeGarmentSvg("jacket", "#CFD9C6", "#F7F3EB", "#9EB190", "DONATION");
  return `
    <section class="container pt-4 rw-donate-page">
      <div class="donate-banner">
        <div class="donate-banner-content">
          <div>
            <span class="rw-eyebrow">PASS IT FORWARD · WMSU STUDENT COUNCIL DRIVES</span>
            <h1 class="fw-bold mt-1 mb-2">A little kindness goes a long way.</h1>
            <p class="mb-0">
              Donate clean, wearable clothes at active WMSU Student Council booths. The Council handles any community or emergency distribution.
            </p>
          </div>
          <img src="${donationVisual}" class="donate-banner-image" alt="Clothing donation illustration" />
        </div>
      </div>
    </section>

    <section class="container pb-5 rw-donate-content">
      <div class="rw-sell-page-tabs mb-3">
        <div class="rw-segmented-toggle" role="tablist" aria-label="Donation page sections">
          <button type="button" class="rw-seg-btn ${ui.donateTab === "create" ? "active" : ""}" onclick="switchDonateTab('create')">
            <i class="bi bi-plus-lg me-1"></i>Make a Donation
          </button>
          <button type="button" class="rw-seg-btn ${ui.donateTab === "history" ? "active" : ""}" onclick="switchDonateTab('history')">
            My Donation History (${myDonations.length})
          </button>
        </div>
      </div>
      ${ui.donateTab === "create" ? `
      <div class="row g-4">
        <div class="col-lg-8">
          <form class="rw-card p-4 p-lg-5 rw-sell-paginated" id="donationForm" data-donate-step="0" onsubmit="submitDonation(event)">
            <h3 class="fw-bold mb-1" style="color:var(--rw-plum);">List an item to donate</h3>
            <p class="small text-muted mb-4">No price—just drop off at the designated campus booth and receive a Student Council Drop-Off Slip.</p>

            <div class="rw-sell-stepper" aria-label="Donation steps">
              <div class="rw-sell-stepper-track" role="progressbar" aria-label="Donation form progress" aria-valuemin="1" aria-valuemax="3" aria-valuenow="1">
                <div class="rw-sell-stepper-fill" id="donationStepperFill"></div>
              </div>
              <div class="rw-sell-stepper-tabs" role="group" aria-label="Navigate donation steps">
                ${["Drop-off details", "Item details", "Confirm & submit"].map((label, index) => `
                  <button type="button" class="rw-sell-step-tab ${index === 0 ? "is-active" : ""}" data-donate-step="${index}" aria-controls="donationStepSection-${index}" ${index === 0 ? 'aria-current="step"' : ""} onclick="goToDonateStep(${index})">
                    <span class="rw-sell-step-num">${index + 1}</span>
                    <span class="rw-sell-step-label">${label}</span>
                  </button>
                `).join("")}
              </div>
            </div>

            <section class="rw-sell-form-section is-active-step" id="donationStepSection-0" data-step-label="Drop-off details" aria-labelledby="donationStepTitle-0">
            <h6 class="rw-donate-section-title" id="donationStepTitle-0" tabindex="-1"><span>01</span>Drop-off details</h6>
            <div class="mb-3">
              <label class="rw-form-label" for="donDrive">Choose a Drop-Off Booth *</label>
              <select class="form-select rw-select" id="donDrive" required>
                ${openDrives.map(d => `<option value="${d.id}">${d.title} (${d.boothLocation})</option>`).join("")}
              </select>
            </div>

            <div class="mb-3">
              <label class="rw-form-label" for="donSlot">Campus Booth Drop-Off Slot *</label>
              <select class="form-select rw-select" id="donSlot" required>
                <option value="Tomorrow · 9:00 AM – 12:00 PM">Tomorrow · 9:00 AM – 12:00 PM</option>
                <option value="Tomorrow · 1:00 PM – 4:30 PM">Tomorrow · 1:00 PM – 4:30 PM</option>
                <option value="This Friday · 9:00 AM – 12:00 PM">This Friday · 9:00 AM – 12:00 PM</option>
                <option value="This Friday · 1:00 PM – 4:00 PM">This Friday · 1:00 PM – 4:00 PM</option>
              </select>
            </div>
            </section>

            <section class="rw-sell-form-section" id="donationStepSection-1" data-step-label="Item details" aria-labelledby="donationStepTitle-1" hidden>
            <h6 class="rw-donate-section-title" id="donationStepTitle-1" tabindex="-1"><span>02</span>Item details</h6>
            <div class="mb-3">
              <label class="rw-form-label" for="donName">Item Name *</label>
              <input type="text" class="form-control rw-input" id="donName" placeholder="e.g., Gently worn denim jacket" required />
            </div>
            <div class="row g-3 mb-3">
              <div class="col-md-4">
                <label class="rw-form-label" for="donCategory">Category *</label>
                <select class="form-select rw-select" id="donCategory" required>
                  <option value="Tops & shirts">Tops &amp; shirts</option>
                  <option value="Pants & skirts">Pants &amp; skirts</option>
                  <option value="Outerwear">Outerwear</option>
                  <option value="Dresses">Dresses</option>
                  <option value="Accessories">Accessories</option>
                </select>
              </div>
              <div class="col-md-4">
                <label class="rw-form-label" for="donSize">Size *</label>
                <select class="form-select rw-select" id="donSize" required>
                  <option value="XS">XS</option>
                  <option value="S">S</option>
                  <option value="M" selected>M</option>
                  <option value="L">L</option>
                  <option value="XL">XL</option>
                  <option value="28">28</option>
                  <option value="Free Size">Free Size</option>
                </select>
              </div>
              <div class="col-md-4">
                <label class="rw-form-label" for="donCondition">Condition *</label>
                <select class="form-select rw-select" id="donCondition" required>
                  <option value="Like new">Like new</option>
                  <option value="Very good" selected>Very good</option>
                  <option value="Good">Good</option>
                </select>
              </div>
            </div>

            <div class="mb-3">
              <label class="rw-form-label" for="donNote">Note for Student Council Officers (Optional)</label>
              <input type="text" class="form-control rw-input" id="donNote" placeholder="e.g., Freshly washed, packed in a clean paper bag" />
            </div>

            <div class="mb-3">
              <label class="rw-form-label" for="donPhotoInput">Upload Photos (Optional)</label>
              <div class="upload-box" onclick="document.getElementById('donPhotoInput').click()">
                <div id="donPhotoPreview" class="small text-muted">
                  <i class="bi bi-cloud-upload me-1"></i>Click to attach a photo (JPG/PNG)
                </div>
                <input type="file" id="donPhotoInput" class="d-none" accept="image/*" onchange="handleDonatePhotoUpload(event)" />
              </div>
            </div>
            </section>

            <section class="rw-sell-form-section rw-sell-review-section" id="donationStepSection-2" data-step-label="Confirm &amp; submit" aria-labelledby="donationStepTitle-2" hidden>
            <h6 class="rw-donate-section-title" id="donationStepTitle-2" tabindex="-1"><span>03</span>Confirm &amp; submit</h6>
            <div class="form-check p-3 rounded-3 mb-3 donate-confirm-box">
              <input class="form-check-input" type="checkbox" id="donHygiene" required />
              <label class="form-check-label small" for="donHygiene">
                I confirm this item is <strong>freshly washed, hygienic, and wearable</strong> (no tears/stains) and ready for drop-off at the WMSU Student Council booth.
              </label>
            </div>
            </section>
            <div class="rw-sell-pagination" aria-label="Donation form pagination">
              <div class="rw-sell-page-status" id="donationStepStatus" aria-live="polite">Step 1 of 3 · Drop-off details</div>
              <div class="rw-sell-page-dots" role="group" aria-label="Go to donation step">
                ${["Drop-off details", "Item details", "Confirm & submit"].map((label, index) => `
                  <button type="button" class="rw-sell-page-dot ${index === 0 ? "is-active" : ""}" data-donate-step="${index}" aria-label="Step ${index + 1}: ${label}" ${index === 0 ? 'aria-current="step"' : ""} onclick="goToDonateStep(${index})">${index + 1}</button>
                `).join("")}
              </div>
              <div class="d-flex flex-wrap align-items-center gap-2">
                <button type="button" class="btn btn-rw-outline rw-sell-pagination-btn" id="donationStepPrevious" onclick="goToDonateStep(Number(document.getElementById('donationForm').dataset.donateStep) - 1)" hidden>
                  <i class="bi bi-arrow-left"></i>Previous
                </button>
                <button type="button" class="btn btn-rw-primary rw-sell-pagination-btn" id="donationStepNext" onclick="goToDonateStep(Number(document.getElementById('donationForm').dataset.donateStep) + 1)">
                  Next<i class="bi bi-arrow-right"></i>
                </button>
                <div id="donationFinalActions" class="d-flex flex-wrap align-items-center gap-2 rw-sell-submit-hidden">
                  <button type="submit" class="btn btn-rw-primary px-4">
                    <i class="bi bi-box2-heart me-1"></i>Submit Donation &amp; Get Drop-Off Slip
                  </button>
                </div>
              </div>
            </div>
          </form>
        </div>

        <div class="col-lg-4">
          <div class="rw-card p-4 mb-3 donate-booths-card">
            <h6 class="fw-bold mb-1" style="color:var(--rw-plum);">Active Campus Booths</h6>
            <p class="small text-muted mb-3">Current locations and hours for campus drop-offs.</p>
            ${openDrives.map(d => `
              <div class="donate-booth-item small">
                <div class="fw-bold">${d.title}</div>
                <div class="text-muted"><i class="bi bi-geo-alt me-1"></i>${d.boothLocation}</div>
                <div class="text-muted"><i class="bi bi-clock me-1"></i>${d.schedule}</div>
              </div>
            `).join("")}
          </div>
          <div class="rw-card-sage p-4 donate-story-card">
            <h4 class="fw-bold mb-2" style="color:var(--rw-plum);">Good clothes deserve another chapter.</h4>
            <p class="small mb-0">The WMSU Student Council inspects and logs your drop-off on campus, then handles any external community or relief coordination internally.</p>
          </div>
        </div>
      </div>
      ` : myDonations.length ? renderMyDonationsTab(myDonations) : `
        <div class="rw-card p-5 text-center">
          <i class="bi bi-box2-heart fs-2 text-muted"></i>
          <h5 class="fw-bold mt-2 mb-1" style="color:var(--rw-plum);">No donation history yet</h5>
          <p class="small text-muted mb-3">Your Student Council drop-off pledges will appear here.</p>
          <button type="button" class="btn btn-rw-primary" onclick="switchDonateTab('create')">Make a Donation</button>
        </div>
      `}
    </section>
  `;
}

function handleDonatePhotoUpload(e) {
  const file = e.target.files[0];
  if (!file) return;
  const reader = new FileReader();
  reader.onload = ev => {
    ui.uploadedDonateImage = ev.target.result;
    document.getElementById("donPhotoPreview").innerHTML = `<img src="${ev.target.result}" style="max-height:110px;border-radius:10px;" />`;
  };
  reader.readAsDataURL(file);
}

function submitDonation(e) {
  e.preventDefault();
  if (!requireVerifiedStudent()) return;
  const driveId = document.getElementById("donDrive").value;
  const drive = state.drives.find(d => d.id === driveId) || state.drives[0];
  const cat = document.getElementById("donCategory").value;
  const size = document.getElementById("donSize")?.value || "M";
  const svgMap = { "Tops & shirts": "shirt", "Dresses": "dress", "Pants & skirts": "pants", "Outerwear": "jacket", "Accessories": "tote" };
  const img = ui.uploadedDonateImage || makeGarmentSvg(svgMap[cat] || "shirt", "#E8F0E5", "#FAF7F2", "#9EB190", `SIZE ${size}`);
  const refId = "USC-DON-" + Math.floor(1000 + Math.random() * 8999);
  const don = {
    id: refId,
    driveId,
    donorId: getActiveUser().id,
    itemName: document.getElementById("donName").value.trim(),
    size,
    category: cat,
    condition: document.getElementById("donCondition").value,
    source: "Direct Pledge",
    boothLocation: drive ? drive.boothLocation : "WMSU Student Council Booth",
    dropOffSlot: document.getElementById("donSlot").value,
    note: document.getElementById("donNote").value.trim() || "Freshly washed and ready for drop-off.",
    status: "Pledged",
    turnoverNote: "",
    createdAt: new Date().toISOString().split("T")[0],
    image: img
  };
  state.donations.unshift(don);
  ui.uploadedDonateImage = null;
  ui.donateTab = "history";
  ui.accountPageState.donations = 1;
  saveState();
  render();
  openDonationSlip(refId);
  showToast("Donation request sent! Show your Drop-Off Slip at the Student Council booth.");
}

function openDonationSlip(donId) {
  const don = state.donations.find(d => d.id === donId);
  const drive = state.drives.find(dr => dr.id === don.driveId) || state.drives[0];
  document.getElementById("donationSlipBody").innerHTML = `
    <span class="badge-verified mb-2 d-inline-block">${drive.organizer}</span>
    <h5 class="fw-bold mb-1">${don.itemName}</h5>
    <div class="small text-muted mb-3">${don.category} · ${don.condition}</div>
    <div class="qr-box mb-3">${makeQrSvg(don.id)}</div>
    <div class="small text-muted mb-1">DROP-OFF REFERENCE CODE</div>
    <div class="pin-display mb-3" style="font-size:1.25rem;letter-spacing:0.12em;">${don.id}</div>
    <div class="text-start p-3 rounded-4 small mb-3" style="background:var(--rw-cream);">
      <div><strong>Drive:</strong> ${drive.title}</div>
      <div><strong>Booth:</strong> ${drive.boothLocation}</div>
      <div><strong>Drop-Off Slot:</strong> ${don.dropOffSlot}</div>
      <div><strong>Status:</strong> ${don.status}</div>
    </div>
    <button class="btn btn-rw-primary w-100" data-bs-dismiss="modal" onclick="switchDonateTab('history')">View in My Donation History</button>
  `;
  new bootstrap.Modal(document.getElementById("donationSlipModal")).show();
}

/* =========================================================
   06 — MY ACCOUNT DASHBOARD (Student: Buyer View + Seller View Sync)
   ========================================================= */
function renderAccount() {
  if (state.currentRole === "guest") {
    return redirectGuestToVerification();
  }
  const u = getActiveUser();
  if (!u) return redirectGuestToVerification();

  const stats = getSellerStats(u.id);
  const myListings = stats.myListings;
  const myReservations = state.reservations.filter(r => r.buyerId === u.id);
  const incomingReservations = stats.incomingRes;
  const myDonations = state.donations.filter(d => d.donorId === u.id);
  const myReceipts = state.receipts.filter(rc => rc.buyerName === u.name || rc.sellerName === u.name);
  const savedItems = state.listings.filter(l => u.wishlist.includes(l.id));
  const myMsgs = state.messages.filter(m => m.fromId === u.id || m.toId === u.id);
  const scheduleCount = countScheduleBlocks(ensureUserSchedule(u));

  const totalEarned = stats.completedPayouts;
  const itemsRehomed = myListings.filter(l => l.status === "Sold" || l.status === "Donated").length + myDonations.length;

  const navItems = [
    {
      key: "reservations",
      label: "Purchases",
      count: myReservations.length,
      title: "My purchases",
      subtitle: "Track campus meetups, view handoff codes, and manage your reservations."
    },
    {
      key: "schedule",
      label: "Meetup schedule",
      count: scheduleCount,
      title: "Campus meetup schedule",
      subtitle: "Set your weekly free times so buyers can find a meetup time."
    },
    {
      key: "listings",
      label: "Listings",
      count: myListings.length,
      title: "My listings",
      subtitle: "Review your pre-loved pieces, pending buyer offers, and active campus reservations."
    },
    {
      key: "donations",
      label: "Donations",
      count: myDonations.length,
      title: "My donations",
      subtitle: "Track your donated clothes and drop-off slips for Student Council booths."
    },
    {
      key: "receipts",
      label: "Receipts",
      count: myReceipts.length,
      title: "Digital receipts",
      subtitle: "View and print receipts from completed WMSU campus meetups."
    },
    {
      key: "messages",
      label: "Messages",
      count: myMsgs.length,
      title: "Messages",
      subtitle: "Continue price, handoff spot, and meetup time conversations with verified WMSU peers."
    },
    {
      key: "saved",
      label: "Saved items",
      count: savedItems.length,
      title: "Saved items",
      subtitle: "Find the pieces you've saved and check whether they're still available."
    }
  ];

  const activeSection = navItems.find(item => item.key === ui.accountTab) || navItems[0];

  return `
    <section class="container py-4">
      <div class="rw-account-layout ${ui.mobileAccountSubViewOpen ? "is-mobile-subview" : ""}">
        <!-- Left Sidebar (Desktop > 768px) / Initial Account Profile Overview Card (Mobile <= 768px) -->
        <aside class="rw-account-sidebar">
          <div class="rw-card rw-account-sidebar-card rw-sticky-sidebar">
            <div class="rw-account-sidebar-head">
              <div class="rw-account-sidebar-title">My account</div>
            </div>

            <!-- Phone-Mode Integrated Student Profile & Stats -->
            <div class="rw-account-mobile-profile">
              <div class="rw-account-mobile-identity">
                <div class="rw-avatar rw-account-mobile-avatar">${u.initials}</div>
                <div class="min-w-0">
                  <div class="rw-account-mobile-name">${u.name}</div>
                  <div class="rw-account-mobile-verified">Verified WMSU (${u.studentId})</div>
                </div>
              </div>
              <div class="rw-account-mobile-college">${u.college} · ${u.email}</div>
              <div class="rw-account-mobile-trust">
                <span class="rw-account-mobile-star">★</span> ${u.rating} · ${u.handoffRate}% successful meetups · Missed meetups: ${u.strikes} / ${REWEAR_CONFIG.maxNoShowStrikes}
              </div>

              <div class="rw-account-mobile-stats">
                <div class="rw-account-stat-tile">
                  <div class="rw-account-stat-val">${formatPhp(totalEarned)}</div>
                  <div class="rw-account-stat-lbl">Net Earned</div>
                </div>
                <div class="rw-account-stat-tile">
                  <div class="rw-account-stat-val">${itemsRehomed}</div>
                  <div class="rw-account-stat-lbl">Completed Handoffs</div>
                </div>
                <div class="rw-account-stat-tile">
                  <div class="rw-account-stat-val">${myReceipts.length}</div>
                  <div class="rw-account-stat-lbl">Receipts</div>
                </div>
              </div>
            </div>

            <nav class="rw-account-nav" id="accountTabs" aria-label="My account sections">
              ${navItems.map(tab => `
                <button
                  type="button"
                  class="rw-account-nav-btn ${ui.accountTab === tab.key ? "active" : ""}"
                  onclick="openAccountSection('${tab.key}')"
                >
                  <span>${tab.label}</span>
                  <span class="rw-account-nav-count">${tab.count}</span>
                </button>
              `).join("")}
            </nav>

            <div class="rw-account-sidebar-footer">
              <button type="button" class="btn rw-account-seller-btn w-100" onclick="navigate('sell', 'listings')">
                Seller Dashboard (${myListings.length})
              </button>
            </div>
          </div>
        </aside>

        <!-- Right Main Workspace (Desktop > 768px, or Drilled-Down Sub-View on Mobile <= 768px) -->
        <div class="rw-account-main" id="accountSectionTop">
          <!-- Mobile Sub-View Top Back Bar (<= 768px) -->
          <div class="rw-account-mobile-subhead mb-3">
            <div class="rw-account-mobile-topbar">
              <button type="button" class="btn btn-rw-outline btn-sm rw-account-back-btn" onclick="backToAccountOverview()">
                ← Back to My Account
              </button>
              <h1 class="rw-account-mobile-title mb-0">${activeSection.label} (${activeSection.count})</h1>
            </div>
            <p class="text-muted small mb-0 mt-2">${activeSection.subtitle}</p>
          </div>

          <!-- Desktop Section Header (> 768px) -->
          <div class="rw-account-header rw-account-desktop-only mb-3">
            <h1 class="rw-account-heading mb-1">${activeSection.title}</h1>
            <p class="text-muted mb-0 rw-account-subtitle">${activeSection.subtitle}</p>
          </div>

          <!-- Desktop Compact Student Profile Strip (> 768px) -->
          <div class="rw-card rw-account-profile-card rw-account-desktop-only mb-4">
            <div class="rw-account-profile-info">
              <div class="rw-avatar rw-avatar-lg">${u.initials}</div>
              <div class="min-w-0">
                <div class="d-flex flex-wrap align-items-center gap-2">
                  <h4 class="fw-bold mb-0 rw-account-user-name">${u.name}</h4>
                  <span class="badge-verified"><i class="bi bi-check2 me-1"></i>Verified WMSU (${u.studentId})</span>
                </div>
                <div class="rw-account-user-meta">${u.college} · ${u.email}</div>
                <div class="rw-account-user-trust">
                  <span class="fw-bold" style="color:#C8890D;">★ ${u.rating}</span> ·
                  <span class="fw-semibold" style="color:var(--rw-sage-dark);">${u.handoffRate}% successful meetups</span> ·
                  <span class="${u.strikes > 0 ? "text-danger fw-bold" : "text-muted"}">Missed meetups: ${u.strikes} / ${REWEAR_CONFIG.maxNoShowStrikes}</span>
                </div>
              </div>
            </div>

            <div class="rw-account-stats-grid">
              <div class="rw-account-stat-tile">
                <div class="rw-account-stat-val">${formatPhp(totalEarned)}</div>
                <div class="rw-account-stat-lbl">Net Earned</div>
              </div>
              <div class="rw-account-stat-tile">
                <div class="rw-account-stat-val">${itemsRehomed}</div>
                <div class="rw-account-stat-lbl">Completed Handoffs</div>
              </div>
              <div class="rw-account-stat-tile">
                <div class="rw-account-stat-val">${myReceipts.length}</div>
                <div class="rw-account-stat-lbl">Receipts</div>
              </div>
            </div>
          </div>

          <!-- Active Section Content -->
          <div class="rw-account-content">
            ${ui.accountTab === "reservations" ? renderMyReservationsTab(myReservations) : ""}
            ${ui.accountTab === "schedule" ? renderMyScheduleTab(u) : ""}
            ${ui.accountTab === "listings" ? renderMyListingsTab(myListings, incomingReservations) : ""}
            ${ui.accountTab === "donations" ? renderMyDonationsTab(myDonations) : ""}
            ${ui.accountTab === "receipts" ? renderReceiptsTab(myReceipts) : ""}
            ${ui.accountTab === "messages" ? renderMessagesTab(myMsgs) : ""}
            ${ui.accountTab === "saved" ? renderSavedTab(savedItems) : ""}
          </div>
        </div>
      </div>
    </section>
  `;
}

function renderMyScheduleTab(u) {
  const sched = ensureUserSchedule(u);
  const totalBlocks = countScheduleBlocks(sched);
  const page = getAccountPage(REWEAR_CONFIG.campusDays, "schedule");

  return `
    <div class="rw-card account-schedule-card">
      <div class="account-schedule-toolbar">
        <h5>Configure Free Time Slots (Mon–Sat)</h5>
        <div class="account-schedule-toolbar-actions">
          <button type="button" class="btn btn-rw-outline account-schedule-apply" onclick="syncScheduleToMyActiveListings()">Apply to All Active Listings</button>
          <button type="button" class="btn btn-rw-primary account-schedule-save" onclick="saveAccountScheduleChanges()"><i class="bi bi-check2 me-1"></i>Save Changes</button>
        </div>
      </div>

      <div class="account-schedule-planner-label">
        <span class="rw-eyebrow">WEEKLY SCHEDULE PLANNER</span>
        <span>${totalBlocks} selected slot${totalBlocks === 1 ? "" : "s"} · Set times per day</span>
      </div>

      <div class="account-schedule-scroll">
        <div class="account-schedule-planner">
          <div class="account-schedule-grid account-schedule-grid-head">
            <span></span>
            ${REWEAR_CONFIG.campusSchedulePresets.map(preset => {
              const shortName = preset.replace(/\s*\([^)]+\)/, "").replace(/^Morning Break$/, "Morning").replace(/^Afternoon Vacant$/, "Afternoon");
              return `<span>${escapeHtml(shortName)}</span>`;
            }).join("")}
          </div>

        ${page.items.map(day => {
          const daySlots = sched[day] || [];
          const customSlots = daySlots.filter(s => !REWEAR_CONFIG.campusSchedulePresets.includes(s));
          const isAddingCustom = ui.customSchedDayOpen === day;
          const editor = ui.accountScheduleTimeEditor && ui.accountScheduleTimeEditor.day === day
            ? ui.accountScheduleTimeEditor
            : null;
          const editorTimes = editor ? getScheduleTimeInputValues(editor.slot) : { start: "", end: "" };
          const presetSlots = REWEAR_CONFIG.campusSchedulePresets.map(preset => {
            const exactSlot = daySlots.includes(preset) ? preset : null;
            const matchingCustomSlot = customSlots.find(slot => getScheduleSlotName(slot) === getScheduleSlotName(preset));
            const activeSlot = exactSlot || matchingCustomSlot;
            return { preset, activeSlot, isCustomOverride: !exactSlot && Boolean(matchingCustomSlot) };
          });
          const customOverrides = new Set(presetSlots.filter(slot => slot.isCustomOverride).map(slot => slot.activeSlot));
          const visibleCustomSlots = customSlots.filter(slot => !customOverrides.has(slot));

          return `
            <div class="account-schedule-grid account-schedule-day-row">
              <span class="account-schedule-day">${day}</span>
              ${presetSlots.map(({ preset, activeSlot }) => {
                const displayedSlot = activeSlot || preset;
                const active = Boolean(activeSlot);
                return `
                  <div class="account-schedule-preset-cell">
                    <button type="button" class="account-schedule-slot ${active ? "active" : ""}"
                      aria-pressed="${active}" onclick="toggleAccountScheduleBlock('${day}', '${escapeHtml(displayedSlot)}')">
                      <span class="account-schedule-checkbox" aria-hidden="true">${active ? '<i class="bi bi-check2"></i>' : ""}</span>
                      <span>${escapeHtml(displayedSlot)}</span>
                    </button>
                    <button type="button" class="account-schedule-edit-time" title="Customize this time for ${REWEAR_CONFIG.campusDayLabels[day]}"
                      aria-label="Customize ${escapeHtml(preset)} for ${REWEAR_CONFIG.campusDayLabels[day]}"
                      onclick="openAccountScheduleTimeEditor('${day}', '${escapeHtml(displayedSlot)}')">
                      <i class="bi bi-pencil" aria-hidden="true"></i>
                    </button>
                  </div>
                `;
              }).join("")}

              <div class="account-schedule-custom-row">
                <span class="account-schedule-custom-label">Custom times</span>
                <div class="account-schedule-custom-list">
                ${visibleCustomSlots.map(slot => `
                  <div class="account-schedule-custom-time">
                    <span>${escapeHtml(slot)}</span>
                    <div class="account-schedule-custom-actions">
                      <button type="button" class="account-schedule-edit-time" title="Edit time"
                        onclick="openAccountScheduleTimeEditor('${day}', '${escapeHtml(slot)}')" aria-label="Edit ${escapeHtml(slot)}">
                        <i class="bi bi-pencil" aria-hidden="true"></i>
                      </button>
                      <button type="button" onclick="removeAccountCustomTime('${day}', '${escapeHtml(slot)}')" aria-label="Remove ${escapeHtml(slot)}">×</button>
                    </div>
                  </div>
                `).join("")}
                <button type="button" class="account-schedule-add" onclick="openAccountCustomTime('${day}')">+ Add Time</button>
                </div>
              </div>

              ${isAddingCustom || editor ? `
                <div class="account-schedule-custom-form">
                  <span>${editor ? `Edit ${escapeHtml(getScheduleSlotName(editor.slot))}` : `Add ${REWEAR_CONFIG.campusDayLabels[day]} time`}:</span>
                  <input type="time" class="form-control rw-input form-control-sm" id="accountScheduleStart-${day}" value="${editorTimes.start}" aria-label="Start time" />
                  <span>to</span>
                  <input type="time" class="form-control rw-input form-control-sm" id="accountScheduleEnd-${day}" value="${editorTimes.end}" aria-label="End time" />
                  <button type="button" class="btn btn-sm btn-rw-primary" onclick="${editor ? `saveAccountScheduleTime('${day}')` : `addAccountCustomTime('${day}')`}">Save Time</button>
                  <button type="button" class="btn btn-sm btn-rw-outline" onclick="openAccountCustomTime(null)">Cancel</button>
                </div>
              ` : ""}
            </div>
          `;
        }).join("")}
        </div>
      </div>
      ${renderAccountPagination("schedule", REWEAR_CONFIG.campusDays.length, page)}
    </div>
  `;
}

function getAccountPage(items, tabName) {
  const totalPages = Math.max(1, Math.ceil(items.length / 10));
  const currentPage = Math.min(Math.max(1, ui.accountPageState[tabName] || 1), totalPages);
  const startIndex = (currentPage - 1) * 10;
  ui.accountPageState[tabName] = currentPage;
  return {
    items: items.slice(startIndex, startIndex + 10),
    currentPage,
    totalPages,
    startIndex
  };
}

function renderAccountPagination(tabName, totalCount, page) {
  if (totalCount <= 10) return "";
  const firstItem = page.startIndex + 1;
  const lastItem = Math.min(page.startIndex + 10, totalCount);
  const pageButtons = Array.from({ length: page.totalPages }, (_, index) => {
    const pageNumber = index + 1;
    const isActive = pageNumber === page.currentPage;
    return `
      <button type="button" class="account-page-button ${isActive ? "active" : ""}" ${isActive ? 'aria-current="page"' : ""}
        onclick="changeAccountPage('${tabName}', ${pageNumber})">${pageNumber}</button>
    `;
  }).join("");

  return `
    <nav class="account-pagination" aria-label="${tabName} pagination">
      <div class="account-pagination-info">Showing ${firstItem}–${lastItem} of ${totalCount} items</div>
      <div class="d-flex flex-wrap justify-content-center align-items-center gap-2">
        <button type="button" class="account-page-button" onclick="changeAccountPage('${tabName}', ${page.currentPage - 1})" ${page.currentPage === 1 ? "disabled" : ""}>← Prev</button>
        ${pageButtons}
        <button type="button" class="account-page-button" onclick="changeAccountPage('${tabName}', ${page.currentPage + 1})" ${page.currentPage === page.totalPages ? "disabled" : ""}>Next →</button>
      </div>
    </nav>
  `;
}

function openAccountSection(tabKey) {
  ui.accountTab = tabKey;
  ui.mobileAccountSubViewOpen = true;
  render();
  if (typeof window !== "undefined" && window.innerWidth <= 768) {
    window.scrollTo({ top: 0, behavior: "smooth" });
  }
}

function backToAccountOverview() {
  ui.mobileAccountSubViewOpen = false;
  render();
  if (typeof window !== "undefined") {
    window.scrollTo({ top: 0, behavior: "smooth" });
  }
}

function changeAccountPage(tabName, pageNumber) {
  ui.accountPageState[tabName] = pageNumber;
  render();
  if (typeof window !== "undefined" && window.innerWidth <= 768) {
    window.scrollTo({ top: 0, behavior: "smooth" });
  } else {
    (document.getElementById("accountSectionTop") || document.getElementById("accountTabs"))?.scrollIntoView({ behavior: "smooth", block: "start" });
  }
}

function toggleAccountScheduleBlock(day, preset) {
  const u = getActiveUser();
  if (!u) return;
  const sched = ensureUserSchedule(u);
  const arr = sched[day] || [];
  const idx = arr.indexOf(preset);
  if (idx >= 0) arr.splice(idx, 1);
  else arr.push(preset);
  sched[day] = arr;
  ui.customSchedDayOpen = null;
  ui.accountScheduleTimeEditor = null;
  ui.listingScheduleDraft = null;
  saveState();
  render();
}

function openAccountCustomTime(day) {
  ui.customSchedDayOpen = ui.customSchedDayOpen === day ? null : day;
  ui.accountScheduleTimeEditor = null;
  render();
  if (ui.customSchedDayOpen) {
    setTimeout(() => document.getElementById(`accountScheduleStart-${day}`)?.focus(), 30);
  }
}

function openAccountScheduleTimeEditor(day, slot) {
  const times = getScheduleTimeInputValues(slot);
  ui.customSchedDayOpen = null;
  ui.accountScheduleTimeEditor = { day, slot, ...times };
  render();
  setTimeout(() => document.getElementById(`accountScheduleStart-${day}`)?.focus(), 30);
}

function addAccountCustomTime(day) {
  const u = getActiveUser();
  if (!u) return;
  const range = getScheduleRangeFromInputs(day);
  if (!range) return;
  const sched = ensureUserSchedule(u);
  const label = `Vacant (${range})`;
  if (!sched[day].includes(label)) sched[day].push(label);
  ui.customSchedDayOpen = null;
  ui.accountScheduleTimeEditor = null;
  ui.listingScheduleDraft = null;
  saveState();
  render();
  showToast(`Saved custom ${day} handoff window to your profile!`);
}

function saveAccountScheduleTime(day) {
  const u = getActiveUser();
  const editor = ui.accountScheduleTimeEditor;
  if (!u || !editor || editor.day !== day) return;
  const range = getScheduleRangeFromInputs(day);
  if (!range) return;

  const sched = ensureUserSchedule(u);
  const updatedSlot = `${getScheduleSlotName(editor.slot)} (${range})`;
  const slotIndex = sched[day].indexOf(editor.slot);
  if (slotIndex >= 0) sched[day][slotIndex] = updatedSlot;
  else sched[day].push(updatedSlot);
  sched[day] = Array.from(new Set(sched[day]));

  ui.accountScheduleTimeEditor = null;
  ui.listingScheduleDraft = null;
  saveState();
  render();
  showToast(`Updated ${REWEAR_CONFIG.campusDayLabels[day]} time.`);
}

function removeAccountCustomTime(day, slot) {
  const u = getActiveUser();
  if (!u) return;
  const sched = ensureUserSchedule(u);
  sched[day] = (sched[day] || []).filter(s => s !== slot);
  if (ui.accountScheduleTimeEditor && ui.accountScheduleTimeEditor.day === day && ui.accountScheduleTimeEditor.slot === slot) {
    ui.accountScheduleTimeEditor = null;
  }
  ui.listingScheduleDraft = null;
  saveState();
  render();
}

function syncScheduleToMyActiveListings() {
  const u = getActiveUser();
  if (!u) return;
  const sched = ensureUserSchedule(u);
  let updated = 0;
  state.listings.forEach(l => {
    if (l.sellerId === u.id && l.status === "Available") {
      l.meetupWindows = cloneScheduleMap(sched);
      updated++;
    }
  });
  ui.listingScheduleDraft = null;
  saveState();
  render();
  showToast(`Applied your saved weekly schedule to ${updated} active listing${updated === 1 ? "" : "s"}.`);
}

function saveAccountScheduleChanges() {
  const u = getActiveUser();
  if (!u) return;
  ensureUserSchedule(u);
  saveState();
  showToast("Your weekly schedule is saved.");
}

function setAccountListingsFilter(filter) {
  ui.accountListingsFilter = filter;
  ui.accountPageState.listings = 1;
  render();
}

function setAccountListingsSearch(value) {
  const searchInput = document.getElementById("accountListingsSearch");
  const cursorPosition = searchInput ? searchInput.selectionStart : value.length;
  ui.accountListingsSearch = value;
  ui.accountPageState.listings = 1;
  render();
  const updatedInput = document.getElementById("accountListingsSearch");
  if (updatedInput) {
    updatedInput.focus();
    updatedInput.setSelectionRange(cursorPosition, cursorPosition);
  }
}

function clearAccountListingsFilters() {
  ui.accountListingsFilter = "All";
  ui.accountListingsSearch = "";
  ui.accountPageState.listings = 1;
  render();
}

function formatAccountListingDate(value) {
  const dateParts = String(value || "").match(/^(\d{4})-(\d{2})-(\d{2})(?:$|[T\s])/);
  if (!dateParts) return String(value || "");
  const date = new Date(Number(dateParts[1]), Number(dateParts[2]) - 1, Number(dateParts[3]));
  return new Intl.DateTimeFormat("en-US", { month: "short", day: "numeric" }).format(date);
}

function renderMyListingsTab(myListings, incomingRes) {
  const statuses = ["All", "Active", "Reserved", "Completed", "Donated"];
  const search = ui.accountListingsSearch.trim().toLowerCase();
  const filteredListings = myListings.filter(item => {
    const status = mapListingDisplayStatus(item.status);
    const matchesStatus = ui.accountListingsFilter === "All" || status === ui.accountListingsFilter;
    const searchText = [
      item.title,
      item.category,
      item.size,
      item.condition,
      ...(item.pickupPoints || [])
    ].join(" ").toLowerCase();
    return matchesStatus && (!search || searchText.includes(search));
  });
  const page = getAccountPage(filteredListings, "listings");

  return `
    <div class="account-listings-toolbar">
      <div class="account-listings-filters" role="group" aria-label="Filter listings by status">
        ${statuses.map(status => {
          const count = status === "All"
            ? myListings.length
            : myListings.filter(item => mapListingDisplayStatus(item.status) === status).length;
          const label = status === "All" ? "All Listings" : status;
          return `
            <button type="button" class="account-listings-filter ${ui.accountListingsFilter === status ? "active" : ""}"
              aria-pressed="${ui.accountListingsFilter === status}" onclick="setAccountListingsFilter('${status}')">
              ${label} (${count})
            </button>
          `;
        }).join("")}
      </div>
      <label class="account-listings-search">
        <i class="bi bi-search" aria-hidden="true"></i>
        <input type="search" id="accountListingsSearch" value="${escapeHtml(ui.accountListingsSearch)}"
          oninput="setAccountListingsSearch(this.value)" placeholder="Search my listings..." aria-label="Search my listings" />
      </label>
    </div>

    ${!myListings.length ? `
      <div class="rw-card p-5 text-center">
        <p class="text-muted mb-3">You haven't listed any items yet.</p>
        <button class="btn btn-rw-primary" onclick="navigate('sell', 'create')">Create your first listing</button>
      </div>
    ` : !filteredListings.length ? `
      <div class="rw-card p-4 text-center">
        <p class="text-muted mb-2">No listings match these filters.</p>
        <button type="button" class="btn btn-sm btn-rw-outline" onclick="clearAccountListingsFilters()">Clear filters</button>
      </div>
    ` : `
      <div class="account-listings-list">
        ${page.items.map(item => {
          const dispStatus = mapListingDisplayStatus(item.status);
          const badgeClass = dispStatus === "Active" ? "rw-badge-active"
            : dispStatus === "Reserved" ? "rw-badge-reserved"
            : dispStatus === "Completed" ? "rw-badge-completed"
            : "rw-badge-donated";
          const fee = Math.round(item.price * REWEAR_CONFIG.platformFeeRate);
          const netPayout = Math.max(0, item.price - fee);
          const pendingOffers = getPendingOffersForListing(item.id);
          const topOffer = (state.offers || [])
            .filter(offer => offer.listingId === item.id && (offer.status === "Pending" || offer.status === "Countered"))
            .sort((a, b) => Number(b.amount || 0) - Number(a.amount || 0))[0];
          const activeRes = incomingRes.find(reservation => reservation.listingId === item.id && reservation.status === "Reserved");
          const doneRes = incomingRes.find(reservation => reservation.listingId === item.id && reservation.status === "Completed");
          const buyer = activeRes ? state.users[activeRes.buyerId] : doneRes ? state.users[doneRes.buyerId] : null;
          const donation = item.donationRefId ? state.donations.find(entry => entry.id === item.donationRefId) : null;
          const donationBooth = donation ? getDonationBooth(donation) : "";

          return `
            <article class="account-listing-row">
              <div class="account-listing-product">
                <img src="${item.images[0]}" alt="${escapeHtml(item.title)}" onclick="navigate('detail','${item.id}')" />
                <div class="account-listing-product-copy">
                  <button type="button" class="account-listing-title" onclick="navigate('detail','${item.id}')">${escapeHtml(item.title)}</button>
                  <div>Size ${escapeHtml(item.size)} · ${escapeHtml(item.condition)} · ${escapeHtml(item.category)}</div>
                </div>
              </div>
              <div class="account-listing-status"><span class="${badgeClass}">${dispStatus}</span></div>
              <div class="account-listing-price">
                <strong>${dispStatus === "Donated" ? "Donation" : formatPhp(item.price)}</strong>
                <span>${dispStatus === "Donated" ? "(₱0 payout)" : `${formatPhp(netPayout)} net payout after 10% fee`}</span>
              </div>
              <div class="account-listing-info">
                ${dispStatus === "Active" ? `
                  <strong>${pendingOffers.length} Offer${pendingOffers.length === 1 ? "" : "s"} Pending</strong>
                  <span>Top Offer: ${topOffer ? formatPhp(topOffer.amount) : "—"}</span>
                ` : dispStatus === "Reserved" && activeRes ? `
                  <strong>Meetup: ${escapeHtml(activeRes.handoffDate)}, ${escapeHtml(activeRes.handoffTime)}</strong>
                  <span>at ${escapeHtml(activeRes.handoffPoint)}</span>
                  <span>Buyer: ${escapeHtml(buyer ? buyer.name : "WMSU buyer")}</span>
                ` : dispStatus === "Completed" && doneRes ? `
                  <strong>Handoff Completed on ${escapeHtml(formatAccountListingDate(doneRes.completedAt || doneRes.handoffDate))}</strong>
                  <span>Buyer: ${escapeHtml(buyer ? buyer.name : "WMSU buyer")}</span>
                ` : dispStatus === "Donated" ? `
                  <strong>${donation && donation.status === "Received on Campus" ? "Dropped off at" : "Drop-off arranged at"} ${escapeHtml(donationBooth || "WMSU Student Council Booth")}</strong>
                  <span>${donation && donation.status === "Received on Campus" ? "Received by USC Welfare Officer" : "Awaiting campus drop-off"}</span>
                ` : `<span>No meetup details available.</span>`}
              </div>
              <div class="account-listing-actions">
                ${dispStatus === "Active" ? `
                  ${pendingOffers.length ? `<button type="button" class="account-listing-action account-listing-action-primary" onclick="ui.negoChatOpen=true; ui.selectedNegoListingId='${item.id}'; navigate('sell','listings');">Review Offers (${pendingOffers.length})</button>` : ""}
                  <button type="button" class="account-listing-action" onclick="startEditListing('${item.id}')">Edit Listing</button>
                  <button type="button" class="account-listing-action" onclick="openConvertDonationModal('${item.id}')">Donate Item</button>
                ` : dispStatus === "Reserved" && activeRes ? `
                  <button type="button" class="account-listing-action account-listing-action-primary" onclick="openVerifyPinModal('${activeRes.id}')">Confirm Handoff (PIN)</button>
                  <button type="button" class="account-listing-action" onclick="openCancelOrderModal('${activeRes.id}')">Cancel Reservation</button>
                ` : dispStatus === "Completed" ? `
                  ${doneRes && doneRes.receiptId ? `<button type="button" class="account-listing-action" onclick="openReceiptModal('${doneRes.receiptId}')">View Receipt</button>` : ""}
                  <button type="button" class="account-listing-action" onclick="startSellSimilarListing('${item.id}')">Sell Similar</button>
                ` : dispStatus === "Donated" ? `
                  ${item.donationRefId ? `<button type="button" class="account-listing-action" onclick="openDonationSlip('${item.donationRefId}')">View Drop-Off Slip</button>` : ""}
                ` : ""}
              </div>
            </article>
          `;
        }).join("")}
      </div>
      ${renderAccountPagination("listings", filteredListings.length, page)}
    `}
  `;
}

function convertListingToDonation(itemId) {
  const item = state.listings.find(l => l.id === itemId);
  if (!confirm(`Donate "${item.title}" to the Student Council instead? It will no longer be for sale.`)) return;
  item.status = "Donated";
  const refId = "USC-DON-" + Math.floor(1000 + Math.random() * 8999);
  state.donations.unshift({
    id: refId,
    driveId: state.drives[0].id,
    donorId: getActiveUser().id,
    itemName: `${item.title} (${item.size})`,
    category: item.category,
    condition: item.condition,
    dropOffSlot: "Next Campus Visit · 1:00 PM – 4:00 PM",
    note: "Converted from unsold ReWear listing.",
    status: "Pledged",
    turnoverNote: "",
    createdAt: new Date().toISOString().split("T")[0]
  });
  saveState();
  render();
  openDonationSlip(refId);
  showToast("Item donated to the WMSU Student Council.");
}

function openVerifyPinModal(resId) {
  const res = state.reservations.find(r => r.id === resId);
  document.getElementById("verifyResId").value = resId;
  document.getElementById("verifyPinInput").value = "";
  document.getElementById("verifyPinHint").innerHTML = `<i class="bi bi-info-circle me-1"></i><strong>Demo:</strong> The buyer's handoff code is <code>${res.pin}</code>.`;
  new bootstrap.Modal(document.getElementById("verifyPinModal")).show();
}

function confirmHandoffPin(e) {
  e.preventDefault();
  const resId = document.getElementById("verifyResId").value;
  const entered = document.getElementById("verifyPinInput").value.trim();
  const res = state.reservations.find(r => r.id === resId);
  if (entered !== res.pin) {
    showToast("That code isn't right. Check the buyer's handoff details.", "danger");
    return;
  }
  const item = state.listings.find(l => l.id === res.listingId);
  const buyer = state.users[res.buyerId];
  const seller = state.users[res.sellerId];
  const receiptId = "RW-2026-" + Math.floor(1010 + Math.random() * 8900);
  const nowStr = new Date().toLocaleString("en-PH", { dateStyle: "medium", timeStyle: "short" });

  res.status = "Completed";
  res.completedAt = nowStr;
  res.closedAt = nowStr;
  res.receiptId = receiptId;
  item.status = "Sold";

  state.receipts.unshift({
    id: receiptId,
    reservationId: res.id,
    listingId: item.id,
    itemTitle: item.title,
    itemMeta: `${item.category} · Size ${item.size} · ${item.condition}`,
    buyerName: buyer.name,
    buyerCollege: buyer.college,
    sellerName: seller.name,
    sellerCollege: seller.college,
    handoffPoint: res.handoffPoint,
    paymentMethod: res.paymentMethod,
    verifiedPin: res.pin,
    itemPrice: res.price,
    listingFee: 0,
    buyerTotal: res.price,
    platformFeeRate: Math.round(REWEAR_CONFIG.platformFeeRate * 100),
    platformFee: res.platformFee,
    netSellerPayout: res.sellerPayout,
    completedAt: nowStr
  });

  saveState();
  bootstrap.Modal.getInstance(document.getElementById("verifyPinModal")).hide();
  render();
  openReceiptModal(receiptId);
  showToast("Handoff confirmed! Your receipt is ready.");
}

function reportNoShow(resId) {
  const res = state.reservations.find(r => r.id === resId);
  const buyer = state.users[res.buyerId];
  const item = state.listings.find(l => l.id === res.listingId);
  if (!confirm(`Record that ${buyer.name} missed the meetup without a valid reason? This adds 1 missed meetup to their account and relists "${item.title}" as Available.`)) return;

  res.status = "No-Show";
  res.cancellationReason = "Buyer No-Show";
  res.closedAt = new Date().toLocaleString("en-PH", { dateStyle: "medium", timeStyle: "short" });
  item.status = "Available";
  buyer.strikes += 1;
  buyer.handoffRate = Math.max(50, buyer.handoffRate - 12);
  state.moderationReports.unshift({
    id: "rep-" + Math.floor(10 + Math.random() * 90),
    type: "Buyer No-Show",
    targetTitle: `${buyer.name} (${item.title})`,
    targetId: res.id,
    reportedBy: getActiveUser().name,
    reason: `Buyer missed the meetup without a valid reason at ${res.handoffPoint}. Missed meetup ${buyer.strikes} recorded.`,
    status: "Missed Meetup Recorded",
    createdAt: "Just now"
  });
  saveState();
  render();
  showToast(`Missed meetup recorded (${buyer.strikes}/2). Item relisted.`, "warning");
}

function renderMyReservationsTab(myRes) {
  const page = getAccountPage(myRes, "reservations");
  if (!myRes.length) return `<div class="rw-card p-5 text-center"><p class="text-muted mb-3">No campus reservations yet.</p><button class="btn btn-rw-primary" onclick="navigate('browse')">Browse WMSU Finds</button></div>`;
  return `<div class="account-record-list">${page.items.map(res => {
    const item = state.listings.find(l => l.id === res.listingId);
    const seller = state.users[res.sellerId];
    const badgeClass = res.status === "Completed" ? "rw-badge-completed"
      : res.status === "Reserved" ? "rw-badge-reserved"
      : "rw-badge-donated";
    return `
      <article class="account-record-row account-purchase-row">
        <div class="account-record-product">
          ${item && item.images && item.images[0]
            ? `<img src="${item.images[0]}" alt="${escapeHtml(item.title)}" onclick="navigate('detail','${item.id}')" />`
            : `<div class="account-record-thumb-placeholder"><i class="bi bi-bag"></i></div>`}
          <div class="account-record-product-copy">
            ${item
              ? `<button type="button" class="account-record-title" onclick="navigate('detail','${item.id}')">${escapeHtml(item.title)}</button>`
              : `<strong class="account-record-title-text">Reserved item</strong>`}
            <span>${item ? `Size ${escapeHtml(item.size)} · ${escapeHtml(item.condition)} · ${escapeHtml(item.category)}` : "WMSU marketplace item"}</span>
          </div>
        </div>
        <div class="account-record-status"><span class="${badgeClass}">${escapeHtml(res.status)}</span></div>
        <div class="account-record-value">
          <strong>${formatPhp(res.price)}</strong>
          <span>${escapeHtml(res.paymentMethod || "Cash on Handoff")}</span>
        </div>
        <div class="account-record-info">
          <strong><i class="bi bi-geo-alt me-1"></i>${escapeHtml(res.handoffPoint)}</strong>
          <span><i class="bi bi-calendar-event me-1"></i>${escapeHtml(formatAccountListingDate(res.handoffDate))} at ${escapeHtml(res.handoffTime)}</span>
          <span>Seller: ${escapeHtml(seller ? seller.name : "WMSU student")}</span>
        </div>
        <div class="account-record-actions">
            ${res.status === "Reserved" ? `
              <button type="button" class="account-record-action account-record-action-primary" onclick="openHandoffSlip('${res.id}')"><i class="bi bi-qr-code me-1"></i>View Handoff Details</button>
              <button type="button" class="account-record-action" onclick="openVerifyPinModal('${res.id}')"><i class="bi bi-check2-circle me-1"></i>Confirm Handoff</button>
              <button type="button" class="account-record-action" onclick="cancelReservation('${res.id}')">Cancel Reservation</button>
            ` : res.status === "Completed" ? `
              <button type="button" class="account-record-action account-record-action-primary" onclick="openReceiptModal('${res.receiptId}', 'buyer')"><i class="bi bi-receipt me-1"></i>Digital Receipt</button>
              ${!res.rated ? `<button type="button" class="account-record-action" onclick="openRatingModal('${res.id}')"><i class="bi bi-star me-1"></i>Rate Handoff</button>` : `<span class="account-record-action-note">★ Rated ${res.ratingGiven}/5</span>`}
            ` : `<span class="small text-muted">Closed (${res.status})</span>`}
        </div>
      </article>
    `;
  }).join("")}</div>${renderAccountPagination("reservations", myRes.length, page)}`;
}

function cancelReservation(resId) {
  const res = state.reservations.find(r => r.id === resId);
  const item = state.listings.find(l => l.id === res.listingId);
  if (!confirm("Cancel this reservation within the free 4-hour cancellation window? The item will return to Available.")) return;
  res.status = "Cancelled";
  res.cancellationReason = "Buyer cancelled reservation";
  res.closedAt = new Date().toLocaleString("en-PH", { dateStyle: "medium", timeStyle: "short" });
  item.status = "Available";
  saveState();
  render();
  showToast("Meetup cancelled. No missed meetup was recorded.", "info");
}

function openReceiptModal(receiptId, forcePerspective = null) {
  const rc = state.receipts.find(r => r.id === receiptId);
  if (!rc) return;
  const activeUser = getActiveUser();
  // Show 10% commission breakdown ONLY to the Seller or ReWear Admin — never to the Buyer!
  const showSellerCommission = forcePerspective === "seller"
    || state.currentRole === "admin"
    || (forcePerspective !== "buyer" && activeUser && rc.sellerName === activeUser.name);

  document.getElementById("receiptModalBody").innerHTML = `
    <div class="receipt-paper">
      <div class="d-flex justify-content-between align-items-start mb-3">
        <div>
          <div class="fw-bold fs-5 lh-1" style="color:var(--rw-plum);">rewear</div>
          <div class="text-muted" style="font-size:0.68rem;letter-spacing:0.12em;">WMSU VERIFIED CAMPUS MARKETPLACE</div>
        </div>
        <div class="text-end">
          <span class="badge status-available rounded-pill px-2 py-1">HANDOFF CONFIRMED</span>
          <div class="small fw-bold mt-1">${rc.id}</div>
        </div>
      </div>
      <div class="small text-muted mb-3">Completed: ${rc.completedAt} · Handoff code: <code>${rc.verifiedPin}</code></div>

      <div class="p-3 rounded-3 small mb-3" style="background:var(--rw-cream);">
        <div class="fw-bold mb-1">${escapeHtml(rc.itemTitle)}</div>
        <div class="text-muted mb-2">${escapeHtml(rc.itemMeta)}</div>
        <div><strong>Buyer:</strong> ${escapeHtml(rc.buyerName)} (${escapeHtml(rc.buyerCollege)})</div>
        <div><strong>Seller:</strong> ${escapeHtml(rc.sellerName)} (${escapeHtml(rc.sellerCollege)})</div>
        <div><strong>Campus Handoff:</strong> ${escapeHtml(rc.handoffPoint)} · ${escapeHtml(rc.paymentMethod)}</div>
      </div>

      <div class="small">
        <div class="fw-bold text-uppercase mb-2" style="color:var(--rw-plum);letter-spacing:0.06em;font-size:0.74rem;">
          ${showSellerCommission ? "Seller Earnings &amp; Fees" : "Buyer Payment Summary"}
        </div>
        <div class="d-flex justify-content-between mb-1"><span>Item Price</span><span class="fw-semibold">${formatPhp(rc.itemPrice)}</span></div>
        <div class="d-flex justify-content-between mb-1"><span>Item Hold Fee</span><span class="text-success fw-semibold">₱0 (Free)</span></div>
        <div class="d-flex justify-content-between fw-bold ${showSellerCommission ? "py-2 border-top border-bottom my-2" : "pt-2 border-top mt-2 fs-6"}">
          <span>Total Paid by Buyer at Handoff</span><span>${formatPhp(rc.buyerTotal)}</span>
        </div>
        ${showSellerCommission ? `
          <div class="d-flex justify-content-between mb-1 text-danger">
            <span>ReWear Platform Service Fee (${rc.platformFeeRate}%)</span><span>−${formatPhp(rc.platformFee)}</span>
          </div>
          <div class="d-flex justify-content-between fw-bold fs-6 mt-2" style="color:var(--rw-sage-dark);">
            <span>You Earned</span><span>${formatPhp(rc.netSellerPayout)}</span>
          </div>
        ` : ""}
      </div>
    </div>
    <div class="d-flex gap-2 mt-3 no-print">
      <button class="btn btn-rw-outline flex-grow-1" onclick="window.print()"><i class="bi bi-printer me-1"></i>Print / Save PDF</button>
      <button class="btn btn-rw-primary flex-grow-1" data-bs-dismiss="modal">Close</button>
    </div>
  `;
  new bootstrap.Modal(document.getElementById("receiptModal")).show();
}

function renderMyDonationsTab(myDonations) {
  const page = getAccountPage(myDonations, "donations");
  if (!myDonations.length) return `<div class="rw-card p-5 text-center"><p class="text-muted mb-3">You haven't donated any items to the Student Council yet.</p><button class="btn btn-rw-primary" onclick="navigate('donate')">Donate via Student Council</button></div>`;
  return `<div class="account-record-list">${page.items.map(d => {
    const itemTitle = String(d.itemName || "Donated item").replace(/\s*\([^)]+\)\s*$/, "");
    const boothLabel = getDonationBooth(d).replace("WMSU Student Council Booth", "WMSU USC Booth");
    const statusLabel = d.status === "Pledged" ? "Waiting for Drop-Off"
      : d.status === "Received on Campus" ? "Received at Booth"
      : "Distributed";
    const badgeClass = d.status === "Pledged" ? "rw-badge-reserved"
      : d.status === "Received on Campus" ? "rw-badge-active"
      : "rw-badge-donated";
    return `
      <article class="account-record-row account-donation-row">
        <div class="account-record-product">
          ${d.image
            ? `<img src="${d.image}" alt="${escapeHtml(itemTitle)}" />`
            : `<div class="account-record-thumb-placeholder"><i class="bi bi-box2-heart"></i></div>`}
          <div class="account-record-product-copy">
            <strong class="account-record-title-text">${escapeHtml(itemTitle)}</strong>
            <span>${[d.category, d.size ? `Size ${d.size}` : "", d.condition].filter(Boolean).map(escapeHtml).join(" · ") || "Campus clothing donation"}</span>
          </div>
        </div>
        <div class="account-record-status"><span class="${badgeClass}">${statusLabel}</span></div>
        <div class="account-record-value">
          <strong>Donation</strong>
          <span>Free drop-off</span>
        </div>
        <div class="account-record-info">
          <strong>Drop-Off: ${escapeHtml(d.dropOffSlot || "To be scheduled")}</strong>
          <span>${escapeHtml(boothLabel)}</span>
          <span>Ref Code: ${escapeHtml(d.id)}</span>
          ${d.turnoverNote ? `<span class="account-record-success"><i class="bi bi-check2-all me-1"></i>${escapeHtml(d.turnoverNote)}</span>` : ""}
        </div>
        <div class="account-record-actions">
          <button type="button" class="account-record-action account-record-action-primary" onclick="openDonationSlip('${d.id}')"><i class="bi bi-qr-code me-1"></i>Open Drop-Off Slip</button>
        </div>
      </article>
    `;
  }).join("")}</div>${renderAccountPagination("donations", myDonations.length, page)}`;
}

function renderReceiptsTab(myReceipts) {
  const page = getAccountPage(myReceipts, "receipts");
  if (!myReceipts.length) return `<div class="rw-card p-5 text-center text-muted">Complete a campus meetup to get your first receipt.</div>`;
  const activeUser = getActiveUser();
  return `
    <div class="account-record-list">
      ${page.items.map(rc => {
        const isSellerRow = state.currentRole === "admin" || (activeUser && rc.sellerName === activeUser.name);
        const item = state.listings.find(listing => listing.id === rc.listingId);
        return `
          <article class="account-record-row account-receipt-row">
            <div class="account-record-product">
              ${item && item.images && item.images[0]
                ? `<img src="${item.images[0]}" alt="${escapeHtml(rc.itemTitle)}" onclick="navigate('detail','${item.id}')" />`
                : `<div class="account-record-thumb-placeholder"><i class="bi bi-receipt"></i></div>`}
              <div class="account-record-product-copy">
                <strong class="account-record-title-text">${escapeHtml(rc.itemTitle)}</strong>
                <span>${escapeHtml(rc.itemMeta || rc.id)}</span>
              </div>
            </div>
            <div class="account-record-status"><span class="${isSellerRow ? "rw-badge-completed" : "rw-badge-active"}">${isSellerRow ? "Sale" : "Purchase"}</span></div>
            <div class="account-record-value">
              <strong>${formatPhp(rc.itemPrice)}</strong>
              ${isSellerRow ? `
                <span>−${formatPhp(rc.platformFee)} service fee</span>
                <span class="account-record-success">You earned ${formatPhp(rc.netSellerPayout)}</span>
              ` : `
                <span>Paid ${formatPhp(rc.buyerTotal)}</span>
                <span>Meetup fee ₱0</span>
              `}
            </div>
            <div class="account-record-info">
              <strong>Completed: ${escapeHtml(rc.completedAt)}</strong>
              <span>Handoff: ${escapeHtml(rc.handoffPoint)}</span>
              <span>${isSellerRow ? "Buyer" : "Seller"}: ${escapeHtml(isSellerRow ? rc.buyerName : rc.sellerName)}</span>
              <span>Receipt ID: ${escapeHtml(rc.id)}</span>
            </div>
            <div class="account-record-actions">
              <button type="button" class="account-record-action account-record-action-primary" onclick="openReceiptModal('${rc.id}', '${isSellerRow ? "seller" : "buyer"}')"><i class="bi bi-receipt me-1"></i>View Receipt</button>
            </div>
          </article>
        `;
      }).join("")}
    </div>
    ${renderAccountPagination("receipts", myReceipts.length, page)}
  `;
}

function renderMessagesTab(myMsgs) {
  const grouped = {};
  myMsgs.forEach(m => { grouped[m.listingId] = m; });
  const conversations = Object.values(grouped);
  const page = getAccountPage(conversations, "messages");
  if (!myMsgs.length) return `<div class="rw-card p-5 text-center text-muted">No messages yet.</div>`;
  return `<div class="account-message-list">${page.items.map(m => {
    const item = state.listings.find(l => l.id === m.listingId);
    const u = getActiveUser();
    const peerId = m.fromId === u.id ? m.toId : m.fromId;
    const peer = state.users[peerId];
    return `
      <div class="rw-card p-3 account-message-card">
        <div class="account-message-copy">
          <div class="fw-bold small">${escapeHtml(peer.name)} · <span style="color:var(--rw-plum);">${escapeHtml(item ? item.title : "Item")}</span></div>
          <div class="small text-muted account-message-preview">${escapeHtml(m.text)}</div>
        </div>
        <button class="btn btn-sm btn-rw-primary flex-shrink-0" onclick="openChatModal('${m.listingId}', '${peerId}')">Open Chat</button>
      </div>
    `;
  }).join("")}</div>${renderAccountPagination("messages", conversations.length, page)}`;
}

function renderSavedTab(savedItems) {
  const page = getAccountPage(savedItems, "saved");
  if (!savedItems.length) return `<div class="rw-card p-5 text-center text-muted">No saved items yet. Tap the heart on any item in Browse.</div>`;
  return `<div class="row g-3 rw-account-cards-row">${page.items.map(item => `<div class="col-md-6">${renderProductCard(item)}</div>`).join("")}</div>${renderAccountPagination("saved", savedItems.length, page)}`;
}

/* =========================================================
   BUYER NEGOTIATION CHAT MODAL (PRICE, SPOT & TIME PROPOSALS -> DEEP-LINKED RESERVE)
   ========================================================= */
function openChatModal(listingId, peerId) {
  if (!requireVerifiedStudent()) return;
  ui.chatListingId = listingId;
  ui.chatPeerId = peerId;
  ui.buyerProposalMode = null;
  const item = state.listings.find(l => l.id === listingId);
  const peer = state.users[peerId];
  document.getElementById("chatModalTitle").textContent = `${peer.name} (Verified WMSU)`;
  document.getElementById("chatModalSubtitle").textContent = `${item.title} · Asking ${formatPhp(item.price)} · Size ${item.size}`;
  renderBuyerProposalControls();
  renderChatThread();
  new bootstrap.Modal(document.getElementById("chatModal")).show();
}

function setBuyerProposalMode(mode) {
  ui.buyerProposalMode = ui.buyerProposalMode === mode ? null : mode;
  renderBuyerProposalControls();
}

function renderBuyerProposalControls() {
  const pickerBar = document.getElementById("buyerProposalPickerBar");
  const drawer = document.getElementById("buyerProposalDrawer");
  if (!pickerBar || !drawer) return;

  const u = getActiveUser();
  const item = state.listings.find(l => l.id === ui.chatListingId);
  if (!u || !item || item.sellerId === u.id || item.status !== "Available") {
    pickerBar.innerHTML = "";
    drawer.innerHTML = "";
    return;
  }

  // Verified WMSU campus hubs not yet listed on the item
  const unlistedSpots = REWEAR_CONFIG.wmsuHandoffPoints.filter(p => !(item.pickupPoints || []).includes(p));
  const spotChoices = unlistedSpots.length ? unlistedSpots : REWEAR_CONFIG.wmsuHandoffPoints;

  pickerBar.innerHTML = `
    <div class="d-flex flex-wrap align-items-center gap-1">
      <span class="text-muted me-1" style="font-size:0.72rem;font-weight:700;">PROPOSE:</span>
      <button type="button" class="proposal-picker-btn ${ui.buyerProposalMode === "price" ? "active" : ""}" onclick="setBuyerProposalMode('price')">
        <i class="bi bi-tag"></i>Make Price Offer
      </button>
      <button type="button" class="proposal-picker-btn ${ui.buyerProposalMode === "spot" ? "active" : ""}" onclick="setBuyerProposalMode('spot')">
        <i class="bi bi-geo-alt"></i>Suggest Handoff Spot
      </button>
      <button type="button" class="proposal-picker-btn ${ui.buyerProposalMode === "time" ? "active" : ""}" onclick="setBuyerProposalMode('time')">
        <i class="bi bi-clock"></i>Suggest Meetup Time
      </button>
    </div>
  `;

  if (!ui.buyerProposalMode) {
    drawer.innerHTML = "";
    return;
  }

  if (ui.buyerProposalMode === "price") {
    const suggestedPrice = Math.max(50, item.price - 30);
    drawer.innerHTML = `
      <form class="buyer-proposal-drawer" onsubmit="submitBuyerProposal(event, 'price')">
        <div class="d-flex justify-content-between align-items-center mb-2">
          <span class="small fw-bold" style="color:var(--rw-plum);"><i class="bi bi-tag-fill me-1"></i>Propose Item Price (Asking: ${formatPhp(item.price)})</span>
          <button type="button" class="btn-close" style="font-size:0.65rem;" onclick="setBuyerProposalMode(null)"></button>
        </div>
        <div class="d-flex gap-2">
          <div class="input-group input-group-sm">
            <span class="input-group-text bg-white fw-bold">₱</span>
            <input type="number" class="form-control rw-input" id="buyerPropPriceInput" min="50" max="5000" value="${suggestedPrice}" required />
          </div>
          <button type="submit" class="btn btn-sm btn-rw-primary px-3 flex-shrink-0">Send Offer</button>
        </div>
      </form>
    `;
  } else if (ui.buyerProposalMode === "spot") {
    drawer.innerHTML = `
      <form class="buyer-proposal-drawer" onsubmit="submitBuyerProposal(event, 'spot')">
        <div class="d-flex justify-content-between align-items-center mb-1">
          <span class="small fw-bold" style="color:var(--rw-plum);"><i class="bi bi-geo-alt-fill me-1"></i>Suggest Verified WMSU Campus Hub</span>
          <button type="button" class="btn-close" style="font-size:0.65rem;" onclick="setBuyerProposalMode(null)"></button>
        </div>
        <div class="text-muted mb-2" style="font-size:0.73rem;">
          ${unlistedSpots.length
            ? `Showing verified WMSU handoff hubs not currently listed on this item:`
            : `All verified WMSU hubs are already enabled on this item:`}
        </div>
        <div class="d-flex gap-2">
          <select class="form-select form-select-sm rw-select" id="buyerPropSpotInput" required>
            ${spotChoices.map(s => `<option value="${escapeHtml(s)}">${escapeHtml(s)}</option>`).join("")}
          </select>
          <button type="submit" class="btn btn-sm btn-rw-primary px-3 flex-shrink-0">Suggest Spot</button>
        </div>
      </form>
    `;
  } else if (ui.buyerProposalMode === "time") {
    const tomorrowIso = new Date(Date.now() + 86400000).toISOString().split("T")[0];
    drawer.innerHTML = `
      <form class="buyer-proposal-drawer" onsubmit="submitBuyerProposal(event, 'time')">
        <div class="d-flex justify-content-between align-items-center mb-1">
          <span class="small fw-bold" style="color:var(--rw-plum);"><i class="bi bi-calendar-event me-1"></i>Suggest Custom Meetup Date &amp; Time</span>
          <button type="button" class="btn-close" style="font-size:0.65rem;" onclick="setBuyerProposalMode(null)"></button>
        </div>
        <div class="text-muted mb-2" style="font-size:0.73rem;">Propose a specific campus vacant period when the seller's preset windows don't fit.</div>
        <div class="row g-2">
          <div class="col-sm-5">
            <input type="date" class="form-control form-control-sm rw-input" id="buyerPropDateInput" value="${tomorrowIso}" required />
          </div>
          <div class="col-sm-4">
            <input type="text" class="form-control form-control-sm rw-input" id="buyerPropTimeInput" placeholder="e.g., 10:30 AM – 11:30 AM" value="10:30 AM – 11:30 AM" required />
          </div>
          <div class="col-sm-3 d-grid">
            <button type="submit" class="btn btn-sm btn-rw-primary">Suggest Time</button>
          </div>
        </div>
      </form>
    `;
  }
}

function submitBuyerProposal(e, type) {
  e.preventDefault();
  const u = getActiveUser();
  const item = state.listings.find(l => l.id === ui.chatListingId);
  if (!u || !item) return;
  if (!state.proposals) state.proposals = [];

  const prop = {
    id: "prop-" + Date.now(),
    listingId: item.id,
    buyerId: u.id,
    sellerId: item.sellerId,
    type,
    status: "Pending",
    counterValue: null,
    counterAmount: null,
    createdAt: new Date().toLocaleTimeString([], { hour: "2-digit", minute: "2-digit" })
  };

  let msgSummary = "";
  if (type === "price") {
    const amt = Number(document.getElementById("buyerPropPriceInput").value || item.price);
    prop.amount = amt;
    prop.originalPrice = item.price;
    msgSummary = `Sent a price offer of ${formatPhp(amt)} (asking ${formatPhp(item.price)}).`;
  } else if (type === "spot") {
    const spot = document.getElementById("buyerPropSpotInput").value;
    prop.proposedSpot = spot;
    msgSummary = `Suggested meeting at ${spot}.`;
  } else {
    const rawDate = document.getElementById("buyerPropDateInput").value;
    const prettyDate = rawDate
      ? new Date(rawDate + "T12:00:00").toLocaleDateString("en-US", { weekday: "short", month: "short", day: "numeric" })
      : "Tomorrow";
    const timeVal = document.getElementById("buyerPropTimeInput").value.trim();
    prop.proposedDate = prettyDate;
    prop.proposedTime = timeVal;
    msgSummary = `Suggested meetup window: ${prettyDate} · ${timeVal}.`;
  }

  state.proposals.push(prop);
  state.messages.push({
    id: "msg-" + Date.now(),
    listingId: item.id,
    fromId: u.id,
    toId: item.sellerId,
    proposalId: prop.id,
    text: msgSummary,
    timestamp: prop.createdAt
  });

  ui.buyerProposalMode = null;
  saveState();
  renderBuyerProposalControls();
  renderChatThread();
  showToast("Proposal sent to seller!");
}

function buyerAcceptCounterProposal(propId) {
  const prop = (state.proposals || []).find(p => p.id === propId);
  if (!prop) return;
  sellerApproveProposal(propId);
}

function launchDeepLinkedReserve(listingId) {
  const chatModalEl = document.getElementById("chatModal");
  const inst = chatModalEl ? bootstrap.Modal.getInstance(chatModalEl) : null;
  if (inst) inst.hide();
  setTimeout(() => {
    openReserveModal(listingId);
  }, 180);
}

function renderBuyerProposalBubble(prop, item, isBuyerViewer) {
  let title = "";
  let detail = "";
  if (prop.type === "price") {
    const amt = prop.status === "Countered" && prop.counterAmount ? prop.counterAmount : prop.amount;
    title = prop.status === "Countered" ? "Seller Countered Price" : "Price Offer Sent";
    // Clean Buyer Pricing: NO 10% fee or seller net payout shown to buyer!
    detail = `<div class="fw-bold fs-5" style="color:var(--rw-plum);">${formatPhp(amt)} <span class="small text-muted fw-normal text-decoration-line-through">${formatPhp(item.price)}</span></div>`;
  } else if (prop.type === "spot") {
    const spot = prop.status === "Countered" && prop.counterValue ? prop.counterValue : prop.proposedSpot;
    title = prop.status === "Countered" ? "Seller Countered Handoff Hub" : "Suggested WMSU Handoff Spot";
    detail = `<div class="fw-bold small" style="color:var(--rw-ink);"><i class="bi bi-geo-alt-fill me-1" style="color:var(--rw-plum);"></i>${escapeHtml(spot)}</div>`;
  } else {
    const dt = prop.status === "Countered" && prop.counterValue ? prop.counterValue : `${prop.proposedDate} · ${prop.proposedTime}`;
    title = prop.status === "Countered" ? "Seller Countered Meetup Time" : "Suggested Meetup Window";
    detail = `<div class="fw-bold small" style="color:var(--rw-ink);"><i class="bi bi-clock-fill me-1" style="color:var(--rw-plum);"></i>${escapeHtml(dt)}</div>`;
  }

  const badge = prop.status === "Approved" ? `<span class="rw-badge-active" style="font-size:0.68rem;">Approved</span>`
    : prop.status === "Countered" ? `<span class="rw-badge-reserved" style="font-size:0.68rem;">Countered</span>`
    : prop.status === "Declined" ? `<span class="badge bg-secondary-subtle text-secondary rounded-pill" style="font-size:0.68rem;">Declined</span>`
    : `<span class="rw-badge-reserved" style="font-size:0.68rem;">Awaiting Seller</span>`;

  return `
    <div class="chat-proposal-card ${isBuyerViewer ? "from-me" : ""}">
      <div class="d-flex justify-content-between align-items-center gap-2 mb-1">
        <span class="nego-offer-label">${title}</span>
        ${badge}
      </div>
      ${detail}
      ${isBuyerViewer && prop.status === "Countered" && item.status === "Available" ? `
        <div class="mt-2 pt-2 border-top d-flex gap-2">
          <button type="button" class="btn btn-sm btn-rw-primary py-1 px-3" onclick="buyerAcceptCounterProposal('${prop.id}')">Accept Counter</button>
        </div>
      ` : ""}
      ${isBuyerViewer && prop.status === "Pending" && item.status === "Available" ? `
        <div class="mt-2 pt-2 border-top d-flex justify-content-between align-items-center">
          <span class="text-muted" style="font-size:0.7rem;">Quick action:</span>
          <button type="button" class="btn-seller-action btn-seller-sage py-1 px-2" style="font-size:0.71rem;" onclick="sellerApproveProposal('${prop.id}')">
            <i class="bi bi-magic me-1"></i>Approve Suggestion
          </button>
        </div>
      ` : ""}
    </div>
  `;
}

function renderChatThread() {
  const u = getActiveUser();
  const item = state.listings.find(l => l.id === ui.chatListingId);
  const peerId = ui.chatPeerId;
  const msgs = state.messages.filter(m =>
    m.listingId === ui.chatListingId &&
    ((m.fromId === u.id && m.toId === peerId) || (m.fromId === peerId && m.toId === u.id))
  );
  const box = document.getElementById("chatThreadBox");
  if (!box) return;

  const isBuyerViewer = u && item && item.sellerId !== u.id;

  box.innerHTML = msgs.length
    ? msgs.map(m => {
        if (m.metaType === "approved_terms_cta") {
          return `
            <div class="approved-cta-card">
              <div class="d-flex align-items-center gap-2 mb-1">
                <span class="rw-badge-active"><i class="bi bi-patch-check-fill me-1"></i>Seller Approved</span>
                <span class="text-muted" style="font-size:0.7rem;">${escapeHtml(m.timestamp)}</span>
              </div>
              <div class="small fw-semibold mb-2" style="color:var(--rw-ink);">${escapeHtml(m.text)}</div>
              ${item && item.status === "Available" && isBuyerViewer ? `
                <button type="button" class="btn btn-sm btn-rw-primary w-100 py-2" onclick="launchDeepLinkedReserve('${item.id}')">
                  <i class="bi bi-calendar2-check me-1"></i>${escapeHtml(m.ctaLabel || "Reserve Now with Approved Terms →")}
                </button>
              ` : item && item.status !== "Available" ? `
                <span class="small text-muted"><i class="bi bi-lock-fill me-1"></i>Item Reserved</span>
              ` : ""}
            </div>
          `;
        }
        if (m.proposalId) {
          const prop = (state.proposals || []).find(p => p.id === m.proposalId);
          if (prop && item) return renderBuyerProposalBubble(prop, item, isBuyerViewer);
        }
        return `
          <div class="chat-bubble ${m.fromId === u.id ? "chat-me" : "chat-them"}">
            <div>${escapeHtml(m.text)}</div>
            <div class="opacity-75 mt-1" style="font-size:0.68rem;">${escapeHtml(m.timestamp)}</div>
          </div>
        `;
      }).join("")
    : `<div class="text-center small text-muted py-4">Start a conversation or use the proposal buttons below to suggest a price, WMSU handoff spot, or meetup time.</div>`;

  box.scrollTop = box.scrollHeight;
}

function sendQuickChat(text) {
  pushChatMessage(text);
}

function sendChatInput(e) {
  e.preventDefault();
  const inp = document.getElementById("chatMessageInput");
  if (!inp.value.trim()) return;
  pushChatMessage(inp.value.trim());
  inp.value = "";
}

function pushChatMessage(text) {
  const u = getActiveUser();
  state.messages.push({
    id: "msg-" + Date.now(),
    listingId: ui.chatListingId,
    fromId: u.id,
    toId: ui.chatPeerId,
    text,
    timestamp: new Date().toLocaleTimeString([], { hour: "2-digit", minute: "2-digit" })
  });
  saveState();
  renderChatThread();
}

function openRatingModal(resId) {
  document.getElementById("ratingResId").value = resId;
  setStarRating(5);
  document.getElementById("ratingComment").value = "";
  new bootstrap.Modal(document.getElementById("ratingModal")).show();
}

function setStarRating(n) {
  document.getElementById("ratingValue").value = n;
  document.querySelectorAll("#starPicker .star-btn").forEach((btn, i) => {
    btn.classList.toggle("active", i < n);
  });
}

function submitRating(e) {
  e.preventDefault();
  const resId = document.getElementById("ratingResId").value;
  const val = Number(document.getElementById("ratingValue").value);
  const res = state.reservations.find(r => r.id === resId);
  res.rated = true;
  res.ratingGiven = val;
  res.csatComment = document.getElementById("ratingComment").value.trim();
  state.csatScores.push(val);
  saveState();
  bootstrap.Modal.getInstance(document.getElementById("ratingModal")).hide();
  render();
  showToast(`Thank you! ${val}-star CSAT rating recorded.`);
}

/* =========================================================
   07 — WMSU STUDENT COUNCIL PORTAL (240px Sidebar Operational Layout)
   ========================================================= */
function isDonationDistributed(d) {
  return d.status === "Distributed" || d.status === "Turned Over for External Coordination";
}

function getDonationSize(d) {
  if (d.size) return d.size;
  const match = String(d.itemName || "").match(/\(([^)]+)\)\s*$/);
  return match ? match[1] : "M";
}

function getDonationThumb(d) {
  if (d.image) return d.image;
  const svgMap = { "Tops & shirts": "shirt", "Dresses": "dress", "Pants & skirts": "pants", "Outerwear": "cardigan", "Accessories": "tote" };
  return makeGarmentSvg(svgMap[d.category] || "shirt", "#EDE7DC", "#D5BFA2", "#B89E7E", "DONATION");
}

function getDonationBooth(d) {
  if (d.boothLocation) return d.boothLocation;
  const drive = state.drives.find(dr => dr.id === d.driveId);
  return drive ? drive.boothLocation : "WMSU Student Council Booth";
}

function matchesCouncilSearch(d) {
  const q = (ui.councilSearch || "").trim().toLowerCase();
  if (!q) return true;
  const donor = state.users[d.donorId] || { name: "WMSU Student", college: "WMSU" };
  const hay = `${d.id} ${d.itemName} ${d.category} ${getDonationSize(d)} ${donor.name} ${donor.college} ${getDonationBooth(d)} ${d.source || ""}`.toLowerCase();
  return hay.includes(q);
}

function switchCouncilTab(tab) {
  ui.councilTab = tab;
  ui.councilSidebarOpen = false;
  render();
  window.scrollTo({ top: 0, behavior: "smooth" });
}

function toggleCouncilSidebar(openState) {
  ui.councilSidebarOpen = typeof openState === "boolean" ? openState : !ui.councilSidebarOpen;
  const sb = document.getElementById("councilSidebar");
  const bd = document.getElementById("councilSidebarBackdrop");
  if (sb) sb.classList.toggle("open", ui.councilSidebarOpen);
  if (bd) bd.classList.toggle("open", ui.councilSidebarOpen);
}

function handleCouncilSearch(val) {
  ui.councilSearch = val;
  const body = document.getElementById("councilWorkspaceBody");
  if (body) {
    body.innerHTML = renderCouncilWorkspaceContent();
  }
}

function renderCouncilPortal() {
  const pledged = state.donations.filter(d => d.status === "Pledged");
  const collected = state.donations.filter(d => d.status === "Received on Campus");

  const pageMeta = {
    overview: {
      title: "Overview",
      subtitle: "Track donated clothes, confirm drop-offs, and manage items ready to share with students."
    },
    pledges: {
      title: "Donation Requests",
      subtitle: "Review student requests and confirm when items arrive at a drop-off booth."
    },
    inventory: {
      title: "Inventory & Distribution",
      subtitle: "Filter collected garments by category or size and log free student distributions."
    },
    schedule: {
      title: "Drop-Off Booths & Hours",
      subtitle: "View and manage drop-off locations and times."
    }
  }[ui.councilTab] || { title: "Overview", subtitle: "" };

  return `
    <div class="council-shell">
      <div class="council-sidebar-backdrop ${ui.councilSidebarOpen ? "open" : ""}" id="councilSidebarBackdrop" onclick="toggleCouncilSidebar(false)"></div>

      <!-- Fixed 240px Left Sidebar -->
      <aside class="council-sidebar ${ui.councilSidebarOpen ? "open" : ""}" id="councilSidebar">
        <div class="px-2 mb-3">
          <div class="d-flex align-items-center justify-content-between">
            <a href="#" class="text-decoration-none d-flex flex-column" onclick="switchCouncilTab('overview'); return false;">
              <span class="rw-brand-name" role="img" aria-label="ReWear"><span class="rw-brand-monogram" aria-hidden="true"><img src="assets/rewear-mark.png" alt="" /></span><span>ewear</span></span>
              <span class="rw-brand-tagline">RELOVE. REUSE. REPEAT.</span>
            </a>
            <button type="button" class="btn btn-sm btn-link text-muted d-lg-none p-0" onclick="toggleCouncilSidebar(false)">
              <i class="bi bi-x-lg"></i>
            </button>
          </div>
          <div class="mt-3">
            <span class="council-role-badge">
              <i class="bi bi-building-heart-fill"></i>WMSU Student Council
            </span>
          </div>
        </div>

        <div class="px-2 mb-2">
          <span class="rw-form-label" style="font-size:0.66rem;">OPERATIONS MENU</span>
        </div>

        <nav class="council-nav-list">
          <button type="button" class="council-nav-btn ${ui.councilTab === "overview" ? "active" : ""}" onclick="switchCouncilTab('overview')">
            <span><i class="bi bi-grid-1x2 me-2"></i>Overview</span>
          </button>
          <button type="button" class="council-nav-btn ${ui.councilTab === "pledges" ? "active" : ""}" onclick="switchCouncilTab('pledges')">
            <span><i class="bi bi-inbox me-2"></i>Donation Requests</span>
            <span class="council-nav-count">${pledged.length}</span>
          </button>
          <button type="button" class="council-nav-btn ${ui.councilTab === "inventory" ? "active" : ""}" onclick="switchCouncilTab('inventory')">
            <span><i class="bi bi-box-seam me-2"></i>Inventory &amp; Distribution</span>
            ${collected.length > 0 ? `<span class="council-nav-count council-nav-count-muted">${collected.length}</span>` : ""}
          </button>
          <button type="button" class="council-nav-btn ${ui.councilTab === "schedule" ? "active" : ""}" onclick="switchCouncilTab('schedule')">
            <span><i class="bi bi-calendar2-week me-2"></i>Drop-Off Booths</span>
          </button>
        </nav>

        <div class="council-sidebar-footer">
          <div class="p-3 rounded-4 mb-2 small" style="background:var(--rw-cream);border:1px solid var(--rw-border);">
            <div class="fw-bold mb-1" style="color:var(--rw-plum);font-size:0.78rem;"><i class="bi bi-heart-fill me-1" style="color:var(--rw-sage-dark);"></i>No Donation Fees</div>
            <div class="text-muted" style="font-size:0.72rem;line-height:1.4;">Donations and student distributions are free.</div>
          </div>
          <button type="button" class="btn btn-sm btn-rw-outline w-100 py-1" style="font-size:0.76rem;" onclick="switchRole('student')">
            <i class="bi bi-arrow-left-right me-1"></i>Student Marketplace
          </button>
        </div>
      </aside>

      <!-- Main Operational Workspace -->
      <div class="council-main">
        <!-- Compact Top Header Bar -->
        <header class="council-topbar">
          <div class="d-flex align-items-center gap-2 min-w-0">
            <button type="button" class="btn btn-sm btn-rw-outline d-lg-none px-2 py-1" onclick="toggleCouncilSidebar(true)" title="Open menu">
              <i class="bi bi-list fs-5"></i>
            </button>
            <div class="min-w-0">
              <h5 class="fw-bold mb-0 text-truncate" style="color:var(--rw-plum);">${pageMeta.title}</h5>
              <div class="text-muted d-none d-md-block text-truncate" style="font-size:0.76rem;">${pageMeta.subtitle}</div>
            </div>
          </div>

          <div class="d-flex align-items-center gap-3 flex-wrap">
            <div class="council-search-wrap">
              <i class="bi bi-search"></i>
              <input
                type="text"
                id="councilSearchInput"
                class="council-search-input"
                placeholder="Search donor, item, or ref ID..."
                value="${escapeHtml(ui.councilSearch)}"
                oninput="handleCouncilSearch(this.value)"
              />
            </div>

            <div class="d-flex align-items-center gap-2 ps-2 border-start">
              <span class="rw-avatar" style="background:var(--rw-sage);color:var(--rw-sage-dark);width:34px;height:34px;font-size:0.8rem;">SC</span>
              <div class="lh-sm d-none d-sm-block">
                <div class="fw-bold" style="font-size:0.8rem;color:var(--rw-ink);">Camille R. Mendoza</div>
                <div class="text-muted" style="font-size:0.69rem;">USC Welfare Officer · Verified</div>
              </div>
            </div>
          </div>
        </header>

        <!-- Dynamic Workspace Content -->
        <div class="council-workspace" id="councilWorkspaceBody">
          ${renderCouncilWorkspaceContent()}
        </div>
      </div>
    </div>
  `;
}

function renderCouncilWorkspaceContent() {
  if (ui.councilTab === "pledges") return renderCouncilPledgesView();
  if (ui.councilTab === "inventory") return renderCouncilInventoryView();
  if (ui.councilTab === "schedule") return renderCouncilScheduleView();
  return renderCouncilOverviewView();
}

function renderCouncilKpiRow() {
  const totalPledged = state.donations.length;
  const awaitingDropoff = state.donations.filter(d => d.status === "Pledged").length;
  const collectedVerified = state.donations.filter(d => d.status === "Received on Campus").length;
  const distributedCount = state.donations.filter(d => isDonationDistributed(d)).length;

  return `
    <div class="row g-3 mb-4">
      <div class="col-sm-6 col-xl-3">
        <div class="council-kpi-card">
          <div class="d-flex justify-content-between align-items-start mb-2">
            <span class="small fw-semibold text-muted">Items Pledged</span>
            <span class="council-kpi-icon" style="background:var(--rw-plum-soft);color:var(--rw-plum);"><i class="bi bi-box2-heart"></i></span>
          </div>
          <div>
            <div class="kpi-value mb-1">${totalPledged}</div>
            <span class="council-fee-tag">₱0 donation fee</span>
          </div>
        </div>
      </div>
      <div class="col-sm-6 col-xl-3">
        <div class="council-kpi-card">
          <div class="d-flex justify-content-between align-items-start mb-2">
            <span class="small fw-semibold text-muted">Waiting for Drop-Off</span>
            <span class="council-kpi-icon" style="background:#FDEBC8;color:#8A5400;"><i class="bi bi-clock-history"></i></span>
          </div>
          <div>
            <div class="kpi-value mb-1">${awaitingDropoff}</div>
            <span class="council-fee-tag">₱0 donation fee · Pending receipt</span>
          </div>
        </div>
      </div>
      <div class="col-sm-6 col-xl-3">
        <div class="council-kpi-card">
          <div class="d-flex justify-content-between align-items-start mb-2">
            <span class="small fw-semibold text-muted">Collected &amp; Verified</span>
            <span class="council-kpi-icon" style="background:var(--rw-sage-soft);color:var(--rw-sage-dark);"><i class="bi bi-patch-check"></i></span>
          </div>
          <div>
            <div class="kpi-value mb-1">${collectedVerified}</div>
            <span class="council-fee-tag">₱0 donation fee · In inventory</span>
          </div>
        </div>
      </div>
      <div class="col-sm-6 col-xl-3">
        <div class="council-kpi-card">
          <div class="d-flex justify-content-between align-items-start mb-2">
            <span class="small fw-semibold text-muted">Distributed to Students</span>
            <span class="council-kpi-icon" style="background:var(--rw-peach-soft);color:#8A5400;"><i class="bi bi-people"></i></span>
          </div>
          <div>
            <div class="kpi-value mb-1">${distributedCount}</div>
            <span class="council-fee-tag">₱0 donation fee · Campus drives</span>
          </div>
        </div>
      </div>
    </div>
  `;
}

function renderPledgeRowCard(d) {
  const donor = state.users[d.donorId] || { name: "WMSU Student", college: "WMSU", verified: true };
  const size = getDonationSize(d);
  const booth = getDonationBooth(d);
  const cleanTitle = String(d.itemName || "").replace(/\s*\([^)]+\)\s*$/, "");
  const isConverted = String(d.source || d.note || "").toLowerCase().includes("converted");
  const sourceLabel = isConverted ? "From My Listings" : "Direct Donation";

  return `
    <div class="p-3 rounded-4 border bg-white mb-2">
      <div class="d-flex flex-wrap align-items-center justify-content-between gap-3">
        <div class="d-flex align-items-center gap-3 min-w-0 flex-grow-1">
          <img src="${getDonationThumb(d)}" class="council-item-thumb" alt="${escapeHtml(cleanTitle)}" />
          <div class="min-w-0">
            <div class="d-flex flex-wrap align-items-center gap-2 mb-1">
              <span class="fw-bold" style="color:var(--rw-ink);">${escapeHtml(cleanTitle)}</span>
              <span class="badge bg-light text-dark border rounded-pill" style="font-size:0.7rem;">Size ${escapeHtml(size)}</span>
              <span class="badge rounded-pill" style="font-size:0.68rem;${isConverted ? "background:var(--rw-plum-soft);color:var(--rw-plum);" : "background:var(--rw-sage-soft);color:var(--rw-sage-dark);"}">${escapeHtml(sourceLabel)}</span>
              <span class="council-fee-tag">₱0 Fee</span>
            </div>
            <div class="small text-muted">
              Donor: <strong class="text-dark">${escapeHtml(donor.name)}</strong> ·
              <span style="color:var(--rw-sage-dark);font-weight:600;"><i class="bi bi-patch-check-fill me-1"></i>Verified WMSU</span>
              · <span class="text-muted">${escapeHtml(d.category)} · ${escapeHtml(d.condition)}</span>
            </div>
            <div class="text-muted mt-1" style="font-size:0.75rem;">
              <span class="me-2"><strong>Ref:</strong> <code>${d.id}</code></span>
              <span class="me-2"><i class="bi bi-geo-alt me-1"></i>${escapeHtml(booth)}</span>
              <span><i class="bi bi-clock me-1"></i>${escapeHtml(d.dropOffSlot)}</span>
            </div>
          </div>
        </div>

        <div class="d-flex flex-wrap align-items-center gap-2 flex-shrink-0">
          ${d.status === "Pledged" ? `
            <button type="button" class="btn btn-sm btn-rw-outline py-1 px-2" style="font-size:0.75rem;" onclick="openDonationSlip('${d.id}')" title="View Drop-Off Slip">
              <i class="bi bi-qr-code"></i>
            </button>
            <button type="button" class="btn btn-sm btn-rw-primary py-2 px-3" onclick="councilConfirmBoothDropoff('${d.id}')">
              <i class="bi bi-check2-circle me-1"></i>Confirm Drop-Off
            </button>
          ` : d.status === "Received on Campus" ? `
            <span class="rw-badge-active"><i class="bi bi-check-lg me-1"></i>Collected at Booth</span>
            <button type="button" class="btn btn-sm btn-rw-soft py-1 px-3" onclick="openDistributeDonationModal('${d.id}')">
              Mark Distributed
            </button>
          ` : `
            <span class="rw-badge-completed"><i class="bi bi-heart-fill me-1"></i>Distributed</span>
          `}
        </div>
      </div>
    </div>
  `;
}

function renderCouncilOverviewView() {
  const pendingPledges = state.donations.filter(d => d.status === "Pledged" && matchesCouncilSearch(d));
  const collectedItems = state.donations.filter(d => d.status === "Received on Campus" && matchesCouncilSearch(d));
  const openDrives = state.drives.filter(dr => dr.status === "Open");

  return `
    ${renderCouncilKpiRow()}

    <div class="row g-4 align-items-start">
      <!-- Left: Donation Requests Queue Preview -->
      <div class="col-lg-8">
        <div class="rw-card p-4 mb-4">
          <div class="d-flex flex-wrap justify-content-between align-items-center gap-2 mb-3">
            <div>
              <h6 class="fw-bold mb-0" style="color:var(--rw-plum);">Donation Requests Waiting for Drop-Off</h6>
              <div class="text-muted" style="font-size:0.76rem;">Includes items donated through the Donate form or My Listings.</div>
            </div>
            <button type="button" class="btn btn-sm btn-rw-outline py-1 px-3" onclick="switchCouncilTab('pledges')">
              View All (${state.donations.filter(d => d.status === "Pledged").length}) →
            </button>
          </div>

          ${pendingPledges.length === 0 ? `
            <div class="p-4 rounded-4 text-center" style="background:var(--rw-cream);">
              <i class="bi bi-check2-all fs-3" style="color:var(--rw-sage-dark);"></i>
              <div class="fw-bold small mt-1" style="color:var(--rw-plum);">No drop-offs match your filters</div>
              <div class="text-muted" style="font-size:0.76rem;">Items confirmed at the booth are listed in Inventory &amp; Distribution.</div>
            </div>
          ` : pendingPledges.map(d => renderPledgeRowCard(d)).join("")}
        </div>

        <!-- Ready in Booth Inventory Preview -->
        <div class="rw-card p-4">
          <div class="d-flex flex-wrap justify-content-between align-items-center gap-2 mb-3">
            <div>
              <h6 class="fw-bold mb-0" style="color:var(--rw-plum);">Items Ready to Share with Students</h6>
              <div class="text-muted" style="font-size:0.76rem;">Clean items currently stored at Student Council booths.</div>
            </div>
            <button type="button" class="btn btn-sm btn-rw-soft py-1 px-3" onclick="switchCouncilTab('inventory')">
              Open Inventory (${state.donations.filter(d => d.status === "Received on Campus").length}) →
            </button>
          </div>
          ${collectedItems.length === 0 ? `
            <div class="small text-muted py-2">No collected items waiting in booth inventory. Confirm a booth drop-off above to add items.</div>
          ` : collectedItems.slice(0, 3).map(d => renderPledgeRowCard(d)).join("")}
        </div>
      </div>

      <!-- Right: Active Drop-Off Schedule Summary -->
      <div class="col-lg-4">
        <div class="rw-card p-4 mb-3">
          <div class="d-flex justify-content-between align-items-center mb-3">
            <h6 class="fw-bold mb-0" style="color:var(--rw-plum);">Active Drop-off Booths</h6>
            <button type="button" class="btn btn-link btn-sm p-0 text-decoration-none fw-semibold" style="color:var(--rw-plum);font-size:0.78rem;" onclick="switchCouncilTab('schedule')">Manage →</button>
          </div>
          ${openDrives.map(dr => `
            <div class="p-3 rounded-4 mb-2" style="background:var(--rw-cream);border:1px solid var(--rw-border);">
              <div class="d-flex justify-content-between align-items-start gap-2 mb-1">
                <span class="fw-bold small" style="color:var(--rw-ink);">${escapeHtml(dr.boothLocation)}</span>
                <span class="rw-badge-active" style="font-size:0.66rem;">Open</span>
              </div>
              <div class="text-muted" style="font-size:0.75rem;"><i class="bi bi-clock me-1"></i>${escapeHtml(dr.schedule)}</div>
              <div class="text-muted mt-1" style="font-size:0.72rem;">${escapeHtml(dr.title)}</div>
            </div>
          `).join("")}
        </div>

        <div class="rw-card-sage p-4">
          <span class="rw-eyebrow" style="color:var(--rw-sage-dark);">FREE STUDENT DONATIONS</span>
          <h6 class="fw-bold mt-1 mb-2" style="color:var(--rw-plum);">Donations from My Listings</h6>
          <p class="small mb-0">Items students donate from My Listings appear in Donation Requests automatically. Donations are always free.</p>
        </div>
      </div>
    </div>
  `;
}

function renderCouncilPledgesView() {
  const pending = state.donations.filter(d => d.status === "Pledged" && matchesCouncilSearch(d));
  const recentlyConfirmed = state.donations.filter(d => d.status !== "Pledged" && matchesCouncilSearch(d));

  return `
    ${renderCouncilKpiRow()}

    <div class="rw-card p-4 mb-4">
      <div class="d-flex flex-wrap justify-content-between align-items-center gap-2 mb-3">
        <div>
          <h5 class="fw-bold mb-0" style="color:var(--rw-plum);">Donation Requests (${pending.length})</h5>
          <div class="small text-muted">Check each item and confirm its drop-off at a Student Council booth.</div>
        </div>
      </div>

      ${pending.length === 0 ? `
        <div class="p-5 rounded-4 text-center" style="background:var(--rw-cream);">
          <i class="bi bi-inbox fs-2 text-muted"></i>
          <h6 class="fw-bold mt-2 mb-1" style="color:var(--rw-plum);">All donation requests have been reviewed</h6>
          <p class="small text-muted mb-3">New requests from the Donate form or My Listings will appear here.</p>
          <button type="button" class="btn btn-sm btn-rw-primary" onclick="switchCouncilTab('inventory')">Go to Inventory &amp; Distribution</button>
        </div>
      ` : pending.map(d => renderPledgeRowCard(d)).join("")}
    </div>

    ${recentlyConfirmed.length > 0 ? `
      <div class="rw-card p-4">
        <h6 class="fw-bold mb-3" style="color:var(--rw-plum);">Previously Confirmed Receipts (${recentlyConfirmed.length})</h6>
        ${recentlyConfirmed.map(d => renderPledgeRowCard(d)).join("")}
      </div>
    ` : ""}
  `;
}

function setCouncilInvFilter(key, val) {
  ui[key] = val;
  render();
}

function renderCouncilInventoryView() {
  const categories = ["All", "Tops & shirts", "Pants & skirts", "Outerwear", "Dresses", "Accessories"];
  const sizes = ["All", "XS", "S", "M", "L", "XL", "28", "Free Size"];

  const allInventory = state.donations.filter(d => d.status === "Received on Campus" || isDonationDistributed(d));
  const filtered = allInventory.filter(d => {
    if (!matchesCouncilSearch(d)) return false;
    if (ui.councilInvStatus === "Collected" && d.status !== "Received on Campus") return false;
    if (ui.councilInvStatus === "Distributed" && !isDonationDistributed(d)) return false;
    if (ui.councilInvCategory !== "All" && d.category !== ui.councilInvCategory) return false;
    if (ui.councilInvSize !== "All" && getDonationSize(d) !== ui.councilInvSize) return false;
    return true;
  });

  const collectedCount = allInventory.filter(d => d.status === "Received on Campus").length;
  const distributedCount = allInventory.filter(d => isDonationDistributed(d)).length;

  return `
    <!-- Filter Bar -->
    <div class="rw-card p-3 p-lg-4 mb-4">
      <div class="row g-3 align-items-end">
        <div class="col-lg-4">
          <label class="rw-form-label">Inventory Stage</label>
          <div class="d-flex flex-wrap gap-1">
            <button type="button" class="rw-filter-pill ${ui.councilInvStatus === "Collected" ? "active" : ""}" onclick="setCouncilInvFilter('councilInvStatus', 'Collected')">
              In Stock (${collectedCount})
            </button>
            <button type="button" class="rw-filter-pill ${ui.councilInvStatus === "Distributed" ? "active" : ""}" onclick="setCouncilInvFilter('councilInvStatus', 'Distributed')">
              Distributed (${distributedCount})
            </button>
            <button type="button" class="rw-filter-pill ${ui.councilInvStatus === "All" ? "active" : ""}" onclick="setCouncilInvFilter('councilInvStatus', 'All')">
              All (${allInventory.length})
            </button>
          </div>
        </div>

        <div class="col-sm-6 col-lg-3">
          <label class="rw-form-label">Category</label>
          <select class="form-select rw-select form-select-sm" onchange="setCouncilInvFilter('councilInvCategory', this.value)">
            ${categories.map(c => `<option value="${c}" ${ui.councilInvCategory === c ? "selected" : ""}>${c === "All" ? "All categories" : c}</option>`).join("")}
          </select>
        </div>

        <div class="col-sm-6 col-lg-5">
          <label class="rw-form-label">Filter by Size</label>
          <div class="d-flex flex-wrap gap-1">
            ${sizes.map(s => `
              <button type="button" class="rw-filter-pill py-1 px-2 ${ui.councilInvSize === s ? "active" : ""}" style="font-size:0.75rem;" onclick="setCouncilInvFilter('councilInvSize', '${s}')">${s}</button>
            `).join("")}
          </div>
        </div>
      </div>
    </div>

    <!-- Inventory Items List -->
    <div class="rw-card p-4">
      <div class="d-flex justify-content-between align-items-center mb-3">
        <h5 class="fw-bold mb-0" style="color:var(--rw-plum);">Collected Garment Inventory (${filtered.length})</h5>
        <span class="council-fee-tag">₱0 Student Distribution Fee</span>
      </div>

      ${filtered.length === 0 ? `
        <div class="p-5 rounded-4 text-center" style="background:var(--rw-cream);">
          <i class="bi bi-box-seam fs-2 text-muted"></i>
          <h6 class="fw-bold mt-2 mb-1" style="color:var(--rw-plum);">No inventory items match these filters</h6>
          <p class="small text-muted mb-3">Try changing the filters or check Donation Requests for items waiting to be dropped off.</p>
          <div class="d-flex justify-content-center gap-2">
            <button type="button" class="btn btn-sm btn-rw-outline" onclick="ui.councilInvCategory='All'; ui.councilInvSize='All'; ui.councilInvStatus='All'; render();">Reset Filters</button>
            <button type="button" class="btn btn-sm btn-rw-primary" onclick="switchCouncilTab('pledges')">Check Donation Requests</button>
          </div>
        </div>
      ` : filtered.map(d => {
        const donor = state.users[d.donorId] || { name: "WMSU Student" };
        const size = getDonationSize(d);
        const booth = getDonationBooth(d);
        const cleanTitle = String(d.itemName || "").replace(/\s*\([^)]+\)\s*$/, "");
        const distributed = isDonationDistributed(d);

        return `
          <div class="p-3 rounded-4 border bg-white mb-2">
            <div class="d-flex flex-wrap align-items-center justify-content-between gap-3">
              <div class="d-flex align-items-center gap-3 min-w-0 flex-grow-1">
                <img src="${getDonationThumb(d)}" class="council-item-thumb" alt="${escapeHtml(cleanTitle)}" />
                <div class="min-w-0">
                  <div class="d-flex flex-wrap align-items-center gap-2 mb-1">
                    <span class="fw-bold" style="color:var(--rw-ink);">${escapeHtml(cleanTitle)}</span>
                    <span class="badge bg-light text-dark border rounded-pill" style="font-size:0.7rem;">Size ${escapeHtml(size)}</span>
                    <span class="badge rounded-pill" style="background:var(--rw-cream-deep);color:var(--rw-ink);font-size:0.7rem;">${escapeHtml(d.category)}</span>
                    <span class="council-fee-tag">₱0 Fee</span>
                  </div>
                  <div class="small text-muted">
                    Condition: <strong class="text-dark">${escapeHtml(d.condition)}</strong> ·
                    Donor: ${escapeHtml(donor.name)} (<span style="color:var(--rw-sage-dark);">Verified WMSU</span>) ·
                    Booth: <strong>${escapeHtml(booth)}</strong>
                  </div>
                  ${d.receivedAt ? `<div class="text-muted mt-1" style="font-size:0.73rem;"><i class="bi bi-check2 me-1"></i>Logged at booth: ${escapeHtml(d.receivedAt)} · Ref <code>${d.id}</code></div>` : ""}
                  ${distributed && d.turnoverNote ? `<div class="small fw-semibold mt-1" style="color:var(--rw-sage-dark);"><i class="bi bi-check2-all me-1"></i>${escapeHtml(d.turnoverNote)}${d.distributedAt ? ` (${escapeHtml(d.distributedAt)})` : ""}</div>` : ""}
                </div>
              </div>

              <div class="d-flex align-items-center gap-2 flex-shrink-0">
                ${!distributed ? `
                  <span class="rw-badge-active">Collected</span>
                  <button type="button" class="btn btn-sm btn-rw-primary py-2 px-3" onclick="openDistributeDonationModal('${d.id}')">
                    <i class="bi bi-bag-heart me-1"></i>Mark Distributed
                  </button>
                ` : `
                  <span class="rw-badge-completed"><i class="bi bi-check-circle-fill me-1"></i>Distributed</span>
                `}
              </div>
            </div>
          </div>
        `;
      }).join("")}
    </div>
  `;
}

function renderCouncilScheduleView() {
  const boothOptions = [
    "WMSU Student Council Booth",
    "WMSU Main Gate (Normal Rd.)",
    "CCS Building Ground Lobby",
    "University Library Lobby",
    "Campus Covered Court Entrance"
  ];

  return `
    <div class="row g-4 align-items-start">
      <!-- Active Campus Drop-Off Points & Collection Hours -->
      <div class="col-lg-7">
        <div class="rw-card p-4">
          <div class="d-flex justify-content-between align-items-center mb-3">
            <div>
              <h5 class="fw-bold mb-0" style="color:var(--rw-plum);">Drop-Off Booths &amp; Hours</h5>
              <div class="small text-muted">These booths and hours also appear in the Donate form and Donate Item Instead option.</div>
            </div>
          </div>

          <div class="d-flex flex-column gap-3">
            ${state.drives.map(dr => {
              const pledgeCount = state.donations.filter(d => d.driveId === dr.id).length;
              return `
                <div class="p-3 rounded-4 border" style="background:var(--rw-cream);">
                  <div class="d-flex flex-wrap justify-content-between align-items-start gap-2 mb-2">
                    <div>
                      <div class="d-flex align-items-center gap-2 flex-wrap">
                        <span class="fw-bold" style="color:var(--rw-ink);">${escapeHtml(dr.title)}</span>
                        <span class="${dr.status === "Open" ? "rw-badge-active" : "rw-badge-reserved"}">${dr.status}</span>
                      </div>
                      <div class="text-muted" style="font-size:0.75rem;">${escapeHtml(dr.organizer)}</div>
                    </div>
                    <span class="badge bg-white text-dark border rounded-pill">${pledgeCount} item${pledgeCount === 1 ? "" : "s"}</span>
                  </div>

                  <div class="p-2 px-3 rounded-3 bg-white border small mb-2">
                    <div class="mb-1"><i class="bi bi-geo-alt-fill me-1" style="color:var(--rw-plum);"></i><strong>Drop-off Point:</strong> ${escapeHtml(dr.boothLocation)}</div>
                    <div class="mb-1"><i class="bi bi-clock-fill me-1" style="color:var(--rw-sage-dark);"></i><strong>Collection Hours:</strong> ${escapeHtml(dr.schedule)}</div>
                    <div class="text-muted" style="font-size:0.76rem;"><i class="bi bi-tags me-1"></i><strong>Accepted:</strong> ${escapeHtml(dr.acceptedCategories || "Clean wearable student garments")}</div>
                  </div>

                  <div class="d-flex flex-wrap gap-2 mt-2">
                    <button type="button" class="btn-seller-action btn-seller-plum" onclick="openEditDriveScheduleModal('${dr.id}')">
                      <i class="bi bi-pencil-square me-1"></i>Edit Booth &amp; Hours
                    </button>
                    <button type="button" class="btn-seller-action" onclick="toggleDriveStatus('${dr.id}')">
                      ${dr.status === "Open" ? '<i class="bi bi-pause-circle me-1"></i>Stop Accepting Donations' : '<i class="bi bi-play-circle me-1"></i>Accept Donations'}
                    </button>
                  </div>
                </div>
              `;
            }).join("")}
          </div>
        </div>
      </div>

      <!-- Add New Drop-Off Booth -->
      <div class="col-lg-5">
        <div class="rw-card p-4">
          <span class="rw-eyebrow">ADD A NEW DROP-OFF BOOTH</span>
          <h5 class="fw-bold mt-1 mb-1" style="color:var(--rw-plum);">Add a Drop-Off Booth</h5>
          <p class="small text-muted mb-3">Open a new Student Council drop-off window at an approved WMSU location.</p>

          <form onsubmit="createCouncilDrive(event)">
            <div class="mb-3">
              <label class="rw-form-label">Booth or Collection Name *</label>
              <input type="text" class="form-control rw-input" id="newDriveTitle" placeholder="e.g., Finals Week Commuter Coat & Shirt Drive" required />
            </div>
            <div class="mb-3">
              <label class="rw-form-label">Booth Location *</label>
              <select class="form-select rw-select" id="newDriveBooth" required>
                ${boothOptions.map(b => `<option value="${b}">${b}</option>`).join("")}
              </select>
            </div>
            <div class="mb-3">
              <label class="rw-form-label">Drop-Off Days &amp; Hours *</label>
              <input type="text" class="form-control rw-input" id="newDriveSched" placeholder="e.g., Mon–Fri · 9:00 AM – 4:30 PM" required />
            </div>
            <div class="mb-3">
              <label class="rw-form-label">Accepted Clothing Categories *</label>
              <input type="text" class="form-control rw-input" id="newDriveCats" value="Clean tops, pants, cardigans, everyday campus wear" required />
            </div>
            <button type="submit" class="btn btn-rw-primary w-100">
              <i class="bi bi-calendar-plus me-1"></i>Publish Drop-Off Schedule
            </button>
          </form>
        </div>
      </div>
    </div>
  `;
}

function councilConfirmBoothDropoff(donId) {
  const d = state.donations.find(x => x.id === donId);
  if (!d) return;
  const nowStr = new Date().toLocaleString("en-PH", { dateStyle: "medium", timeStyle: "short" });
  d.status = "Received on Campus";
  d.receivedAt = nowStr;
  if (!d.boothLocation) d.boothLocation = getDonationBooth(d);
  saveState();
  render();
  showToast(`Confirmed drop-off for "${d.itemName}" at ${d.boothLocation}! Moved to Inventory & Distribution.`);
}

// Keep alias in case called anywhere
function councilReceiveDonation(donId) {
  councilConfirmBoothDropoff(donId);
}

function openDistributeDonationModal(donId) {
  const d = state.donations.find(x => x.id === donId);
  if (!d) return;
  const donor = state.users[d.donorId] || { name: "WMSU Student" };
  const cleanTitle = String(d.itemName || "").replace(/\s*\([^)]+\)\s*$/, "");
  document.getElementById("distDonId").value = donId;
  document.getElementById("distOfficerNote").value = "";
  document.getElementById("distDonSummary").innerHTML = `
    <div class="d-flex align-items-center gap-3">
      <img src="${getDonationThumb(d)}" class="council-item-thumb" alt="${escapeHtml(cleanTitle)}" />
      <div>
        <div class="fw-bold">${escapeHtml(cleanTitle)} · Size ${escapeHtml(getDonationSize(d))}</div>
        <div class="text-muted">${escapeHtml(d.category)} · ${escapeHtml(d.condition)} · Donor: ${escapeHtml(donor.name)}</div>
        <div class="text-muted" style="font-size:0.74rem;">Ref <code>${d.id}</code> · ₱0 Student Distribution Fee</div>
      </div>
    </div>
  `;
  new bootstrap.Modal(document.getElementById("distributeDonationModal")).show();
}

function submitCouncilDistribution(e) {
  e.preventDefault();
  const donId = document.getElementById("distDonId").value;
  const batch = document.getElementById("distBatchSelect").value;
  const note = document.getElementById("distOfficerNote").value.trim();
  const d = state.donations.find(x => x.id === donId);
  if (!d) return;

  const nowStr = new Date().toLocaleString("en-PH", { dateStyle: "medium", timeStyle: "short" });
  d.status = "Distributed";
  d.distributedAt = nowStr;
  d.turnoverNote = note ? `${batch} — ${note}` : `Distributed via ${batch} (₱0 fee).`;

  saveState();
  bootstrap.Modal.getInstance(document.getElementById("distributeDonationModal")).hide();
  render();
  showToast(`"${d.itemName}" marked Distributed to WMSU students!`);
}

function toggleDriveStatus(driveId) {
  const dr = state.drives.find(d => d.id === driveId);
  if (!dr) return;
  dr.status = dr.status === "Open" ? "Paused" : "Open";
  saveState();
  render();
  showToast(`"${dr.boothLocation}" schedule is now ${dr.status}.`, "info");
}

function openEditDriveScheduleModal(driveId) {
  const dr = state.drives.find(d => d.id === driveId);
  if (!dr) return;
  const boothOptions = [
    "WMSU Student Council Booth",
    "WMSU Main Gate (Normal Rd.)",
    "CCS Building Ground Lobby",
    "University Library Lobby",
    "Campus Covered Court Entrance"
  ];
  if (!boothOptions.includes(dr.boothLocation)) boothOptions.unshift(dr.boothLocation);

  document.getElementById("editDriveId").value = dr.id;
  document.getElementById("editDriveTitle").value = dr.title;
  document.getElementById("editDriveBooth").innerHTML = boothOptions
    .map(b => `<option value="${escapeHtml(b)}" ${b === dr.boothLocation ? "selected" : ""}>${escapeHtml(b)}</option>`).join("");
  document.getElementById("editDriveSchedule").value = dr.schedule;
  document.getElementById("editDriveCategories").value = dr.acceptedCategories || "Clean wearable student clothing";
  new bootstrap.Modal(document.getElementById("editDriveScheduleModal")).show();
}

function submitEditDriveSchedule(e) {
  e.preventDefault();
  const dr = state.drives.find(d => d.id === document.getElementById("editDriveId").value);
  if (!dr) return;
  dr.title = document.getElementById("editDriveTitle").value.trim();
  dr.boothLocation = document.getElementById("editDriveBooth").value;
  dr.schedule = document.getElementById("editDriveSchedule").value.trim();
  dr.acceptedCategories = document.getElementById("editDriveCategories").value.trim();
  saveState();
  bootstrap.Modal.getInstance(document.getElementById("editDriveScheduleModal")).hide();
  render();
  showToast(`Updated schedule for ${dr.boothLocation}!`);
}

function createCouncilDrive(e) {
  e.preventDefault();
  const booth = document.getElementById("newDriveBooth").value;
  state.drives.unshift({
    id: "drv-" + Date.now(),
    title: document.getElementById("newDriveTitle").value.trim(),
    organizer: "WMSU Student Council",
    boothLocation: booth,
    schedule: document.getElementById("newDriveSched").value.trim(),
    acceptedCategories: document.getElementById("newDriveCats")?.value.trim() || "Clean wearable everyday student clothing",
    status: "Open",
    note: "Coordinated internally by WMSU Student Council at ₱0 fee."
  });
  saveState();
  render();
  showToast(`New drop-off schedule published at ${booth}!`);
}

/* =========================================================
   08 — REWEAR ADMIN PORTAL (240px Sidebar Governance Layout)
   ========================================================= */
function getAdminMetrics() {
  const verifiedUsers = Object.values(state.users).filter(u => u.verified);
  const pendingVerCount = state.pendingVerifications.filter(v => v.status === "Pending").length;
  const openFlagsCount = state.moderationReports.filter(r => r.status === "Open").length;

  const gmv = state.receipts.reduce((s, r) => s + Number(r.itemPrice || 0), 0);
  const commission = state.receipts.reduce((s, r) => s + Number(r.platformFee || 0), 0);
  const netSellerPayouts = state.receipts.reduce((s, r) => s + Number(r.netSellerPayout || 0), 0);

  const completedRes = state.reservations.filter(r => r.status === "Completed");
  const failedRes = state.reservations.filter(r => r.status === "No-Show" || r.status === "Cancelled");
  const settledTotal = completedRes.length + failedRes.length;
  const completionRate = settledTotal > 0 ? Math.round((completedRes.length / settledTotal) * 100) : 100;

  return {
    verifiedUsers,
    pendingVerCount,
    openFlagsCount,
    gmv,
    commission,
    netSellerPayouts,
    completedRes,
    failedRes,
    completionRate
  };
}

function switchAdminTab(tab) {
  ui.adminTab = tab;
  ui.adminSidebarOpen = false;
  render();
  window.scrollTo({ top: 0, behavior: "smooth" });
}

function toggleAdminSidebar(openState) {
  ui.adminSidebarOpen = typeof openState === "boolean" ? openState : !ui.adminSidebarOpen;
  const sb = document.getElementById("adminSidebar");
  const bd = document.getElementById("adminSidebarBackdrop");
  if (sb) sb.classList.toggle("open", ui.adminSidebarOpen);
  if (bd) bd.classList.toggle("open", ui.adminSidebarOpen);
}

function handleAdminSearch(val) {
  ui.adminSearch = val;
  const body = document.getElementById("adminWorkspaceBody");
  if (body) {
    body.innerHTML = renderAdminWorkspaceContent();
  }
}

function matchesAdminQuery(text) {
  const q = (ui.adminSearch || "").trim().toLowerCase();
  if (!q) return true;
  return String(text || "").toLowerCase().includes(q);
}

function renderAdminPortal() {
  const m = getAdminMetrics();

  const pageMeta = {
    overview: {
      title: "Dashboard",
      subtitle: "Track sales, service fees, student accounts, and successful meetups."
    },
    verification: {
      title: "Verify Students",
      subtitle: "Review student accounts and WMSU IDs before approving them to buy and sell."
    },
    moderation: {
      title: "Listings & Reports",
      subtitle: "Check item photos, condition notes, and reports. Remove posts that break the rules."
    },
    disputes: {
      title: "Orders & Issues",
      subtitle: "Review campus meetups, cancellation times, and missed meetup records."
    },
    commission: {
      title: "Fees & Receipts",
      subtitle: "View completed sales and the 10% service fee collected from each sale."
    }
  }[ui.adminTab] || { title: "Dashboard", subtitle: "" };

  return `
    <div class="council-shell">
      <div class="council-sidebar-backdrop ${ui.adminSidebarOpen ? "open" : ""}" id="adminSidebarBackdrop" onclick="toggleAdminSidebar(false)"></div>

      <!-- Fixed 240px Left Governance Sidebar -->
      <aside class="council-sidebar ${ui.adminSidebarOpen ? "open" : ""}" id="adminSidebar">
        <div class="px-2 mb-3">
          <div class="d-flex align-items-center justify-content-between">
            <a href="#" class="text-decoration-none d-flex flex-column" onclick="switchAdminTab('overview'); return false;">
              <span class="rw-brand-name" role="img" aria-label="ReWear"><span class="rw-brand-monogram" aria-hidden="true"><img src="assets/rewear-mark.png" alt="" /></span><span>ewear</span></span>
              <span class="rw-brand-tagline">RELOVE. REUSE. REPEAT.</span>
            </a>
            <button type="button" class="btn btn-sm btn-link text-muted d-lg-none p-0" onclick="toggleAdminSidebar(false)">
              <i class="bi bi-x-lg"></i>
            </button>
          </div>
          <div class="mt-3">
            <span class="admin-role-badge">
              <i class="bi bi-shield-check"></i>ReWear Admin
            </span>
          </div>
        </div>

        <div class="px-2 mb-2">
          <span class="rw-form-label" style="font-size:0.66rem;">GOVERNANCE MENU</span>
        </div>

        <nav class="council-nav-list">
          <button type="button" class="council-nav-btn ${ui.adminTab === "overview" ? "active" : ""}" onclick="switchAdminTab('overview')">
            <span><i class="bi bi-speedometer2 me-2"></i>Dashboard</span>
          </button>
          <button type="button" class="council-nav-btn ${ui.adminTab === "verification" ? "active" : ""}" onclick="switchAdminTab('verification')">
            <span><i class="bi bi-person-check me-2"></i>Verify Students</span>
            <span class="council-nav-count">${m.pendingVerCount}</span>
          </button>
          <button type="button" class="council-nav-btn ${ui.adminTab === "moderation" ? "active" : ""}" onclick="switchAdminTab('moderation')">
            <span><i class="bi bi-shield-exclamation me-2"></i>Listings &amp; Reports</span>
            ${m.openFlagsCount > 0 ? `<span class="council-nav-count council-nav-count-muted">${m.openFlagsCount}</span>` : ""}
          </button>
          <button type="button" class="council-nav-btn ${ui.adminTab === "disputes" ? "active" : ""}" onclick="switchAdminTab('disputes')">
            <span><i class="bi bi-exclamation-octagon me-2"></i>Orders &amp; Issues</span>
          </button>
          <button type="button" class="council-nav-btn ${ui.adminTab === "commission" ? "active" : ""}" onclick="switchAdminTab('commission')">
            <span><i class="bi bi-receipt-cutoff me-2"></i>Fees &amp; Receipts</span>
          </button>
        </nav>

        <div class="council-sidebar-footer">
          <div class="p-3 rounded-4 mb-2 small" style="background:var(--rw-cream);border:1px solid var(--rw-border);">
            <div class="fw-bold mb-1" style="color:var(--rw-plum);font-size:0.78rem;"><i class="bi bi-lock-fill me-1"></i>Marketplace Rules</div>
            <div class="text-muted" style="font-size:0.72rem;line-height:1.4;">10% fee on completed sales · Cancel at least 4 hours before a meetup · Accounts pause after 2 missed meetups.</div>
          </div>
          <button type="button" class="btn btn-sm btn-rw-outline w-100 py-1" style="font-size:0.76rem;" onclick="switchRole('student')">
            <i class="bi bi-arrow-left-right me-1"></i>Student Marketplace
          </button>
        </div>
      </aside>

      <!-- Main Admin Governance Workspace -->
      <div class="council-main">
        <!-- Compact Top Utility Bar -->
        <header class="council-topbar">
          <div class="d-flex align-items-center gap-2 min-w-0">
            <button type="button" class="btn btn-sm btn-rw-outline d-lg-none px-2 py-1" onclick="toggleAdminSidebar(true)" title="Open menu">
              <i class="bi bi-list fs-5"></i>
            </button>
            <div class="min-w-0">
              <h5 class="fw-bold mb-0 text-truncate" style="color:var(--rw-plum);">${pageMeta.title}</h5>
              <div class="text-muted d-none d-md-block text-truncate" style="font-size:0.76rem;">${pageMeta.subtitle}</div>
            </div>
          </div>

          <div class="d-flex align-items-center gap-3 flex-wrap">
            <div class="council-search-wrap">
              <i class="bi bi-search"></i>
              <input
                type="text"
                id="adminSearchInput"
                class="council-search-input"
                placeholder="Search student, ID, item, or receipt..."
                value="${escapeHtml(ui.adminSearch)}"
                oninput="handleAdminSearch(this.value)"
              />
            </div>

            <div class="d-flex align-items-center gap-2 ps-2 border-start">
              <span class="rw-avatar" style="background:var(--rw-peach);color:var(--rw-plum);width:34px;height:34px;font-size:0.8rem;">AD</span>
              <div class="lh-sm d-none d-sm-block">
                <div class="fw-bold" style="font-size:0.8rem;color:var(--rw-ink);">Khem A. Paliqueron</div>
                <div class="text-muted" style="font-size:0.69rem;">ReWear Admin · Governance</div>
              </div>
            </div>
          </div>
        </header>

        <!-- Dynamic Workspace Content -->
        <div class="council-workspace" id="adminWorkspaceBody">
          ${renderAdminWorkspaceContent()}
        </div>
      </div>
    </div>
  `;
}

function renderAdminWorkspaceContent() {
  if (ui.adminTab === "verification") return renderAdminVerificationView();
  if (ui.adminTab === "moderation") return renderAdminModerationView();
  if (ui.adminTab === "disputes") return renderAdminDisputesView();
  if (ui.adminTab === "commission") return renderAdminCommissionView();
  return renderAdminOverviewView();
}

function renderAdminKpiRow() {
  const m = getAdminMetrics();
  const activeOrdersCount = state.reservations.filter(r => r.status === "Reserved").length;

  return `
    <div class="row g-3 mb-4">
      <div class="col-sm-6 col-xl-3">
        <div class="council-kpi-card">
          <div class="d-flex justify-content-between align-items-start mb-2">
            <span class="small fw-semibold text-muted">Total Sales</span>
            <span class="council-kpi-icon" style="background:var(--rw-plum-soft);color:var(--rw-plum);"><i class="bi bi-cash-stack"></i></span>
          </div>
          <div>
            <div class="kpi-value mb-1">${formatPhp(m.gmv)}</div>
            <span class="council-fee-tag">${m.completedRes.length} completed sales</span>
          </div>
        </div>
      </div>

      <div class="col-sm-6 col-xl-3">
        <div class="council-kpi-card">
          <div class="d-flex justify-content-between align-items-start mb-2">
            <span class="small fw-semibold text-muted">10% Service Fee</span>
            <span class="council-kpi-icon" style="background:var(--rw-sage-soft);color:var(--rw-sage-dark);"><i class="bi bi-percent"></i></span>
          </div>
          <div>
            <div class="kpi-value mb-1" style="color:var(--rw-sage-dark);">${formatPhp(m.commission)}</div>
            <span class="council-fee-tag">Seller earnings: ${formatPhp(m.netSellerPayouts)}</span>
          </div>
        </div>
      </div>

      <div class="col-sm-6 col-xl-3">
        <div class="council-kpi-card">
          <div class="d-flex justify-content-between align-items-start mb-2">
            <span class="small fw-semibold text-muted">Active Verified Students</span>
            <span class="council-kpi-icon" style="background:var(--rw-peach-soft);color:#8A5400;"><i class="bi bi-patch-check"></i></span>
          </div>
          <div>
            <div class="kpi-value mb-1">${m.verifiedUsers.length}</div>
            <span class="council-fee-tag">${m.pendingVerCount} waiting for ID review</span>
          </div>
        </div>
      </div>

      <div class="col-sm-6 col-xl-3">
        <div class="council-kpi-card">
          <div class="d-flex justify-content-between align-items-start mb-2">
            <span class="small fw-semibold text-muted">Successful Meetups</span>
            <span class="council-kpi-icon" style="background:#EDF3E9;color:var(--rw-sage-dark);"><i class="bi bi-shield-check"></i></span>
          </div>
          <div>
            <div class="kpi-value mb-1">${m.completionRate}%</div>
            <span class="council-fee-tag">${activeOrdersCount} active meetup${activeOrdersCount === 1 ? "" : "s"}</span>
          </div>
        </div>
      </div>
    </div>
  `;
}

/* ---------- VIEW 1: DASHBOARD OVERVIEW ---------- */
function renderAdminOverviewView() {
  const pendingVers = state.pendingVerifications.filter(v => v.status === "Pending" && matchesAdminQuery(`${v.name} ${v.studentId} ${v.email} ${v.college}`));
  const openReports = state.moderationReports.filter(r => r.status === "Open" && matchesAdminQuery(`${r.type} ${r.targetTitle} ${r.reason} ${r.reportedBy}`));
  const recentReceipts = state.receipts.filter(rc => matchesAdminQuery(`${rc.id} ${rc.reservationId} ${rc.itemTitle} ${rc.buyerName} ${rc.sellerName}`)).slice(0, 4);

  return `
    ${renderAdminKpiRow()}

    <div class="row g-4 align-items-start">
      <!-- Pending Student Verifications -->
      <div class="col-lg-6">
        <div class="rw-card p-4 h-100">
          <div class="d-flex justify-content-between align-items-center mb-3">
            <div>
              <h6 class="fw-bold mb-0" style="color:var(--rw-plum);"><i class="bi bi-person-badge me-2"></i>Pending WMSU Student Verifications</h6>
              <div class="text-muted" style="font-size:0.75rem;">Approve official @wmsu.edu.ph accounts for campus trading.</div>
            </div>
            <button type="button" class="btn btn-sm btn-rw-outline py-1 px-3" onclick="switchAdminTab('verification')">View All →</button>
          </div>

          ${pendingVers.length === 0 ? `
            <div class="p-4 rounded-4 text-center" style="background:var(--rw-cream);">
              <i class="bi bi-check2-circle fs-3" style="color:var(--rw-sage-dark);"></i>
              <div class="fw-bold small mt-1" style="color:var(--rw-plum);">Verification queue clear</div>
              <div class="text-muted" style="font-size:0.75rem;">All pending WMSU student registrations have been reviewed.</div>
            </div>
          ` : pendingVers.slice(0, 3).map(v => renderVerificationCard(v)).join("")}
        </div>
      </div>

      <!-- Open Moderation & 4-Hr Alerts -->
      <div class="col-lg-6">
        <div class="rw-card p-4 h-100">
          <div class="d-flex justify-content-between align-items-center mb-3">
            <div>
              <h6 class="fw-bold mb-0" style="color:var(--rw-plum);"><i class="bi bi-shield-exclamation me-2"></i>Reports &amp; Marketplace Alerts</h6>
              <div class="text-muted" style="font-size:0.75rem;">Item condition reports, upcoming meetups, and missed meetups.</div>
            </div>
            <div class="d-flex gap-1">
              <button type="button" class="btn btn-sm btn-rw-soft py-1 px-2" style="font-size:0.75rem;" onclick="switchAdminTab('moderation')">Listings</button>
              <button type="button" class="btn btn-sm btn-rw-outline py-1 px-2" style="font-size:0.75rem;" onclick="switchAdminTab('disputes')">Missed Meetups</button>
            </div>
          </div>

          ${openReports.length === 0 ? `
            <div class="p-4 rounded-4 text-center" style="background:var(--rw-cream);">
              <i class="bi bi-shield-check fs-3" style="color:var(--rw-sage-dark);"></i>
              <div class="fw-bold small mt-1" style="color:var(--rw-plum);">No open policy alerts</div>
              <div class="text-muted" style="font-size:0.75rem;">All marketplace listings and handoffs are in good standing.</div>
            </div>
          ` : openReports.map(r => `
            <div class="p-3 rounded-4 border bg-white mb-2 small">
              <div class="d-flex justify-content-between align-items-start gap-2 mb-1">
                <span class="fw-bold" style="color:var(--rw-ink);">${escapeHtml(r.type)}: ${escapeHtml(r.targetTitle)}</span>
                <span class="rw-badge-reserved">${escapeHtml(r.status)}</span>
              </div>
              <div class="text-muted mb-2">${escapeHtml(r.reason)} <span class="opacity-75">· by ${escapeHtml(r.reportedBy)}</span></div>
              <div class="d-flex flex-wrap gap-2">
                <button type="button" class="btn-seller-action btn-seller-sage" onclick="resolveReport('${r.id}', 'Resolved')">Mark Resolved</button>
                ${String(r.targetId || "").startsWith("itm-") ? `
                  <button type="button" class="btn-seller-action" onclick="switchAdminTab('moderation')">Inspect Listing</button>
                ` : `
                  <button type="button" class="btn-seller-action" onclick="switchAdminTab('disputes')">Review Order</button>
                `}
              </div>
            </div>
          `).join("")}
        </div>
      </div>

      <!-- Recent Commission & PIN-Verified Receipts Preview -->
      <div class="col-12">
        <div class="rw-card p-4">
          <div class="d-flex flex-wrap justify-content-between align-items-center gap-2 mb-3">
            <div>
              <h6 class="fw-bold mb-0" style="color:var(--rw-plum);"><i class="bi bi-receipt-cutoff me-2"></i>Recent Sale Receipts</h6>
              <div class="text-muted" style="font-size:0.75rem;">See the 10% service fee for each completed sale.</div>
            </div>
            <button type="button" class="btn btn-sm btn-rw-primary py-1 px-3" onclick="switchAdminTab('commission')">View All Fees &amp; Receipts →</button>
          </div>
          ${renderAdminCommissionTable(recentReceipts)}
        </div>
      </div>
    </div>
  `;
}

/* ---------- VIEW 2: STUDENT VERIFICATION ---------- */
function setAdminFilter(key, val) {
  ui[key] = val;
  render();
}

function renderVerificationCard(v) {
  const collegeCode = v.college.match(/\(([^)]+)\)/)?.[1] || v.college;
  return `
    <div class="p-3 rounded-4 border bg-white mb-2">
      <div class="d-flex flex-wrap justify-content-between align-items-center gap-3">
        <div class="d-flex align-items-center gap-3 min-w-0">
          <span class="rw-avatar" style="background:var(--rw-plum-soft);color:var(--rw-plum);">${escapeHtml(v.name[0] || "S")}</span>
          <div class="min-w-0">
            <div class="d-flex flex-wrap align-items-center gap-2">
              <span class="fw-bold" style="color:var(--rw-ink);">${escapeHtml(v.name)}</span>
              <span class="badge bg-light text-dark border rounded-pill" style="font-size:0.7rem;">ID: ${escapeHtml(v.studentId)}</span>
              <span class="badge rounded-pill" style="background:var(--rw-cream-deep);color:var(--rw-plum);font-size:0.7rem;">${escapeHtml(collegeCode)}</span>
            </div>
            <div class="small text-muted text-truncate">
              <i class="bi bi-envelope-check me-1" style="color:var(--rw-sage-dark);"></i><code>${escapeHtml(v.email)}</code> · ${escapeHtml(v.college)}
            </div>
            <div class="text-muted" style="font-size:0.72rem;">Submitted: ${escapeHtml(v.submittedAt)} · WMSU ID Photo Attached</div>
          </div>
        </div>

        <div class="d-flex flex-wrap align-items-center gap-2 flex-shrink-0">
          ${v.status === "Pending" ? `
            <button type="button" class="btn btn-sm btn-rw-primary py-1 px-3" onclick="reviewVerification('${v.id}', 'Approved')">
              <i class="bi bi-patch-check-fill me-1"></i>Approve Verified Badge
            </button>
            <button type="button" class="btn btn-sm btn-outline-danger rounded-pill py-1 px-3" onclick="reviewVerification('${v.id}', 'Rejected')">
              Reject
            </button>
          ` : v.status === "Approved" ? `
            <span class="rw-badge-active"><i class="bi bi-patch-check-fill me-1"></i>Verified Badge Issued</span>
          ` : `
            <span class="badge bg-danger-subtle text-danger rounded-pill px-3 py-1">Rejected</span>
          `}
        </div>
      </div>
    </div>
  `;
}

function renderAdminVerificationView() {
  const filters = ["Pending", "Approved", "Rejected", "All"];
  const filteredQueue = state.pendingVerifications.filter(v => {
    if (ui.adminVerFilter !== "All" && v.status !== ui.adminVerFilter) return false;
    return matchesAdminQuery(`${v.name} ${v.studentId} ${v.email} ${v.college}`);
  });

  const verifiedStudents = Object.values(state.users).filter(u =>
    u.verified && matchesAdminQuery(`${u.name} ${u.studentId} ${u.email} ${u.college}`)
  );

  return `
    <div class="rw-card p-4 mb-4">
      <div class="d-flex flex-wrap justify-content-between align-items-center gap-2 mb-3">
        <div>
          <h5 class="fw-bold mb-0" style="color:var(--rw-plum);">WMSU Student Verification Queue</h5>
          <div class="small text-muted">Verify official <code>@wmsu.edu.ph</code> institutional emails and Student ID numbers before unlocking campus buying &amp; selling.</div>
        </div>
        <div class="d-flex flex-wrap gap-1">
          ${filters.map(f => `
            <button type="button" class="rw-filter-pill py-1 px-3 ${ui.adminVerFilter === f ? "active" : ""}" onclick="setAdminFilter('adminVerFilter', '${f}')">${f}</button>
          `).join("")}
        </div>
      </div>

      ${filteredQueue.length === 0 ? `
        <div class="p-5 rounded-4 text-center" style="background:var(--rw-cream);">
          <i class="bi bi-person-check fs-2" style="color:var(--rw-sage-dark);"></i>
          <h6 class="fw-bold mt-2 mb-1" style="color:var(--rw-plum);">No ${ui.adminVerFilter === "All" ? "" : ui.adminVerFilter.toLowerCase() + " "}verification requests</h6>
          <p class="small text-muted mb-0">Switch to Guest (Unverified) in the top demo bar to test submitting a new WMSU student registration live.</p>
        </div>
      ` : filteredQueue.map(v => renderVerificationCard(v)).join("")}
    </div>

    <div class="rw-card p-4">
      <h6 class="fw-bold mb-3" style="color:var(--rw-plum);"><i class="bi bi-people me-2"></i>Active Verified WMSU Students (${verifiedStudents.length})</h6>
      <div class="table-responsive">
        <table class="table admin-audit-table small mb-0">
          <thead>
            <tr>
              <th>Student</th>
              <th>WMSU Student ID</th>
              <th>College</th>
              <th>Institutional Email</th>
              <th>Reliability</th>
              <th class="text-end">Badge Status</th>
            </tr>
          </thead>
          <tbody>
            ${verifiedStudents.map(u => {
              const colShort = u.college.match(/\(([^)]+)\)/)?.[1] || u.college;
              return `
                <tr>
                  <td class="fw-bold" style="color:var(--rw-ink);">${escapeHtml(u.name)}</td>
                  <td><code>${escapeHtml(u.studentId)}</code></td>
                  <td>${escapeHtml(colShort)}</td>
                  <td class="text-muted">${escapeHtml(u.email)}</td>
                  <td><span style="color:#B87D0A;">★ ${u.rating}</span> · ${u.handoffRate}% (${u.strikes}/2 missed meetups)</td>
                  <td class="text-end"><span class="rw-badge-active"><i class="bi bi-patch-check-fill me-1"></i>Verified WMSU</span></td>
                </tr>
              `;
            }).join("")}
          </tbody>
        </table>
      </div>
    </div>
  `;
}

/* ---------- VIEW 3: LISTINGS & MODERATION ---------- */
function renderAdminModerationView() {
  const listingReports = state.moderationReports.filter(r =>
    (String(r.targetId || "").startsWith("itm-") || r.type.toLowerCase().includes("listing")) &&
    matchesAdminQuery(`${r.targetTitle} ${r.reason} ${r.reportedBy}`)
  );

  const flaggedIds = new Set(
    state.moderationReports.filter(r => r.status === "Open" && String(r.targetId || "").startsWith("itm-")).map(r => r.targetId)
  );

  // Inspect active & reserved marketplace listings (exclude Donated / Sold from active moderation or allow All live)
  const liveListings = state.listings.filter(l => l.status === "Available" || l.status === "Reserved");
  const filteredListings = liveListings.filter(l => {
    const seller = state.users[l.sellerId] || { name: "WMSU Student" };
    if (!matchesAdminQuery(`${l.title} ${l.category} ${l.color} ${l.flaws} ${seller.name}`)) return false;
    if (ui.adminModFilter === "Active" && l.status !== "Available") return false;
    if (ui.adminModFilter === "Reserved" && l.status !== "Reserved") return false;
    if (ui.adminModFilter === "Flagged" && !flaggedIds.has(l.id)) return false;
    return true;
  });

  return `
    <!-- Reported / Flagged Listings Queue -->
    <div class="rw-card p-4 mb-4">
      <div class="d-flex justify-content-between align-items-center mb-3">
        <div>
          <h5 class="fw-bold mb-0" style="color:var(--rw-plum);">Flagged Posts &amp; Compliance Reports (${listingReports.filter(r => r.status === "Open").length} open)</h5>
          <div class="small text-muted">Student-submitted listing flags for sizing, photo clarity, or hygiene/flaw disclosures.</div>
        </div>
      </div>

      ${listingReports.length === 0 ? `
        <div class="p-4 rounded-4 text-center" style="background:var(--rw-cream);">
          <div class="small text-muted">No listing reports logged.</div>
        </div>
      ` : listingReports.map(r => {
        const targetItem = state.listings.find(l => l.id === r.targetId);
        return `
          <div class="p-3 rounded-4 border bg-white mb-2 small d-flex flex-wrap justify-content-between align-items-center gap-3">
            <div>
              <div class="d-flex align-items-center gap-2 mb-1">
                <span class="fw-bold" style="color:var(--rw-ink);">${escapeHtml(r.type)}: ${escapeHtml(r.targetTitle)}</span>
                <span class="${r.status === "Open" ? "rw-badge-reserved" : "rw-badge-active"}">${escapeHtml(r.status)}</span>
              </div>
              <div class="text-muted">${escapeHtml(r.reason)} · Reported by <strong>${escapeHtml(r.reportedBy)}</strong> (${escapeHtml(r.createdAt)})</div>
            </div>
            <div class="d-flex flex-wrap gap-2">
              ${targetItem ? `
                <button type="button" class="btn-seller-action" onclick="adminInspectListing('${targetItem.id}')">Inspect Post</button>
              ` : ""}
              ${r.status === "Open" ? `
                <button type="button" class="btn-seller-action btn-seller-sage" onclick="resolveReport('${r.id}', 'Compliant · Dismissed')">Mark Compliant</button>
              ` : ""}
              ${targetItem ? `
                <button type="button" class="btn-seller-delete" onclick="openAdminRemoveListingModal('${targetItem.id}')">Remove Post</button>
              ` : ""}
            </div>
          </div>
        `;
      }).join("")}
    </div>

    <!-- Active Marketplace Listings Compliance Inspector -->
    <div class="rw-card p-4">
      <div class="d-flex flex-wrap justify-content-between align-items-center gap-2 mb-3">
        <div>
          <h5 class="fw-bold mb-0" style="color:var(--rw-plum);">Active Listings Hygiene &amp; Flaw Compliance (${filteredListings.length})</h5>
          <div class="small text-muted">Inspect mandatory 4-point hygiene checklists, exact measurements, and honest flaw disclosures.</div>
        </div>
        <div class="d-flex flex-wrap gap-1">
          ${["All", "Active", "Reserved", "Flagged"].map(f => `
            <button type="button" class="rw-filter-pill py-1 px-3 ${ui.adminModFilter === f ? "active" : ""}" onclick="setAdminFilter('adminModFilter', '${f}')">${f}</button>
          `).join("")}
        </div>
      </div>

      ${filteredListings.length === 0 ? `
        <div class="p-5 rounded-4 text-center" style="background:var(--rw-cream);">
          <i class="bi bi-bag-check fs-2 text-muted"></i>
          <h6 class="fw-bold mt-2 mb-1" style="color:var(--rw-plum);">No listings match this filter</h6>
        </div>
      ` : filteredListings.map(item => {
        const seller = state.users[item.sellerId] || { name: "WMSU Student", college: "WMSU" };
        const hygCount = (item.hygiene || []).length;
        const measCount = Object.keys(item.measurements || {}).length;
        const hasFlawNote = Boolean(item.flaws && item.flaws.trim().length > 0);
        const isFlagged = flaggedIds.has(item.id);
        const fee = Math.round(item.price * REWEAR_CONFIG.platformFeeRate);

        return `
          <div class="p-3 rounded-4 border bg-white mb-2">
            <div class="d-flex flex-wrap align-items-center justify-content-between gap-3">
              <div class="d-flex align-items-center gap-3 min-w-0 flex-grow-1">
                <img src="${item.images[0]}" class="council-item-thumb" alt="${escapeHtml(item.title)}" />
                <div class="min-w-0">
                  <div class="d-flex flex-wrap align-items-center gap-2 mb-1">
                    <span class="fw-bold" style="color:var(--rw-ink);">${escapeHtml(item.title)}</span>
                    <span class="${item.status === "Available" ? "rw-badge-active" : "rw-badge-reserved"}">${item.status === "Available" ? "Active" : "Reserved"}</span>
                    ${isFlagged ? `<span class="rw-offer-alert-pill"><i class="bi bi-flag-fill"></i>Flagged for Review</span>` : ""}
                    <span class="fw-bold small" style="color:var(--rw-plum);">${formatPhp(item.price)} <span class="text-muted fw-normal">(10% fee: ${formatPhp(fee)})</span></span>
                  </div>
                  <div class="small text-muted mb-1">
                    Seller: <strong class="text-dark">${escapeHtml(seller.name)}</strong> (${escapeHtml(seller.college.match(/\(([^)]+)\)/)?.[1] || "WMSU")}) ·
                    ${escapeHtml(item.category)} · Size ${escapeHtml(item.size)} · ${escapeHtml(item.condition)}
                  </div>
                  <div class="d-flex flex-wrap align-items-center gap-1">
                    <span class="compliance-pill ${hygCount >= 4 ? "" : "warn"}"><i class="bi bi-stars"></i>${hygCount}/4 Hygiene</span>
                    <span class="compliance-pill ${measCount >= 3 ? "" : "warn"}"><i class="bi bi-rulers"></i>${measCount}/3 Measurements</span>
                    <span class="compliance-pill ${hasFlawNote ? "" : "warn"}"><i class="bi bi-card-checklist"></i>Flaws: ${escapeHtml((item.flaws || "None").slice(0, 36))}${(item.flaws || "").length > 36 ? "…" : ""}</span>
                  </div>
                </div>
              </div>

              <div class="d-flex align-items-center gap-2 flex-shrink-0">
                <button type="button" class="btn-seller-action" onclick="adminInspectListing('${item.id}')">
                  <i class="bi bi-eye me-1"></i>Inspect
                </button>
                <button type="button" class="btn-seller-delete" onclick="openAdminRemoveListingModal('${item.id}')">
                  <i class="bi bi-trash3 me-1"></i>Remove Post
                </button>
              </div>
            </div>
          </div>
        `;
      }).join("")}
    </div>
  `;
}

function adminInspectListing(listingId) {
  const item = state.listings.find(l => l.id === listingId);
  if (!item) return;
  const seller = state.users[item.sellerId] || { name: "WMSU Student", college: "WMSU" };
  const fee = Math.round(item.price * REWEAR_CONFIG.platformFeeRate);
  document.getElementById("previewListingBody").innerHTML = `
    <div class="row g-3 align-items-start">
      <div class="col-md-5">
        <img src="${item.images[0]}" class="w-100 rounded-4 border mb-2" alt="${escapeHtml(item.title)}" />
        <div class="p-2 px-3 rounded-3 small" style="background:var(--rw-cream);">
          <div><strong>Seller:</strong> ${escapeHtml(seller.name)}</div>
          <div class="text-muted">${escapeHtml(seller.college)}</div>
        </div>
      </div>
      <div class="col-md-7">
        <span class="badge-condition mb-2 d-inline-block">${escapeHtml(item.condition)} · Size ${escapeHtml(item.size)}</span>
        <h4 class="fw-bold mb-1" style="color:var(--rw-plum);">${escapeHtml(item.title)}</h4>
        <div class="fs-5 fw-bold mb-2">${formatPhp(item.price)} <span class="small text-muted fw-normal">(10% service fee: ${formatPhp(fee)})</span></div>
        <p class="small text-muted mb-2">${escapeHtml(item.description)}</p>
        <div class="p-2 px-3 rounded-3 small mb-2" style="background:#EDF3E9;">
          <strong style="color:var(--rw-sage-dark);">Hygiene Declarations (${(item.hygiene || []).length}/4):</strong>
          <div class="mt-1">${(item.hygiene || []).map(h => `<span class="d-block"><i class="bi bi-check-circle-fill me-1" style="color:var(--rw-sage-dark);"></i>${escapeHtml(h)}</span>`).join("")}</div>
        </div>
        <div class="p-2 px-3 rounded-3 small mb-2" style="background:var(--rw-cream);">
          <strong>Measurements:</strong> ${Object.entries(item.measurements || {}).map(([k, v]) => `${escapeHtml(k)}: ${escapeHtml(v)}`).join(" · ")}
        </div>
        <div class="p-2 px-3 rounded-3 small" style="background:var(--rw-peach-soft);">
          <strong>Flaw Disclosure:</strong> ${escapeHtml(item.flaws)}
        </div>
      </div>
    </div>
  `;
  new bootstrap.Modal(document.getElementById("previewListingModal")).show();
}

function openAdminRemoveListingModal(listingId) {
  const item = state.listings.find(l => l.id === listingId);
  if (!item) return;
  const seller = state.users[item.sellerId] || { name: "WMSU Student" };
  document.getElementById("adminRemoveListingId").value = listingId;
  document.getElementById("adminRemoveListingSummary").innerHTML = `
    <div class="d-flex align-items-center gap-3">
      <img src="${item.images[0]}" style="width:52px;height:52px;object-fit:cover;border-radius:10px;" />
      <div>
        <div class="fw-bold">${escapeHtml(item.title)} (${formatPhp(item.price)})</div>
        <div class="text-muted">Seller: ${escapeHtml(seller.name)} · Size ${escapeHtml(item.size)} · ${escapeHtml(item.condition)}</div>
      </div>
    </div>
  `;
  new bootstrap.Modal(document.getElementById("adminRemoveListingModal")).show();
}

function confirmAdminRemoveListing(e) {
  e.preventDefault();
  const listingId = document.getElementById("adminRemoveListingId").value;
  const reason = document.getElementById("adminRemoveReason").value;
  const idx = state.listings.findIndex(l => l.id === listingId);
  if (idx < 0) return;

  const removed = state.listings[idx];
  const seller = state.users[removed.sellerId] || { name: "WMSU Student" };
  const closedAt = new Date().toLocaleString("en-PH", { dateStyle: "medium", timeStyle: "short" });
  archiveListing(removed, `Removed by ReWear Admin: ${reason}`, closedAt);
  state.listings.splice(idx, 1);

  // Cancel any active pending reservations/offers on this removed listing
  state.reservations.forEach(r => {
    if (r.listingId === listingId && r.status === "Reserved") {
      r.status = "Cancelled";
      r.cancellationReason = "Listing removed by ReWear Admin";
      r.closedAt = closedAt;
    }
  });
  if (state.offers) {
    state.offers.forEach(o => {
      if (o.listingId === listingId && (o.status === "Pending" || o.status === "Countered")) o.status = "Declined";
    });
  }

  // Close any open reports for this listing and record moderation action
  state.moderationReports.forEach(r => {
    if (r.targetId === listingId && r.status === "Open") r.status = "Removed by Admin";
  });
  state.moderationReports.unshift({
    id: "rep-" + Math.floor(100 + Math.random() * 899),
    type: "Admin Removal",
    targetTitle: `${removed.title} (${seller.name})`,
    targetId: listingId,
    reportedBy: "ReWear Admin",
    reason: `Removed for moderation violation: ${reason}.`,
    status: "Removed",
    createdAt: "Just now"
  });

  saveState();
  bootstrap.Modal.getInstance(document.getElementById("adminRemoveListingModal")).hide();
  render();
  showToast(`Removed "${removed.title}" from the marketplace.`, "warning");
}

/* ---------- VIEW 4: ORDERS, DISPUTES & STRIKES ---------- */
function renderAdminDisputesView() {
  const orderFilters = [
    { key: "All", label: "All Orders" },
    { key: "Active", label: "Active Reservations" },
    { key: "Window", label: "Inside 4-Hr Window" },
    { key: "Cancelled", label: "Cancellations & No-Shows" },
    { key: "Completed", label: "Completed" }
  ];

  const filteredOrders = state.reservations.filter(res => {
    const item = state.listings.find(l => l.id === res.listingId);
    const buyer = state.users[res.buyerId] || { name: "Buyer" };
    const seller = state.users[res.sellerId] || { name: "Seller" };
    if (!matchesAdminQuery(`${res.id} ${item ? item.title : ""} ${buyer.name} ${seller.name} ${res.handoffPoint} ${res.status}`)) return false;
    if (ui.adminOrderFilter === "Active" && res.status !== "Reserved") return false;
    if (ui.adminOrderFilter === "Window" && !(res.status === "Reserved" && res.insideFourHourWindow !== false)) return false;
    if (ui.adminOrderFilter === "Cancelled" && !(res.status === "Cancelled" || res.status === "No-Show")) return false;
    if (ui.adminOrderFilter === "Completed" && res.status !== "Completed") return false;
    return true;
  });

  const allStudents = Object.values(state.users).filter(u =>
    u.verified && matchesAdminQuery(`${u.name} ${u.studentId} ${u.college} ${u.email}`)
  );

  return `
    <!-- 1. Active Campus Reservations & 4-Hour Window Monitor -->
    <div class="rw-card p-4 mb-4">
      <div class="d-flex flex-wrap justify-content-between align-items-center gap-2 mb-3">
        <div>
          <h5 class="fw-bold mb-0" style="color:var(--rw-plum);">Campus Orders &amp; 4-Hour Window Monitor (${filteredOrders.length})</h5>
          <div class="small text-muted">Track active campus reservations, late-window meetups, and resolve mutual cancellation disputes.</div>
        </div>
        <div class="d-flex flex-wrap gap-1">
          ${orderFilters.map(f => `
            <button type="button" class="rw-filter-pill py-1 px-2 ${ui.adminOrderFilter === f.key ? "active" : ""}" style="font-size:0.75rem;" onclick="setAdminFilter('adminOrderFilter', '${f.key}')">${f.label}</button>
          `).join("")}
        </div>
      </div>

      ${filteredOrders.length === 0 ? `
        <div class="p-4 rounded-4 text-center" style="background:var(--rw-cream);">
          <div class="small text-muted">No campus orders match the selected filter.</div>
        </div>
      ` : filteredOrders.map(res => {
        const item = state.listings.find(l => l.id === res.listingId);
        const buyer = state.users[res.buyerId] || { name: "WMSU Buyer" };
        const seller = state.users[res.sellerId] || { name: "WMSU Seller" };
        const badgeCls = res.status === "Completed" ? "rw-badge-active"
          : res.status === "Reserved" ? "rw-badge-reserved"
          : "badge bg-danger-subtle text-danger rounded-pill";

        return `
          <div class="p-3 rounded-4 border bg-white mb-2">
            <div class="d-flex flex-wrap justify-content-between align-items-center gap-3">
              <div>
                <div class="d-flex flex-wrap align-items-center gap-2 mb-1">
                  <code class="fw-bold" style="color:var(--rw-plum);">${escapeHtml(res.id.toUpperCase())}</code>
                  <span class="fw-bold" style="color:var(--rw-ink);">${escapeHtml(item ? item.title : "Removed Listing")}</span>
                  <span class="${badgeCls}">${escapeHtml(res.status)}</span>
                  ${res.status === "Reserved" && res.insideFourHourWindow !== false ? `
                    <span class="rw-warning-pill"><i class="bi bi-clock-history me-1"></i>Inside 4-hour window</span>
                  ` : ""}
                </div>
                <div class="small text-muted">
                  Buyer: <strong class="text-dark">${escapeHtml(buyer.name)}</strong> →
                  Seller: <strong class="text-dark">${escapeHtml(seller.name)}</strong> ·
                  <strong>${formatPhp(res.price)}</strong> (10% fee: ${formatPhp(res.platformFee)})
                </div>
                <div class="text-muted mt-1" style="font-size:0.75rem;">
                  <i class="bi bi-geo-alt me-1"></i>${escapeHtml(res.handoffPoint)} ·
                  <i class="bi bi-calendar-event me-1"></i>${escapeHtml(res.handoffDate)} at ${escapeHtml(res.handoffTime)}
                </div>
              </div>

              <div class="d-flex flex-wrap align-items-center gap-2">
                ${res.status === "Reserved" ? `
                  <button type="button" class="btn-seller-action" onclick="adminForceResolveOrder('${res.id}')">
                    <i class="bi bi-shield-check me-1"></i>Waive &amp; Relist (Dispute)
                  </button>
                ` : res.status === "Completed" && res.receiptId ? `
                  <button type="button" class="btn-seller-action btn-seller-sage" onclick="openReceiptModal('${res.receiptId}')">
                    <i class="bi bi-receipt me-1"></i>Receipt
                  </button>
                ` : ""}
              </div>
            </div>
          </div>
        `;
      }).join("")}
    </div>

    <!-- 2. Two-Strike Policy & Student Account Governance -->
    <div class="rw-card p-4">
      <div class="d-flex flex-wrap justify-content-between align-items-center gap-2 mb-3">
        <div>
          <h5 class="fw-bold mb-0" style="color:var(--rw-plum);">2-Strike Cancellation Policy &amp; Account Standing</h5>
          <div class="small text-muted">After 2 missed meetups, students can't reserve items for a while.</div>
        </div>
      </div>

      <div class="table-responsive">
        <table class="table admin-audit-table small mb-0">
          <thead>
            <tr>
              <th>Verified Student</th>
              <th>College &amp; ID</th>
              <th>Successful Meetups</th>
              <th>Missed Meetups (Max 2)</th>
              <th>Standing</th>
              <th class="text-end">Meetup Record Controls</th>
            </tr>
          </thead>
          <tbody>
            ${allStudents.map(u => {
              const colShort = u.college.match(/\(([^)]+)\)/)?.[1] || "WMSU";
              const frozen = u.strikes >= REWEAR_CONFIG.maxNoShowStrikes;
              const atRisk = u.strikes === 1;
              return `
                <tr>
                  <td class="fw-bold" style="color:var(--rw-ink);">${escapeHtml(u.name)}</td>
                  <td>${escapeHtml(colShort)} · <code>${escapeHtml(u.studentId)}</code></td>
                  <td>${u.handoffRate}%</td>
                  <td>
                    <div class="d-inline-flex align-items-center gap-1 me-1">
                      <span class="strike-dot ${u.strikes >= 1 ? "filled" : ""}"></span>
                      <span class="strike-dot ${u.strikes >= 2 ? "filled" : ""}"></span>
                    </div>
                    <strong class="${u.strikes > 0 ? "text-danger" : "text-muted"}">${u.strikes} / 2</strong>
                  </td>
                  <td>
                    ${frozen ? `<span class="badge bg-danger-subtle text-danger rounded-pill px-2 py-1"><i class="bi bi-snow me-1"></i>Reservations Paused</span>`
                      : atRisk ? `<span class="rw-badge-reserved">1 Missed Meetup</span>`
                      : `<span class="rw-badge-active">No Missed Meetups</span>`}
                  </td>
                  <td class="text-end">
                    <div class="d-inline-flex flex-wrap gap-1 justify-content-end">
                      <button type="button" class="btn-seller-action py-1 px-2" onclick="adminAdjustStudentStrikes('${u.id}', 1)" ${frozen ? "disabled" : ""} title="Record one missed meetup">+1 Missed</button>
                      <button type="button" class="btn-seller-action py-1 px-2" onclick="adminAdjustStudentStrikes('${u.id}', -1)" ${u.strikes === 0 ? "disabled" : ""} title="Remove one missed meetup">−1</button>
                      <button type="button" class="btn-seller-action btn-seller-sage py-1 px-2" onclick="adminClearStudentStrikes('${u.id}')" ${u.strikes === 0 ? "disabled" : ""}>Clear Missed Meetups</button>
                    </div>
                  </td>
                </tr>
              `;
            }).join("")}
          </tbody>
        </table>
      </div>
    </div>
  `;
}

function adminForceResolveOrder(resId) {
  const res = state.reservations.find(r => r.id === resId);
  if (!res) return;
  const item = state.listings.find(l => l.id === res.listingId);
  res.status = "Cancelled";
  res.cancellationReason = "Resolved by ReWear Admin";
  res.closedAt = new Date().toLocaleString("en-PH", { dateStyle: "medium", timeStyle: "short" });
  if (item) item.status = "Available";
  state.moderationReports.unshift({
    id: "rep-" + Math.floor(100 + Math.random() * 899),
    type: "Dispute Resolved",
    targetTitle: `${item ? item.title : "Order"} (${res.id})`,
    targetId: res.id,
    reportedBy: "ReWear Admin",
    reason: "Admin waived 4-hour penalty for mutual dispute and returned listing to Active.",
    status: "Resolved",
    createdAt: "Just now"
  });
  saveState();
  render();
  showToast(`Meetup cancelled; no missed meetup recorded. Item is available again.`, "info");
}

function adminAdjustStudentStrikes(userId, delta) {
  const u = state.users[userId];
  if (!u) return;
  u.strikes = Math.max(0, Math.min(REWEAR_CONFIG.maxNoShowStrikes, (u.strikes || 0) + delta));
  if (delta > 0) u.handoffRate = Math.max(50, u.handoffRate - 10);
  else if (u.strikes === 0) u.handoffRate = Math.max(96, u.handoffRate);
  saveState();
  render();
  showToast(`Updated ${u.name}'s missed meetups to ${u.strikes} / ${REWEAR_CONFIG.maxNoShowStrikes}.`, delta > 0 ? "warning" : "success");
}

function adminClearStudentStrikes(userId) {
  const u = state.users[userId];
  if (!u) return;
  u.strikes = 0;
  u.handoffRate = Math.max(98, u.handoffRate);
  saveState();
  render();
  showToast(`Cleared missed meetups for ${u.name}. Account is active again!`);
}

/* ---------- VIEW 5: COMMISSION & RECEIPTS LOG ---------- */
function renderAdminCommissionTable(receiptsList) {
  if (!receiptsList.length) {
    return `<div class="p-4 rounded-4 text-center small text-muted" style="background:var(--rw-cream);">No receipts match your search.</div>`;
  }
  return `
    <div class="table-responsive">
      <table class="table admin-audit-table small mb-0">
        <thead>
          <tr>
            <th>Meetup ID</th>
            <th>Item &amp; People</th>
            <th>Sale Price</th>
            <th>10% Service Fee</th>
            <th>Seller Earnings</th>
            <th>Receipt Status</th>
            <th class="text-end">Receipt</th>
          </tr>
        </thead>
        <tbody>
          ${receiptsList.map(rc => `
            <tr>
              <td>
                <code class="fw-bold" style="color:var(--rw-plum);">${escapeHtml((rc.reservationId || rc.id).toUpperCase())}</code>
                <div class="text-muted" style="font-size:0.7rem;">${escapeHtml(rc.completedAt)}</div>
              </td>
              <td>
                <div class="fw-bold" style="color:var(--rw-ink);">${escapeHtml(rc.itemTitle)}</div>
                <div class="text-muted" style="font-size:0.73rem;">${escapeHtml(rc.sellerName)} → ${escapeHtml(rc.buyerName)}</div>
              </td>
              <td class="fw-semibold">${formatPhp(rc.itemPrice)}</td>
              <td class="fw-bold text-danger">−${formatPhp(rc.platformFee)}</td>
              <td class="fw-bold" style="color:var(--rw-sage-dark);">${formatPhp(rc.netSellerPayout)}</td>
              <td>
                <span class="rw-badge-active"><i class="bi bi-shield-check me-1"></i>Completed · ${escapeHtml(rc.id)}</span>
              </td>
              <td class="text-end">
                <button type="button" class="btn-seller-action" onclick="openReceiptModal('${rc.id}')">
                  <i class="bi bi-receipt me-1"></i>View Receipt
                </button>
              </td>
            </tr>
          `).join("")}
        </tbody>
      </table>
    </div>
  `;
}

function renderAdminCommissionView() {
  const m = getAdminMetrics();
  const filteredReceipts = state.receipts.filter(rc =>
    matchesAdminQuery(`${rc.id} ${rc.reservationId} ${rc.itemTitle} ${rc.buyerName} ${rc.sellerName} ${rc.handoffPoint}`)
  );

  return `
    <!-- Read-Only Audit Summary Strip -->
    <div class="rw-summary-strip mb-4">
      <div class="summary-cell">
        <div class="summary-label">Successful Meetups</div>
        <div class="summary-val">${state.receipts.length}</div>
      </div>
      <div class="summary-cell">
        <div class="summary-label">Total Sales</div>
        <div class="summary-val">${formatPhp(m.gmv)}</div>
      </div>
      <div class="summary-cell">
        <div class="summary-label">10% Service Fees</div>
        <div class="summary-val" style="color:var(--rw-sage-dark);">${formatPhp(m.commission)}</div>
      </div>
    </div>

    <div class="rw-card p-4">
      <div class="d-flex flex-wrap justify-content-between align-items-center gap-2 mb-3">
        <div>
          <h5 class="fw-bold mb-0" style="color:var(--rw-plum);">Sales &amp; Service Fee Receipts</h5>
          <div class="small text-muted">Receipts are saved after the buyer confirms the 6-digit handoff code.</div>
        </div>
        <span class="admin-role-badge"><i class="bi bi-lock-fill"></i>View Only</span>
      </div>

      ${renderAdminCommissionTable(filteredReceipts)}
    </div>
  `;
}

function reviewVerification(verId, decision) {
  const v = state.pendingVerifications.find(x => x.id === verId);
  if (!v) return;
  v.status = decision;
  if (decision === "Approved") {
    const newId = "u-" + Date.now();
    state.users[newId] = {
      id: newId,
      name: v.name,
      initials: v.name[0].toUpperCase(),
      email: v.email,
      studentId: v.studentId,
      college: v.college,
      verified: true,
      rating: 5.0,
      ratingCount: 0,
      handoffRate: 100,
      strikes: 0,
      wishlist: []
    };
  }
  saveState();
  render();
  showToast(
    decision === "Approved"
      ? `Approved Verified WMSU Badge for ${v.name} (${v.studentId})!`
      : `Rejected verification request for ${v.name}.`,
    decision === "Approved" ? "success" : "info"
  );
}

function resolveReport(repId, status) {
  const r = state.moderationReports.find(x => x.id === repId);
  if (!r) return;
  r.status = status;
  saveState();
  render();
  showToast("Moderation status updated.");
}

function syncNavbarStickyOffset() {
  const nav = document.querySelector(".rw-navbar");
  if (!nav) return;
  const offset = Math.max(88, Math.ceil(nav.getBoundingClientRect().height) + 20);
  document.documentElement.style.setProperty("--rw-sticky-offset", `${offset}px`);
}

function handleAccountViewportResize() {
  const isMobileNow = window.innerWidth <= 768;
  if (isMobileNow !== ui.wasMobileViewport) {
    ui.wasMobileViewport = isMobileNow;
    if (isMobileNow && ui.view === "account") {
      ui.mobileAccountSubViewOpen = false;
      render();
    }
  }
}

// Initial Boot
document.addEventListener("DOMContentLoaded", () => {
  syncNavbarStickyOffset();
  window.addEventListener("resize", () => {
    syncNavbarStickyOffset();
    handleAccountViewportResize();
  });
  const nav = document.querySelector(".rw-navbar");
  if (nav && typeof ResizeObserver !== "undefined") {
    new ResizeObserver(syncNavbarStickyOffset).observe(nav);
  }
  updateChrome();
  render();
});
