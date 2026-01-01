const translateBtn = document.getElementById('translateBtn');
const originalTextarea = document.getElementById('original');
const translatedTextarea = document.getElementById('translated');
const statusDiv = document.getElementById('status');
const copyBtn = document.getElementById('copyBtn');
const speakBtn = document.getElementById('speakBtn');
const micBtn = document.getElementById('micBtn');

const API_URL = "/darija-translator-service/api/translate";

// Char counter
originalTextarea.addEventListener('input', () => {
    const count = originalTextarea.value.length;
    document.querySelector('.char-count').textContent = `${count} / 500`;
});

// Translation Logic
translateBtn.addEventListener('click', async () => {
    const text = originalTextarea.value.trim();
    if (!text) return;

    statusDiv.textContent = "Traduction en cours...";
    translateBtn.disabled = true;
    translateBtn.innerHTML = `<span>TRADUCTION...</span>`;

    try {
        const response = await fetch(API_URL, {
            method: "POST",
            headers: { "Content-Type": "application/json" },
            body: JSON.stringify({ text: text })
        });

        if (!response.ok) throw new Error("Erreur serveur");

        const data = await response.json();
        translatedTextarea.value = data.translation || "Erreur...";
        statusDiv.textContent = "";

    } catch (error) {
        console.error(error);
        statusDiv.textContent = "Erreur de connexion au serveur local (Port 8080).";
        statusDiv.style.color = "red";
    } finally {
        translateBtn.disabled = false;
        translateBtn.innerHTML = `<span>TRADUIRE MAINTENANT</span>
            <svg width="20" height="20" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M13 10V3L4 14h7v7l9-11h-7z" />
            </svg>`;
    }
});

// Copy Logic
copyBtn.addEventListener('click', () => {
    const text = translatedTextarea.value;
    if (text) {
        navigator.clipboard.writeText(text);
        const originalIcon = copyBtn.innerHTML;
        copyBtn.innerHTML = `<svg width="20" height="20" fill="none" stroke="green" viewBox="0 0 24 24"><path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M5 13l4 4L19 7"></path></svg>`;
        setTimeout(() => copyBtn.innerHTML = originalIcon, 1500);
    }
});

// TTS Logic (Audio)
speakBtn.addEventListener('click', () => {
    const text = translatedTextarea.value;
    if (text) {
        const utterance = new SpeechSynthesisUtterance(text);
        utterance.lang = 'ar';
        window.speechSynthesis.speak(utterance);
    }
});

// STT Logic (Microphone)
if ('webkitSpeechRecognition' in window) {
    const recognition = new webkitSpeechRecognition();
    recognition.continuous = false;
    recognition.interimResults = false;
    recognition.lang = 'en-US';

    recognition.onstart = () => {
        micBtn.style.color = "red";
        statusDiv.textContent = "Écoute en cours...";
    };

    recognition.onend = () => {
        micBtn.style.color = "";
        statusDiv.textContent = "";
    };

    recognition.onresult = (event) => {
        const transcript = event.results[0][0].transcript;
        originalTextarea.value = transcript;
    };

    micBtn.addEventListener('click', () => recognition.start());
} else {
    micBtn.style.display = 'none';
}
