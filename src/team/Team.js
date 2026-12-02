document.addEventListener("DOMContentLoaded", () => {
    const btnToggleAi = document.getElementById("btn-toggle-ai");
    const btnGetStart = document.getElementById("btn-get-start");
    const btnSelectChar = document.getElementById("btn-select-char");
    const btnExit = document.getElementById("btn-exit");
    const playerSlots = document.querySelectorAll(".player-slot");

    // Sửa đường dẫn thành "../images/char1.png" nếu file HTML nằm trong thư mục con
    const characters = [
        { name: "Becgie Thám Tử", img: "images/char1.png" },
        { name: "Tiểu Thư Cún",   img: "images/char2.png" },
        { name: "Thợ Sửa Mèo",    img: "images/char3.png" },
        { name: "Sói Cơ Bắp",     img: "images/char4.png" }
    ];

    const savedChar = localStorage.getItem("selectedCharacterIndex");
    const parsedChar = savedChar !== null ? parseInt(savedChar, 10) : 0;
    let player1CharIndex = Number.isNaN(parsedChar)
        ? 0
        : ((parsedChar % characters.length) + characters.length) % characters.length;

    let aiEnabled = true;

    function renderTeamCharacters() {
        const remainingIndices = [0, 1, 2, 3].filter((idx) => idx !== player1CharIndex);

        const assignedMap = {
            1: player1CharIndex,
            2: remainingIndices[0],
            3: remainingIndices[1],
            4: remainingIndices[2]
        };

        [1, 2, 3, 4].forEach((slotNum) => {
            const charData = characters[assignedMap[slotNum]];
            const imgEl = document.getElementById(`avatar-${slotNum}`);
            const nameEl = document.getElementById(`char-name-${slotNum}`);

            if (imgEl) {
                imgEl.src = charData.img;
                imgEl.alt = charData.name;
            }
            if (nameEl) {
                nameEl.textContent = charData.name;
            }
        });

        localStorage.setItem("selectedCharacterIndex", String(player1CharIndex));
    }

    function updateSlotRoles() {
        playerSlots.forEach((slot) => {
            const playerNum = slot.getAttribute("data-player");
            const label = slot.querySelector(".slot-label");
            if (label) {
                label.textContent = playerNum === "1" ? "Player" : (aiEnabled ? "AI" : "Player");
            }
        });
    }

    renderTeamCharacters();
    updateSlotRoles();

    const slot1 = document.querySelector('.player-slot[data-player="1"]');
    if (slot1) {
        slot1.addEventListener("click", () => {
            player1CharIndex = (player1CharIndex + 1) % characters.length;
            renderTeamCharacters();
        });
    }

    if (btnToggleAi) {
        btnToggleAi.addEventListener("click", () => {
            aiEnabled = !aiEnabled;
            btnToggleAi.classList.toggle("active", aiEnabled);
            updateSlotRoles();
        });
    }

    if (btnGetStart) {
        btnGetStart.addEventListener("click", () => {
            const p1Name = document.getElementById("char-name-1")?.textContent || "";
            const p3Name = document.getElementById("char-name-3")?.textContent || "";
            const p2Name = document.getElementById("char-name-2")?.textContent || "";
            const p4Name = document.getElementById("char-name-4")?.textContent || "";

            alert(
                `Bắt đầu Đấu Đội!\n` +
                `Đội Đỏ: ${p1Name} (1) & ${p3Name} (3)\n` +
                `Đội Xanh: ${p2Name} (2) & ${p4Name} (4)`
            );
        });
    }

    if (btnSelectChar) {
        btnSelectChar.addEventListener("click", () => {
            player1CharIndex = (player1CharIndex + 1) % characters.length;
            renderTeamCharacters();
        });
    }

    if (btnExit) {
        btnExit.addEventListener("click", () => {
            alert("Thoát chế độ Đấu Đội về Menu chính!");
        });
    }
});