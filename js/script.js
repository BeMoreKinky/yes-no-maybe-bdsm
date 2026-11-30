const RATING_SCALE = {
    yes: 'Yes',
    no: 'No',
    curious: 'Maybe'
};

const STORAGE_KEY = 'userPreferenceRatings_v2';

// Global state
let preferences = [];
let userRatings = {};

// DOM elements
const preferencesList = document.getElementById('preferences-list');
const exportCsvBtn = document.getElementById('export-csv-btn');
const clearDataBtn = document.getElementById('clear-data-btn');
const shareChoicesBtn = document.getElementById('share-choices-btn');
const RATING_TO_CHAR = { yes: 'y', no: 'n', curious: 'm' };
const CHAR_TO_RATING = { y: 'yes', n: 'no', m: 'curious', '-': null };

// Initialize application
document.addEventListener('DOMContentLoaded', async () => {
    try {
        await loadPreferences();
        loadUserRatings();
        renderPreferences();

        preferencesList.addEventListener('change', handleRatingChange);
        exportCsvBtn.addEventListener('click', exportToCsv);
        clearDataBtn.addEventListener('click', clearAllData);
        shareChoicesBtn.addEventListener('click', shareChoices);
    } catch (error) {
        showMessage(`Could not load the active preference list: ${error.message}`, 'error');
        preferencesList.innerHTML = '';
    }
});

// Load preferences from JSON file
async function loadPreferences() {
    const response = await fetch('./data/preferences.json');

    if (!response.ok) {
        throw new Error(`HTTP ${response.status}`);
    }

    const data = await response.json();
    if (!Array.isArray(data)) {
        throw new Error('The preferences file must contain a JSON array.');
    }

    preferences = data;
}

// Load user ratings from localStorage
function loadUserRatings() {
    const url = new URL(window.location.href);
    const encoded = url.searchParams.get('r');

    if (encoded !== null && encoded.length === preferences.length * 2 &&
        /^[ynm-]*$/.test(encoded)) {
        userRatings = {};

        preferences.forEach((preference, index) => {
            const ratings = {};
            const give = CHAR_TO_RATING[encoded[index * 2]];
            const receive = CHAR_TO_RATING[encoded[index * 2 + 1]];

            if (give) ratings.give = give;
            if (receive) ratings.receive = receive;

            if (Object.keys(ratings).length > 0) {
                userRatings[preference.id] = ratings;
            }
        });

        url.searchParams.delete('r');
        window.history.replaceState(null, '', url);
        saveUserRatings();
        return;
    }

    try {
        const saved = JSON.parse(localStorage.getItem(STORAGE_KEY) || '{}');
        userRatings =
            saved && typeof saved === 'object' && !Array.isArray(saved)
                ? saved
                : {};
    } catch {
        userRatings = {};
    }
}

// Save user ratings ?to localStorage?
function saveUserRatings() {
    try {
        localStorage.setItem(STORAGE_KEY, JSON.stringify(userRatings));
    } catch {
        showMessage('Could not save ratings in this browser.', 'error');
    }
}

function createRatingQuestion(preference, role, legendText) {
    const fieldset = document.createElement('fieldset');
    fieldset.className = 'rating-question';

    const legend = document.createElement('legend');
    legend.textContent = legendText;
    fieldset.appendChild(legend);

    const choices = document.createElement('div');
    choices.className = 'rating-choices';

    const savedValue = userRatings[preference.id]?.[role];

    Object.entries(RATING_SCALE).forEach(([value, label]) => {
        const choiceLabel = document.createElement('label');
        choiceLabel.className = `rating-choice rating-choice-${value}`;

        const input = document.createElement('input');
        input.type = 'radio';
        input.name = `rating-${preference.id}-${role}`;
        input.value = value;
        input.dataset.preferenceId = preference.id;
        input.dataset.role = role;
        input.checked = savedValue === value;

        const text = document.createElement('span');
        text.textContent = label;

        choiceLabel.append(input, text);
        choices.appendChild(choiceLabel);
    });

    fieldset.appendChild(choices);
    return fieldset;
}

function renderPreferences() {
    preferencesList.replaceChildren();

    if (preferences.length === 0) {
        const emptyMessage = document.createElement('p');
        emptyMessage.className = 'loading';
        emptyMessage.textContent = 'No active preferences are available.';
        preferencesList.appendChild(emptyMessage);
        return;
    }

    preferences.forEach(preference => {
        const card = document.createElement('article');
        card.className = 'preference-card';

        const heading = document.createElement('h2');
        heading.textContent = preference.name;
        card.appendChild(heading);

        if (preference.description) {
            const description = document.createElement('p');
            description.className = 'preference-description';
            description.textContent = preference.description;
            card.appendChild(description);
        }

        const questionStack = document.createElement('div');
        questionStack.className = 'question-stack';

        questionStack.append(
            createRatingQuestion(
                preference,
                'give',
                'Would you like to initiate or offer this?'
            ),
            createRatingQuestion(
                preference,
                'receive',
                'Would you like to receive or experience this?'
            )
        );

        card.appendChild(questionStack);
        preferencesList.appendChild(card);
    });
}

// Save user ratings to URL ??
async function shareChoices() {
    const ratingsCode = preferences.map(preference => {
        const ratings = userRatings[preference.id] || {};
        return `${RATING_TO_CHAR[ratings.give] || '-'}${RATING_TO_CHAR[ratings.receive] || '-'}`;
    }).join('');

    const url = new URL(window.location.href);
    url.searchParams.set('r', ratingsCode);

    try {
        await navigator.clipboard.writeText(url.toString());
        showMessage('Share link copied.', 'success');
    } catch {
        showMessage('Could not copy the link. Try copying it from the address bar.', 'error');
    }
}

// Handle rating changes
function handleRatingChange(event) {
    const input = event.target;

    if (!(input instanceof HTMLInputElement) || input.type !== 'radio') {
        return;
    }

    const { preferenceId, role } = input.dataset;
    if (!preferenceId || !role || !Object.hasOwn(RATING_SCALE, input.value)) {
        return;
    }

    userRatings[preferenceId] ??= {};
    userRatings[preferenceId][role] = input.value;
    saveUserRatings();
}

function csvEscape(value) {
    return `"${String(value ?? '').replace(/"/g, '""')}"`;
}

// Export ratings as CSV
function exportToCsv() {
    const rows = [['Preference', 'Question', 'Answer']];

    preferences.forEach(preference => {
        const ratings = userRatings[preference.id] || {};

        rows.push([
            preference.name,
            'Would you like to initiate or offer this?',
            RATING_SCALE[ratings.give] || 'Unanswered'
        ]);

        rows.push([
            preference.name,
            'Would you like to receive or experience this?',
            RATING_SCALE[ratings.receive] || 'Unanswered'
        ]);
    });

    const csv = rows.map(row => row.map(csvEscape).join(',')).join('\n');
    const blob = new Blob([csv], { type: 'text/csv;charset=utf-8;' });
    const url = URL.createObjectURL(blob);

    const link = document.createElement('a');
    link.href = url;
    link.download = `preferences-${new Date().toISOString().slice(0, 10)}.csv`;
    document.body.appendChild(link);
    link.click();
    link.remove();

    URL.revokeObjectURL(url);
    showMessage('CSV exported.', 'success');
}

// Clear all user data
function clearAllData() {
    if (!confirm('Clear all saved ratings? This cannot be undone.')) {
        return;
    }

    userRatings = {};
    localStorage.removeItem(STORAGE_KEY);
    renderPreferences();
    showMessage('All ratings cleared.', 'success');
}

function showMessage(message, type) {
    const area = document.getElementById('app-messages');
    area.replaceChildren();

    const messageElement = document.createElement('p');
    messageElement.className = type;
    messageElement.textContent = message;
    area.appendChild(messageElement);

    window.setTimeout(() => messageElement.remove(), 4000);
}
