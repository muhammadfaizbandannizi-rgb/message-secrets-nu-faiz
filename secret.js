// ============================================================
// DAFTAR LAGU
// Letakkan file MP3 di folder yang sama dengan website.
// ============================================================

const songs = [
    { title: "Perfect", artist: "Ed Sheeran", file: "lagu1.mp3" },
    { title: "All of Me", artist: "John Legend", file: "lagu2.mp3" },
    { title: "Lagu Ketiga", artist: "Artis", file: "lagu3.mp3" }
];


// ============================================================
// ELEMEN
// ============================================================

const $ = (id) => document.getElementById(id);

const composePage = $("composePage");
const welcome = $("welcome");
const messagePage = $("messagePage");
const musicPage = $("musicPage");

const envelope = $("envelope");
const envelopeArea = $("envelopeArea");
const openBtn = $("openBtn");
const songBtn = $("songBtn");
const backBtn = $("backBtn");


// ============================================================
// ENCODE / DECODE PESAN
// ============================================================

function encodeData(obj) {
    const bytes = new TextEncoder().encode(JSON.stringify(obj));
    let bin = "";

    bytes.forEach((b) => {
        bin += String.fromCharCode(b);
    });

    return btoa(bin)
        .replace(/\+/g, "-")
        .replace(/\//g, "_")
        .replace(/=+$/, "");
}

function decodeData(str) {
    str = str.replace(/-/g, "+").replace(/_/g, "/");

    while (str.length % 4) {
        str += "=";
    }

    const bin = atob(str);

    const bytes = Uint8Array.from(
        bin,
        (c) => c.charCodeAt(0)
    );

    return JSON.parse(
        new TextDecoder().decode(bytes)
    );
}


// ============================================================
// MODE PENGIRIM
// ============================================================

const songChoices = $("songChoices");

songs.forEach((s, i) => {

    const label = document.createElement("label");

    label.className = "song-option";

    label.innerHTML =
        `<input type="checkbox" value="${i}" checked>` +
        `<span>${s.title} <small>- ${s.artist}</small></span>`;

    songChoices.appendChild(label);

});


// COUNTER PESAN

$("messageInput").addEventListener("input", (e) => {

    $("counter").textContent =
        e.target.value.length + " / 800";

});


// MEMBUAT LINK PESAN

$("generateBtn").addEventListener("click", () => {

    const to = $("toName").value.trim();
    const from = $("fromName").value.trim();
    const msg = $("messageInput").value.trim();
    const wa = $("waNumber").value.trim();

    if (!msg) {

        alert("Tulis pesanmu dulu ya ♡");

        $("messageInput").focus();

        return;
    }

    if (wa && !/^[+0-9()\s.-]{8,20}$/.test(wa)) {

        alert("Periksa kembali nomor WhatsApp-mu ya.");

        $("waNumber").focus();

        return;
    }

    const picked = [
        ...songChoices.querySelectorAll("input:checked")
    ].map((c) => Number(c.value));

    const data = {
        t: to,
        f: from,
        m: msg,
        w: wa,
        s: picked
    };

    const base = location.href.split("#")[0];

    const link = base + "#m=" + encodeData(data);

    $("linkOutput").value = link;

    $("previewBtn").href = link;

    $("waShare").href =
        "https://wa.me/?text=" +
        encodeURIComponent(
            "Ada pesan rahasia untukmu 💌\nBuka di sini: " + link
        );

    $("resultBox").classList.remove("hidden");

    $("resultBox").scrollIntoView({
        behavior: "smooth"
    });

    if (location.protocol === "file:") {

        alert(
            "Catatan: link ini baru bisa dibuka orang lain kalau website-nya sudah di-upload online (misalnya Netlify / GitHub Pages)."
        );

    }

});


// SALIN LINK

$("copyBtn").addEventListener("click", async () => {

    const input = $("linkOutput");

    try {

        await navigator.clipboard.writeText(input.value);

    } catch {

        input.select();

        document.execCommand("copy");

    }

    $("copyBtn").textContent = "Tersalin ✓";

    setTimeout(() => {

        $("copyBtn").textContent = "Salin link";

    }, 2000);

});


// ============================================================
// MODE PENERIMA
// ============================================================

let playlist = [];
let currentIndex = 0;

let waTarget = "";
let senderName = "";
let receiverName = "";


function startReceiver(data) {

    composePage.classList.add("hidden");

    welcome.classList.remove("hidden");

    receiverName = data.t || "";
    senderName = data.f || "";
    waTarget = data.w || "";

    if (receiverName) {

        $("welcomeTo").textContent =
            "Pesan rahasia untuk " + receiverName + " ♡";

    }

    $("greeting").textContent = receiverName
        ? "Dear " + receiverName + ", ♡"
        : "Dear Someone Special, ♡";

    $("messageText").textContent = data.m;

    $("signature").textContent =
        (senderName || "Seseorang") + " ♡";

    playlist = (data.s || [])
        .map((i) => songs[i])
        .filter(Boolean);

    songBtn.classList.toggle(
        "hidden",
        playlist.length === 0
    );

    $("replyBox").classList.toggle(
        "hidden",
        !waTarget
    );

    buildPlaylist();

    if (playlist.length) {
        loadTrack(0);
    }

}


// BUAT PESAN SENDIRI

$("makeOwn").addEventListener("click", (e) => {

    e.preventDefault();

    location.href = location.href.split("#")[0];

    location.reload();

});


// ============================================================
// BALAS PESAN VIA WHATSAPP
// ============================================================

$("replyBtn").addEventListener("click", () => {

    const text = $("replyInput").value.trim();

    if (!text) {

        alert("Tulis balasanmu dulu ya ♡");

        return;
    }

    let num = waTarget.replace(/\D/g, "");

    if (num.startsWith("0")) {

        num = "62" + num.slice(1);

    }

    const full =
        "Balasan dari " +
        (receiverName || "penerima pesanmu") +
        " ♡\n\n" +
        text;

    window.open(
        "https://wa.me/" +
        num +
        "?text=" +
        encodeURIComponent(full),
        "_blank"
    );

});


// ============================================================
// BUKA AMPLOP
// ============================================================

let envelopeOpened = false;

function openEnvelope() {

    if (envelopeOpened) return;

    envelopeOpened = true;

    envelope.classList.add("open");

    openBtn.disabled = true;

    setTimeout(() => {

        welcome.classList.add("hidden");

        messagePage.classList.remove("hidden");

        window.scrollTo({
            top: 0,
            behavior: "smooth"
        });

    }, 850);

}


openBtn.addEventListener("click", openEnvelope);

envelopeArea.addEventListener("click", openEnvelope);

envelopeArea.addEventListener("keydown", (e) => {

    if (e.key === "Enter" || e.key === " ") {

        e.preventDefault();

        openEnvelope();

    }

});


// ============================================================
// NAVIGASI HALAMAN
// ============================================================

songBtn.addEventListener("click", () => {

    messagePage.classList.add("hidden");

    musicPage.classList.remove("hidden");

});

backBtn.addEventListener("click", () => {

    musicPage.classList.add("hidden");

    messagePage.classList.remove("hidden");

});


// ============================================================
// MUSIC PLAYER
// ============================================================

const audio = $("audioPlayer");

const playBtn = $("playBtn");
const stopBtn = $("stopBtn");
const restartBtn = $("restartBtn");

const prevBtn = $("prevBtn");
const nextBtn = $("nextBtn");

const progress = $("progress");

const currentTime = $("currentTime");
const duration = $("duration");


// MEMBUAT PLAYLIST

function buildPlaylist() {

    const ul = $("playlist");

    ul.innerHTML = "";

    playlist.forEach((s, i) => {

        const li = document.createElement("li");

        li.innerHTML =
            `<span>${String(i + 1).padStart(2, "0")}</span> ` +
            `${s.title} <small>${s.artist}</small>`;

        li.addEventListener("click", () => {

            loadTrack(i);

            playTrack();

        });

        ul.appendChild(li);

    });

}


// MEMUAT LAGU

function loadTrack(i) {

    currentIndex = i;

    const s = playlist[i];

    audio.src = s.file;

    $("trackTitle").textContent = s.title;

    $("trackArtist").textContent = s.artist;

    $("musicNote").textContent = "Enjoy the song ♡";

    progress.value = 0;

    currentTime.textContent = "0:00";

    duration.textContent = "0:00";

    playBtn.textContent = "▶";

    [...$("playlist").children].forEach((li, idx) => {

        li.classList.toggle("active", idx === i);

    });

}


// MEMUTAR LAGU

function playTrack() {

    audio.play()

        .then(() => {

            playBtn.textContent = "Ⅱ";

        })

        .catch(() => {

            $("musicNote").textContent =
                "File lagu tidak ditemukan. Cek nama file MP3-nya.";

        });

}


// PLAY / PAUSE

playBtn.addEventListener("click", () => {

    if (!playlist.length) return;

    if (audio.paused) {

        playTrack();

    } else {

        audio.pause();

        playBtn.textContent = "▶";

    }

});


// STOP

stopBtn.addEventListener("click", () => {

    audio.pause();

    audio.currentTime = 0;

    playBtn.textContent = "▶";

    $("musicNote").textContent = "Lagu dihentikan.";

});


// RESTART

restartBtn.addEventListener("click", () => {

    audio.currentTime = 0;

    playTrack();

});


// NEXT SONG

nextBtn.addEventListener("click", () => {

    if (!playlist.length) return;

    loadTrack(
        (currentIndex + 1) % playlist.length
    );

    playTrack();

});


// PREVIOUS SONG

prevBtn.addEventListener("click", () => {

    if (!playlist.length) return;

    loadTrack(
        (currentIndex - 1 + playlist.length) % playlist.length
    );

    playTrack();

});


// DURASI LAGU

audio.addEventListener("loadedmetadata", () => {

    duration.textContent = formatTime(audio.duration);

});


// PROGRESS BAR

audio.addEventListener("timeupdate", () => {

    if (audio.duration) {

        progress.value =
            (audio.currentTime / audio.duration) * 100;

        currentTime.textContent =
            formatTime(audio.currentTime);

    }

});


// MENGATUR POSISI LAGU

progress.addEventListener("input", () => {

    if (audio.duration) {

        audio.currentTime =
            (progress.value / 100) * audio.duration;

    }

});


// LAGU SELESAI

audio.addEventListener("ended", () => {

    if (currentIndex < playlist.length - 1) {

        loadTrack(currentIndex + 1);

        playTrack();

    } else {

        playBtn.textContent = "▶";

        $("musicNote").textContent = "Playlist selesai ♡";

    }

});


// FORMAT WAKTU

function formatTime(seconds) {

    if (!Number.isFinite(seconds)) return "0:00";

    const minutes = Math.floor(seconds / 60);

    const remaining = Math.floor(seconds % 60);

    return minutes + ":" +
        String(remaining).padStart(2, "0");

}


// ============================================================
// ANIMASI BUNGA JATUH
// ============================================================

const petals = $("petals");

function createPetal() {

    const petal = document.createElement("div");

    petal.classList.add("petal");

    const flowers = ["🌸", "🌷", "🌺", "💮"];

    petal.textContent =
        flowers[Math.floor(Math.random() * flowers.length)];

    petal.style.left =
        Math.random() * 100 + "vw";

    petal.style.fontSize =
        12 + Math.random() * 15 + "px";

    petal.style.animationDuration =
        5 + Math.random() * 6 + "s";

    petals.appendChild(petal);

    setTimeout(() => petal.remove(), 11000);

}


// Animasi lebih ringan agar tidak terlalu ramai.

const petalTimer =
    window.matchMedia("(prefers-reduced-motion: reduce)").matches
        ? null
        : setInterval(createPetal, 1100);


// ============================================================
// START WEBSITE
// ============================================================

(function init() {

    const hash = location.hash;

    if (hash.startsWith("#m=")) {

        try {

            const data = decodeData(hash.slice(3));

            if (
                !data ||
                typeof data.m !== "string" ||
                !data.m.trim()
            ) {
                throw new Error("Pesan kosong");
            }

            startReceiver(data);

        } catch (e) {

            alert(
                "Link pesan rusak atau tidak lengkap. Minta pengirim membuat link baru ya."
            );

            location.hash = "";

        }

    }

})();