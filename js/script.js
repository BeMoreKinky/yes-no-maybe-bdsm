// Rating scale constants - ordered from No to Yes
const RATING_SCALE = {
    hard_no: 'Hard No',
    soft_no: 'Soft No',
    skip: 'Skip / N/A',
    curious: 'Curious',
    soft_yes: 'Soft Yes',
    hard_yes: 'Hard Yes'
};

const DEFAULT_RATING = 'skip';
const STORAGE_KEY = 'userPreferenceRatings';

// Global state
let preferences = [];
let userRatings = {};

// DOM elements
const preferencesTable = document.getElementById('preferences-table');
const preferencesTbody = document.getElementById('preferences-tbody');
const exportCsvBtn = document.getElementById('export-csv-btn');
const clearDataBtn = document.getElementById('clear-data-btn');

// Initialize application
document.addEventListener('DOMContentLoaded', async function() {
    try {
        await loadPreferences();
        loadUserRatings();
        renderTable();
        attachEventListeners();
    } catch (error) {
        showError('Failed to initialize application: ' + error.message);
    }
});

// Load preferences from JSON file
async function loadPreferences() {
    try {
        const response = await fetch('./data/preferences.json');
        if (!response.ok) {
            throw new Error(`HTTP error! status: ${response.status}`);
        }
        preferences = await response.json();
    } catch (error) {
        throw new Error('Could not load preferences data');
    }
}

// Load user ratings from localStorage
function loadUserRatings() {
    try {
        const stored = localStorage.getItem(STORAGE_KEY);
        userRatings = stored ? JSON.parse(stored) : {};
    } catch (error) {
        console.warn('Could not load stored ratings, starting fresh');
        userRatings = {};
    }
}

// Save user ratings to localStorage
function saveUserRatings() {
    try {
        localStorage.setItem(STORAGE_KEY, JSON.stringify(userRatings));
    } catch (error) {
        showError('Could not save ratings to browser storage');
    }
}

// Create button group with rating options
function createRatingButtons(preferenceId, role, currentValue = DEFAULT_RATING) {
    const container = document.createElement('div');
    container.className = 'rating-buttons';
    container.setAttribute('data-preference-id', preferenceId);
    container.setAttribute('data-role', role);

    // Add buttons for each rating
    Object.entries(RATING_SCALE).forEach(([key, label]) => {
        const button = document.createElement('button');
        button.type = 'button';
        button.className = 'rating-btn';
        button.setAttribute('data-rating', key);
        button.setAttribute('data-preference-id', preferenceId);
        button.setAttribute('data-role', role);
        button.textContent = label;

        // Add accessibility attributes
        button.setAttribute('role', 'radio');
        button.setAttribute('aria-checked', key === currentValue ? 'true' : 'false');
        button.setAttribute('aria-label', `Rate ${role} as ${label}`);
        button.setAttribute('tabindex', key === currentValue ? '0' : '-1');

        if (key === currentValue) {
            button.classList.add('active');
        }

        container.appendChild(button);
    });

    // Add container accessibility attributes
    container.setAttribute('role', 'radiogroup');
    container.setAttribute('aria-label', `${role} rating for this preference`);

    return container;
}

// Render the preferences table
function renderTable() {
    // Clear existing content
    preferencesTbody.innerHTML = '';

    // Add loading message if no preferences
    if (preferences.length === 0) {
        const loadingRow = document.createElement('tr');
        loadingRow.innerHTML = '<td colspan="3" class="loading">Loading preferences...</td>';
        preferencesTbody.appendChild(loadingRow);
        return;
    }

    // Create rows for each preference
    preferences.forEach(preference => {
        const row = document.createElement('tr');
        row.setAttribute('data-preference-id', preference.id);

        // Get current ratings for this preference
        const preferenceRatings = userRatings[preference.id] || {
            give: DEFAULT_RATING,
            receive: DEFAULT_RATING
        };

        // Create preference name cell
        const nameCell = document.createElement('td');
        nameCell.className = 'preference-name';
        nameCell.textContent = preference.name;
        nameCell.title = preference.description;

        // Create giving rating cell
        const giveCell = document.createElement('td');
        giveCell.className = `rating-${preferenceRatings.give}`;
        const giveButtons = createRatingButtons(preference.id, 'give', preferenceRatings.give);
        giveCell.appendChild(giveButtons);

        // Create receiving rating cell
        const receiveCell = document.createElement('td');
        receiveCell.className = `rating-${preferenceRatings.receive}`;
        const receiveButtons = createRatingButtons(preference.id, 'receive', preferenceRatings.receive);
        receiveCell.appendChild(receiveButtons);

        // Append cells to row
        row.appendChild(nameCell);
        row.appendChild(giveCell);
        row.appendChild(receiveCell);

        preferencesTbody.appendChild(row);
    });
}

// Handle rating changes
function handleRatingChange(event) {
    const button = event.target;
    if (!button.classList.contains('rating-btn')) return;

    const preferenceId = button.getAttribute('data-preference-id');
    const role = button.getAttribute('data-role');
    const newRating = button.getAttribute('data-rating');

    // Initialize preference ratings if they don't exist
    if (!userRatings[preferenceId]) {
        userRatings[preferenceId] = {
            give: DEFAULT_RATING,
            receive: DEFAULT_RATING
        };
    }

    // Update rating
    userRatings[preferenceId][role] = newRating;

    // Update button states in this container
    const container = button.parentElement;
    const allButtons = container.querySelectorAll('.rating-btn');
    allButtons.forEach(btn => {
        btn.classList.remove('active');
        btn.setAttribute('aria-checked', 'false');
        btn.setAttribute('tabindex', '-1');
    });

    button.classList.add('active');
    button.setAttribute('aria-checked', 'true');
    button.setAttribute('tabindex', '0');
    button.focus();

    // Update cell styling
    const cell = container.parentElement;
    cell.className = `rating-${newRating}`;

    // Save to localStorage
    saveUserRatings();
}

// Export ratings as CSV
function exportToCsv() {
    try {
        let csvContent = "Preference,Giving,Receiving\n";

        preferences.forEach(preference => {
            const ratings = userRatings[preference.id] || {
                give: DEFAULT_RATING,
                receive: DEFAULT_RATING
            };

            const prefName = `"${preference.name.replace(/"/g, '""')}"`;
            const givingLabel = RATING_SCALE[ratings.give];
            const receivingLabel = RATING_SCALE[ratings.receive];

            csvContent += `${prefName},"${givingLabel}","${receivingLabel}"\n`;
        });

        // Create and download file
        const blob = new Blob([csvContent], { type: 'text/csv;charset=utf-8;' });
        const url = URL.createObjectURL(blob);

        const link = document.createElement('a');
        link.href = url;
        link.download = `preferences-export-${new Date().toISOString().split('T')[0]}.csv`;
        document.body.appendChild(link);
        link.click();
        document.body.removeChild(link);

        URL.revokeObjectURL(url);

        showSuccess('CSV file exported successfully!');
    } catch (error) {
        showError('Failed to export CSV: ' + error.message);
    }
}

// Clear all user data
function clearAllData() {
    if (confirm('Are you sure you want to clear all your ratings? This cannot be undone.')) {
        userRatings = {};
        localStorage.removeItem(STORAGE_KEY);
        renderTable();
        showSuccess('All ratings cleared successfully!');
    }
}

// Handle keyboard navigation for rating buttons
function handleKeyboardNavigation(event) {
    const button = event.target;
    if (!button.classList.contains('rating-btn')) return;

    const container = button.parentElement;
    const allButtons = Array.from(container.querySelectorAll('.rating-btn'));
    const currentIndex = allButtons.indexOf(button);

    let nextIndex;
    switch (event.key) {
        case 'ArrowRight':
        case 'ArrowDown':
            event.preventDefault();
            nextIndex = (currentIndex + 1) % allButtons.length;
            allButtons[nextIndex].focus();
            break;
        case 'ArrowLeft':
        case 'ArrowUp':
            event.preventDefault();
            nextIndex = (currentIndex - 1 + allButtons.length) % allButtons.length;
            allButtons[nextIndex].focus();
            break;
        case 'Space':
        case 'Enter':
            event.preventDefault();
            button.click();
            break;
    }
}

// Attach event listeners
function attachEventListeners() {
    // Use event delegation for rating changes (buttons use click instead of change)
    preferencesTable.addEventListener('click', handleRatingChange);

    // Keyboard navigation for accessibility
    preferencesTable.addEventListener('keydown', handleKeyboardNavigation);

    // Export and clear buttons
    exportCsvBtn.addEventListener('click', exportToCsv);
    clearDataBtn.addEventListener('click', clearAllData);
}

// Utility functions for messages
function showMessage(message, type = 'info') {
    // Remove existing messages
    const existingMessages = document.querySelectorAll('.success, .error');
    existingMessages.forEach(msg => msg.remove());

    // Create message element
    const messageDiv = document.createElement('div');
    messageDiv.className = type;
    messageDiv.textContent = message;

    // Insert after controls
    const controls = document.querySelector('.controls');
    controls.parentNode.insertBefore(messageDiv, controls.nextSibling);

    // Auto remove after 3 seconds
    setTimeout(() => {
        messageDiv.remove();
    }, 3000);
}

function showSuccess(message) {
    showMessage(message, 'success');
}

function showError(message) {
    showMessage(message, 'error');
    console.error(message);
}

// Export for potential testing
if (typeof module !== 'undefined' && module.exports) {
    module.exports = {
        RATING_SCALE,
        DEFAULT_RATING,
        STORAGE_KEY
    };
}