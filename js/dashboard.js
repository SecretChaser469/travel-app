

window.toggleBucketListItem = toggleBucketListItem;
window.deleteBucketListItem = deleteBucketListItem;
window.deleteNote = deleteNote;
window.viewSavedTrip = viewSavedTrip;
window.deleteSavedTrip = deleteSavedTrip;
window.rateSavedTrip = rateSavedTrip;

// ── Auth & Init ──────────────────────────────────────────────────
function logout() {
    localStorage.removeItem('userData');
    localStorage.removeItem('authToken');
    window.location.href = 'login.html';
}

function showToast(message, type = 'info') {
    const toast = document.createElement('div');
    toast.className = `toast toast-${type}`;
    toast.textContent = message;
    document.body.appendChild(toast);
    void toast.offsetWidth;
    toast.classList.add('show');
    setTimeout(() => {
        toast.classList.remove('show');
        setTimeout(() => { if (toast.parentNode) document.body.removeChild(toast); }, 300);
    }, 3000);
}

document.addEventListener('DOMContentLoaded', () => {
    try {
        const user = JSON.parse(localStorage.getItem('userData'));
        if (!user) {
            window.location.href = 'login.html';
            return;
        }
        document.getElementById('userName').textContent = user.name || 'User';
        document.getElementById('userEmail').textContent = user.email || '';

        initializeDashboard(user.id);
        setupEventListeners(user.id);
        loadSavedTrips(user.id);
        setupModalClose();
    } catch (error) {
        console.error('Error initializing dashboard:', error);
        showToast('Failed to initialize dashboard', 'error');
    }
});

function setupEventListeners(userId) {
    const addPlaceBtn = document.getElementById('addPlaceBtn');
    const newPlaceInput = document.getElementById('newPlace');
    const setBudgetBtn = document.getElementById('setBudgetBtn');
    const addSpentBtn = document.getElementById('addSpentBtn');
    const addNoteBtn = document.getElementById('addNoteBtn');
    const budgetAmountInput = document.getElementById('budgetAmount');
    const spentInput = document.getElementById('spentInput');
    const newNoteInput = document.getElementById('newNote');
    const logoutBtn = document.getElementById('logoutBtn');

    if (addPlaceBtn) addPlaceBtn.addEventListener('click', (e) => { e.preventDefault(); addBucketListItem(userId); });
    if (newPlaceInput) newPlaceInput.addEventListener('keypress', (e) => { if (e.key === 'Enter') { e.preventDefault(); addBucketListItem(userId); } });
    if (setBudgetBtn) setBudgetBtn.addEventListener('click', (e) => { e.preventDefault(); updateBudget(userId); });
    if (budgetAmountInput) budgetAmountInput.addEventListener('keypress', (e) => { if (e.key === 'Enter') { e.preventDefault(); updateBudget(userId); } });
    if (addSpentBtn) addSpentBtn.addEventListener('click', (e) => { e.preventDefault(); addSpentAmount(userId); });
    if (spentInput) spentInput.addEventListener('keypress', (e) => { if (e.key === 'Enter') { e.preventDefault(); addSpentAmount(userId); } });
    if (addNoteBtn) addNoteBtn.addEventListener('click', (e) => { e.preventDefault(); addNote(userId); });
    if (newNoteInput) newNoteInput.addEventListener('keypress', (e) => { if (e.key === 'Enter' && !e.shiftKey) { e.preventDefault(); addNote(userId); } });
    if (logoutBtn) logoutBtn.addEventListener('click', (e) => { e.preventDefault(); logout(); });
}

function initializeDashboard(userId) {
    const bucketList = JSON.parse(localStorage.getItem(`bucketList_${userId}`)) || [];
    displayBucketList(bucketList, userId);
    const budget = JSON.parse(localStorage.getItem(`budget_${userId}`)) || { total: 0, spent: 0 };
    updateBudgetDisplay(budget);
    const notes = JSON.parse(localStorage.getItem(`notes_${userId}`)) || [];
    displayNotes(notes, userId);
}


function loadSavedTrips(userId) {
    const trips = JSON.parse(localStorage.getItem(`savedTrips_${userId}`)) || [];
    displaySavedTrips(trips, userId);
}

function displaySavedTrips(trips, userId) {
    const grid = document.getElementById('savedTripsGrid');
    if (!grid) return;
    grid.innerHTML = '';

    if (!trips || trips.length === 0) {
        grid.innerHTML = `
            <div class="no-saved-trips">
                <i class="fas fa-map-marked-alt"></i>
                <p>No saved trips yet.<br>Generate a trip on the homepage and click "Save Trip"!</p>
                <a href="index.html" class="btn btn-primary" style="display:inline-flex; gap:0.5rem; margin-top:1rem; text-decoration:none; padding: 0.7rem 1.4rem; border-radius:10px;">
                    <i class="fas fa-plus"></i> Plan a Trip
                </a>
            </div>
        `;
        return;
    }

    trips.forEach(trip => {
        const card = document.createElement('div');
        card.className = 'saved-trip-card';

        const savedDate = trip.savedAt
            ? new Date(trip.savedAt).toLocaleDateString('en-IN', { day: 'numeric', month: 'short', year: 'numeric' })
            : 'Unknown';

        const interestTags = (trip.interests || []).slice(0, 3)
            .map(i => `<span class="saved-trip-tag" style="background:rgba(74,144,226,0.1);color:#4a90e2;">${i}</span>`)
            .join('');

        const starsHtml = [1, 2, 3, 4, 5].map(n =>
            `<span class="star ${n <= (trip.rating || 0) ? 'active' : ''}" 
                   onclick="window.rateSavedTrip('${trip.id}', ${n}, '${userId}')">★</span>`
        ).join('');

        card.innerHTML = `
            <div class="saved-trip-dest">
                <i class="fas fa-map-pin"></i> ${escapeHtml(trip.destination)}
            </div>
            <div class="saved-trip-meta">
                <span class="saved-trip-tag tag-days"><i class="fas fa-calendar"></i> ${trip.days} days</span>
                <span class="saved-trip-tag tag-budget"><i class="fas fa-coins"></i> ${trip.budget}</span>
                <span class="saved-trip-tag tag-date"><i class="fas fa-clock"></i> ${savedDate}</span>
                ${interestTags}
            </div>
            <div class="star-rating" title="Rate this trip">
                ${starsHtml}
            </div>
            ${trip.plan?.estimated_total_cost ? `<div style="font-size:0.85rem;color:#4a90e2;font-weight:600;"><i class="fas fa-wallet"></i> Est. ${escapeHtml(trip.plan.estimated_total_cost)}</div>` : ''}
            <div class="saved-trip-actions">
                <button class="btn-view-trip" onclick="window.viewSavedTrip('${trip.id}', '${userId}')">
                    <i class="fas fa-eye"></i> View
                </button>
                <button class="btn-delete-trip" onclick="window.deleteSavedTrip('${trip.id}', '${userId}')">
                    <i class="fas fa-trash"></i> Delete
                </button>
            </div>
        `;
        grid.appendChild(card);
    });
}

function deleteSavedTrip(id, userId) {
    if (!confirm('Delete this saved trip?')) return;
    let trips = JSON.parse(localStorage.getItem(`savedTrips_${userId}`)) || [];
    trips = trips.filter(t => t.id !== id);
    localStorage.setItem(`savedTrips_${userId}`, JSON.stringify(trips));
    displaySavedTrips(trips, userId);
    showToast('Trip deleted', 'info');
}

function rateSavedTrip(id, rating, userId) {
    let trips = JSON.parse(localStorage.getItem(`savedTrips_${userId}`)) || [];
    trips = trips.map(t => t.id === id ? { ...t, rating } : t);
    localStorage.setItem(`savedTrips_${userId}`, JSON.stringify(trips));
    displaySavedTrips(trips, userId);
}

// ── Trip Viewer Modal ────────────────────────────────────────────
function viewSavedTrip(id, userId) {
    const trips = JSON.parse(localStorage.getItem(`savedTrips_${userId}`)) || [];
    const trip = trips.find(t => t.id === id);
    if (!trip || !trip.plan) {
        showToast('Trip data not found.', 'error');
        return;
    }

    const plan = trip.plan;
    const modal = document.getElementById('tripModalOverlay');
    const content = document.getElementById('tripModalContent');

    // Build hotel cards HTML inline
    const hotelColors = {
        'Budget': { bg: '#f0fff4', border: '#86efac', badge: '#16a34a', badgeText: '💰 Budget' },
        'Mid-Range': { bg: '#fffbeb', border: '#fcd34d', badge: '#d97706', badgeText: '⭐ Mid-Range' },
        'Luxury': { bg: '#fdf4ff', border: '#c084fc', badge: '#9333ea', badgeText: '💎 Luxury' }
    };

    const hotelsHtml = (plan.hotels || []).map(h => {
        const col = hotelColors[h.category] || hotelColors['Mid-Range'];
        return `
        <div style="background:${col.bg}; border:2px solid ${col.border}; border-radius:14px; padding:1.2rem; ">
            <span style="background:${col.badge}; color:#fff; font-size:0.72rem; font-weight:700; padding:0.25rem 0.7rem; border-radius:20px;">${col.badgeText}</span>
            <h4 style="margin:0.7rem 0 0.4rem; color:#2c3e50;">${escapeHtml(h.name)}</h4>
            <div style="font-size:0.82rem; color:#555; margin-bottom:0.4rem;"><i class="fas fa-tag" style="color:#4a90e2;"></i> ${escapeHtml(h.price_per_night)}/night &nbsp;&nbsp; <i class="fas fa-map-marker-alt" style="color:#4a90e2;"></i> ${escapeHtml(h.area)}</div>
            <p style="margin:0; font-size:0.82rem; color:#666; font-style:italic;">${escapeHtml(h.reason)}</p>
        </div>`;
    }).join('');

    const itineraryHtml = (plan.itinerary || []).map(day => `
        <div style="background:#fff; border-radius:14px; padding:1.2rem; box-shadow:0 3px 12px rgba(0,0,0,0.07); margin-bottom:1rem;">
            <div style="display:inline-block; background:linear-gradient(135deg,#4a90e2,#764ba2); color:#fff; font-weight:700; font-size:0.82rem; padding:0.3rem 0.9rem; border-radius:20px; margin-bottom:0.8rem;">Day ${day.day}</div>
            <div style="display:flex; flex-direction:column; gap:0.55rem;">
                <div><span style="font-size:0.72rem; font-weight:700; color:#999; text-transform:uppercase; letter-spacing:.06em;">🌅 Morning</span><p style="margin:0.15rem 0 0; font-size:0.88rem; color:#2c3e50;">${escapeHtml(day.morning)}</p></div>
                <div><span style="font-size:0.72rem; font-weight:700; color:#999; text-transform:uppercase; letter-spacing:.06em;">☀️ Afternoon</span><p style="margin:0.15rem 0 0; font-size:0.88rem; color:#2c3e50;">${escapeHtml(day.afternoon)}</p></div>
                <div><span style="font-size:0.72rem; font-weight:700; color:#999; text-transform:uppercase; letter-spacing:.06em;">🌙 Evening</span><p style="margin:0.15rem 0 0; font-size:0.88rem; color:#2c3e50;">${escapeHtml(day.evening)}</p></div>
                <div style="background:#fff7ed; border-radius:8px; padding:0.5rem 0.8rem; margin-top:0.3rem; font-size:0.85rem; color:#7c3d12;"><i class="fas fa-utensils" style="color:#ea580c;"></i> <strong>${escapeHtml(day.restaurant)}</strong></div>
            </div>
        </div>
    `).join('');

    content.innerHTML = `
        <div style="background:linear-gradient(135deg,#2c3e50,#4a90e2); border-radius:16px; padding:1.5rem 1.8rem; color:#fff; margin-bottom:1.5rem;">
            <h2 style="margin:0 0 0.4rem; font-size:1.6rem;">${escapeHtml(plan.destination)}</h2>
            <span style="background:rgba(255,255,255,0.2); border-radius:20px; padding:0.3rem 0.9rem; font-size:0.85rem;"><i class="fas fa-map-marker-alt"></i> Best area: ${escapeHtml(plan.best_area_to_stay || 'N/A')}</span>
            ${plan.estimated_total_cost ? `<div style="margin-top:0.8rem; font-size:1.2rem; font-weight:700;">💰 ${escapeHtml(plan.estimated_total_cost)}</div>` : ''}
        </div>
        <h3 style="color:#2c3e50; margin:1.2rem 0 0.8rem; display:flex; align-items:center; gap:0.5rem;"><i class="fas fa-hotel" style="color:#4a90e2;"></i> Hotels</h3>
        <div style="display:grid; grid-template-columns:repeat(auto-fit,minmax(220px,1fr)); gap:1rem; margin-bottom:1.5rem;">${hotelsHtml}</div>
        <h3 style="color:#2c3e50; margin:1.2rem 0 0.8rem; display:flex; align-items:center; gap:0.5rem;"><i class="fas fa-route" style="color:#4a90e2;"></i> Itinerary</h3>
        ${itineraryHtml}
        ${plan.transport_tips ? `<div style="background:#fff; border-left:4px solid #4a90e2; border-radius:12px; padding:1rem 1.2rem; margin-bottom:1rem;"><h4 style="margin:0 0 0.4rem; color:#2c3e50;"><i class="fas fa-bus" style="color:#4a90e2;"></i> Transport Tips</h4><p style="margin:0; font-size:0.88rem; color:#555;">${escapeHtml(plan.transport_tips)}</p></div>` : ''}
        ${plan.safety_tips ? `<div style="background:#fff; border-left:4px solid #27ae60; border-radius:12px; padding:1rem 1.2rem;"><h4 style="margin:0 0 0.4rem; color:#2c3e50;"><i class="fas fa-shield-alt" style="color:#27ae60;"></i> Safety Tips</h4><p style="margin:0; font-size:0.88rem; color:#555;">${escapeHtml(plan.safety_tips)}</p></div>` : ''}
    `;

    modal.classList.add('open');
    document.body.style.overflow = 'hidden';
}

function setupModalClose() {
    const overlay = document.getElementById('tripModalOverlay');
    const closeBtn = document.getElementById('tripModalClose');
    if (closeBtn) {
        closeBtn.addEventListener('click', closeModal);
    }
    if (overlay) {
        overlay.addEventListener('click', (e) => {
            if (e.target === overlay) closeModal();
        });
    }
    document.addEventListener('keydown', (e) => {
        if (e.key === 'Escape') closeModal();
    });
}

function closeModal() {
    const overlay = document.getElementById('tripModalOverlay');
    if (overlay) overlay.classList.remove('open');
    document.body.style.overflow = '';
}

// ── Bucket List ──────────────────────────────────────────────────
function addBucketListItem(userId) {
    const newPlaceInput = document.getElementById('newPlace');
    if (!newPlaceInput) return;
    const placeName = newPlaceInput.value.trim();
    if (!placeName) { alert('Please enter a place name'); return; }

    const bucketList = JSON.parse(localStorage.getItem(`bucketList_${userId}`)) || [];
    if (bucketList.some(item => item.name.toLowerCase() === placeName.toLowerCase())) {
        alert('This place is already in your bucket list!');
        return;
    }
    bucketList.push({ id: Date.now(), name: placeName, completed: false, dateAdded: new Date().toISOString() });
    localStorage.setItem(`bucketList_${userId}`, JSON.stringify(bucketList));
    displayBucketList(bucketList, userId);
    newPlaceInput.value = '';
    newPlaceInput.focus();
}

function toggleBucketListItem(id, userId) {
    const bucketList = JSON.parse(localStorage.getItem(`bucketList_${userId}`)) || [];
    const updated = bucketList.map(item => item.id === id ? { ...item, completed: !item.completed } : item);
    localStorage.setItem(`bucketList_${userId}`, JSON.stringify(updated));
    displayBucketList(updated, userId);
}

function deleteBucketListItem(id, userId) {
    const bucketList = JSON.parse(localStorage.getItem(`bucketList_${userId}`)) || [];
    const updated = bucketList.filter(item => item.id !== id);
    localStorage.setItem(`bucketList_${userId}`, JSON.stringify(updated));
    displayBucketList(updated, userId);
}

function displayBucketList(bucketList, userId) {
    const list = document.getElementById('bucketList');
    if (!list) return;
    list.innerHTML = '';
    if (!bucketList || bucketList.length === 0) {
        const li = document.createElement('li');
        li.textContent = 'Your bucket list is empty. Add some places!';
        li.className = 'empty-message';
        list.appendChild(li);
        return;
    }
    bucketList.forEach(item => {
        const li = document.createElement('li');
        li.className = 'bucket-item' + (item.completed ? ' completed' : '');
        li.innerHTML = `
            <div class="item-content">
                <label class="checkbox-container">
                    <input type="checkbox" ${item.completed ? 'checked' : ''} 
                        onchange="window.toggleBucketListItem(${item.id}, '${userId}')">
                    <span class="checkmark"></span>
                    <span class="item-name">${escapeHtml(item.name)}</span>
                </label>
            </div>
            <button onclick="window.deleteBucketListItem(${item.id}, '${userId}')" 
                    class="btn btn-outline btn-sm delete-btn" aria-label="Delete ${escapeHtml(item.name)}">
                <i class="fas fa-trash"></i>
            </button>
        `;
        list.appendChild(li);
    });
}

// ── Budget ───────────────────────────────────────────────────────
function updateBudget(userId) {
    const input = document.getElementById('budgetAmount');
    const amount = parseFloat(input.value);
    if (!isNaN(amount) && amount >= 0) {
        const budget = JSON.parse(localStorage.getItem(`budget_${userId}`)) || { total: 0, spent: 0 };
        budget.total = amount;
        localStorage.setItem(`budget_${userId}`, JSON.stringify(budget));
        updateBudgetDisplay(budget);
        input.value = '';
    } else {
        alert('Please enter a valid budget amount');
    }
}

function addSpentAmount(userId) {
    const input = document.getElementById('spentInput');
    const amount = parseFloat(input.value);
    if (!isNaN(amount) && amount >= 0) {
        const budget = JSON.parse(localStorage.getItem(`budget_${userId}`)) || { total: 0, spent: 0 };
        budget.spent += amount;
        localStorage.setItem(`budget_${userId}`, JSON.stringify(budget));
        updateBudgetDisplay(budget);
        input.value = '';
    } else {
        alert('Please enter a valid amount');
    }
}

function updateBudgetDisplay(budget) {
    document.getElementById('totalBudget').textContent = `$${budget.total.toFixed(2)}`;
    document.getElementById('spentAmount').textContent = `$${budget.spent.toFixed(2)}`;
    const remaining = budget.total - budget.spent;
    const el = document.getElementById('remainingAmount');
    el.textContent = `$${remaining.toFixed(2)}`;
    el.style.color = remaining < 0 ? '#ff4444' : remaining < budget.total * 0.2 ? '#ffbb33' : '#00C851';
}

// ── Notes ────────────────────────────────────────────────────────
function addNote(userId) {
    const input = document.getElementById('newNote');
    const content = input.value.trim();
    if (!content) return;
    const notes = JSON.parse(localStorage.getItem(`notes_${userId}`)) || [];
    notes.push({ id: Date.now(), content, date: new Date().toISOString() });
    localStorage.setItem(`notes_${userId}`, JSON.stringify(notes));
    displayNotes(notes, userId);
    input.value = '';
}

function displayNotes(notes, userId) {
    const list = document.getElementById('notesList');
    list.innerHTML = '';
    [...notes].reverse().forEach(note => {
        const div = document.createElement('div');
        div.className = 'note-item';
        div.innerHTML = `
            <p>${escapeHtml(note.content)}</p>
            <div class="note-footer">
                <small>${new Date(note.date).toLocaleDateString()}</small>
                <button onclick="deleteNote(${note.id}, '${userId}')" class="btn btn-outline">
                    <i class="fas fa-trash"></i>
                </button>
            </div>
        `;
        list.appendChild(div);
    });
}

function deleteNote(id, userId) {
    const notes = JSON.parse(localStorage.getItem(`notes_${userId}`)) || [];
    const updated = notes.filter(note => note.id !== id);
    localStorage.setItem(`notes_${userId}`, JSON.stringify(updated));
    displayNotes(updated, userId);
}

// ── Utility ──────────────────────────────────────────────────────
function escapeHtml(str) {
    if (!str) return '';
    return String(str)
        .replace(/&/g, '&amp;')
        .replace(/</g, '&lt;')
        .replace(/>/g, '&gt;')
        .replace(/"/g, '&quot;')
        .replace(/'/g, '&#39;');
}

// Re-expose globals
window.toggleBucketListItem = toggleBucketListItem;
window.deleteBucketListItem = deleteBucketListItem;
window.deleteNote = deleteNote;
window.viewSavedTrip = viewSavedTrip;
window.deleteSavedTrip = deleteSavedTrip;
window.rateSavedTrip = rateSavedTrip;

// ================================================================
//  Analytics — computed from savedTrips in localStorage
// ================================================================
function computeAndRenderAnalytics(userId) {
    const trips = JSON.parse(localStorage.getItem(`savedTrips_${userId}`) || '[]');

    if (trips.length === 0) return;

    // Total trips
    setDashEl('acTotalTrips', trips.length);

    // Average budget (INR)
    const budgets = trips
        .map(t => {
            const raw = t.plan?.budget_inr_numeric || t.plan?.estimated_total_cost || 0;
            if (typeof raw === 'number') return raw;
            const cleaned = String(raw).replace(/[₹,\s]/g, '');
            return parseInt(cleaned, 10) || 0;
        })
        .filter(b => b > 0);

    if (budgets.length > 0) {
        const avg = Math.round(budgets.reduce((a, b) => a + b, 0) / budgets.length);
        setDashEl('acAvgBudget', '₹' + avg.toLocaleString('en-IN'));
    }

    // Top interest
    const interestCount = {};
    trips.forEach(t => {
        (t.interests || []).forEach(i => {
            interestCount[i] = (interestCount[i] || 0) + 1;
        });
    });
    const topInterest = Object.entries(interestCount).sort((a, b) => b[1] - a[1])[0];
    if (topInterest) setDashEl('acTopInterest', capitalise(topInterest[0]));

    // Top destination
    const destCount = {};
    trips.forEach(t => {
        const d = (t.destination || '').toLowerCase();
        if (d) destCount[d] = (destCount[d] || 0) + 1;
    });
    const topDest = Object.entries(destCount).sort((a, b) => b[1] - a[1])[0];
    if (topDest) setDashEl('acTopDest', capitalise(topDest[0]));
}

function setDashEl(id, val) {
    const el = document.getElementById(id);
    if (el) el.textContent = val;
}

function capitalise(str) {
    return str ? str.charAt(0).toUpperCase() + str.slice(1) : str;
}

// ================================================================
//  Status Tabs filtering
// ================================================================
let currentStatusFilter = 'All';

function setupStatusTabs(userId) {
    const tabs = document.querySelectorAll('.status-tab');
    tabs.forEach(tab => {
        tab.addEventListener('click', () => {
            tabs.forEach(t => t.classList.remove('active'));
            tab.classList.add('active');
            currentStatusFilter = tab.dataset.status;
            loadSavedTripsFiltered(userId);
        });
    });
}

function loadSavedTripsFiltered(userId) {
    const trips = JSON.parse(localStorage.getItem(`savedTrips_${userId}`) || '[]');
    const filtered = currentStatusFilter === 'All'
        ? trips
        : trips.filter(t => (t.status || 'Saved') === currentStatusFilter);

    const container = document.getElementById('savedTripsGrid');
    if (!container) return;

    if (filtered.length === 0) {
        container.innerHTML = `<div class="empty-state"><i class="fas fa-suitcase"></i><p>No ${currentStatusFilter.toLowerCase()} trips yet.</p></div>`;
        return;
    }

    // Re-render only the filtered subset — reuse existing trip card renderer pattern
    container.innerHTML = filtered.map(trip => renderStatusTripCard(trip, userId)).join('');
}

function renderStatusTripCard(trip, userId) {
    const date = new Date(trip.savedAt).toLocaleDateString('en-IN');
    const status = trip.status || 'Saved';
    const statusColors = { Saved: '#4a90e2', Upcoming: '#27ae60', Completed: '#9b59b6' };
    const col = statusColors[status] || '#4a90e2';
    const interests = (trip.interests || []).slice(0, 3).join(', ') || 'General';

    return `
        <div class="saved-trip-card" data-trip-id="${trip.id}">
            <div class="trip-card-header">
                <h3>${escapeHtml(trip.destination || 'Unknown')}</h3>
                <span class="trip-status-badge" style="background:${col}">${status}</span>
            </div>
            <div class="trip-card-meta">
                <span><i class="fas fa-calendar"></i> ${trip.days || '?'} days</span>
                <span><i class="fas fa-wallet"></i> ${trip.budget || '?'}</span>
                <span><i class="fas fa-heart"></i> ${interests}</span>
            </div>
            <p class="trip-saved-date">Saved on ${date}</p>
            <div class="trip-card-status-change">
                <label>Mark as:</label>
                <select onchange="updateTripStatus('${trip.id}','${userId}',this.value)">
                    <option value="Saved"     ${status === 'Saved' ? 'selected' : ''}>💾 Saved</option>
                    <option value="Upcoming"  ${status === 'Upcoming' ? 'selected' : ''}>✈️ Upcoming</option>
                    <option value="Completed" ${status === 'Completed' ? 'selected' : ''}>✅ Completed</option>
                </select>
            </div>
            <div class="trip-card-actions">
                <button class="btn btn-primary btn-sm" onclick="viewSavedTrip('${trip.id}','${userId}')">
                    <i class="fas fa-eye"></i> View
                </button>
                <button class="btn btn-outline btn-sm" onclick="deleteSavedTrip('${trip.id}','${userId}')">
                    <i class="fas fa-trash"></i> Delete
                </button>
            </div>
        </div>
    `;
}

function updateTripStatus(tripId, userId, newStatus) {
    const trips = JSON.parse(localStorage.getItem(`savedTrips_${userId}`) || '[]');
    const idx = trips.findIndex(t => t.id === tripId);
    if (idx !== -1) {
        trips[idx].status = newStatus;
        localStorage.setItem(`savedTrips_${userId}`, JSON.stringify(trips));
        showToast(`Trip marked as ${newStatus} ✓`, 'success');
        loadSavedTripsFiltered(userId);
    }
}
window.updateTripStatus = updateTripStatus;

// Hook into existing DOMContentLoaded init
const _origInit = window.__dashboardInit;
document.addEventListener('DOMContentLoaded', () => {
    const user = JSON.parse(localStorage.getItem('userData'));
    if (!user) return;
    setTimeout(() => {
        computeAndRenderAnalytics(user.id);
        setupStatusTabs(user.id);
        // Apply dark mode
        if (localStorage.getItem('darkMode') === 'on') document.body.classList.add('dark-mode');
    }, 100);
});
