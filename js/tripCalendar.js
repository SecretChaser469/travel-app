

(function () {
    
    let calYear, calMonth; 
    let userId = null;
    let allTrips = [];

    const MONTHS = ['January', 'February', 'March', 'April', 'May', 'June',
        'July', 'August', 'September', 'October', 'November', 'December'];

    
    function init() {
        const userData = JSON.parse(localStorage.getItem('userData'));
        if (!userData) return;
        userId = userData.id;

        const now = new Date();
        calYear = now.getFullYear();
        calMonth = now.getMonth(); // 0-indexed

        loadTripsAndRender();
        wireCalNav();
        wirePlanTripModal();
        wireOpenBtn();

        
        window.addEventListener('tripsUpdated', loadTripsAndRender);
    }

    
    function loadTripsAndRender() {
        allTrips = JSON.parse(localStorage.getItem(`savedTrips_${userId}`) || '[]');
        renderCalendar();
    }

    
    function renderCalendar() {
        const grid = document.getElementById('calGrid');
        const heading = document.getElementById('calMonthYear');
        if (!grid || !heading) return;

        heading.textContent = `${MONTHS[calMonth]} ${calYear}`;

        const firstDay = new Date(calYear, calMonth, 1).getDay();  // 0=Sun
        const daysInMonth = new Date(calYear, calMonth + 1, 0).getDate();

        const today = new Date();
        today.setHours(0, 0, 0, 0);

        
        const dayMap = buildDayMap(allTrips);

        grid.innerHTML = '';

        
        for (let i = 0; i < firstDay; i++) {
            const blank = document.createElement('div');
            blank.className = 'cal-day cal-blank';
            grid.appendChild(blank);
        }

        for (let d = 1; d <= daysInMonth; d++) {
            const cell = document.createElement('div');
            cell.className = 'cal-day';

            const dateObj = new Date(calYear, calMonth, d);
            dateObj.setHours(0, 0, 0, 0);
            const key = toDateKey(calYear, calMonth + 1, d);
            const trips = dayMap[key] || [];

            
            if (dateObj.getTime() === today.getTime()) {
                cell.classList.add('cal-today');
            }

            
            if (trips.length > 0) {
                const hasUpcoming = trips.some(t => t.status === 'Upcoming');
                const hasCompleted = trips.some(t => t.status === 'Completed');

                if (hasUpcoming) cell.classList.add('cal-upcoming');
                else if (hasCompleted) cell.classList.add('cal-completed');
                else cell.classList.add('cal-saved');

                
                const dot = document.createElement('span');
                dot.className = 'cal-dot';
                cell.appendChild(dot);

                
                cell.title = trips.map(t =>
                    `${t.destination} (Day ${t._dayNum} of ${t.days})`
                ).join('\n');

                cell.addEventListener('mouseenter', (e) => showCalTooltip(e, trips));
                cell.addEventListener('mouseleave', hideCalTooltip);
            }

            const num = document.createElement('span');
            num.className = 'cal-day-num';
            num.textContent = d;
            cell.appendChild(num);

            grid.appendChild(cell);
        }
    }

    
    function buildDayMap(trips) {
        const map = {};
        trips.forEach(trip => {
            if (!trip.startDate) return;
            const days = parseInt(trip.days, 10) || 1;
            const start = new Date(trip.startDate);
            start.setHours(0, 0, 0, 0);

            for (let i = 0; i < days; i++) {
                const d = new Date(start);
                d.setDate(start.getDate() + i);
                const key = toDateKey(d.getFullYear(), d.getMonth() + 1, d.getDate());
                if (!map[key]) map[key] = [];
                map[key].push({ ...trip, _dayNum: i + 1 });
            }
        });
        return map;
    }

    function toDateKey(y, m, d) {
        return `${y}-${String(m).padStart(2, '0')}-${String(d).padStart(2, '0')}`;
    }

    
    function showCalTooltip(e, trips) {
        const tip = document.getElementById('calTooltip');
        if (!tip) return;
        tip.innerHTML = trips.map(t => `
            <div class="cal-tip-row">
                <strong>${t.destination}</strong>
                <span class="cal-tip-day">Day ${t._dayNum} / ${t.days}</span>
                <span class="cal-tip-status cal-tip-${(t.status || 'saved').toLowerCase()}">${t.status || 'Saved'}</span>
            </div>
        `).join('');
        tip.classList.add('visible');

        
        const panel = document.getElementById('tripCalendarPanel');
        const pr = panel.getBoundingClientRect();
        const cr = e.target.getBoundingClientRect();
        tip.style.left = (cr.left - pr.left) + 'px';
        tip.style.top = (cr.bottom - pr.top + 6) + 'px';
    }

    function hideCalTooltip() {
        const tip = document.getElementById('calTooltip');
        if (tip) tip.classList.remove('visible');
    }

    
    function wireCalNav() {
        document.getElementById('calPrev')?.addEventListener('click', () => {
            calMonth--;
            if (calMonth < 0) { calMonth = 11; calYear--; }
            renderCalendar();
        });
        document.getElementById('calNext')?.addEventListener('click', () => {
            calMonth++;
            if (calMonth > 11) { calMonth = 0; calYear++; }
            renderCalendar();
        });
    }

    
    function wireOpenBtn() {
        document.getElementById('openPlanTripBtn')?.addEventListener('click', openPlanModal);
    }

    function wirePlanTripModal() {
        document.getElementById('closePlanTripModal')?.addEventListener('click', closePlanModal);
        document.getElementById('cancelPlanTripBtn')?.addEventListener('click', closePlanModal);
        document.getElementById('planTripModal')?.addEventListener('click', (e) => {
            if (e.target.id === 'planTripModal') closePlanModal();
        });
        document.getElementById('confirmPlanTripBtn')?.addEventListener('click', confirmPlanTrip);

        
        ['ptmStartDate', 'ptmDays'].forEach(id => {
            document.getElementById(id)?.addEventListener('change', updateDatePreview);
            document.getElementById(id)?.addEventListener('input', updateDatePreview);
        });

        
        document.querySelectorAll('input[name="ptmBudget"]').forEach(radio => {
            radio.addEventListener('change', () => {
                document.querySelectorAll('.ptm-chip').forEach(c => c.classList.remove('active'));
                radio.nextElementSibling?.classList.add('active');
            });
        });
    }

    function openPlanModal() {
        const modal = document.getElementById('planTripModal');
        if (!modal) return;
        // Default start date = today
        const today = new Date();
        const y = today.getFullYear();
        const m = String(today.getMonth() + 1).padStart(2, '0');
        const d = String(today.getDate()).padStart(2, '0');
        const startInput = document.getElementById('ptmStartDate');
        if (startInput && !startInput.value) startInput.value = `${y}-${m}-${d}`;
        modal.style.display = 'flex';
        updateDatePreview();
        document.getElementById('ptmDestination')?.focus();
    }

    function closePlanModal() {
        const modal = document.getElementById('planTripModal');
        if (modal) modal.style.display = 'none';
    }

    
    function updateDatePreview() {
        const preview = document.getElementById('ptmDatePreview');
        if (!preview) return;

        const startVal = document.getElementById('ptmStartDate')?.value;
        const days = parseInt(document.getElementById('ptmDays')?.value, 10) || 1;

        if (!startVal) { preview.innerHTML = ''; return; }

        const start = new Date(startVal + 'T00:00:00');
        const today = new Date(); today.setHours(0, 0, 0, 0);

        let html = '<div class="ptm-preview-label">Trip Duration Preview</div><div class="ptm-pills">';
        for (let i = 0; i < days && i < 14; i++) {
            const d = new Date(start); d.setDate(start.getDate() + i);
            const isUpcoming = d >= today;
            const label = d.toLocaleDateString('en-IN', { day: 'numeric', month: 'short' });
            html += `<span class="ptm-pill ${isUpcoming ? 'pill-upcoming' : 'pill-past'}">${label}</span>`;
        }
        if (days > 14) html += `<span class="ptm-pill pill-more">+${days - 14} more</span>`;
        html += '</div>';
        preview.innerHTML = html;
    }

    function confirmPlanTrip() {
        const destination = document.getElementById('ptmDestination')?.value.trim();
        const startDate = document.getElementById('ptmStartDate')?.value;
        const days = parseInt(document.getElementById('ptmDays')?.value, 10) || 3;
        const budget = document.querySelector('input[name="ptmBudget"]:checked')?.value || 'Medium';

        if (!destination) {
            alert('Please enter a destination!');
            document.getElementById('ptmDestination')?.focus();
            return;
        }
        if (!startDate) {
            alert('Please pick a start date!');
            document.getElementById('ptmStartDate')?.focus();
            return;
        }

        
        const month = new Date(startDate).getMonth() + 1;
        const season = window.deriveSeason ? window.deriveSeason(month) : 'Winter';

        
        const tripParams = {
            destination,
            days,
            budget,
            interests: [],
            weather: 'Mixed',
            season,
            month: String(month),
            startDate  
        };
        sessionStorage.setItem('tripParams', JSON.stringify(tripParams));
        sessionStorage.removeItem('currentTripData');

        closePlanModal();
        window.location.href = 'trip-result.html';
    }

    
    if (document.readyState === 'loading') {
        document.addEventListener('DOMContentLoaded', init);
    } else {
        init();
    }

    
    window.refreshTripCalendar = function () {
        allTrips = JSON.parse(localStorage.getItem(`savedTrips_${userId}`) || '[]');
        renderCalendar();
    };

})();
