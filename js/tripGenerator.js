

const TRAVEL_QUOTES = [
    '"The world is a book and those who do not travel read only one page." – Augustine',
    '"Travel is the only thing you buy that makes you richer."',
    '"To travel is to live." – Hans Christian Andersen',
    '"Adventure is worthwhile." – Aesop',
    '"Not all those who wander are lost." – J.R.R. Tolkien',
    '"Life is either a daring adventure or nothing at all." – Helen Keller',
    '"Travel makes one modest. You see what a tiny place you occupy in the world." – Flaubert',
    '"We wander for distraction, but we travel for fulfillment." – Hilaire Belloc'
];

let currentQuoteIndex = 0;
let quoteInterval = null;
let progressInterval = null;
let progressValue = 0;

document.addEventListener('DOMContentLoaded', () => {
    console.log('[TripGen] DOMContentLoaded');
    applyDarkMode();
    setupDarkToggle();

    const rawParams = sessionStorage.getItem('tripParams');
    if (!rawParams) {
        showError('No trip parameters found. Please go back and fill the form.');
        return;
    }

    let tripParams;
    try { tripParams = JSON.parse(rawParams); }
    catch (e) { showError('Invalid trip data. Please try again.'); return; }

    if (!tripParams.destination) {
        showError('No destination specified. Please go back and fill the form.');
        return;
    }

    console.log('[TripGen] tripParams:', tripParams);

    
    const cachedRaw = sessionStorage.getItem('currentTripData');
    if (cachedRaw) {
        try {
            const cached = JSON.parse(cachedRaw);
            if (cached && cached.destination) {
                console.log('[TripGen] Using cached trip data');
                renderTripResults(cached, tripParams);
                showLoading(false);
                return;
            }
        } catch (_) { }
    }

    
    generateAndRender(tripParams);
    wireButtons(tripParams);
});

async function generateAndRender(params) {
    showLoading(true);
    startProgressBar();
    startQuoteRotation();
    hideResults();
    hideError();

    try {
        console.log('[TripGen] Calling generateTripPlan...');
        const plan = await window.generateTripPlan(
            params.destination,
            params.days,
            params.budget,
            params.interests || [],
            params.weather || 'Mixed',
            params.season || 'Winter'
        );
        console.log('[TripGen] Plan received, rendering...');
        sessionStorage.setItem('currentTripData', JSON.stringify(plan));
        renderTripResults(plan, params);
    } catch (err) {
        console.error('[TripGen] Generation failed:', err);
        showError(err.message || 'Failed to generate trip. Please try again.');
    } finally {
        stopProgressBar();
        stopQuoteRotation();
        showLoading(false);
    }
}

function wireButtons(params) {
    const saveBtn = document.getElementById('saveTripBtn');
    const regenBtn = document.getElementById('regenTripBtn');
    const exportBtn = document.getElementById('exportPdfBtn');
    const homeBtn = document.getElementById('backHomeBtn');
    const downloadBtn = document.getElementById('downloadJsonBtn');
    const darkBtn = document.getElementById('darkModeToggle');

    if (saveBtn) saveBtn.addEventListener('click', saveTrip);
    if (regenBtn) regenBtn.addEventListener('click', () => { sessionStorage.removeItem('currentTripData'); generateAndRender(params); wireButtons(params); });
    if (exportBtn) exportBtn.addEventListener('click', exportPDF);
    if (homeBtn) homeBtn.addEventListener('click', () => window.location.href = 'index.html');
    if (downloadBtn) downloadBtn.addEventListener('click', downloadTripJSON);
    if (darkBtn) darkBtn.addEventListener('click', toggleDarkMode);
}


function renderTripResults(plan, params) {
    // Header
    setEl('tripDestinationTitle', plan.destination || 'Your Trip');
    setEl('bestArea', plan.best_area_to_stay || '');
    setEl('weatherLabel', `${plan.weather_condition || ''} · ${plan.season || ''}`);

    
    const budgetNum = extractINRNumber(plan.budget_inr_numeric || plan.estimated_total_cost || '0');
    renderBudgetBreakdown(budgetNum, plan.estimated_total_cost);

    
    const hotels = scoreAndSortHotels(plan.hotels || [], params?.budget || 'Medium');
    renderHotels(hotels);

    
    renderItinerary(plan.itinerary || [], plan, params);

    
    setEl('transportTips', plan.transport_tips || 'No transport info available.');
    setEl('safetyTips', plan.safety_tips || 'No safety info available.');

    
    loadEditedActivities(plan.destination);

    
    refreshFavoriteButtons();

    showResults();
}


function extractINRNumber(val) {
    if (typeof val === 'number') return val;
    const str = String(val).replace(/[₹,\s]/g, '');
    const n = parseInt(str, 10);
    return isNaN(n) ? 0 : n;
}

function formatINR(amount) {
    return '₹' + amount.toLocaleString('en-IN');
}

function renderBudgetBreakdown(total, displayTotal) {
    const el = document.getElementById('budgetBreakdown');
    if (!el) return;
    if (!total || total === 0) {
        el.innerHTML = `<div class="budget-display-total">${displayTotal || 'N/A'}</div>`;
        return;
    }

    const stay = Math.round(total * 0.40);
    const food = Math.round(total * 0.25);
    const transport = Math.round(total * 0.20);
    const activities = total - stay - food - transport;

    el.innerHTML = `
        <div class="budget-breakdown-grid">
            <div class="bb-card stay">
                <div class="bb-icon"><i class="fas fa-bed"></i></div>
                <div class="bb-label">Stay</div>
                <div class="bb-amount">${formatINR(stay)}</div>
                <div class="bb-pct">40%</div>
            </div>
            <div class="bb-card food">
                <div class="bb-icon"><i class="fas fa-utensils"></i></div>
                <div class="bb-label">Food</div>
                <div class="bb-amount">${formatINR(food)}</div>
                <div class="bb-pct">25%</div>
            </div>
            <div class="bb-card transport">
                <div class="bb-icon"><i class="fas fa-bus"></i></div>
                <div class="bb-label">Transport</div>
                <div class="bb-amount">${formatINR(transport)}</div>
                <div class="bb-pct">20%</div>
            </div>
            <div class="bb-card activities">
                <div class="bb-icon"><i class="fas fa-ticket-alt"></i></div>
                <div class="bb-label">Activities</div>
                <div class="bb-amount">${formatINR(activities)}</div>
                <div class="bb-pct">15%</div>
            </div>
        </div>
        <div class="bb-total">
            <span>Total Estimated Cost</span>
            <span class="bb-total-amount">${displayTotal || formatINR(total)}</span>
        </div>
    `;
}


function scoreAndSortHotels(hotels, selectedBudget) {
    const budgetMap = { 'Low': 0, 'Medium': 1, 'Luxury': 2 };
    const catMap = { 'Budget': 0, 'Mid-Range': 1, 'Luxury': 2 };
    const budgetIdx = budgetMap[selectedBudget] ?? 1;

    return hotels.map(hotel => {
        const rating = parseFloat(hotel.rating) || 3.5;
        const proximity = hotel.proximityScore || 3;
        const catIdx = catMap[hotel.category] ?? 1;
        const budgetMatch = 3 - Math.abs(catIdx - budgetIdx);
        hotel.score = (rating * 2) + proximity + budgetMatch;
        hotel.badge = assignHotelBadge(hotel);
        return hotel;
    }).sort((a, b) => b.score - a.score);
}

function assignHotelBadge(hotel) {
    const price = extractINRNumber(hotel.price_per_night);
    const rating = parseFloat(hotel.rating) || 3;

    if (hotel.category === 'Luxury' || price > 8000) return { text: '💎 Luxury Pick', cls: 'badge-luxury' };
    if (price < 2500 && rating >= 3.5) return { text: '🏅 Best Value', cls: 'badge-value' };
    return { text: '💰 Budget Friendly', cls: 'badge-budget' };
}

function renderHotels(hotels) {
    const container = document.getElementById('hotelsGrid');
    if (!container) return;
    container.innerHTML = '';

    const favorites = getFavorites();

    hotels.forEach(hotel => {
        const isFav = favorites.some(f => f.name === hotel.name);
        const rating = parseFloat(hotel.rating) || 0;
        const stars = renderStars(rating);
        const card = document.createElement('div');
        card.className = 'hotel-card';
        card.dataset.hotelName = hotel.name;
        card.innerHTML = `
            <div class="hotel-badge ${hotel.badge.cls}">${hotel.badge.text}</div>
            <button class="fav-btn ${isFav ? 'fav-active' : ''}" title="Save hotel" data-name="${escapeHtml(hotel.name)}">
                <i class="fas fa-heart"></i>
            </button>
            <div class="hotel-rating">${stars} <span>${rating.toFixed(1)}</span></div>
            <h3 class="hotel-name">${escapeHtml(hotel.name)}</h3>
            <div class="hotel-meta">
                <span class="hotel-price"><i class="fas fa-tag"></i> ${escapeHtml(hotel.price_per_night)}/night</span>
                <span class="hotel-area"><i class="fas fa-map-marker-alt"></i> ${escapeHtml(hotel.area)}</span>
            </div>
            <p class="hotel-reason">${escapeHtml(hotel.reason)}</p>
        `;
        card.querySelector('.fav-btn').addEventListener('click', function () {
            toggleFavoriteHotel(hotel, this);
        });
        container.appendChild(card);
    });
}

function renderStars(rating) {
    const full = Math.floor(rating);
    const half = (rating % 1) >= 0.5 ? 1 : 0;
    const empty = 5 - full - half;
    return '<i class="fas fa-star"></i>'.repeat(full)
        + (half ? '<i class="fas fa-star-half-alt"></i>' : '')
        + '<i class="far fa-star"></i>'.repeat(empty);
}

// ─── Favorites ────────────────────────────────────────────────
function getFavorites() {
    return JSON.parse(localStorage.getItem('favoriteHotels') || '[]');
}

function saveFavorites(favs) {
    localStorage.setItem('favoriteHotels', JSON.stringify(favs));
}

function toggleFavoriteHotel(hotel, btn) {
    let favs = getFavorites();
    const idx = favs.findIndex(f => f.name === hotel.name);
    if (idx === -1) {
        favs.push(hotel);
        btn.classList.add('fav-active');
        showToastMsg(`❤️ ${hotel.name} saved to favourites!`, 'success');
    } else {
        favs.splice(idx, 1);
        btn.classList.remove('fav-active');
        showToastMsg(`Removed ${hotel.name} from favourites.`, 'info');
    }
    saveFavorites(favs);
}

function refreshFavoriteButtons() {
    const favs = getFavorites();
    document.querySelectorAll('.fav-btn').forEach(btn => {
        const name = btn.dataset.name;
        btn.classList.toggle('fav-active', favs.some(f => f.name === name));
    });
}

function showFavoritesModal() {
    const favs = getFavorites();
    const existing = document.getElementById('favsModal');
    if (existing) existing.remove();

    const modal = document.createElement('div');
    modal.id = 'favsModal';
    modal.className = 'modal-overlay';
    modal.innerHTML = `
        <div class="modal-panel">
            <div class="modal-header">
                <h2><i class="fas fa-heart"></i> Saved Hotels</h2>
                <button class="modal-close" onclick="document.getElementById('favsModal').remove()"><i class="fas fa-times"></i></button>
            </div>
            <div class="modal-body">
                ${favs.length === 0
            ? '<p class="modal-empty">No favourite hotels yet. Tap the ❤️ on any hotel card to save it.</p>'
            : favs.map(h => `
                        <div class="modal-hotel-row">
                            <div class="mhr-name">${escapeHtml(h.name)}</div>
                            <div class="mhr-meta">
                                <span class="hotel-price">${escapeHtml(h.price_per_night)}/night</span>
                                <span class="hotel-area">${escapeHtml(h.area)}</span>
                            </div>
                            <p class="hotel-reason">${escapeHtml(h.reason)}</p>
                        </div>
                    `).join('')}
            </div>
        </div>
    `;
    document.body.appendChild(modal);
    modal.addEventListener('click', e => { if (e.target === modal) modal.remove(); });
}
window.showFavoritesModal = showFavoritesModal;

// ─── Itinerary ────────────────────────────────────────────────
function renderItinerary(itinerary, plan, params) {
    const container = document.getElementById('itineraryTimeline');
    if (!container) return;
    container.innerHTML = '';

    itinerary.forEach((day, index) => {
        const item = document.createElement('div');
        item.className = 'timeline-item';
        item.dataset.day = day.day;
        item.style.animationDelay = `${index * 0.08}s`;
        item.innerHTML = `
            <div class="timeline-header" onclick="toggleDayCollapse(this)">
                <div class="timeline-marker">
                    <span class="day-number">Day ${day.day}</span>
                </div>
                <i class="fas fa-chevron-down timeline-chevron"></i>
            </div>
            <div class="timeline-content">
                ${renderActivity('morning', day.morning, 'fa-sun', 'Morning', day.day)}
                ${renderActivity('afternoon', day.afternoon, 'fa-cloud-sun', 'Afternoon', day.day)}
                ${renderActivity('evening', day.evening, 'fa-moon', 'Evening', day.day)}
                <div class="timeline-restaurant">
                    <i class="fas fa-utensils"></i>
                    <span>Dine at: <strong id="rest-day-${day.day}">${escapeHtml(day.restaurant)}</strong></span>
                </div>
                <button class="btn-regen-day" onclick="regenDay(${day.day})">
                    <i class="fas fa-sync-alt"></i> Regenerate Day ${day.day}
                </button>
            </div>
        `;
        container.appendChild(item);
    });
}

function renderActivity(slot, text, icon, label, dayNum) {
    return `
        <div class="timeline-activity ${slot}" data-slot="${slot}" data-day="${dayNum}">
            <div class="activity-icon"><i class="fas ${icon}"></i></div>
            <div class="activity-detail">
                <span class="activity-label">${label}</span>
                <p class="activity-text" id="act-${slot}-${dayNum}">${escapeHtml(text)}</p>
                <button class="edit-activity-btn" onclick="startEdit('${slot}',${dayNum})" title="Edit">
                    <i class="fas fa-pencil-alt"></i>
                </button>
            </div>
        </div>
    `;
}

// ─── Collapsible Days ─────────────────────────────────────────
function toggleDayCollapse(headerEl) {
    const item = headerEl.closest('.timeline-item');
    item.classList.toggle('collapsed');
}
window.toggleDayCollapse = toggleDayCollapse;

// ─── Inline Activity Editing ──────────────────────────────────
function startEdit(slot, dayNum) {
    const paraEl = document.getElementById(`act-${slot}-${dayNum}`);
    if (!paraEl) return;
    const current = paraEl.textContent;
    const parent = paraEl.parentElement;

    // Swap <p> for <textarea>
    const ta = document.createElement('textarea');
    ta.className = 'edit-activity-textarea';
    ta.value = current;
    paraEl.replaceWith(ta);
    ta.focus();

    // Replace edit button with save button
    const editBtn = parent.querySelector('.edit-activity-btn');
    if (editBtn) {
        editBtn.innerHTML = '<i class="fas fa-check"></i>';
        editBtn.onclick = () => saveEdit(slot, dayNum, ta);
    }
}
window.startEdit = startEdit;

function saveEdit(slot, dayNum, ta) {
    const newText = ta.value.trim() || ta.value;
    const newP = document.createElement('p');
    newP.className = 'activity-text';
    newP.id = `act-${slot}-${dayNum}`;
    newP.textContent = newText;
    ta.replaceWith(newP);

    // Restore edit button
    const editBtn = newP.parentElement.querySelector('.edit-activity-btn');
    if (editBtn) {
        editBtn.innerHTML = '<i class="fas fa-pencil-alt"></i>';
        editBtn.onclick = () => startEdit(slot, dayNum);
    }

    // Persist to localStorage
    persistActivityEdit(slot, dayNum, newText);
    showToastMsg('Activity updated ✓', 'success');
}
window.saveEdit = saveEdit;

function persistActivityEdit(slot, dayNum, text) {
    const dest = JSON.parse(sessionStorage.getItem('tripParams') || '{}').destination || 'trip';
    const key = `tripEdits_${dest}`;
    const edits = JSON.parse(localStorage.getItem(key) || '{}');
    edits[`${slot}_${dayNum}`] = text;
    localStorage.setItem(key, JSON.stringify(edits));
}

function loadEditedActivities(destination) {
    const key = `tripEdits_${destination}`;
    const edits = JSON.parse(localStorage.getItem(key) || '{}');
    Object.entries(edits).forEach(([k, text]) => {
        const [slot, dayNum] = k.split('_');
        const el = document.getElementById(`act-${slot}-${dayNum}`);
        if (el) el.textContent = text;
    });
}

// ─── Regenerate Single Day ────────────────────────────────────
async function regenDay(dayNum) {
    const params = JSON.parse(sessionStorage.getItem('tripParams') || '{}');
    const planRaw = sessionStorage.getItem('currentTripData');
    if (!planRaw) { showToastMsg('No trip data found. Please regenerate the full trip.', 'error'); return; }

    const plan = JSON.parse(planRaw);
    const btn = document.querySelector(`.timeline-item[data-day="${dayNum}"] .btn-regen-day`);
    if (btn) { btn.innerHTML = '<i class="fas fa-spinner fa-spin"></i> Regenerating...'; btn.disabled = true; }

    try {
        const newDay = await window.regenerateSingleDay(
            params.destination, dayNum, params.days,
            params.budget, params.interests || [],
            params.weather || 'Mixed', params.season || 'Winter',
            plan.itinerary || []
        );

        // Update plan in session
        plan.itinerary = plan.itinerary.map(d => d.day === dayNum ? { ...newDay } : d);
        sessionStorage.setItem('currentTripData', JSON.stringify(plan));

        // Update DOM
        ['morning', 'afternoon', 'evening'].forEach(slot => {
            const el = document.getElementById(`act-${slot}-${dayNum}`);
            if (el) el.textContent = newDay[slot] || '';
        });
        const restEl = document.getElementById(`rest-day-${dayNum}`);
        if (restEl) restEl.textContent = newDay.restaurant || '';

        showToastMsg(`Day ${dayNum} regenerated! 🎉`, 'success');
    } catch (err) {
        showToastMsg(`Failed to regenerate Day ${dayNum}: ${err.message}`, 'error');
    } finally {
        if (btn) { btn.innerHTML = `<i class="fas fa-sync-alt"></i> Regenerate Day ${dayNum}`; btn.disabled = false; }
    }
}
window.regenDay = regenDay;

// ─── Save Trip ────────────────────────────────────────────────
function saveTrip() {
    const userData = JSON.parse(localStorage.getItem('userData'));
    if (!userData) {
        showToastMsg('Please log in to save trips.', 'error');
        setTimeout(() => { window.location.href = 'login.html'; }, 1500);
        return;
    }

    const tripDataRaw = sessionStorage.getItem('currentTripData');
    if (!tripDataRaw) { showToastMsg('No trip data to save.', 'error'); return; }

    const tripParams = JSON.parse(sessionStorage.getItem('tripParams') || '{}');
    const plan = JSON.parse(tripDataRaw);
    const savedTrips = JSON.parse(localStorage.getItem(`savedTrips_${userData.id}`) || '[]');

    const newTrip = {
        id: Date.now().toString(),
        destination: plan.destination,
        days: tripParams.days || '?',
        budget: tripParams.budget || '?',
        interests: tripParams.interests || [],
        weather: tripParams.weather || 'Mixed',
        season: tripParams.season || '',
        plan,
        savedAt: new Date().toISOString(),
        status: 'Saved',
        rating: 0
    };

    savedTrips.unshift(newTrip);
    localStorage.setItem(`savedTrips_${userData.id}`, JSON.stringify(savedTrips));

    const saveBtn = document.getElementById('saveTripBtn');
    if (saveBtn) { saveBtn.innerHTML = '<i class="fas fa-check"></i> Saved!'; saveBtn.disabled = true; saveBtn.classList.add('btn-saved'); }
    showToastMsg('Trip saved to your dashboard! 🎉', 'success');
}

// ─── Download JSON ────────────────────────────────────────────
function downloadTripJSON() {
    const planRaw = sessionStorage.getItem('currentTripData');
    if (!planRaw) { showToastMsg('No trip data to export.', 'error'); return; }
    const blob = new Blob([planRaw], { type: 'application/json' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    const dest = JSON.parse(planRaw).destination || 'trip';
    a.href = url;
    a.download = `${dest.replace(/\s+/g, '_')}_itinerary.json`;
    a.click();
    URL.revokeObjectURL(url);
    showToastMsg('Trip downloaded as JSON ✓', 'success');
}

function exportPDF() {
    window.print();
}

// ─── Dark Mode ─────────────────────────────────────────────────
function applyDarkMode() {
    if (localStorage.getItem('darkMode') === 'on') document.body.classList.add('dark-mode');
}

function setupDarkToggle() {
    const btn = document.getElementById('darkModeToggle');
    if (!btn) return;
    btn.addEventListener('click', toggleDarkMode);
    updateDarkToggleIcon(btn);
}

function toggleDarkMode() {
    const isDark = document.body.classList.toggle('dark-mode');
    localStorage.setItem('darkMode', isDark ? 'on' : 'off');
    const btn = document.getElementById('darkModeToggle');
    if (btn) updateDarkToggleIcon(btn);
}

function updateDarkToggleIcon(btn) {
    const isDark = document.body.classList.contains('dark-mode');
    btn.innerHTML = isDark ? '<i class="fas fa-sun"></i>' : '<i class="fas fa-moon"></i>';
    btn.title = isDark ? 'Switch to Light Mode' : 'Switch to Dark Mode';
}

// ─── Loading: Progress + Quotes ──────────────────────────────
function startProgressBar() {
    progressValue = 0;
    const bar = document.getElementById('genProgressBar');
    if (!bar) return;
    progressInterval = setInterval(() => {
        if (progressValue < 90) {
            progressValue += Math.random() * 3;
            bar.style.width = Math.min(progressValue, 90) + '%';
        }
    }, 400);
}

function stopProgressBar() {
    clearInterval(progressInterval);
    const bar = document.getElementById('genProgressBar');
    if (bar) { bar.style.width = '100%'; setTimeout(() => { bar.style.width = '0%'; }, 400); }
}

function startQuoteRotation() {
    const el = document.getElementById('loadingQuote');
    if (!el) return;
    el.textContent = TRAVEL_QUOTES[0];
    quoteInterval = setInterval(() => {
        currentQuoteIndex = (currentQuoteIndex + 1) % TRAVEL_QUOTES.length;
        el.classList.add('fade-out');
        setTimeout(() => {
            el.textContent = TRAVEL_QUOTES[currentQuoteIndex];
            el.classList.remove('fade-out');
        }, 300);
    }, 3500);
}

function stopQuoteRotation() {
    clearInterval(quoteInterval);
}

// ─── UI Helpers ───────────────────────────────────────────────
function showLoading(show) {
    const loader = document.getElementById('loadingOverlay');
    if (!loader) return;
    if (show) loader.classList.remove('done');
    else loader.classList.add('done');
}

function showResults() {
    const results = document.getElementById('tripResults');
    if (results) { results.style.display = 'block'; results.classList.add('fade-in'); }
}

function hideResults() {
    const results = document.getElementById('tripResults');
    if (results) results.style.display = 'none';
}

function showError(msg) {
    const errEl = document.getElementById('errorSection');
    const errMsg = document.getElementById('errorMessage');
    if (errEl) errEl.style.display = 'block';
    if (errMsg) errMsg.textContent = msg;
    showLoading(false);
}

function hideError() {
    const errEl = document.getElementById('errorSection');
    if (errEl) errEl.style.display = 'none';
}

function setEl(id, text) {
    const el = document.getElementById(id);
    if (el) el.textContent = text;
}

function showToastMsg(message, type = 'info') {
    const existing = document.querySelector('.trip-toast');
    if (existing) existing.remove();
    const iconMap = { success: 'check-circle', error: 'exclamation-circle', info: 'info-circle' };
    const toast = document.createElement('div');
    toast.className = `trip-toast trip-toast-${type}`;
    toast.innerHTML = `<i class="fas fa-${iconMap[type] || 'info-circle'}"></i> ${message}`;
    document.body.appendChild(toast);
    setTimeout(() => toast.classList.add('show'), 10);
    setTimeout(() => { toast.classList.remove('show'); setTimeout(() => toast.remove(), 400); }, 3500);
}

function escapeHtml(str) {
    if (!str) return '';
    return String(str).replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;').replace(/"/g, '&quot;').replace(/'/g, '&#39;');
}
