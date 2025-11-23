document.addEventListener('DOMContentLoaded', init);

function init() {
    const urlParams = new URLSearchParams(window.location.search);
    const data = urlParams.get('data');

    if (data) {
        showRevealView(data);
    } else {
        showSetupView();
    }
}

function showSetupView() {
    document.getElementById('setup-view').classList.remove('hidden');
    document.getElementById('reveal-view').classList.add('hidden');

    // Add initial inputs if empty (though HTML will have them)
}

function showRevealView(encodedData) {
    document.getElementById('setup-view').classList.add('hidden');
    document.getElementById('reveal-view').classList.remove('hidden');

    try {
        const json = decodeURIComponent(atob(encodedData));
        const assignment = JSON.parse(json);

        document.getElementById('user-name').textContent = assignment.santa;

        const revealBtn = document.getElementById('reveal-btn');
        revealBtn.onclick = () => {
            revealBtn.classList.add('hidden');
            const resultDiv = document.getElementById('reveal-result');
            resultDiv.classList.remove('hidden');

            document.getElementById('target-name').textContent = assignment.target;

            const wishlistDiv = document.getElementById('target-wishlist');
            if (assignment.wishlist) {
                // Check if it's a URL
                if (isValidUrl(assignment.wishlist)) {
                    wishlistDiv.innerHTML = `Wishlist: <a href="${assignment.wishlist}" target="_blank">Click here</a>`;
                } else {
                    wishlistDiv.textContent = `Wishlist: ${assignment.wishlist}`;
                }
                wishlistDiv.classList.remove('hidden');
            }
        };
    } catch (e) {
        alert('Invalid link! Please ask the organizer for a new one.');
        console.error(e);
    }
}

function generateLinks() {
    const nameInputs = document.querySelectorAll('.name-input');
    const wishInputs = document.querySelectorAll('.wish-input');

    const participants = [];

    nameInputs.forEach((input, index) => {
        const name = input.value.trim();
        const wishlist = wishInputs[index].value.trim();
        if (name) {
            participants.push({ name, wishlist });
        }
    });

    if (participants.length < 2) {
        alert('You need at least 2 people!');
        return;
    }

    const assignments = assignSecretSantas(participants);
    displayLinks(assignments);
}

function assignSecretSantas(participants) {
    let shuffled;
    let isValid = false;

    // Simple derangement shuffle
    // Keep shuffling until no one has themselves
    while (!isValid) {
        shuffled = [...participants];
        for (let i = shuffled.length - 1; i > 0; i--) {
            const j = Math.floor(Math.random() * (i + 1));
            [shuffled[i], shuffled[j]] = [shuffled[j], shuffled[i]];
        }

        isValid = true;
        for (let i = 0; i < participants.length; i++) {
            if (participants[i].name === shuffled[i].name) {
                isValid = false;
                break;
            }
        }
    }

    return participants.map((santa, index) => {
        return {
            santa: santa.name,
            target: shuffled[index].name,
            wishlist: shuffled[index].wishlist
        };
    });
}

function displayLinks(assignments) {
    const linksContainer = document.getElementById('links-container');
    linksContainer.innerHTML = '';

    const baseUrl = window.location.href.split('?')[0];

    assignments.forEach(assignment => {
        // Create payload for this specific person
        // They only need to know who they are (for verification) and who they got
        const payload = {
            santa: assignment.santa,
            target: assignment.target,
            wishlist: assignment.wishlist
        };

        // UTF-8 safe encoding
        const encoded = btoa(encodeURIComponent(JSON.stringify(payload)));
        const link = `${baseUrl}?data=${encoded}`;

        const msg = `Hi ${assignment.santa}! I'm your Secret Santa Admin. Here is your link to find out who you got: ${link}`;
        const whatsappUrl = `https://wa.me/?text=${encodeURIComponent(msg)}`;
        const smsUrl = `sms:?body=${encodeURIComponent(msg)}`;

        const div = document.createElement('div');
        div.className = 'result-link';
        div.innerHTML = `
            <div>
                <span>${assignment.santa}</span>
            </div>
            <div class="actions">
                <button class="copy-btn" onclick="copyToClipboard('${link}')">Copy</button>
                <a href="${whatsappUrl}" target="_blank" class="share-btn whatsapp">WA</a>
                <a href="${smsUrl}" class="share-btn sms">SMS</a>
            </div>
        `;
        linksContainer.appendChild(div);
    });

    document.getElementById('results-area').classList.remove('hidden');
}

function copyToClipboard(text) {
    navigator.clipboard.writeText(text).then(() => {
        alert('Link copied!');
    });
}

function isValidUrl(string) {
    try {
        new URL(string);
        return true;
    } catch (_) {
        return false;
    }
}
