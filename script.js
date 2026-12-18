const WEB3FORMS_ACCESS_KEY = "f30ebfda-da37-46f7-b529-97f5229aa348";
const WHATSAPP_NUMBER = "9707396519";

const askBox = document.querySelector(".ask-box");
const choiceButtons = document.getElementById("choice-buttons");
const replyMessage = document.getElementById("reply-message");
const music = document.getElementById("bg-music") || document.querySelector("audio");

let hasSubmitted = false;

function playMusicSafely() {
    if (!music) return Promise.resolve();
    return music.play().catch(() => { });
}

async function notifyWeb3Forms(choice) {
    if (!WEB3FORMS_ACCESS_KEY || WEB3FORMS_ACCESS_KEY === "YOUR_ACCESS_KEY_HERE") {
        return;
    }

    const formData = new FormData();
    formData.append("access_key", WEB3FORMS_ACCESS_KEY);
    formData.append("subject", `Love Portal Reply: ${choice}`);
    formData.append("from_name", "Love Portal");
    formData.append("reply", choice);
    formData.append(
        "message",
        `Choice: "${choice}" | Time: ${new Date().toLocaleString()} | Page: ${window.location.href}`
    );

    try {
        const response = await fetch("https://api.web3forms.com/submit", {
            method: "POST",
            body: formData
        });
        const data = await response.json();
        if (!response.ok) {
            console.error("Web3Forms error:", data.message);
        }
    } catch (err) {
        console.error("Web3Forms error:", err);
    }
}

function showYesScreen() {
    playMusicSafely();
    if (!askBox) return;

    askBox.innerHTML = `
    <h1 style="color: #00ff66; text-shadow: 0 0 10px rgba(0,255,102,0.6); font-size: 2rem;">Really 🎉</h1>
    <p style="font-size: 1.2rem; font-weight: 600;">If forever exists, I hope it's with you. 💍❤️</p>
    <p style="font-size: 1.2rem; font-weight: bold; margin-top: 25px; color: #fff;">
      So... are we officially celebrating this with a coffee date next week? ☕✨
    </p>
    <div style="margin-top: 25px; font-size: 1.1rem;">
      <a href="https://wa.me/${encodeURIComponent(WHATSAPP_NUMBER)}" target="_blank" rel="noopener noreferrer"
         style="color: #ff3366; text-decoration: none; font-weight: bold; text-shadow: 0 0 5px rgba(255,51,102,0.4);">
        <i class="fab fa-whatsapp" style="margin-right: 5px;"></i>(Let me know on WhatsApp!)
      </a>
    </div>
  `;
}

function showNoScreen() {
    if (choiceButtons) choiceButtons.style.display = "none";

    if (replyMessage) {
        replyMessage.style.display = "block";
        replyMessage.textContent = "All good, thanks for being honest. No weirdness or pressure at all.";
    } else if (askBox) {
        askBox.innerHTML = `
      <h1 style="font-size: 1.8rem; color: #ffd6e0;">All good</h1>
      <p style="font-size: 1.1rem; margin-top: 12px;">
        Thanks for being honest. No weirdness or pressure at all.
      </p>
    `;
    }
}

async function sendReply(choice) {
    if (hasSubmitted) return;
    hasSubmitted = true;

    const buttons = choiceButtons ? choiceButtons.querySelectorAll("button") : [];
    buttons.forEach((btn) => { btn.disabled = true; });

    const isYes = /^yes/i.test(choice.trim());

    // Send silent notification to Web3Forms without blocking the UI
    notifyWeb3Forms(choice);

    if (choiceButtons) choiceButtons.style.display = "none";

    if (isYes) {
        showYesScreen();
    } else {
        showNoScreen();
    }
}

window.sendReply = sendReply;

// Unlock audio on first user gesture outside the preloader button
function unlockAudioOnce() {
    if (!music) return;
    music.play().then(() => {
        document.removeEventListener("click", unlockAudioOnce);
        document.removeEventListener("touchstart", unlockAudioOnce);
        document.removeEventListener("keydown", unlockAudioOnce);
    }).catch(() => { });
}

document.addEventListener("click", unlockAudioOnce);
document.addEventListener("touchstart", unlockAudioOnce);
document.addEventListener("keydown", unlockAudioOnce);

// --- Preloader & Music Trigger ---
window.addEventListener("load", () => {
    const enterBtn = document.getElementById("enter-btn");
    const preloader = document.getElementById("preloader");

    if (enterBtn) {
        setTimeout(() => {
            enterBtn.style.display = "inline-block";
        }, 1000);

        enterBtn.addEventListener("click", (e) => {
            e.stopPropagation();
            if (preloader) preloader.classList.add("hidden");
            playMusicSafely();
        });
    } else if (preloader) {
        preloader.classList.add("hidden");
    }
});

// --- Floating Hearts Canvas ---
const canvas = document.getElementById("bg-hearts");
if (canvas) {
    const ctx = canvas.getContext("2d");
    let width = 0;
    let height = 0;

    function resize() {
        const dpr = Math.min(window.devicePixelRatio || 1, 2);
        width = window.innerWidth;
        height = window.innerHeight;
        canvas.width = Math.floor(width * dpr);
        canvas.height = Math.floor(height * dpr);
        ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
    }

    resize();
    window.addEventListener("resize", resize);

    const hearts = Array.from({ length: 28 }, () => ({
        x: Math.random() * width,
        y: Math.random() * height,
        size: 6 + Math.random() * 12,
        speedY: 0.4 + Math.random() * 1.1,
        drift: (Math.random() - 0.5) * 0.6,
        opacity: 0.25 + Math.random() * 0.5
    }));

    function drawHeart(x, y, size, opacity) {
        ctx.save();
        ctx.translate(x, y);
        ctx.fillStyle = `rgba(255, 105, 140, ${opacity})`;
        ctx.beginPath();
        ctx.moveTo(0, size / 4);
        ctx.bezierCurveTo(0, 0, -size / 2, 0, -size / 2, size / 4);
        ctx.bezierCurveTo(-size / 2, size / 2, 0, size * 0.8, 0, size);
        ctx.bezierCurveTo(0, size * 0.8, size / 2, size / 2, size / 2, size / 4);
        ctx.bezierCurveTo(size / 2, 0, 0, 0, 0, size / 4);
        ctx.fill();
        ctx.restore();
    }

    function animate() {
        ctx.clearRect(0, 0, width, height);
        for (const h of hearts) {
            h.y -= h.speedY;
            h.x += Math.sin(h.y * 0.02) * h.drift;
            if (h.y < -20) {
                h.y = height + 20;
                h.x = Math.random() * width;
            }
            drawHeart(h.x, h.y, h.size, h.opacity);
        }
        requestAnimationFrame(animate);
    }

    animate();
}