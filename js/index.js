

document.addEventListener('DOMContentLoaded', () => {
    const user = JSON.parse(localStorage.getItem('userData'));
    updateNavigation(user);
    setupTripForm();
    setupSeasonBadge();
    applyDarkMode();
});

function updateNavigation(user) {
    const authButtons = document.querySelector('.auth-buttons');
    const dashboardLink = document.getElementById('dashboardLink');
    if (user) {
        if (authButtons) {
            authButtons.innerHTML = `
                <span class="user-greeting">Welcome, ${user.name}</span>
                <button id="logoutBtn" class="btn btn-outline">Logout</button>
            `;
            document.getElementById('logoutBtn').addEventListener('click', handleLogout);
        }
        if (dashboardLink) {
            dashboardLink.style.display = 'inline-block';
            dashboardLink.style.opacity = '1';
        }
    } else {
        if (authButtons) {
            authButtons.innerHTML = `
                <a href="login.html" class="btn btn-outline">Login</a>
                <a href="signup.html" class="btn btn-primary">Sign Up</a>
            `;
        }
        if (dashboardLink) dashboardLink.style.display = 'none';
    }
}


const SEASON_CONFIG = {
    Summer: { emoji: '☀️', label: 'Summer Season' },
    Monsoon: { emoji: '🌧️', label: 'Monsoon Season' },
    Winter: { emoji: '🌨️', label: 'Winter Season' }
};

function setupSeasonBadge() {
    const monthSelect = document.getElementById('tripMonth');
    const badge = document.getElementById('seasonBadge');
    if (!monthSelect || !badge) return;

    const update = () => {
        const season = window.deriveSeason ? window.deriveSeason(monthSelect.value) : 'Winter';
        const cfg = SEASON_CONFIG[season] || SEASON_CONFIG.Winter;
        badge.textContent = `${cfg.emoji} ${cfg.label}`;
        badge.dataset.season = season;
    };
    monthSelect.addEventListener('change', update);
    update();
}

function setupTripForm() {
    const generateBtn = document.getElementById('generateTripBtn');
    if (generateBtn) generateBtn.addEventListener('click', handleTripGenerate);

    const destInput = document.getElementById('tripDestination');
    if (destInput) {
        destInput.addEventListener('keypress', (e) => {
            if (e.key === 'Enter') handleTripGenerate();
        });
    }
}

function handleTripGenerate() {
    if (!window.isUserLoggedIn()) {
        sessionStorage.setItem('pendingTripAction', 'true');
        window.location.href = 'login.html?redirect=index.html';
        return;
    }

    const destination = document.getElementById('tripDestination').value.trim();
    if (!destination) {
        showIndexToast('Please enter a destination!', 'error');
        document.getElementById('tripDestination').focus();
        return;
    }

    const days = document.getElementById('tripDays').value;
    const budgetRadio = document.querySelector('input[name="tripBudget"]:checked');
    const budget = budgetRadio ? budgetRadio.value : 'Medium';
    const interests = Array.from(document.querySelectorAll('.interest-checkbox:checked')).map(cb => cb.value);

    
    const weather = document.getElementById('tripWeather')?.value || 'Mixed';
    const month = document.getElementById('tripMonth')?.value || '12';
    const season = window.deriveSeason ? window.deriveSeason(month) : 'Winter';

    const tripParams = { destination, days, budget, interests, weather, season, month };
    sessionStorage.setItem('tripParams', JSON.stringify(tripParams));
    sessionStorage.setItem('lastSearchedCity', destination);
    sessionStorage.removeItem('currentTripData');

    window.location.href = 'trip-result.html';
}


const cityPages = {
    'hyderabad': 'hyderabad.html',
    'kochi': 'kochi.html',
    'kolkata': 'kolkata.html'
};

function handlePresetCity(city) {
    if (!window.isUserLoggedIn()) {
        window.location.href = `login.html?redirect=index.html`;
        return;
    }
    const page = cityPages[city.toLowerCase()];
    if (page) window.location.href = page;
}

function handleLogout() {
    localStorage.removeItem('userData');
    localStorage.removeItem('authToken');
    window.location.href = 'index.html';
}


function applyDarkMode() {
    if (localStorage.getItem('darkMode') === 'on') {
        document.body.classList.add('dark-mode');
    }
}


function showIndexToast(message, type = 'info') {
    const existing = document.querySelector('.trip-toast');
    if (existing) existing.remove();
    const toast = document.createElement('div');
    toast.className = `trip-toast trip-toast-${type}`;
    toast.innerHTML = `<i class="fas fa-${type === 'error' ? 'exclamation-circle' : 'info-circle'}"></i> ${message}`;
    document.body.appendChild(toast);
    setTimeout(() => toast.classList.add('show'), 10);
    setTimeout(() => { toast.classList.remove('show'); setTimeout(() => toast.remove(), 400); }, 3000);
}

window.handlePresetCity = handlePresetCity;
