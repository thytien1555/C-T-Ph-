document.addEventListener("DOMContentLoaded", () => {
    const MAX_PLAYERS = 4;

    const roomCodeText = document.getElementById("room-code-text");
    const roomLinkInput = document.getElementById("room-link-input");
    const joinCodeInput = document.getElementById("join-code-input");
    const playersGrid = document.getElementById("players-grid");
    const roomStatusNote = document.getElementById("room-status-note");

    const btnNewCode = document.getElementById("btn-new-code");
    const btnCopyLink = document.getElementById("btn-copy-link");
    const btnJoinRoom = document.getElementById("btn-join-room");
    const btnAddBot = document.getElementById("btn-add-bot");
    const btnStartMatch = document.getElementById("btn-start-match");
    const btnSwitchChar = document.getElementById("btn-switch-char");
    const btnBackHome = document.getElementById("btn-back-home");

    // Sửa thành "../images/char1.png" nếu file HTML nằm trong thư mục con
    const characters = [
        { name: "Becgie Thám Tử", img: "images/char1.png" },
        { name: "Tiểu Thư Cún",   img: "images/char2.png" },
        { name: "Thợ Sửa Mèo",    img: "images/char3.png" },
        { name: "Sói Cơ Bắp",     img: "images/char4.png" }
    ];

    const savedChar = localStorage.getItem("selectedCharacterIndex");
    const parsedChar = savedChar !== null ? parseInt(savedChar, 10) : 0;
    let hostCharIndex = Number.isNaN(parsedChar)
        ? 0
        : ((parsedChar % characters.length) + characters.length) % characters.length;

    let roomCode = generateRoomCode();
    let guestCounter = 2;

    // Danh sách 4 ghế (tối đa 4 người cùng lúc). Ghế 1 luôn là chủ phòng.
    let seats = [
        { occupied: true, isHost: true, type: "Player", name: "Bạn (Chủ phòng)", charIndex: hostCharIndex },
        { occupied: false, isHost: false, type: "", name: "", charIndex: null },
        { occupied: false, isHost: false, type: "", name: "", charIndex: null },
        { occupied: false, isHost: false, type: "", name: "", charIndex: null }
    ];

    function generateRoomCode() {
        const num = Math.floor(1000 + Math.random() * 9000);
        return `MARBLE-${num}`;
    }

    function updateRoomLink() {
        roomCodeText.textContent = roomCode;
        const baseUrl = window.location.href.split("?")[0];
        roomLinkInput.value = `${baseUrl}?room=${encodeURIComponent(roomCode)}`;
    }

    // Tự động gán nhân vật còn trống cho ghế mới để 4 người không trùng nhân vật
    function pickAvailableCharIndex() {
        const used = new Set(
            seats.filter((s) => s.occupied && s.charIndex !== null).map((s) => s.charIndex)
        );
        for (let i = 0; i < characters.length; i++) {
            if (!used.has(i)) return i;
        }
        return 0;
    }

    function syncHostCharacter() {
        seats[0].charIndex = hostCharIndex;
        localStorage.setItem("selectedCharacterIndex", String(hostCharIndex));
        renderSeats();
    }

    function addParticipant(type, customName) {
        const emptyIndex = seats.findIndex((s) => !s.occupied);
        if (emptyIndex === -1) {
            alert("Phòng đã đủ tối đa 4 người chơi!");
            return;
        }

        const charIndex = pickAvailableCharIndex();
        seats[emptyIndex] = {
            occupied: true,
            isHost: false,
            type,
            name: customName || `${type} ${guestCounter++}`,
            charIndex
        };
        renderSeats();
    }

    function removeParticipant(index) {
        if (index === 0) return; // Không xóa ghế chủ phòng
        seats[index] = { occupied: false, isHost: false, type: "", name: "", charIndex: null };
        renderSeats();
    }

    function renderSeats() {
        playersGrid.innerHTML = "";
        let activeCount = 0;

        seats.forEach((seat, idx) => {
            const card = document.createElement("div");
            card.className = `seat-card ${seat.occupied ? "seat-filled" : "seat-empty"}`;

            if (seat.occupied) {
                activeCount++;
                const charObj = characters[seat.charIndex] || characters[0];

                const topBadge = document.createElement("span");
                topBadge.className = "seat-top";
                topBadge.textContent = seat.isHost ? "P1 • HOST" : `P${idx + 1} • ${seat.type}`;

                const frame = document.createElement("div");
                frame.className = "avatar-frame";
                const img = document.createElement("img");
                img.src = charObj.img;
                img.alt = charObj.name;
                frame.appendChild(img);

                const nameLabel = document.createElement("span");
                nameLabel.className = "seat-name";
                nameLabel.textContent = `${seat.name} (${charObj.name})`;

                card.appendChild(topBadge);
                card.appendChild(frame);
                card.appendChild(nameLabel);

                if (!seat.isHost) {
                    const kickBtn = document.createElement("button");
                    kickBtn.type = "button";
                    kickBtn.className = "kick-btn";
                    kickBtn.textContent = "Rời ghế";
                    kickBtn.addEventListener("click", (e) => {
                        e.stopPropagation();
                        removeParticipant(idx);
                    });
                    card.appendChild(kickBtn);
                }
            } else {
                const topBadge = document.createElement("span");
                topBadge.className = "seat-top";
                topBadge.textContent = `P${idx + 1} • TRỐNG`;

                const mark = document.createElement("div");
                mark.className = "empty-slot-mark";
                mark.textContent = "+";

                const nameLabel = document.createElement("span");
                nameLabel.className = "seat-name";
                nameLabel.textContent = "Chờ tham gia";

                card.appendChild(topBadge);
                card.appendChild(mark);
                card.appendChild(nameLabel);
            }

            playersGrid.appendChild(card);
        });

        roomStatusNote.textContent =
            `Mã phòng: ${roomCode} • Đang có ${activeCount}/${MAX_PLAYERS} người chơi trong phòng`;
    }

    // Nếu mở trang qua link có sẵn ?room=XXXX thì điền mã đó vào ô tham gia
    const params = new URLSearchParams(window.location.search);
    const invitedRoom = params.get("room");
    if (invitedRoom) {
        joinCodeInput.value = invitedRoom.toUpperCase();
    }

    updateRoomLink();
    renderSeats();

    btnNewCode.addEventListener("click", () => {
        roomCode = generateRoomCode();
        updateRoomLink();
        renderSeats();
    });

    btnCopyLink.addEventListener("click", async () => {
        roomLinkInput.select();
        try {
            await navigator.clipboard.writeText(roomLinkInput.value);
            alert(`Đã copy link mời:\n${roomLinkInput.value}`);
        } catch {
            document.execCommand("copy");
            alert(`Đã copy link mời:\n${roomLinkInput.value}`);
        }
    });

    btnJoinRoom.addEventListener("click", () => {
        const code = joinCodeInput.value.trim().toUpperCase();
        if (!code) {
            alert("Vui lòng nhập mã phòng trước khi tham gia!");
            return;
        }
        addParticipant("Online", `Người chơi (${code})`);
    });

    btnAddBot.addEventListener("click", () => {
        addParticipant("AI", `Bot AI`);
    });

    btnSwitchChar.addEventListener("click", () => {
        hostCharIndex = (hostCharIndex + 1) % characters.length;
        syncHostCharacter();
    });

    btnStartMatch.addEventListener("click", () => {
        const joined = seats.filter((s) => s.occupied);
        const summary = joined
            .map((s, i) => `P${i + 1}: ${s.name} [${characters[s.charIndex].name}]`)
            .join("\n");

        alert(`Bắt đầu ván Đấu Đơn (${joined.length}/${MAX_PLAYERS} người)!\nMã phòng: ${roomCode}\n\n${summary}`);
    });

    btnBackHome.addEventListener("click", () => {
        alert("Quay về màn hình chính!");
    });
});