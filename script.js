document.addEventListener('DOMContentLoaded', () => {
    // Application States
    let events = JSON.parse(localStorage.getItem('chronos_events')) || [];
    let activeEventId = localStorage.getItem('chronos_active_id') || null;
    let clockTickerInterval;

    // Elements Dom References
    const nameInput = document.getElementById('event-name');
    const dateInput = document.getElementById('target-date');
    const addBtn = document.getElementById('add-btn');
    const eventsList = document.getElementById('events-list');
    const emptyState = document.getElementById('empty-state');
    
    // Arena Screens Elements
    const activeCountdownScreen = document.getElementById('active-countdown-screen');
    const fallbackScreen = document.getElementById('fallback-screen');
    const activeTitle = document.getElementById('active-title');

    // Live Numbers Elements
    const dVal = document.getElementById('display-days');
    const hVal = document.getElementById('display-hours');
    const mVal = document.getElementById('display-mins');
    const sVal = document.getElementById('display-secs');

    // Run Engine Initializations
    renderSidebarList();
    startActiveCountdownEngine();

    // CREATE ACTION: Capture Form and Push Object
    addBtn.addEventListener('click', () => {
        const name = nameInput.value.trim();
        const dateStr = dateInput.value;

        if (!name || !dateStr) {
            alert('Please assign a valid event name and specific timeline date target.');
            return;
        }

        const newEvent = {
            id: Date.now().toString(),
            name: name,
            targetTimestamp: dateStr + "T00:00:00"
        };

        events.push(newEvent);
        
        // If no active selection exists, automatically select this new item
        if (!activeEventId) {
            activeEventId = newEvent.id;
            localStorage.setItem('chronos_active_id', activeEventId);
        }

        saveToDisk();
        
        // Clear Inputs out cleanly
        nameInput.value = '';
        dateInput.value = '';

        renderSidebarList();
        startActiveCountdownEngine();
    });

    // RENDER LOGIC: Process Sidebar Elements
    function renderSidebarList() {
        eventsList.innerHTML = '';

        if (events.length === 0) {
            emptyState.classList.remove('hidden');
            return;
        }
        emptyState.classList.add('hidden');

        events.forEach(item => {
            const rowItem = document.createElement('div');
            
            // Build visual dynamic highlight state matching chosen index
            const isSelected = item.id === activeEventId;
            rowItem.className = `group w-full p-3 rounded-xl flex justify-between items-center cursor-pointer transition-all border ${
                isSelected 
                ? 'bg-tertiary/10 border-tertiary text-tertiary font-semibold' 
                : 'bg-surface-container/40 border-transparent hover:bg-surface-container/80 text-on-surface'
            }`;
            
            rowItem.innerHTML = `
                <div class="flex flex-col overflow-hidden text-left flex-1 item-click-target">
                    <span class="text-sm truncate pr-2">${item.name}</span>
                    <span class="text-[10px] opacity-60 font-label-caps mt-0.5">${item.targetTimestamp.split('T')[0]}</span>
                </div>
                <button type="button" class="delete-action text-outline/30 hover:text-red-400 p-1 rounded transition-colors active:scale-90 flex items-center justify-center">
                    <span class="material-symbols-outlined text-lg">delete_outline</span>
                </button>
            `;

            // Selection Event Routing Trigger
            rowItem.querySelector('.item-click-target').addEventListener('click', () => {
                activeEventId = item.id;
                localStorage.setItem('chronos_active_id', activeEventId);
                renderSidebarList();
                startActiveCountdownEngine();
            });

            // Delete Event Routing Trigger
            rowItem.querySelector('.delete-action').addEventListener('click', (e) => {
                e.stopPropagation(); // Avoid choosing the selector card when deleting it
                deleteEventItem(item.id);
            });

            eventsList.appendChild(rowItem);
        });
    }

    // MAIN SELECTION ENGINE: Calculate Countdown for the selected item only
    function startActiveCountdownEngine() {
        clearInterval(clockTickerInterval);
        
        const currentActiveObject = events.find(m => m.id === activeEventId);

        if (!currentActiveObject) {
            activeCountdownScreen.classList.add('hidden');
            fallbackScreen.classList.remove('hidden');
            return;
        }

        fallbackScreen.classList.add('hidden');
        activeCountdownScreen.classList.remove('hidden');
        activeTitle.textContent = currentActiveObject.name;

        const targetTime = new Date(currentActiveObject.targetTimestamp).getTime();

        function refreshClockTick() {
            const deltaDiff = targetTime - new Date().getTime();

            if (deltaDiff <= 0) {
                dVal.textContent = "00";
                hVal.textContent = "00";
                mVal.textContent = "00";
                sVal.textContent = "00";
                clearInterval(clockTickerInterval);
                return;
            }

            const days = Math.floor(deltaDiff / (1000 * 60 * 60 * 24));
            const hours = Math.floor((deltaDiff % (1000 * 60 * 60 * 24)) / (1000 * 60 * 60));
            const minutes = Math.floor((deltaDiff % (1000 * 60 * 60)) / (1000 * 60));
            const seconds = Math.floor((deltaDiff % (1000 * 60)) / 1000);

            dVal.textContent = days.toString().padStart(2, '0');
            hVal.textContent = hours.toString().padStart(2, '0');
            mVal.textContent = minutes.toString().padStart(2, '0');
            sVal.textContent = seconds.toString().padStart(2, '0');
        }

        refreshClockTick();
        clockTickerInterval = setInterval(refreshClockTick, 1000);
    }

    // REMOVE ARCHIVE ROUTINE
    function deleteEventItem(id) {
        events = events.filter(obj => obj.id !== id);
        
        if (activeEventId === id) {
            activeEventId = events.length > 0 ? events[0].id : null;
            localStorage.setItem('chronos_active_id', activeEventId);
        }

        saveToDisk();
        renderSidebarList();
        startActiveCountdownEngine();
    }

    function saveToDisk() {
        localStorage.setItem('chronos_events', JSON.stringify(events));
    }
});