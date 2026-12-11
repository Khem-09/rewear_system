/* ReWear Interactive Prototype Application Logic
   Persists all state in localStorage for smooth live demos & Vercel static deployment.
*/

const STORAGE_KEY = "rewear_wmsu_prototype_v1";
let state = loadState();

let ui = {
  view: "home", // home | browse | detail | sell | donate | account | council | admin
  selectedListingId: "itm-1",
  detailImgIdx: 0,
  accountTab: "listings",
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

function resetDemoData() {
  localStorage.removeItem(STORAGE_KEY);
  state = getInitialSeedState();
  saveState();
  ui.view = "home";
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

  // Update navbar active link
  document.querySelectorAll("#mainNavLinks .rw-nav-link").forEach(a => {
    a.classList.toggle("active", a.dataset.view === ui.view);
  });

  // Update avatar & label
  const avatar = document.getElementById("navAvatar");
  const label = document.getElementById("navAccountLabel");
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
    openVerifyModal();
  } else if (state.currentRole === "council") {
    navigate("council");
  } else if (state.currentRole === "admin") {
    navigate("admin");
  } else {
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
  if ((view === "sell" || view === "donate") && state.currentRole === "guest") {
    openVerifyModal();
    return;
  }
  ui.view = view;
  if (view === "detail" && param) {
    ui.selectedListingId = param;
    ui.detailImgIdx = 0;
  }
  if (view === "browse" && param && typeof param === "string") {
    ui.filters.category = param;
  }
  if (view === "account" && param) {
    ui.accountTab = param;
  }
  updateChrome();
  render();
  window.scrollTo({ top: 0, behavior: "smooth" });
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
  const sel = document.getElementById("verCollege");
  sel.innerHTML = REWEAR_CONFIG.wmsuColleges.map(c => `<option value="${c}">${c}</option>`).join("");
  new bootstrap.Modal(document.getElementById("verifyAccountModal")).show();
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
  showToast("Verification submitted! Switch to ReWear Admin to approve it live.", "success");
}

function render() {
  const root = document.getElementById("appRoot");
  if (ui.view === "home") root.innerHTML = renderHome();
  else if (ui.view === "browse") root.innerHTML = renderBrowse();
  else if (ui.view === "detail") root.innerHTML = renderDetail();
  else if (ui.view === "sell") root.innerHTML = renderSell();
  else if (ui.view === "donate") root.innerHTML = renderDonate();
  else if (ui.view === "account") root.innerHTML = renderAccount();
  else if (ui.view === "council") root.innerHTML = renderCouncilPortal();
  else if (ui.view === "admin") root.innerHTML = renderAdminPortal();
}

/* =========================================================
   01 — HOMEPAGE
   ========================================================= */
function renderHome() {
  const featured = state.listings.filter(l => l.status === "Available").slice(0, 3);
  const openDrives = state.drives.filter(d => d.status === "Open");

  return `
    <!-- Hero (Figma 01 + WMSU Positioning) -->
    <section class="rw-hero py-5">
      <div class="container py-lg-3">
        <div class="row align-items-center g-4">
          <div class="col-lg-6">
            <span class="badge badge-verified mb-3 py-2 px-3">
              <i class="bi bi-patch-check-fill me-1"></i>VERIFIED WMSU CAMPUS MARKETPLACE · ZAMBOANGA CITY
            </span>
            <h1 class="rw-hero-title mb-3">Good clothes.<br>New stories.</h1>
            <p class="lead mb-4" style="color:var(--rw-ink); font-size:1.05rem;">
              Sell and buy pre-loved pieces with verified WMSU peers—complete with exact garment measurements, hygiene checklists, and no-show-protected campus handoffs.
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
      <div class="row g-3">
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
            <div class="fw-bold small mb-1">Anti-No-Show Handoff</div>
            <div class="text-muted" style="font-size:0.8rem;">Free reservation at approved WMSU spots with 4-hr cancel &amp; 2-strike rule.</div>
          </div>
        </div>
        <div class="col-md-3 col-6">
          <div class="rw-card p-3 h-100">
            <div class="fw-bold fs-4 mb-1" style="color:var(--rw-plum);">04</div>
            <div class="fw-bold small mb-1">PIN &amp; Digital Receipt</div>
            <div class="text-muted" style="font-size:0.8rem;">Confirm handoff via 6-digit PIN to issue an itemized 10% fee receipt.</div>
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
      <div class="row g-4">
        ${featured.map(item => `<div class="col-md-4">${renderProductCard(item)}</div>`).join("")}
      </div>
    </section>

    <!-- Optional Student Council Donation Banner -->
    <section class="container pb-4">
      <div class="rw-card-plum p-4 p-lg-5 d-flex flex-column flex-lg-row align-items-lg-center justify-content-between gap-4">
        <div>
          <span class="rw-eyebrow" style="color:var(--rw-peach);">OPTIONAL CAMPUS GIVING · VIA WMSU STUDENT COUNCIL</span>
          <h3 class="fw-bold mt-1 mb-2">Have wearable clothes you just want to pass on?</h3>
          <p class="mb-0 text-white-50 small" style="max-width:640px;">
            Pledge clean, wearable items to ${openDrives.length} active campus drive(s). Drop them off at the WMSU Student Council booth—the Student Council handles sorting and external community coordination internally.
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
  let items = state.listings.filter(item => {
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
  const statusClass = item.status === "Available" ? "status-available" : item.status === "Reserved" ? "status-reserved" : "status-sold";

  return `
    <div class="product-card" onclick="navigate('detail', '${item.id}')">
      <div class="product-thumb">
        <img src="${item.images[0]}" alt="${item.title}" />
        <span class="tag-status ${statusClass}">${item.status}</span>
        <span class="tag-preloved">PRE-LOVED</span>
        <button type="button" class="btn-wishlist ${isSaved ? "saved" : ""}" onclick="event.stopPropagation(); toggleWishlist('${item.id}')" title="Save item">
          <i class="bi ${isSaved ? "bi-heart-fill" : "bi-heart"}"></i>
        </button>
      </div>
      <div class="p-3 d-flex flex-column flex-grow-1">
        <div class="d-flex justify-content-between align-items-start gap-2 mb-1">
          <h6 class="fw-bold mb-0" style="color:var(--rw-ink);">${item.title}</h6>
          <span class="fw-bold" style="color:var(--rw-plum);">${formatPhp(item.price)}</span>
        </div>
        <div class="small text-muted mb-2">${item.condition} condition · Size ${item.size}</div>
        <div class="mt-auto pt-2 border-top d-flex align-items-center justify-content-between" style="font-size:0.75rem;">
          <span class="text-truncate" style="color:var(--rw-plum);">
            <i class="bi bi-patch-check-fill me-1"></i>${seller.name.split(" ")[0]} · ${seller.college.match(/\(([^)]+)\)/)?.[1] || "WMSU"}
          </span>
          <span class="text-muted"><i class="bi bi-geo-alt me-1"></i>WMSU</span>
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

function renderBrowse() {
  const f = ui.filters;
  const items = getFilteredListings();
  const cats = ["All", "Tops & shirts", "Dresses", "Pants & skirts", "Outerwear", "Accessories"];
  const sizes = ["All", "XS", "S", "M", "L", "XL", "Free Size"];

  return `
    <section class="container py-4">
      <div class="mb-4">
        <span class="rw-eyebrow">THE REWEAR EDIT · WMSU CAMPUS</span>
        <h1 class="fw-bold mt-1 mb-1" style="color:var(--rw-plum);">Pre-loved, well-loved.</h1>
        <p class="text-muted mb-0">Verified student finds with exact measurements and safe on-campus handoffs.</p>
      </div>

      <div class="row g-4">
        <!-- Left Filter Sidebar (Matched to Figma 02) -->
        <div class="col-lg-3">
          <div class="rw-card p-4 sticky-lg-top" style="top:86px;">
            <div class="d-flex justify-content-between align-items-center mb-3">
              <h5 class="fw-bold mb-0" style="color:var(--rw-plum);">Filter by</h5>
              <button class="btn btn-link btn-sm p-0 text-decoration-none" style="color:var(--rw-muted);" onclick="clearFilters()">Reset</button>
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
        </div>

        <!-- Product Grid -->
        <div class="col-lg-9">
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
            <div class="row g-4">
              ${items.map(item => `<div class="col-sm-6 col-xl-4">${renderProductCard(item)}</div>`).join("")}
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
  const statusClass = item.status === "Available" ? "status-available" : item.status === "Reserved" ? "status-reserved" : "status-sold";

  return `
    <section class="container py-4">
      <nav class="small mb-3">
        <a href="#" class="text-muted text-decoration-none" onclick="navigate('browse'); return false;">Browse</a>
        <span class="mx-2 text-muted">/</span>
        <a href="#" class="text-muted text-decoration-none" onclick="navigate('browse', '${item.category}'); return false;">${item.category}</a>
        <span class="mx-2 text-muted">/</span>
        <span class="fw-semibold" style="color:var(--rw-plum);">${item.title}</span>
      </nav>

      <div class="row g-4 g-lg-5">
        <!-- Left Photo Gallery -->
        <div class="col-lg-6">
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
        <div class="col-lg-6">
          <div class="d-flex align-items-center gap-2 mb-2">
            <span class="tag-status position-static ${statusClass}">${item.status}</span>
            <span class="badge-condition text-uppercase">${item.condition}</span>
          </div>
          <h1 class="fw-bold mb-1" style="color:var(--rw-plum);">${item.title}</h1>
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

          <!-- Approved WMSU Pickup Points -->
          <div class="mb-4">
            <div class="rw-form-label">Seller's Preferred WMSU Handoff Points</div>
            <div class="d-flex flex-wrap gap-2">
              ${item.pickupPoints.map(p => `<span class="badge rounded-pill py-2 px-3 fw-semibold" style="background:var(--rw-cream-deep); color:var(--rw-ink);"><i class="bi bi-geo-alt-fill me-1" style="color:var(--rw-plum);"></i>${p}</span>`).join("")}
            </div>
          </div>

          <!-- Primary CTAs -->
          <div class="d-flex flex-wrap gap-2 mb-4">
            ${isOwnListing ? `
              <button class="btn btn-rw-primary flex-grow-1" onclick="navigate('account', 'listings')">Manage in My Listings</button>
            ` : item.status === "Available" ? `
              <button class="btn btn-rw-primary flex-grow-1" onclick="openReserveModal('${item.id}')">
                <i class="bi bi-calendar-check me-1"></i>Reserve for Campus Handoff
              </button>
              <button class="btn btn-rw-outline" onclick="openChatModal('${item.id}', '${item.sellerId}')">
                <i class="bi bi-chat-dots me-1"></i>Message Seller
              </button>
            ` : `
              <button class="btn btn-secondary rounded-pill flex-grow-1" disabled>Item Currently ${item.status}</button>
              <button class="btn btn-rw-outline" onclick="openChatModal('${item.id}', '${item.sellerId}')">Message Seller</button>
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
                    <span class="fw-semibold" style="color:var(--rw-sage-dark);">${seller.handoffRate}% Handoff Rate · ${seller.strikes} No-Shows</span>
                  </div>
                </div>
              </div>
            </div>
          </div>

          <div class="d-flex justify-content-between align-items-center small text-muted">
            <span><i class="bi bi-shield-lock me-1"></i>Protected by 4-hr cancel &amp; 2-strike rule</span>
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
   RESERVATION FLOW + TERMS & AGREEMENT
   ========================================================= */
function openReserveModal(itemId) {
  if (!requireVerifiedStudent()) return;
  const user = getActiveUser();
  if (user.strikes >= REWEAR_CONFIG.maxNoShowStrikes) {
    showToast("Your account has 2 no-show strikes and is temporarily frozen from reserving.", "danger");
    return;
  }
  const item = state.listings.find(l => l.id === itemId);
  const fee = Math.round(item.price * REWEAR_CONFIG.platformFeeRate);
  const payout = item.price - fee;

  document.getElementById("resListingId").value = item.id;
  document.getElementById("resItemSummary").innerHTML = `
    <img src="${item.images[0]}" style="width:62px;height:52px;object-fit:cover;border-radius:10px;">
    <div>
      <div class="fw-bold small">${item.title}</div>
      <div class="text-muted" style="font-size:0.78rem;">Size ${item.size} · ${item.condition} · <strong>${formatPhp(item.price)}</strong></div>
    </div>
  `;

  const sel = document.getElementById("resHandoffPoint");
  sel.innerHTML = item.pickupPoints.map(p => `<option value="${p}">${p}</option>`).join("");

  const tomorrow = new Date(Date.now() + 86400000).toISOString().split("T")[0];
  document.getElementById("resDate").value = tomorrow;
  document.getElementById("resAgreeTerms").checked = false;

  document.getElementById("resBreakdownBox").innerHTML = `
    <div class="fw-bold mb-1" style="color:var(--rw-plum);">Order &amp; Receipt Preview</div>
    <div class="d-flex justify-content-between"><span>Item Price</span><span>${formatPhp(item.price)}</span></div>
    <div class="d-flex justify-content-between"><span>Buyer Reservation / Meetup Fee</span><span class="text-success fw-semibold">₱0 (Free)</span></div>
    <hr class="my-2">
    <div class="d-flex justify-content-between fw-bold"><span>Total Buyer Pays at Handoff</span><span>${formatPhp(item.price)}</span></div>
    <div class="text-muted mt-1" style="font-size:0.74rem;">Seller's 10% ReWear service fee (${formatPhp(fee)}) is settled upon completed PIN handoff (Net seller payout: ${formatPhp(payout)}).</div>
  `;

  new bootstrap.Modal(document.getElementById("reserveModal")).show();
}

function submitReservation(e) {
  e.preventDefault();
  const itemId = document.getElementById("resListingId").value;
  const item = state.listings.find(l => l.id === itemId);
  const buyer = getActiveUser();
  const pin = String(Math.floor(100000 + Math.random() * 900000));
  const fee = Math.round(item.price * REWEAR_CONFIG.platformFeeRate);

  const res = {
    id: "res-" + Math.floor(200 + Math.random() * 799),
    listingId: item.id,
    buyerId: buyer.id,
    sellerId: item.sellerId,
    handoffPoint: document.getElementById("resHandoffPoint").value,
    handoffDate: document.getElementById("resDate").value,
    handoffTime: document.getElementById("resTime").value,
    paymentMethod: document.getElementById("resPayment").value,
    pin,
    agreedTerms: true,
    status: "Reserved",
    price: item.price,
    platformFee: fee,
    sellerPayout: item.price - fee,
    createdAt: "Just now",
    receiptId: null,
    rated: false
  };

  item.status = "Reserved";
  state.reservations.unshift(res);
  saveState();

  bootstrap.Modal.getInstance(document.getElementById("reserveModal")).hide();
  render();
  openHandoffSlip(res.id);
  showToast("Item reserved! Present your 6-digit PIN at campus handoff.");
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
    <div class="small text-muted mb-1">6-DIGIT HANDOFF VERIFICATION PIN</div>
    <div class="pin-display mb-3">${res.pin}</div>
    <div class="text-start p-3 rounded-4 small mb-3" style="background:var(--rw-cream);">
      <div><strong>Pickup Point:</strong> ${res.handoffPoint}</div>
      <div><strong>Schedule:</strong> ${res.handoffDate} at ${res.handoffTime}</div>
      <div><strong>Buyer:</strong> ${buyer.name}</div>
      <div><strong>Seller:</strong> ${seller.name}</div>
    </div>
    <div class="d-grid gap-2">
      <button class="btn btn-rw-primary" data-bs-dismiss="modal" onclick="navigate('account', 'reservations')">Go to My Reservations</button>
    </div>
  `;
  new bootstrap.Modal(document.getElementById("handoffSlipModal")).show();
}

/* =========================================================
   04 — SELL CLOTHES (Measurements, Hygiene, 10% Fee & Terms)
   ========================================================= */
function renderSell() {
  return `
    <section class="container py-4">
      <div class="mb-4">
        <h1 class="fw-bold mb-1" style="color:var(--rw-plum);">Give your clothes a new home.</h1>
        <p class="text-muted mb-0">List a pre-loved piece for verified WMSU peers. Free to list—10% service fee only upon completed campus handoff.</p>
      </div>

      <div class="row g-4">
        <div class="col-lg-8">
          <form class="rw-card p-4 p-lg-5" id="sellForm" onsubmit="publishListing(event)">
            <h4 class="fw-bold mb-4" style="color:var(--rw-plum);">Create a clothing listing</h4>

            <div class="row g-3 mb-3">
              <div class="col-md-5">
                <label class="rw-form-label">Photos *</label>
                <div class="upload-box" onclick="document.getElementById('sellPhotoInput').click()">
                  <div id="sellPhotoPreview">
                    <i class="bi bi-plus-lg fs-3 text-muted"></i>
                    <div class="fw-semibold small mt-1">Add photos</div>
                    <div class="text-muted" style="font-size:0.74rem;">Upload JPG/PNG or use demo visual</div>
                  </div>
                  <input type="file" id="sellPhotoInput" class="d-none" accept="image/*" onchange="handleSellPhotoUpload(event)" />
                </div>
              </div>
              <div class="col-md-7">
                <div class="mb-3">
                  <label class="rw-form-label">Item Title *</label>
                  <input type="text" class="form-control rw-input" id="sellTitle" placeholder="e.g., Relaxed linen blouse" required />
                </div>
                <div class="row g-2">
                  <div class="col-6">
                    <label class="rw-form-label">Category *</label>
                    <select class="form-select rw-select" id="sellCategory" onchange="updateMeasurementLabels()" required>
                      <option value="Tops & shirts">Tops &amp; shirts</option>
                      <option value="Dresses">Dresses</option>
                      <option value="Pants & skirts">Pants &amp; skirts</option>
                      <option value="Outerwear">Outerwear</option>
                      <option value="Accessories">Accessories</option>
                    </select>
                  </div>
                  <div class="col-6">
                    <label class="rw-form-label">Size *</label>
                    <select class="form-select rw-select" id="sellSize" required>
                      <option value="XS">XS</option><option value="S">S</option>
                      <option value="M" selected>M</option><option value="L">L</option>
                      <option value="XL">XL</option><option value="Free Size">Free Size</option>
                    </select>
                  </div>
                </div>
              </div>
            </div>

            <div class="row g-3 mb-3">
              <div class="col-md-4">
                <label class="rw-form-label">Condition *</label>
                <select class="form-select rw-select" id="sellCondition" required>
                  <option value="Like new">Like new</option>
                  <option value="Very good" selected>Very good</option>
                  <option value="Good">Good</option>
                </select>
              </div>
              <div class="col-md-4">
                <label class="rw-form-label">Color *</label>
                <input type="text" class="form-control rw-input" id="sellColor" placeholder="e.g., Sage green" required />
              </div>
              <div class="col-md-4">
                <label class="rw-form-label">Price (PHP) *</label>
                <input type="number" class="form-control rw-input" id="sellPrice" min="50" max="5000" placeholder="e.g., 280" oninput="updateSellFeePreview()" required />
              </div>
            </div>

            <!-- Live 10% Platform Fee & Net Payout Calculator -->
            <div class="fee-box mb-4" id="sellFeeBox">
              <div class="d-flex justify-content-between align-items-center mb-1">
                <span class="small fw-bold" style="color:var(--rw-plum);"><i class="bi bi-calculator me-1"></i>Transparent 10% Platform Fee Breakdown</span>
                <span class="badge bg-white text-dark border small">Free to List</span>
              </div>
              <div class="row g-2 small mt-1 text-center">
                <div class="col-4"><div class="text-muted">Selling Price</div><div class="fw-bold" id="feePriceVal">₱0</div></div>
                <div class="col-4"><div class="text-muted">ReWear Fee (10%)</div><div class="fw-bold text-danger" id="feeCutVal">-₱0</div></div>
                <div class="col-4"><div class="text-muted">Your Net Payout</div><div class="fw-bold text-success" id="feeNetVal">₱0</div></div>
              </div>
            </div>

            <!-- Required Exact Measurements -->
            <div class="mb-4">
              <label class="rw-form-label"><i class="bi bi-rulers me-1"></i>Required Exact Measurements (reduces sizing uncertainty) *</label>
              <div class="row g-2">
                <div class="col-md-4">
                  <input type="text" class="form-control rw-input" id="meas1" placeholder="Chest / Bust (e.g., 38 in)" required />
                </div>
                <div class="col-md-4">
                  <input type="text" class="form-control rw-input" id="meas2" placeholder="Length (e.g., 23 in)" required />
                </div>
                <div class="col-md-4">
                  <input type="text" class="form-control rw-input" id="meas3" placeholder="Shoulder / Waist (e.g., 16 in)" required />
                </div>
              </div>
            </div>

            <!-- Mandatory Hygiene Checklist -->
            <div class="mb-4 p-3 rounded-4" style="background:#EDF3E9;">
              <label class="rw-form-label" style="color:var(--rw-sage-dark);"><i class="bi bi-stars me-1"></i>Mandatory Hygiene &amp; Condition Checklist *</label>
              <div class="row g-2 small">
                <div class="col-sm-6"><div class="form-check"><input class="form-check-input" type="checkbox" id="hyg1" required><label class="form-check-label" for="hyg1">Freshly washed &amp; sanitized</label></div></div>
                <div class="col-sm-6"><div class="form-check"><input class="form-check-input" type="checkbox" id="hyg2" required><label class="form-check-label" for="hyg2">No heavy stains, odors, or tears</label></div></div>
                <div class="col-sm-6"><div class="form-check"><input class="form-check-input" type="checkbox" id="hyg3" required><label class="form-check-label" for="hyg3">Smoke-free &amp; clean storage</label></div></div>
                <div class="col-sm-6"><div class="form-check"><input class="form-check-input" type="checkbox" id="hyg4" required><label class="form-check-label" for="hyg4">All flaws honestly disclosed below</label></div></div>
              </div>
            </div>

            <!-- Preferred WMSU Campus Handoff Points -->
            <div class="mb-3">
              <label class="rw-form-label">Preferred WMSU Handoff Points (pick at least 1) *</label>
              <div class="d-flex flex-wrap gap-2">
                ${REWEAR_CONFIG.wmsuHandoffPoints.map((p, i) => `
                  <div class="form-check border rounded-pill px-3 py-1 bg-white small">
                    <input class="form-check-input sell-pickup-chk" type="checkbox" value="${p}" id="sp-${i}" ${i < 2 ? "checked" : ""}>
                    <label class="form-check-label" for="sp-${i}">${p}</label>
                  </div>
                `).join("")}
              </div>
            </div>

            <div class="mb-3">
              <label class="rw-form-label">Flaw Disclosure *</label>
              <input type="text" class="form-control rw-input" id="sellFlaws" placeholder="e.g., None, or minor fade near pocket" value="None — clean and intact." required />
            </div>

            <div class="mb-4">
              <label class="rw-form-label">Description *</label>
              <textarea class="form-control rw-textarea" id="sellDesc" rows="3" placeholder="Share fabric, fit, and styling details buyers should know..." required></textarea>
            </div>

            <!-- Seller Terms & Agreement Checkbox -->
            <div class="form-check p-3 rounded-3 mb-4" style="background:var(--rw-peach-soft); padding-left:2.2rem !important;">
              <input class="form-check-input" type="checkbox" id="sellAgreeTerms" required />
              <label class="form-check-label small" for="sellAgreeTerms">
                I agree to the <a href="#" class="fw-bold text-decoration-underline" style="color:var(--rw-plum);" onclick="openTermsModal(); return false;">ReWear Seller Terms &amp; Agreement</a>, including the <strong>10% platform service fee</strong> upon completed PIN-verified campus handoff and the <strong>4-hour cancellation / 2-strike policy</strong>.
              </label>
            </div>

            <div class="d-flex flex-wrap gap-2">
              <button type="button" class="btn btn-rw-outline" onclick="previewSellListing()">Preview listing</button>
              <button type="submit" class="btn btn-rw-primary">Publish listing</button>
            </div>
          </form>
        </div>

        <!-- Right Editorial Cards (Matched to Figma 04) -->
        <div class="col-lg-4">
          <div class="rw-card-peach p-4 mb-4">
            <span class="rw-eyebrow">SELL WITH CARE</span>
            <h3 class="fw-bold mt-2 mb-2" style="color:var(--rw-plum);">Every piece has another story.</h3>
            <p class="small mb-0">Clear photos, exact measurements, and honest condition notes help fellow WMSU students reserve with zero hesitation.</p>
          </div>
          <div class="rw-card-sage p-4 mb-4">
            <div class="fs-2 fw-bold" style="color:var(--rw-plum);">01</div>
            <h6 class="fw-bold mb-1">Keep clothes in circulation</h6>
            <p class="small mb-0">Turn unused closet items into extra campus allowance—or convert unsold pieces into a Student Council donation in 1 click.</p>
          </div>
          <div class="rw-card p-4">
            <h6 class="fw-bold mb-2" style="color:var(--rw-plum);">How the 10% fee works</h6>
            <p class="small text-muted mb-2">Listing is completely free. Once a buyer inspects the item and confirms the 6-digit handoff PIN, ReWear logs your itemized Digital Receipt.</p>
            <button class="btn btn-sm btn-rw-soft w-100" onclick="openTermsModal()">Read full Terms &amp; Agreement</button>
          </div>
        </div>
      </div>
    </section>
  `;
}

function handleSellPhotoUpload(e) {
  const file = e.target.files[0];
  if (!file) return;
  const reader = new FileReader();
  reader.onload = ev => {
    ui.uploadedSellImage = ev.target.result;
    document.getElementById("sellPhotoPreview").innerHTML = `
      <img src="${ev.target.result}" style="max-height:130px;border-radius:10px;max-width:100%;" />
      <div class="small text-success fw-semibold mt-1">Photo attached</div>
    `;
  };
  reader.readAsDataURL(file);
}

function updateMeasurementLabels() {
  const cat = document.getElementById("sellCategory").value;
  const m1 = document.getElementById("meas1");
  const m2 = document.getElementById("meas2");
  const m3 = document.getElementById("meas3");
  if (cat === "Pants & skirts") {
    m1.placeholder = "Waist (e.g., 28 in)";
    m2.placeholder = "Hips (e.g., 38 in)";
    m3.placeholder = "Length (e.g., 38 in)";
  } else if (cat === "Accessories") {
    m1.placeholder = "Width (e.g., 14 in)";
    m2.placeholder = "Height (e.g., 15 in)";
    m3.placeholder = "Strap / Depth (e.g., 10 in)";
  } else {
    m1.placeholder = "Chest / Bust (e.g., 38 in)";
    m2.placeholder = "Length (e.g., 24 in)";
    m3.placeholder = "Shoulder / Waist (e.g., 16 in)";
  }
}

function updateSellFeePreview() {
  const price = Number(document.getElementById("sellPrice").value || 0);
  const cut = Math.round(price * REWEAR_CONFIG.platformFeeRate);
  const net = Math.max(0, price - cut);
  document.getElementById("feePriceVal").textContent = formatPhp(price);
  document.getElementById("feeCutVal").textContent = "-" + formatPhp(cut);
  document.getElementById("feeNetVal").textContent = formatPhp(net);
}

function buildListingFromForm() {
  const cat = document.getElementById("sellCategory").value;
  const svgMap = { "Tops & shirts": "blouse", "Dresses": "dress", "Pants & skirts": "skirt", "Outerwear": "cardigan", "Accessories": "tote" };
  const img = ui.uploadedSellImage || makeGarmentSvg(svgMap[cat] || "blouse", "#CFD9C6", "#FAF7F2", "#B5C3AA", "NEW LISTING");
  const pickups = Array.from(document.querySelectorAll(".sell-pickup-chk:checked")).map(c => c.value);

  const m1Label = cat === "Pants & skirts" ? "Waist" : cat === "Accessories" ? "Width" : "Chest/Bust";
  const m2Label = cat === "Pants & skirts" ? "Hips" : cat === "Accessories" ? "Height" : "Length";
  const m3Label = cat === "Pants & skirts" ? "Length" : cat === "Accessories" ? "Strap/Depth" : "Shoulder/Waist";

  return {
    id: "itm-" + Date.now(),
    title: document.getElementById("sellTitle").value.trim() || "Untitled Pre-Loved Piece",
    category: cat,
    size: document.getElementById("sellSize").value,
    color: document.getElementById("sellColor").value.trim() || "Neutral",
    condition: document.getElementById("sellCondition").value,
    price: Number(document.getElementById("sellPrice").value || 0),
    description: document.getElementById("sellDesc").value.trim(),
    flaws: document.getElementById("sellFlaws").value.trim() || "None disclosed",
    measurements: {
      [m1Label]: document.getElementById("meas1").value.trim() || "N/A",
      [m2Label]: document.getElementById("meas2").value.trim() || "N/A",
      [m3Label]: document.getElementById("meas3").value.trim() || "N/A"
    },
    hygiene: ["Freshly washed & sanitized", "No stains or tears", "Smoke-free & pet-free storage", "Flaws honestly disclosed"],
    pickupPoints: pickups.length ? pickups : [REWEAR_CONFIG.wmsuHandoffPoints[0]],
    sellerId: getActiveUser().id,
    status: "Available",
    createdAt: new Date().toISOString().split("T")[0],
    images: [img]
  };
}

function previewSellListing() {
  const item = buildListingFromForm();
  const fee = Math.round(item.price * REWEAR_CONFIG.platformFeeRate);
  document.getElementById("previewListingBody").innerHTML = `
    <div class="row g-3 align-items-center">
      <div class="col-md-5"><img src="${item.images[0]}" class="w-100 rounded-4 border" /></div>
      <div class="col-md-7">
        <span class="badge-condition mb-2 d-inline-block">${item.condition}</span>
        <h4 class="fw-bold mb-1">${item.title}</h4>
        <div class="fs-4 fw-bold mb-2" style="color:var(--rw-plum);">${formatPhp(item.price)}</div>
        <p class="small text-muted">${item.description || "(No description entered yet)"}</p>
        <div class="small mb-2"><strong>Size:</strong> ${item.size} · <strong>Measurements:</strong> ${Object.entries(item.measurements).map(([k,v]) => `${k}: ${v}`).join(", ")}</div>
        <div class="small p-2 rounded-3" style="background:var(--rw-cream);">
          <strong>10% Fee Preview:</strong> Platform fee ${formatPhp(fee)} · Your net payout <strong>${formatPhp(item.price - fee)}</strong>
        </div>
      </div>
    </div>
  `;
  new bootstrap.Modal(document.getElementById("previewListingModal")).show();
}

function publishListing(e) {
  e.preventDefault();
  if (!requireVerifiedStudent()) return;
  const pickups = document.querySelectorAll(".sell-pickup-chk:checked");
  if (!pickups.length) {
    showToast("Please select at least one WMSU campus handoff point.", "warning");
    return;
  }
  const newItem = buildListingFromForm();
  state.listings.unshift(newItem);
  ui.uploadedSellImage = null;
  saveState();
  showToast(`"${newItem.title}" is now live on the WMSU Browse feed!`);
  navigate("detail", newItem.id);
}

/* =========================================================
   05 — DONATE CLOTHES (WMSU Student Council Coordinated)
   ========================================================= */
function renderDonate() {
  const openDrives = state.drives.filter(d => d.status === "Open");
  return `
    <!-- Plum Banner (Matched to Figma 05) -->
    <section class="donate-banner py-5">
      <div class="container">
        <span class="rw-eyebrow" style="color:var(--rw-peach);">PASS IT FORWARD · WMSU STUDENT COUNCIL DRIVES</span>
        <h1 class="fw-bold mt-1 mb-2">A little kindness goes a long way.</h1>
        <p class="mb-0 text-white-50" style="max-width:650px;">
          Pledge clean, wearable clothes directly to active WMSU Student Council booths. External community or emergency distribution is coordinated internally by the Student Council.
        </p>
      </div>
    </section>

    <section class="container py-5">
      <div class="row g-4">
        <div class="col-lg-8">
          <form class="rw-card p-4 p-lg-5" onsubmit="submitDonation(event)">
            <h3 class="fw-bold mb-1" style="color:var(--rw-plum);">List an item to donate</h3>
            <p class="small text-muted mb-4">No price—just drop off at the designated campus booth and receive a Student Council Drop-Off Slip.</p>

            <div class="mb-3">
              <label class="rw-form-label">Select Active WMSU Student Council Drive *</label>
              <select class="form-select rw-select" id="donDrive" required>
                ${openDrives.map(d => `<option value="${d.id}">${d.title} (${d.boothLocation})</option>`).join("")}
              </select>
            </div>

            <div class="row g-3 mb-3">
              <div class="col-md-6">
                <label class="rw-form-label">Item Name *</label>
                <input type="text" class="form-control rw-input" id="donName" placeholder="e.g., Gently worn denim jacket (M)" required />
              </div>
              <div class="col-md-6">
                <label class="rw-form-label">Category *</label>
                <select class="form-select rw-select" id="donCategory" required>
                  <option value="Tops & shirts">Tops &amp; shirts</option>
                  <option value="Pants & skirts">Pants &amp; skirts</option>
                  <option value="Outerwear">Outerwear</option>
                  <option value="Dresses">Dresses</option>
                  <option value="Accessories">Accessories</option>
                </select>
              </div>
            </div>

            <div class="row g-3 mb-3">
              <div class="col-md-6">
                <label class="rw-form-label">Condition *</label>
                <select class="form-select rw-select" id="donCondition" required>
                  <option value="Like new">Like new</option>
                  <option value="Very good" selected>Very good</option>
                  <option value="Good">Good</option>
                </select>
              </div>
              <div class="col-md-6">
                <label class="rw-form-label">Campus Booth Drop-Off Slot *</label>
                <select class="form-select rw-select" id="donSlot" required>
                  <option value="Tomorrow · 9:00 AM – 12:00 PM">Tomorrow · 9:00 AM – 12:00 PM</option>
                  <option value="Tomorrow · 1:00 PM – 4:30 PM">Tomorrow · 1:00 PM – 4:30 PM</option>
                  <option value="This Friday · 9:00 AM – 12:00 PM">This Friday · 9:00 AM – 12:00 PM</option>
                  <option value="This Friday · 1:00 PM – 4:00 PM">This Friday · 1:00 PM – 4:00 PM</option>
                </select>
              </div>
            </div>

            <div class="mb-3">
              <label class="rw-form-label">Note for Student Council Officers (Optional)</label>
              <input type="text" class="form-control rw-input" id="donNote" placeholder="e.g., Freshly washed, packed in a clean paper bag" />
            </div>

            <div class="mb-4">
              <label class="rw-form-label">Upload Photos (Optional)</label>
              <div class="upload-box" onclick="document.getElementById('donPhotoInput').click()">
                <div id="donPhotoPreview" class="small text-muted">
                  <i class="bi bi-cloud-upload me-1"></i>Click to attach a photo (JPG/PNG)
                </div>
                <input type="file" id="donPhotoInput" class="d-none" accept="image/*" onchange="handleDonatePhotoUpload(event)" />
              </div>
            </div>

            <div class="form-check p-3 rounded-3 mb-4" style="background:#EDF3E9; padding-left:2.2rem !important;">
              <input class="form-check-input" type="checkbox" id="donHygiene" required />
              <label class="form-check-label small" for="donHygiene">
                I confirm this item is <strong>freshly washed, hygienic, and wearable</strong> (no tears/stains) and ready for drop-off at the WMSU Student Council booth.
              </label>
            </div>

            <button type="submit" class="btn btn-rw-primary px-4">
              <i class="bi bi-box2-heart me-1"></i>Submit Donation Pledge &amp; Get Drop-Off Slip
            </button>
          </form>
        </div>

        <div class="col-lg-4">
          <div class="rw-card-peach p-4 mb-4">
            <img src="${makeGarmentSvg("jacket", "#CFD9C6", "#F7F3EB", "#9EB190", "DONATION")}" class="w-100 rounded-4 mb-3" alt="Donation visual" />
            <h4 class="fw-bold" style="color:var(--rw-plum);">Good clothes deserve another chapter.</h4>
            <p class="small mb-0">The WMSU Student Council inspects and logs your drop-off on campus, then handles any external community or relief coordination internally.</p>
          </div>
          <div class="rw-card p-4">
            <h6 class="fw-bold mb-2" style="color:var(--rw-plum);">Active Campus Booths</h6>
            ${openDrives.map(d => `
              <div class="small pb-2 mb-2 border-bottom">
                <div class="fw-bold">${d.title}</div>
                <div class="text-muted"><i class="bi bi-geo-alt me-1"></i>${d.boothLocation}</div>
                <div class="text-muted"><i class="bi bi-clock me-1"></i>${d.schedule}</div>
              </div>
            `).join("")}
          </div>
        </div>
      </div>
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
  const refId = "USC-DON-" + Math.floor(1000 + Math.random() * 8999);
  const don = {
    id: refId,
    driveId: document.getElementById("donDrive").value,
    donorId: getActiveUser().id,
    itemName: document.getElementById("donName").value.trim(),
    category: document.getElementById("donCategory").value,
    condition: document.getElementById("donCondition").value,
    dropOffSlot: document.getElementById("donSlot").value,
    note: document.getElementById("donNote").value.trim() || "Freshly washed and ready for drop-off.",
    status: "Pledged",
    turnoverNote: "",
    createdAt: new Date().toISOString().split("T")[0]
  };
  state.donations.unshift(don);
  ui.uploadedDonateImage = null;
  saveState();
  openDonationSlip(refId);
  showToast("Donation pledge created! Present your Drop-Off Slip at the Student Council booth.");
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
    <button class="btn btn-rw-primary w-100" data-bs-dismiss="modal" onclick="navigate('account', 'donations')">View in My Donations</button>
  `;
  new bootstrap.Modal(document.getElementById("donationSlipModal")).show();
}

/* =========================================================
   06 — MY ACCOUNT DASHBOARD (Student)
   ========================================================= */
function renderAccount() {
  const u = getActiveUser();
  if (!u) return "";

  const myListings = state.listings.filter(l => l.sellerId === u.id);
  const myReservations = state.reservations.filter(r => r.buyerId === u.id);
  const incomingReservations = state.reservations.filter(r => r.sellerId === u.id);
  const myDonations = state.donations.filter(d => d.donorId === u.id);
  const myReceipts = state.receipts.filter(rc => rc.buyerName === u.name || rc.sellerName === u.name);
  const savedItems = state.listings.filter(l => u.wishlist.includes(l.id));
  const myMsgs = state.messages.filter(m => m.fromId === u.id || m.toId === u.id);

  const totalEarned = incomingReservations.filter(r => r.status === "Completed").reduce((s, r) => s + r.sellerPayout, 0);
  const itemsRehomed = myListings.filter(l => l.status === "Sold").length + myDonations.length;

  return `
    <section class="container py-4">
      <!-- Student Profile Header -->
      <div class="rw-card p-4 mb-4">
        <div class="row align-items-center g-3">
          <div class="col-md-7 d-flex align-items-center gap-3">
            <div class="rw-avatar rw-avatar-lg">${u.initials}</div>
            <div>
              <div class="d-flex flex-wrap align-items-center gap-2">
                <h4 class="fw-bold mb-0" style="color:var(--rw-plum);">${u.name}</h4>
                <span class="badge-verified"><i class="bi bi-patch-check-fill me-1"></i>Verified WMSU (${u.studentId})</span>
              </div>
              <div class="small text-muted">${u.college} · ${u.email}</div>
              <div class="small mt-1">
                <span class="fw-bold" style="color:#C8890D;">★ ${u.rating}</span> ·
                <span class="fw-semibold" style="color:var(--rw-sage-dark);">${u.handoffRate}% Handoff Rate</span> ·
                <span class="${u.strikes > 0 ? "text-danger fw-bold" : "text-muted"}">No-Show Strikes: ${u.strikes} / ${REWEAR_CONFIG.maxNoShowStrikes}</span>
              </div>
            </div>
          </div>
          <div class="col-md-5">
            <div class="row g-2 text-center">
              <div class="col-4"><div class="p-2 rounded-3" style="background:var(--rw-cream);"><div class="fw-bold fs-5" style="color:var(--rw-plum);">${formatPhp(totalEarned)}</div><div class="text-muted" style="font-size:0.72rem;">Net Earned</div></div></div>
              <div class="col-4"><div class="p-2 rounded-3" style="background:var(--rw-cream);"><div class="fw-bold fs-5" style="color:var(--rw-plum);">${itemsRehomed}</div><div class="text-muted" style="font-size:0.72rem;">Rehomed</div></div></div>
              <div class="col-4"><div class="p-2 rounded-3" style="background:var(--rw-cream);"><div class="fw-bold fs-5" style="color:var(--rw-plum);">${myReceipts.length}</div><div class="text-muted" style="font-size:0.72rem;">Receipts</div></div></div>
            </div>
          </div>
        </div>
      </div>

      <!-- Account Tabs -->
      <ul class="nav rw-tabs border-bottom mb-4 flex-nowrap overflow-auto">
        <li class="nav-item"><button class="nav-link ${ui.accountTab === "listings" ? "active" : ""}" onclick="ui.accountTab='listings'; render();">My Listings (${myListings.length})</button></li>
        <li class="nav-item"><button class="nav-link ${ui.accountTab === "reservations" ? "active" : ""}" onclick="ui.accountTab='reservations'; render();">My Purchases (${myReservations.length})</button></li>
        <li class="nav-item"><button class="nav-link ${ui.accountTab === "donations" ? "active" : ""}" onclick="ui.accountTab='donations'; render();">My Donations (${myDonations.length})</button></li>
        <li class="nav-item"><button class="nav-link ${ui.accountTab === "receipts" ? "active" : ""}" onclick="ui.accountTab='receipts'; render();">Breakdown Receipts (${myReceipts.length})</button></li>
        <li class="nav-item"><button class="nav-link ${ui.accountTab === "messages" ? "active" : ""}" onclick="ui.accountTab='messages'; render();">Messages (${myMsgs.length})</button></li>
        <li class="nav-item"><button class="nav-link ${ui.accountTab === "saved" ? "active" : ""}" onclick="ui.accountTab='saved'; render();">Saved (${savedItems.length})</button></li>
      </ul>

      <div>
        ${ui.accountTab === "listings" ? renderMyListingsTab(myListings, incomingReservations) : ""}
        ${ui.accountTab === "reservations" ? renderMyReservationsTab(myReservations) : ""}
        ${ui.accountTab === "donations" ? renderMyDonationsTab(myDonations) : ""}
        ${ui.accountTab === "receipts" ? renderReceiptsTab(myReceipts) : ""}
        ${ui.accountTab === "messages" ? renderMessagesTab(myMsgs) : ""}
        ${ui.accountTab === "saved" ? renderSavedTab(savedItems) : ""}
      </div>
    </section>
  `;
}

function renderMyListingsTab(myListings, incomingRes) {
  if (!myListings.length) return `<div class="rw-card p-5 text-center"><p class="text-muted mb-3">You haven't listed any items yet.</p><button class="btn btn-rw-primary" onclick="navigate('sell')">Create your first listing</button></div>`;
  return `<div class="row g-3">${myListings.map(item => {
    const activeRes = incomingRes.find(r => r.listingId === item.id && r.status === "Reserved");
    const doneRes = incomingRes.find(r => r.listingId === item.id && r.status === "Completed");
    const fee = Math.round(item.price * REWEAR_CONFIG.platformFeeRate);
    return `
      <div class="col-md-6">
        <div class="rw-card p-3 h-100 d-flex flex-column">
          <div class="d-flex gap-3">
            <img src="${item.images[0]}" style="width:92px;height:80px;object-fit:cover;border-radius:12px;cursor:pointer;" onclick="navigate('detail','${item.id}')" />
            <div class="flex-grow-1">
              <div class="d-flex justify-content-between align-items-start">
                <h6 class="fw-bold mb-0">${item.title}</h6>
                <span class="tag-status position-static ${item.status === "Available" ? "status-available" : item.status === "Reserved" ? "status-reserved" : "status-sold"}">${item.status}</span>
              </div>
              <div class="small fw-semibold mt-1" style="color:var(--rw-plum);">${formatPhp(item.price)} <span class="text-muted fw-normal">(10% fee: ${formatPhp(fee)} · Net: ${formatPhp(item.price - fee)})</span></div>
              <div class="small text-muted">Size ${item.size} · ${item.condition}</div>
            </div>
          </div>

          ${activeRes ? `
            <div class="mt-3 p-3 rounded-3 small" style="background:var(--rw-peach-soft);">
              <div class="fw-bold mb-1"><i class="bi bi-clock-history me-1"></i>Reserved by ${state.users[activeRes.buyerId].name}</div>
              <div>${activeRes.handoffPoint} · ${activeRes.handoffDate} at ${activeRes.handoffTime} (${activeRes.paymentMethod})</div>
              <div class="d-flex flex-wrap gap-2 mt-2">
                <button class="btn btn-sm btn-rw-primary" onclick="openVerifyPinModal('${activeRes.id}')"><i class="bi bi-check2-circle me-1"></i>Verify Handoff PIN</button>
                <button class="btn btn-sm btn-outline-danger rounded-pill" onclick="reportNoShow('${activeRes.id}')">Report Buyer No-Show</button>
              </div>
            </div>
          ` : doneRes ? `
            <div class="mt-3 pt-2 border-top d-flex justify-content-between align-items-center small">
              <span class="text-success fw-semibold"><i class="bi bi-check-circle-fill me-1"></i>Handoff Completed</span>
              <button class="btn btn-sm btn-rw-soft" onclick="openReceiptModal('${doneRes.receiptId}')"><i class="bi bi-receipt me-1"></i>View Receipt</button>
            </div>
          ` : `
            <div class="mt-auto pt-3 d-flex flex-wrap gap-2">
              <button class="btn btn-sm btn-rw-outline" onclick="navigate('detail','${item.id}')">View Listing</button>
              <button class="btn btn-sm btn-rw-soft" onclick="convertListingToDonation('${item.id}')"><i class="bi bi-box2-heart me-1"></i>Donate Unsold Item to USC</button>
            </div>
          `}
        </div>
      </div>
    `;
  }).join("")}</div>`;
}

function convertListingToDonation(itemId) {
  const item = state.listings.find(l => l.id === itemId);
  if (!confirm(`Convert "${item.title}" into an optional WMSU Student Council donation pledge? It will be removed from sale.`)) return;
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
  showToast("Converted to a WMSU Student Council donation pledge!");
}

function openVerifyPinModal(resId) {
  const res = state.reservations.find(r => r.id === resId);
  document.getElementById("verifyResId").value = resId;
  document.getElementById("verifyPinInput").value = "";
  document.getElementById("verifyPinHint").innerHTML = `<i class="bi bi-info-circle me-1"></i><strong>Demo Tip:</strong> The buyer's generated PIN for this reservation is <code>${res.pin}</code>.`;
  new bootstrap.Modal(document.getElementById("verifyPinModal")).show();
}

function confirmHandoffPin(e) {
  e.preventDefault();
  const resId = document.getElementById("verifyResId").value;
  const entered = document.getElementById("verifyPinInput").value.trim();
  const res = state.reservations.find(r => r.id === resId);
  if (entered !== res.pin) {
    showToast("Incorrect 6-digit PIN. Check the buyer's Handoff Pass.", "danger");
    return;
  }
  const item = state.listings.find(l => l.id === res.listingId);
  const buyer = state.users[res.buyerId];
  const seller = state.users[res.sellerId];
  const receiptId = "RW-2026-" + Math.floor(1010 + Math.random() * 8900);
  const nowStr = new Date().toLocaleString("en-PH", { dateStyle: "medium", timeStyle: "short" });

  res.status = "Completed";
  res.completedAt = nowStr;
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
  showToast("Handoff verified! Digital Breakdown Receipt issued.");
}

function reportNoShow(resId) {
  const res = state.reservations.find(r => r.id === resId);
  const buyer = state.users[res.buyerId];
  const item = state.listings.find(l => l.id === res.listingId);
  if (!confirm(`Report ${buyer.name} as an unexcused no-show? This adds 1 strike to their Reliability Score and relists "${item.title}" as Available.`)) return;

  res.status = "No-Show";
  item.status = "Available";
  buyer.strikes += 1;
  buyer.handoffRate = Math.max(50, buyer.handoffRate - 12);
  state.moderationReports.unshift({
    id: "rep-" + Math.floor(10 + Math.random() * 90),
    type: "Buyer No-Show",
    targetTitle: `${buyer.name} (${item.title})`,
    targetId: res.id,
    reportedBy: getActiveUser().name,
    reason: `Unexcused no-show at ${res.handoffPoint}. Strike #${buyer.strikes} applied.`,
    status: "Strike Issued",
    createdAt: "Just now"
  });
  saveState();
  render();
  showToast(`No-show recorded (${buyer.strikes}/2 strikes) and item relisted.`, "warning");
}

function renderMyReservationsTab(myRes) {
  if (!myRes.length) return `<div class="rw-card p-5 text-center"><p class="text-muted mb-3">No campus reservations yet.</p><button class="btn btn-rw-primary" onclick="navigate('browse')">Browse WMSU Finds</button></div>`;
  return `<div class="row g-3">${myRes.map(res => {
    const item = state.listings.find(l => l.id === res.listingId);
    const seller = state.users[res.sellerId];
    return `
      <div class="col-md-6">
        <div class="rw-card p-3 h-100">
          <div class="d-flex gap-3 mb-2">
            <img src="${item.images[0]}" style="width:82px;height:72px;object-fit:cover;border-radius:12px;" />
            <div class="flex-grow-1">
              <div class="d-flex justify-content-between">
                <h6 class="fw-bold mb-0">${item.title}</h6>
                <span class="tag-status position-static ${res.status === "Completed" ? "status-available" : res.status === "Reserved" ? "status-reserved" : "status-sold"}">${res.status}</span>
              </div>
              <div class="small fw-bold" style="color:var(--rw-plum);">${formatPhp(res.price)} · ${res.paymentMethod}</div>
              <div class="small text-muted">Seller: ${seller.name}</div>
            </div>
          </div>
          <div class="small p-2 px-3 rounded-3 mb-3" style="background:var(--rw-cream);">
            <div><i class="bi bi-geo-alt me-1"></i>${res.handoffPoint}</div>
            <div><i class="bi bi-calendar me-1"></i>${res.handoffDate} at ${res.handoffTime}</div>
          </div>
          <div class="d-flex flex-wrap gap-2">
            ${res.status === "Reserved" ? `
              <button class="btn btn-sm btn-rw-primary" onclick="openHandoffSlip('${res.id}')"><i class="bi bi-qr-code me-1"></i>View PIN &amp; Pass</button>
              <button class="btn btn-sm btn-rw-soft" onclick="openVerifyPinModal('${res.id}')"><i class="bi bi-check2-circle me-1"></i>Simulate Seller Confirm</button>
              <button class="btn btn-sm btn-outline-secondary rounded-pill" onclick="cancelReservation('${res.id}')">Cancel (&ge;4h Free)</button>
            ` : res.status === "Completed" ? `
              <button class="btn btn-sm btn-rw-primary" onclick="openReceiptModal('${res.receiptId}')"><i class="bi bi-receipt me-1"></i>Breakdown Receipt</button>
              ${!res.rated ? `<button class="btn btn-sm btn-rw-outline" onclick="openRatingModal('${res.id}')"><i class="bi bi-star me-1"></i>Rate Handoff</button>` : `<span class="small text-success fw-semibold align-self-center">★ Rated ${res.ratingGiven}/5</span>`}
            ` : `<span class="small text-muted">Closed (${res.status})</span>`}
          </div>
        </div>
      </div>
    `;
  }).join("")}</div>`;
}

function cancelReservation(resId) {
  const res = state.reservations.find(r => r.id === resId);
  const item = state.listings.find(l => l.id === res.listingId);
  if (!confirm("Cancel this reservation within the free 4-hour cancellation window? The item will return to Available.")) return;
  res.status = "Cancelled";
  item.status = "Available";
  saveState();
  render();
  showToast("Reservation cancelled free of penalty (within 4-hour rule).", "info");
}

function openReceiptModal(receiptId) {
  const rc = state.receipts.find(r => r.id === receiptId);
  if (!rc) return;
  document.getElementById("receiptModalBody").innerHTML = `
    <div class="receipt-paper">
      <div class="d-flex justify-content-between align-items-start mb-3">
        <div>
          <div class="fw-bold fs-5 lh-1" style="color:var(--rw-plum);">rewear</div>
          <div class="text-muted" style="font-size:0.68rem;letter-spacing:0.12em;">WMSU VERIFIED CAMPUS MARKETPLACE</div>
        </div>
        <div class="text-end">
          <span class="badge status-available rounded-pill px-2 py-1">PIN VERIFIED</span>
          <div class="small fw-bold mt-1">${rc.id}</div>
        </div>
      </div>
      <div class="small text-muted mb-3">Completed: ${rc.completedAt} · PIN: <code>${rc.verifiedPin}</code></div>

      <div class="p-3 rounded-3 small mb-3" style="background:var(--rw-cream);">
        <div class="fw-bold mb-1">${rc.itemTitle}</div>
        <div class="text-muted mb-2">${rc.itemMeta}</div>
        <div><strong>Buyer:</strong> ${rc.buyerName} (${rc.buyerCollege})</div>
        <div><strong>Seller:</strong> ${rc.sellerName} (${rc.sellerCollege})</div>
        <div><strong>Campus Handoff:</strong> ${rc.handoffPoint} · ${rc.paymentMethod}</div>
      </div>

      <div class="small">
        <div class="fw-bold text-uppercase mb-2" style="color:var(--rw-plum);letter-spacing:0.06em;font-size:0.74rem;">Itemized Financial Breakdown</div>
        <div class="d-flex justify-content-between mb-1"><span>Item Selling Price</span><span class="fw-semibold">${formatPhp(rc.itemPrice)}</span></div>
        <div class="d-flex justify-content-between mb-1"><span>Listing &amp; Reservation Fee</span><span class="text-success">₱0.00</span></div>
        <div class="d-flex justify-content-between fw-bold py-2 border-top border-bottom my-2">
          <span>Total Paid by Buyer</span><span>${formatPhp(rc.buyerTotal)}</span>
        </div>
        <div class="d-flex justify-content-between mb-1 text-danger">
          <span>ReWear Platform Service Fee (${rc.platformFeeRate}%)</span><span>-${formatPhp(rc.platformFee)}</span>
        </div>
        <div class="d-flex justify-content-between fw-bold fs-6 mt-2" style="color:var(--rw-sage-dark);">
          <span>Net Seller Payout</span><span>${formatPhp(rc.netSellerPayout)}</span>
        </div>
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
  if (!myDonations.length) return `<div class="rw-card p-5 text-center"><p class="text-muted mb-3">No Student Council donation pledges yet.</p><button class="btn btn-rw-primary" onclick="navigate('donate')">Donate via Student Council</button></div>`;
  return `<div class="row g-3">${myDonations.map(d => {
    const drive = state.drives.find(dr => dr.id === d.driveId) || state.drives[0];
    return `
      <div class="col-md-6">
        <div class="rw-card p-3 h-100">
          <div class="d-flex justify-content-between align-items-start mb-1">
            <h6 class="fw-bold mb-0">${d.itemName}</h6>
            <span class="badge rounded-pill ${d.status === "Pledged" ? "status-reserved" : d.status === "Received on Campus" ? "status-available" : "status-donated"}">${d.status}</span>
          </div>
          <div class="small text-muted mb-2">${drive.title}</div>
          <div class="small p-2 px-3 rounded-3 mb-2" style="background:var(--rw-cream);">
            <div><strong>Ref Code:</strong> <code>${d.id}</code></div>
            <div><strong>Drop-Off:</strong> ${d.dropOffSlot}</div>
            ${d.turnoverNote ? `<div class="text-success mt-1"><i class="bi bi-check2-all me-1"></i>${d.turnoverNote}</div>` : ""}
          </div>
          <button class="btn btn-sm btn-rw-soft" onclick="openDonationSlip('${d.id}')"><i class="bi bi-qr-code me-1"></i>Open Drop-Off Slip</button>
        </div>
      </div>
    `;
  }).join("")}</div>`;
}

function renderReceiptsTab(myReceipts) {
  if (!myReceipts.length) return `<div class="rw-card p-5 text-center text-muted">Complete a PIN-verified campus handoff to generate your first Digital Breakdown Receipt.</div>`;
  return `
    <div class="rw-card p-3">
      <div class="table-responsive">
        <table class="table align-middle small mb-0">
          <thead><tr class="text-muted"><th>Receipt ID</th><th>Item</th><th>Price</th><th>10% Fee</th><th>Net Payout</th><th>Completed</th><th></th></tr></thead>
          <tbody>
            ${myReceipts.map(rc => `
              <tr>
                <td class="fw-bold">${rc.id}</td>
                <td>${rc.itemTitle}</td>
                <td>${formatPhp(rc.itemPrice)}</td>
                <td class="text-danger">-${formatPhp(rc.platformFee)}</td>
                <td class="fw-bold text-success">${formatPhp(rc.netSellerPayout)}</td>
                <td class="text-muted">${rc.completedAt}</td>
                <td class="text-end"><button class="btn btn-sm btn-rw-soft" onclick="openReceiptModal('${rc.id}')">View Receipt</button></td>
              </tr>
            `).join("")}
          </tbody>
        </table>
      </div>
    </div>
  `;
}

function renderMessagesTab(myMsgs) {
  if (!myMsgs.length) return `<div class="rw-card p-5 text-center text-muted">No messages yet.</div>`;
  const grouped = {};
  myMsgs.forEach(m => { grouped[m.listingId] = m; });
  return `<div class="row g-3">${Object.values(grouped).map(m => {
    const item = state.listings.find(l => l.id === m.listingId);
    const u = getActiveUser();
    const peerId = m.fromId === u.id ? m.toId : m.fromId;
    const peer = state.users[peerId];
    return `
      <div class="col-md-6">
        <div class="rw-card p-3 d-flex align-items-center justify-content-between gap-3">
          <div>
            <div class="fw-bold small">${peer.name} · <span style="color:var(--rw-plum);">${item ? item.title : "Item"}</span></div>
            <div class="small text-muted text-truncate" style="max-width:320px;">${m.text}</div>
          </div>
          <button class="btn btn-sm btn-rw-primary flex-shrink-0" onclick="openChatModal('${m.listingId}', '${peerId}')">Open Chat</button>
        </div>
      </div>
    `;
  }).join("")}</div>`;
}

function renderSavedTab(savedItems) {
  if (!savedItems.length) return `<div class="rw-card p-5 text-center text-muted">No saved items yet. Tap the heart on any item in Browse.</div>`;
  return `<div class="row g-4">${savedItems.map(item => `<div class="col-md-4">${renderProductCard(item)}</div>`).join("")}</div>`;
}

/* =========================================================
   CHAT & RATING MODALS
   ========================================================= */
function openChatModal(listingId, peerId) {
  if (!requireVerifiedStudent()) return;
  ui.chatListingId = listingId;
  ui.chatPeerId = peerId;
  const item = state.listings.find(l => l.id === listingId);
  const peer = state.users[peerId];
  document.getElementById("chatModalTitle").textContent = `${peer.name} (Verified WMSU)`;
  document.getElementById("chatModalSubtitle").textContent = `Regarding: ${item.title} · ${formatPhp(item.price)}`;
  renderChatThread();
  new bootstrap.Modal(document.getElementById("chatModal")).show();
}

function renderChatThread() {
  const u = getActiveUser();
  const msgs = state.messages.filter(m => m.listingId === ui.chatListingId);
  const box = document.getElementById("chatThreadBox");
  box.innerHTML = msgs.length
    ? msgs.map(m => `<div class="chat-bubble ${m.fromId === u.id ? "chat-me" : "chat-them"}"><div>${m.text}</div><div class="opacity-75 mt-1" style="font-size:0.68rem;">${m.timestamp}</div></div>`).join("")
    : `<div class="text-center small text-muted py-4">Start a conversation with a verified WMSU peer.</div>`;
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
   07 — WMSU STUDENT COUNCIL PORTAL (Donation Partner)
   ========================================================= */
function renderCouncilPortal() {
  const pledged = state.donations.filter(d => d.status === "Pledged");
  const received = state.donations.filter(d => d.status === "Received on Campus");
  const turnedOver = state.donations.filter(d => d.status === "Turned Over for External Coordination");

  return `
    <section class="container py-4">
      <div class="d-flex flex-wrap justify-content-between align-items-end gap-3 mb-4">
        <div>
          <span class="rw-eyebrow">WMSU STUDENT COUNCIL DONATION PARTNER PORTAL</span>
          <h2 class="fw-bold mb-1" style="color:var(--rw-plum);">Campus Donation Intake &amp; Internal Turnover</h2>
          <p class="small text-muted mb-0">ReWear routes optional student pledges to campus booths; external barangay/charity coordination is managed internally by the Student Council.</p>
        </div>
      </div>

      <div class="row g-3 mb-4">
        <div class="col-md-4"><div class="kpi-card"><div class="small text-muted">Pending Campus Drop-Offs</div><div class="kpi-value">${pledged.length}</div></div></div>
        <div class="col-md-4"><div class="kpi-card"><div class="small text-muted">Received &amp; Verified at Booth</div><div class="kpi-value">${received.length}</div></div></div>
        <div class="col-md-4"><div class="kpi-card"><div class="small text-muted">Logged for Internal Turnover</div><div class="kpi-value">${turnedOver.length}</div></div></div>
      </div>

      <div class="row g-4">
        <!-- Incoming Donation Queue -->
        <div class="col-lg-7">
          <div class="rw-card p-4">
            <h5 class="fw-bold mb-3" style="color:var(--rw-plum);">Incoming Student Donation Pledges</h5>
            ${state.donations.map(d => {
              const donor = state.users[d.donorId] || { name: "WMSU Student" };
              return `
                <div class="p-3 rounded-4 border mb-3" style="background:var(--rw-cream);">
                  <div class="d-flex justify-content-between align-items-start gap-2">
                    <div>
                      <span class="badge bg-white text-dark border me-1">${d.id}</span>
                      <span class="fw-bold">${d.itemName}</span>
                    </div>
                    <span class="badge rounded-pill ${d.status === "Pledged" ? "status-reserved" : d.status === "Received on Campus" ? "status-available" : "status-donated"}">${d.status}</span>
                  </div>
                  <div class="small text-muted mt-1">Donor: ${donor.name} · ${d.condition} · Slot: ${d.dropOffSlot}</div>
                  <div class="small mt-1">${d.note}</div>
                  ${d.turnoverNote ? `<div class="small text-success fw-semibold mt-1"><i class="bi bi-check2-all me-1"></i>${d.turnoverNote}</div>` : ""}
                  <div class="d-flex flex-wrap gap-2 mt-3">
                    ${d.status === "Pledged" ? `
                      <button class="btn btn-sm btn-rw-primary" onclick="councilReceiveDonation('${d.id}')"><i class="bi bi-check-lg me-1"></i>Confirm Hygiene &amp; Mark Received</button>
                    ` : d.status === "Received on Campus" ? `
                      <button class="btn btn-sm btn-rw-outline" onclick="councilTurnoverDonation('${d.id}')"><i class="bi bi-box-arrow-up-right me-1"></i>Log Internal External Turnover</button>
                    ` : ""}
                  </div>
                </div>
              `;
            }).join("")}
          </div>
        </div>

        <!-- Active Drives Manager -->
        <div class="col-lg-5">
          <div class="rw-card p-4 mb-4">
            <h5 class="fw-bold mb-3" style="color:var(--rw-plum);">Active Campus Drives</h5>
            ${state.drives.map(dr => `
              <div class="p-3 rounded-4 border mb-2">
                <div class="d-flex justify-content-between align-items-start">
                  <div class="fw-bold small">${dr.title}</div>
                  <button class="btn btn-sm py-0 px-2 rounded-pill ${dr.status === "Open" ? "status-available" : "status-sold"}" onclick="toggleDriveStatus('${dr.id}')">${dr.status}</button>
                </div>
                <div class="small text-muted mt-1">${dr.boothLocation} · ${dr.schedule}</div>
              </div>
            `).join("")}

            <hr class="my-3" />
            <h6 class="fw-bold mb-2">Create New Student Council Drive</h6>
            <form onsubmit="createCouncilDrive(event)">
              <input type="text" class="form-control rw-input form-control-sm mb-2" id="newDriveTitle" placeholder="Drive title (e.g., Semester End Closet Drive)" required />
              <input type="text" class="form-control rw-input form-control-sm mb-2" id="newDriveBooth" placeholder="Campus booth location" required />
              <input type="text" class="form-control rw-input form-control-sm mb-2" id="newDriveSched" placeholder="Hours (e.g., Mon-Fri 10AM-4PM)" required />
              <button type="submit" class="btn btn-sm btn-rw-primary w-100">Publish Campus Drive</button>
            </form>
          </div>
        </div>
      </div>
    </section>
  `;
}

function councilReceiveDonation(donId) {
  const d = state.donations.find(x => x.id === donId);
  d.status = "Received on Campus";
  saveState();
  render();
  showToast(`Donation ${donId} verified and marked Received on Campus.`);
}

function councilTurnoverDonation(donId) {
  const d = state.donations.find(x => x.id === donId);
  const note = prompt("Enter internal Student Council turnover note (handled outside ReWear):", "Included in USC Batch #04 for internal community relief coordination.");
  if (!note) return;
  d.status = "Turned Over for External Coordination";
  d.turnoverNote = note.trim();
  saveState();
  render();
  showToast(`Internal turnover logged for ${donId}.`);
}

function toggleDriveStatus(driveId) {
  const dr = state.drives.find(d => d.id === driveId);
  dr.status = dr.status === "Open" ? "Paused" : "Open";
  saveState();
  render();
}

function createCouncilDrive(e) {
  e.preventDefault();
  state.drives.unshift({
    id: "drv-" + Date.now(),
    title: document.getElementById("newDriveTitle").value.trim(),
    organizer: "WMSU Student Council",
    boothLocation: document.getElementById("newDriveBooth").value.trim(),
    schedule: document.getElementById("newDriveSched").value.trim(),
    acceptedCategories: "Clean wearable everyday student clothing",
    status: "Open",
    note: "Coordinated internally by WMSU Student Council."
  });
  saveState();
  render();
  showToast("New campus donation drive published!");
}

/* =========================================================
   08 — REWEAR ADMIN PORTAL (Moderation & Live Pilot KPIs)
   ========================================================= */
function renderAdminPortal() {
  const verifiedUsers = Object.values(state.users).filter(u => u.verified).length;
  const activeListings = state.listings.filter(l => l.status === "Available").length;
  const completedRes = state.reservations.filter(r => r.status === "Completed");
  const noShowRes = state.reservations.filter(r => r.status === "No-Show");
  const gmv = state.receipts.reduce((s, r) => s + r.itemPrice, 0);
  const revenue = state.receipts.reduce((s, r) => s + r.platformFee, 0);
  const noShowRate = state.reservations.length ? Math.round((noShowRes.length / state.reservations.length) * 100) : 0;
  const avgCsat = state.csatScores.length ? (state.csatScores.reduce((a, b) => a + b, 0) / state.csatScores.length).toFixed(1) : "5.0";

  return `
    <section class="container py-4">
      <div class="mb-4">
        <span class="rw-eyebrow">REWEAR ADMIN · LIVE PILOT METRICS &amp; TRUST OPS</span>
        <h2 class="fw-bold mb-1" style="color:var(--rw-plum);">Marketplace Dashboard &amp; Moderation</h2>
        <p class="small text-muted mb-0">Live Lean Canvas KPIs automatically computed from active prototype transactions.</p>
      </div>

      <!-- Live Pilot KPIs -->
      <div class="row g-3 mb-4">
        <div class="col-6 col-lg-3"><div class="kpi-card"><div class="small text-muted">Verified WMSU Users</div><div class="kpi-value">${verifiedUsers}</div><div class="text-success" style="font-size:0.74rem;">${state.pendingVerifications.filter(v => v.status === "Pending").length} pending ID review</div></div></div>
        <div class="col-6 col-lg-3"><div class="kpi-card"><div class="small text-muted">Gross Merchandise Value</div><div class="kpi-value">${formatPhp(gmv)}</div><div class="text-muted" style="font-size:0.74rem;">${completedRes.length} completed handoffs</div></div></div>
        <div class="col-6 col-lg-3"><div class="kpi-card"><div class="small text-muted">ReWear Revenue (10%)</div><div class="kpi-value text-success">${formatPhp(revenue)}</div><div class="text-muted" style="font-size:0.74rem;">${activeListings} active listings</div></div></div>
        <div class="col-6 col-lg-3"><div class="kpi-card"><div class="small text-muted">No-Show Rate / CSAT</div><div class="kpi-value">${noShowRate}% <span class="fs-6 text-warning">★ ${avgCsat}</span></div><div class="text-muted" style="font-size:0.74rem;">${state.donations.length} USC donations</div></div></div>
      </div>

      <div class="row g-4">
        <!-- WMSU ID Verification Queue -->
        <div class="col-lg-6">
          <div class="rw-card p-4 h-100">
            <h5 class="fw-bold mb-3" style="color:var(--rw-plum);"><i class="bi bi-person-badge me-2"></i>WMSU ID Verification Queue</h5>
            ${state.pendingVerifications.map(v => `
              <div class="p-3 rounded-4 border mb-2 d-flex justify-content-between align-items-center gap-2">
                <div class="small">
                  <div class="fw-bold">${v.name} <span class="text-muted fw-normal">(${v.studentId})</span></div>
                  <div class="text-muted">${v.email} · ${v.college}</div>
                </div>
                ${v.status === "Pending" ? `
                  <div class="d-flex gap-1 flex-shrink-0">
                    <button class="btn btn-sm btn-rw-primary py-1 px-3" onclick="reviewVerification('${v.id}', 'Approved')">Approve</button>
                    <button class="btn btn-sm btn-outline-danger rounded-pill py-1 px-2" onclick="reviewVerification('${v.id}', 'Rejected')">Reject</button>
                  </div>
                ` : `<span class="badge rounded-pill ${v.status === "Approved" ? "status-available" : "status-sold"}">${v.status}</span>`}
              </div>
            `).join("")}
          </div>
        </div>

        <!-- Moderation & Reports -->
        <div class="col-lg-6">
          <div class="rw-card p-4 h-100">
            <h5 class="fw-bold mb-3" style="color:var(--rw-plum);"><i class="bi bi-shield-exclamation me-2"></i>Trust, Safety &amp; No-Show Log</h5>
            ${state.moderationReports.map(r => `
              <div class="p-3 rounded-4 border mb-2 small">
                <div class="d-flex justify-content-between">
                  <span class="fw-bold">${r.type}: ${r.targetTitle}</span>
                  <span class="badge rounded-pill ${r.status === "Open" ? "status-reserved" : "status-available"}">${r.status}</span>
                </div>
                <div class="text-muted mt-1">${r.reason} (by ${r.reportedBy})</div>
                ${r.status === "Open" ? `
                  <div class="mt-2 d-flex gap-2">
                    <button class="btn btn-sm btn-rw-soft py-1" onclick="resolveReport('${r.id}', 'Resolved')">Mark Resolved</button>
                  </div>
                ` : ""}
              </div>
            `).join("")}
          </div>
        </div>

        <!-- Completed Transaction Receipts -->
        <div class="col-12">
          <div class="rw-card p-4">
            <h5 class="fw-bold mb-3" style="color:var(--rw-plum);"><i class="bi bi-receipt me-2"></i>All Completed Transaction Receipts (10% Fee Audit)</h5>
            ${renderReceiptsTab(state.receipts)}
          </div>
        </div>
      </div>
    </section>
  `;
}

function reviewVerification(verId, decision) {
  const v = state.pendingVerifications.find(x => x.id === verId);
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
  showToast(`Student verification ${decision.toLowerCase()} for ${v.name}.`);
}

function resolveReport(repId, status) {
  const r = state.moderationReports.find(x => x.id === repId);
  r.status = status;
  saveState();
  render();
  showToast("Moderation report updated.");
}

// Initial Boot
document.addEventListener("DOMContentLoaded", () => {
  updateChrome();
  render();
});
