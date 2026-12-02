document.addEventListener("DOMContentLoaded", () => {
    const homeScreen = document.getElementById("home-screen");
    const selectScreen = document.getElementById("select-screen");
    const settingsScreen = document.getElementById("settings-screen");

    const btnIndividual = document.getElementById("btn-individual");
    const btnTeam = document.getElementById("btn-team");
    const btnOpenSelect = document.getElementById("btn-open-select");
    const btnSettings = document.getElementById("btn-settings");

    const btnConfirmChar = document.getElementById("btn-confirm-char");
    const btnExitSelect = document.getElementById("btn-exit-select");

    const btnToggleMusic = document.getElementById("btn-toggle-music");
    const btnToggleSfx = document.getElementById("btn-toggle-sfx");
    const btnCloseSettings = document.getElementById("btn-close-settings");

    const charCards = document.querySelectorAll(".char-card");
    const stageSpots = document.querySelectorAll(".char-spot");
    const selectedStatus = document.getElementById("selected-status");

    const characterNames = [
        "Becgie Thám Tử",
        "Tiểu Thư Cún",
        "Thợ Sửa Mèo",
        "Sói Cơ Bắp"
    ];

    const savedChar = localStorage.getItem("selectedCharacterIndex");
    const parsedChar = savedChar !== null ? parseInt(savedChar, 10) : 0;
    let confirmedIndex = Number.isNaN(parsedChar)
        ? 0
        : ((parsedChar % characterNames.length) + characterNames.length) % characterNames.length;
    let tempSelectedIndex = confirmedIndex;

    let musicEnabled = localStorage.getItem("soundMusicEnabled") !== "false";
    let sfxEnabled = localStorage.getItem("soundSfxEnabled") !== "false";

    let audioCtx = null;
    let bgmTimer = null;

    function ensureAudioContext() {
        if (!audioCtx) {
            const AudioContextClass = window.AudioContext || window.webkitAudioContext;
            if (AudioContextClass) {
                audioCtx = new AudioContextClass();
            }
        }
        if (audioCtx && audioCtx.state === "suspended") {
            audioCtx.resume().catch(() => {});
        }
    }

    function playClickSfx() {
        if (!sfxEnabled) return;
        ensureAudioContext();
        if (!audioCtx) return;

        const osc = audioCtx.createOscillator();
        const gain = audioCtx.createGain();
        osc.type = "triangle";
        osc.frequency.setValueAtTime(640, audioCtx.currentTime);
        osc.frequency.exponentialRampToValueAtTime(320, audioCtx.currentTime + 0.06);

        gain.gain.setValueAtTime(0.12, audioCtx.currentTime);
        gain.gain.exponentialRampToValueAtTime(0.001, audioCtx.currentTime + 0.06);

        osc.connect(gain);
        gain.connect(audioCtx.destination);
        osc.start();
        osc.stop(audioCtx.currentTime + 0.06);
    }

    const melodyNotes = [523.25, 659.25, 783.99, 659.25, 587.33, 698.46, 880.0, 698.46];
    let noteStep = 0;

    function updateBgmLoop() {
        if (bgmTimer) {
            clearInterval(bgmTimer);
            bgmTimer = null;
        }
        if (!musicEnabled) return;

        bgmTimer = setInterval(() => {
            if (!musicEnabled || !audioCtx || audioCtx.state !== "running") return;
            const osc = audioCtx.createOscillator();
            const gain = audioCtx.createGain();
            osc.type = "sine";
            osc.frequency.setValueAtTime(melodyNotes[noteStep % melodyNotes.length], audioCtx.currentTime);

            gain.gain.setValueAtTime(0.025, audioCtx.currentTime);
            gain.gain.exponentialRampToValueAtTime(0.0008, audioCtx.currentTime + 0.28);

            osc.connect(gain);
            gain.connect(audioCtx.destination);
            osc.start();
            osc.stop(audioCtx.currentTime + 0.28);
            noteStep++;
        }, 420);
    }

    function renderAudioButtons() {
        if (btnToggleMusic) {
            btnToggleMusic.textContent = musicEnabled ? "BẬT" : "TẮT";
            btnToggleMusic.classList.toggle("is-on", musicEnabled);
        }
        if (btnToggleSfx) {
            btnToggleSfx.textContent = sfxEnabled ? "BẬT" : "TẮT";
            btnToggleSfx.classList.toggle("is-on", sfxEnabled);
        }
        localStorage.setItem("soundMusicEnabled", String(musicEnabled));
        localStorage.setItem("soundSfxEnabled", String(sfxEnabled));
        updateBgmLoop();
    }

    function showScreen(targetScreen) {
        [homeScreen, selectScreen, settingsScreen].forEach((screen) => {
            screen?.classList.remove("active");
        });
        targetScreen?.classList.add("active");
    }

    function updateHomeStage() {
        stageSpots.forEach((spot, idx) => {
            spot.classList.toggle("is-chosen", idx === confirmedIndex);
        });
    }

    function updateCardSelection(index) {
        tempSelectedIndex = index;
        charCards.forEach((card, idx) => {
            card.classList.toggle("active", idx === index);
        });
        if (selectedStatus) {
            selectedStatus.innerHTML = `Select char for Player 1: <strong>${characterNames[index]}</strong>`;
        }
    }

    updateHomeStage();
    renderAudioButtons();

    document.addEventListener("pointerdown", () => {
        ensureAudioContext();
        updateBgmLoop();
    }, { once: true });

    btnOpenSelect?.addEventListener("click", () => {
        playClickSfx();
        updateCardSelection(confirmedIndex);
        showScreen(selectScreen);
    });

    charCards.forEach((card) => {
        card.addEventListener("click", () => {
            playClickSfx();
            const index = parseInt(card.getAttribute("data-index"), 10);
            if (!Number.isNaN(index)) {
                updateCardSelection(index);
            }
        });
    });

    btnConfirmChar?.addEventListener("click", () => {
        playClickSfx();
        confirmedIndex = tempSelectedIndex;
        localStorage.setItem("selectedCharacterIndex", String(confirmedIndex));
        updateHomeStage();
        showScreen(homeScreen);
    });

    btnExitSelect?.addEventListener("click", () => {
        playClickSfx();
        tempSelectedIndex = confirmedIndex;
        showScreen(homeScreen);
    });

    btnSettings?.addEventListener("click", () => {
        playClickSfx();
        renderAudioButtons();
        showScreen(settingsScreen);
    });

    btnToggleMusic?.addEventListener("click", () => {
        musicEnabled = !musicEnabled;
        renderAudioButtons();
        playClickSfx();
    });

    btnToggleSfx?.addEventListener("click", () => {
        sfxEnabled = !sfxEnabled;
        renderAudioButtons();
        if (sfxEnabled) playClickSfx();
    });

    btnCloseSettings?.addEventListener("click", () => {
        playClickSfx();
        showScreen(homeScreen);
    });

    btnIndividual?.addEventListener("click", () => {
        playClickSfx();
        localStorage.setItem("selectedCharacterIndex", String(confirmedIndex));
        alert(`Bắt đầu chế độ Chơi Đơn (Individual) với nhân vật: ${characterNames[confirmedIndex]}!`);
    });

    btnTeam?.addEventListener("click", () => {
        playClickSfx();
        localStorage.setItem("selectedCharacterIndex", String(confirmedIndex));
        alert(`Bắt đầu chế độ Đấu Đội (Team 2vs2) với nhân vật: ${characterNames[confirmedIndex]}!`);
    });
});