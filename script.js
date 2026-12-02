const $ = (selector, root = document) => root.querySelector(selector);
const $$ = (selector, root = document) => [...root.querySelectorAll(selector)];

document.addEventListener("DOMContentLoaded", () => {
  /* -----------------------------------------
     01. PASSWORD LOCK (2024)
  ----------------------------------------- */
  const PASSWORD = "2024";
  const intro = $("#intro");
  const introCard = $("#introCard");
  const app = $("#app");
  const pass = $("#password");
  const wrong = $("#wrong");
  const pinSlots = $$(".pin-slot");
  let isUnlocking = false;
  let wrongTimer = null;
  let autoCheckTimer = null;

  // Ambient stars on lock screen
  const stars = $("#introStars");
  if (stars) {
    for (let i = 0; i < 65; i++) {
      const s = document.createElement("span");
      s.className = "intro-star";
      s.style.left = `${Math.random() * 100}%`;
      s.style.top = `${Math.random() * 100}%`;
      const size = Math.random() * 2.4 + 0.8;
      s.style.width = `${size}px`;
      s.style.height = `${size}px`;
      s.style.setProperty("--duration", `${1.4 + Math.random() * 2.8}s`);
      s.style.animationDelay = `${Math.random() * 3}s`;
      stars.appendChild(s);
    }
  }

  // Soft falling petals
  const petalLayer = $("#petalLayer");
  if (petalLayer) {
    for (let i = 0; i < 14; i++) {
      const petal = document.createElement("span");
      petal.className = "floating-petal";
      petal.style.left = `${Math.random() * 100}%`;
      petal.style.setProperty("--dur", `${10 + Math.random() * 8}s`);
      petal.style.setProperty("--delay", `${Math.random() * 10}s`);
      petal.style.setProperty("--drift", `${(Math.random() - 0.5) * 140}px`);
      petalLayer.appendChild(petal);
    }
  }

  function syncPinDots() {
    const len = pass.value.length;
    pinSlots.forEach((slot, idx) => {
      slot.classList.toggle("filled", idx < len);
    });
  }

  function openSite() {
    if (isUnlocking) return;
    isUnlocking = true;
    intro.classList.add("exit");
    sparkleBurst(innerWidth / 2, innerHeight / 2, 42);

    setTimeout(() => {
      intro.classList.add("hidden");
      intro.setAttribute("aria-hidden", "true");
      app.classList.remove("hidden");
      window.scrollTo(0, 0);
      showWelcome();
    }, 780);
  }

  function clearWrongState(resetInput = false) {
    clearTimeout(wrongTimer);
    if (wrong.classList.contains("show")) {
      wrong.classList.remove("show");
      if (resetInput) {
        pass.value = "";
        syncPinDots();
      }
    }
  }

  function triggerWrongPin() {
    wrong.classList.add("show");
    introCard.classList.remove("shake");
    void introCard.offsetWidth;
    introCard.classList.add("shake");

    clearTimeout(wrongTimer);
    wrongTimer = setTimeout(() => {
      wrong.classList.remove("show");
      pass.value = "";
      syncPinDots();
    }, 850);
  }

  function checkPassword() {
    if (isUnlocking) return;
    clearTimeout(autoCheckTimer);
    if (pass.value === PASSWORD) {
      clearWrongState();
      openSite();
    } else {
      triggerWrongPin();
    }
  }

  function handlePinChange() {
    clearWrongState(false);
    pass.value = pass.value.replace(/\D/g, "").slice(0, 4);
    syncPinDots();
    clearTimeout(autoCheckTimer);

    if (pass.value.length === 4) {
      autoCheckTimer = setTimeout(checkPassword, 180);
    }
  }

  pass.addEventListener("input", handlePinChange);
  pass.addEventListener("keydown", (e) => {
    if (e.key === "Enter") checkPassword();
  });
  $("#enterBtn").addEventListener("click", checkPassword);

  // Mobile keypad support
  $$(".key-btn").forEach((btn) => {
    btn.addEventListener("click", () => {
      if (isUnlocking) return;
      clearWrongState(true);
      const key = btn.dataset.key;
      const action = btn.dataset.action;

      if (key !== undefined && pass.value.length < 4) {
        pass.value += key;
        handlePinChange();
      } else if (action === "back") {
        clearTimeout(autoCheckTimer);
        pass.value = pass.value.slice(0, -1);
        syncPinDots();
      } else if (action === "clear") {
        clearTimeout(autoCheckTimer);
        pass.value = "";
        syncPinDots();
      }
    });
  });

  // Allow typing digits directly on desktop even if input isn't focused
  document.addEventListener("keydown", (e) => {
    if (intro.classList.contains("hidden") || isUnlocking) return;
    if (document.activeElement === pass) return;

    if (/^\d$/.test(e.key)) {
      clearWrongState(true);
      if (pass.value.length < 4) {
        pass.value += e.key;
        handlePinChange();
      }
    } else if (e.key === "Backspace") {
      clearWrongState(true);
      clearTimeout(autoCheckTimer);
      pass.value = pass.value.slice(0, -1);
      syncPinDots();
    } else if (e.key === "Enter") {
      checkPassword();
    }
  });

  /* -----------------------------------------
     02. POST-UNLOCK ENVELOPE WELCOME
  ----------------------------------------- */
  const welcomeBloom = $("#welcomeBloom");
  const flowerField = $("#flowerField");
  const enterMemory = $("#enterMemory");

  if (flowerField) {
    const flowerSymbols = ["🌸", "🌷", "🌹", "💮", "🌺", "✿"];
    for (let i = 0; i < 32; i++) {
      const flower = document.createElement("span");
      flower.className = "bloom-flower";
      flower.textContent = flowerSymbols[Math.floor(Math.random() * flowerSymbols.length)];
      flower.style.left = `${Math.random() * 100}%`;
      flower.style.top = `${Math.random() * 105 - 5}%`;
      flower.style.fontSize = `${Math.random() * 20 + 14}px`;
      flower.style.setProperty("--delay", `${Math.random() * 1.4}s`);
      flower.style.setProperty("--drift", `${(Math.random() - 0.5) * 140}px`);
      flowerField.appendChild(flower);
    }
  }

  function showWelcome() {
    welcomeBloom.classList.add("show");
    welcomeBloom.setAttribute("aria-hidden", "false");
    document.body.classList.add("locked");
    setTimeout(() => sparkleBurst(innerWidth / 2, innerHeight / 2, 36), 300);
  }

  enterMemory.addEventListener("click", () => {
    welcomeBloom.classList.add("leave");
    welcomeBloom.setAttribute("aria-hidden", "true");
    document.body.classList.remove("locked");
    setTimeout(() => welcomeBloom.classList.add("hidden"), 850);
    startMusic();
    sparkleBurst(innerWidth / 2, innerHeight / 2, 55);
  });

  /* -----------------------------------------
     03. REVEAL ANIMATIONS & SCROLL PROGRESS
  ----------------------------------------- */
  const revealSelectors = [
    ".section-head",
    ".stationery-card",
    ".promise-card",
    ".polaroid",
    ".film-card",
    ".quest-shell",
    ".magic-button",
    ".button-finale",
    ".ending-inner"
  ];

  revealSelectors.forEach((selector) => {
    $$(selector).forEach((el, index) => {
      el.classList.add("motion-up");
      el.style.transitionDelay = `${Math.min(index * 40, 220)}ms`;
    });
  });

  const observer = new IntersectionObserver(
    (entries) => {
      entries.forEach((entry) => {
        if (entry.isIntersecting) {
          entry.target.classList.add("visible");
          observer.unobserve(entry.target);
        }
      });
    },
    { threshold: 0.08, rootMargin: "0px 0px -30px 0px" }
  );

  $$(".motion-up").forEach((el) => observer.observe(el));

  const scrollPercent = $("#scrollPercent");
  function updateScroll() {
    const max = document.documentElement.scrollHeight - innerHeight;
    const pct = max > 0 ? Math.round((scrollY / max) * 100) : 0;
    scrollPercent.textContent = `${String(pct).padStart(2, "0")}%`;
  }
  addEventListener("scroll", updateScroll, { passive: true });
  updateScroll();

  /* -----------------------------------------
     04. HERO PARALLAX & TOAST
  ----------------------------------------- */
  const heroFrame = $("#heroFrame");
  const hero = $(".hero");
  if (hero && heroFrame && innerWidth > 860) {
    hero.addEventListener("pointermove", (e) => {
      const rect = hero.getBoundingClientRect();
      const x = (e.clientX - rect.left) / rect.width - 0.5;
      const y = (e.clientY - rect.top) / rect.height - 0.5;
      heroFrame.style.transform = `translate(${x * 10}px, ${y * 10}px) rotate(${x * 2}deg)`;
    });
    hero.addEventListener("pointerleave", () => {
      heroFrame.style.transform = "none";
    });
  }

  const loveToast = $("#loveToast");
  const toastText = $("#toastText");
  let toastTimer = null;

  function showToast(text) {
    if (!loveToast || !toastText) return;
    toastText.textContent = text;
    loveToast.classList.add("show");
    clearTimeout(toastTimer);
    toastTimer = setTimeout(() => loveToast.classList.remove("show"), 3200);
  }

  const quickHugBtn = $("#quickHugBtn");
  if (quickHugBtn) {
    quickHugBtn.addEventListener("click", (e) => {
      const rect = quickHugBtn.getBoundingClientRect();
      sparkleBurst(rect.left + rect.width / 2, rect.top + rect.height / 2, 26);
      showToast("Soft forehead kiss delivered, Jaan 😇 — I'm really sorry ♡");
    });
  }

  /* -----------------------------------------
     05. BACKGROUND MUSIC + VIDEO HANDOFF
  ----------------------------------------- */
  const soundBtn = $("#soundBtn");
  const soundLabel = $(".sound-label", soundBtn);
  const audio = new Audio("music.mp3");
  audio.loop = true;
  audio.preload = "auto";
  let musicAvailable = true;

  function setMusicUI(state) {
    soundBtn.classList.toggle("playing", state === "playing");
    if (state === "playing") {
      soundLabel.textContent = "Playing";
    } else if (state === "paused-video") {
      soundLabel.textContent = "Paused";
    } else if (state === "missing") {
      soundLabel.textContent = "No Audio";
    } else {
      soundLabel.textContent = "Music";
    }
  }

  audio.addEventListener("error", () => {
    musicAvailable = false;
    setMusicUI("missing");
  });

  async function startMusic() {
    if (!musicAvailable) return false;
    try {
      await audio.play();
      setMusicUI("playing");
      return true;
    } catch {
      setMusicUI("idle");
      return false;
    }
  }

  soundBtn.addEventListener("click", async () => {
    if (!musicAvailable) {
      showToast("Add music.mp3 beside index.html to play background music ♫");
      return;
    }
    if (audio.paused) {
      await startMusic();
    } else {
      audio.pause();
      setMusicUI("idle");
    }
  });

  const memoryVideos = $$(".memory-video");
  const videoButtons = $$(".video-play");
  let musicWasPlayingBeforeVideo = false;

  function pauseMusicForVideo() {
    if (audio && !audio.paused) {
      musicWasPlayingBeforeVideo = true;
      audio.pause();
      setMusicUI("paused-video");
    }
  }

  async function resumeMusicAfterVideo() {
    if (musicWasPlayingBeforeVideo) {
      musicWasPlayingBeforeVideo = false;
      await startMusic();
    }
  }

  memoryVideos.forEach((video, index) => {
    const card = video.closest(".film-card");
    const playBtn = videoButtons[index];
    if (!playBtn) return;

    video.addEventListener("loadeddata", () => {
      card?.classList.remove("video-missing");
    });

    video.addEventListener("error", () => {
      card?.classList.add("video-missing");
      playBtn.innerHTML = "<span>▶</span>";
    });

    async function toggleVideo() {
      memoryVideos.forEach((other, otherIndex) => {
        if (other !== video) {
          other.pause();
          other.closest(".film-card")?.classList.remove("playing");
          if (videoButtons[otherIndex]) {
            videoButtons[otherIndex].innerHTML = "<span>▶</span>";
          }
        }
      });

      if (video.paused) {
        pauseMusicForVideo();
        try {
          await video.play();
        } catch {
          await resumeMusicAfterVideo();
          card?.classList.add("video-missing");
          playBtn.innerHTML = "<span>▶</span>";
        }
      } else {
        video.pause();
      }
    }

    playBtn.addEventListener("click", async (e) => {
      e.preventDefault();
      e.stopPropagation();
      await toggleVideo();
    });

    video.addEventListener("click", async (e) => {
      e.preventDefault();
      await toggleVideo();
    });

    video.addEventListener("play", () => {
      pauseMusicForVideo();
      card?.classList.add("playing");
      playBtn.innerHTML = "<span>Ⅱ</span>";
    });

    video.addEventListener("pause", () => {
      card?.classList.remove("playing");
      playBtn.innerHTML = "<span>▶</span>";
    });

    video.addEventListener("ended", async () => {
      card?.classList.remove("playing");
      playBtn.innerHTML = "<span>↻</span>";
      await resumeMusicAfterVideo();
      setTimeout(() => {
        playBtn.innerHTML = "<span>▶</span>";
      }, 700);
    });
  });

  /* -----------------------------------------
     06. PROMISE CARDS MODAL & LIGHTBOX
  ----------------------------------------- */
  const modal = $("#messageModal");
  const modalTitle = $("#modalTitle");
  const messageText = $("#messageText");

  $$(".promise-card").forEach((card) => {
    card.addEventListener("click", () => {
      modalTitle.textContent = card.dataset.title || "A Promise For You";
      messageText.textContent = card.dataset.message || "";
      modal.classList.add("open");
      document.body.classList.add("locked");
      sparkleBurst(innerWidth / 2, innerHeight / 2, 18);
    });
  });

  function closeModal() {
    modal.classList.remove("open");
    if (!lightbox.classList.contains("open")) {
      document.body.classList.remove("locked");
    }
  }

  $("#closeModal").addEventListener("click", closeModal);
  $("#modalOkay").addEventListener("click", closeModal);
  modal.addEventListener("click", (e) => {
    if (e.target === modal) closeModal();
  });

  const lightbox = $("#lightbox");
  const lbImg = $("#lightboxImage");
  const lbCaption = $("#lightboxCaption");

  $$(".polaroid").forEach((card) => {
    card.addEventListener("click", () => {
      const img = $("img", card);
      const caption = $("figcaption", card);
      lbImg.src = img.src;
      lbImg.alt = img.alt;
      lbCaption.textContent = caption.textContent;
      lightbox.classList.add("open");
      document.body.classList.add("locked");
    });
  });

  function closeLightbox() {
    lightbox.classList.remove("open");
    if (!modal.classList.contains("open")) {
      document.body.classList.remove("locked");
    }
  }

  $("#closeLightbox").addEventListener("click", closeLightbox);
  lightbox.addEventListener("click", (e) => {
    if (e.target === lightbox) closeLightbox();
  });

  /* -----------------------------------------
     07. INTERACTIVE PEACE TREATY
  ----------------------------------------- */
  const questContent = $("#questContent");
  const questStep = $("#questStep");
  const questHearts = $("#questHearts");
  const questMessage = $("#questMessage");
  const startQuest = $("#startQuest");

  let questRound = 0;
  let questChoices = [];

  const questRounds = [
    {
      title: "First… be honest, how mad are you right now?",
      subtitle: "You don't have to pretend. Tell me how your heart feels.",
      choices: [
        ["😤", "Still pretty upset", "Fair. I earned that. Let me keep making it right."],
        ["🥺", "Softening a little", "Thank you for even giving me a tiny opening, Jaan."],
        ["😇", "Melting already", "Still finish picking what I owe you, okay?"]
      ]
    },
    {
      title: "How should I make up for talking badly about myself?",
      subtitle: "Pick the rule you want me to follow starting right now.",
      choices: [
        ["🤍", "Never insult your choice", "Remembering that you chose me — and honoring that."],
        ["🎙️", "Send an honest voice note", "Telling you calmly instead of spiraling alone."],
        ["💋", "100 forehead kisses", "Delivered in spirit right now, and owed in person."]
      ]
    },
    {
      title: "And what do I owe my favorite girl next?",
      subtitle: "Consider this officially added to my tab.",
      choices: [
        ["🍫", "Your favorite treat", "Whatever snack or sweet makes you smile first."],
        ["🌙", "A long calm call", "Just listening to your voice until you're sleepy."],
        ["🫂", "One endless makeup hug", "The kind where neither of us lets go first."]
      ]
    }
  ];

  function renderQuestRound() {
    const round = questRounds[questRound];
    questStep.textContent = `STEP ${String(questRound + 1).padStart(2, "0")} / 03`;
    questHearts.textContent = "♥ ".repeat(questRound + 1) + "♡ ".repeat(2 - questRound);

    questContent.innerHTML = `
      <div class="quest-question">
        <span class="quest-number">0${questRound + 1}</span>
        <h3>${round.title}</h3>
        <p>${round.subtitle}</p>
      </div>
      <div class="quest-options">
        ${round.choices
          .map(
            (c, i) => `
          <button class="quest-option" type="button" data-index="${i}">
            <span class="option-icon">${c[0]}</span>
            <span class="option-copy">
              <strong>${c[1]}</strong>
              <small>${c[2]}</small>
            </span>
            <i>→</i>
          </button>
        `
          )
          .join("")}
      </div>
    `;

    $$(".quest-option", questContent).forEach((btn) => {
      btn.addEventListener("click", () => {
        const choice = round.choices[Number(btn.dataset.index)];
        questChoices.push(choice);
        btn.classList.add("chosen");

        const rect = btn.getBoundingClientRect();
        sparkleBurst(rect.left + rect.width / 2, rect.top + rect.height / 2, 16);

        setTimeout(() => {
          if (questRound < questRounds.length - 1) {
            questRound++;
            renderQuestRound();
          } else {
            renderQuestResult();
          }
        }, 380);
      });
    });
  }

  function renderQuestResult() {
    questStep.textContent = "PEACE TREATY SIGNED · ♡";
    questHearts.textContent = "♥ ♥ ♥";
    questMessage.textContent = "deal locked in — sorry again, my love";

    const [one, two, three] = questChoices;
    questContent.innerHTML = `
      <div class="quest-result">
        <div class="result-sun">✦</div>
        <p class="result-kicker">JAAN'S PEACE TREATY</p>
        <h3>Signed with <em>all my love.</em></h3>
        <div class="result-route">
          <div><span>${one[0]}</span><strong>${one[1]}</strong></div>
          <b>→</b>
          <div><span>${two[0]}</span><strong>${two[1]}</strong></div>
          <b>→</b>
          <div><span>${three[0]}</span><strong>${three[1]}</strong></div>
        </div>
        <p class="result-note">
          Thank you for loving me enough to call me out when I'm unfair to myself.<br>
          I respect your choice, I cherish your heart, and I'm so sorry, Jaan.
        </p>
        <button class="btn-primary" id="questAgain" type="button"><span>Choose Again</span><i>♡</i></button>
      </div>
    `;

    sparkleBurst(innerWidth / 2, innerHeight / 2, 55);
    $("#questAgain").addEventListener("click", () => {
      questRound = 0;
      questChoices = [];
      renderQuestRound();
    });
  }

  startQuest.addEventListener("click", () => {
    questRound = 0;
    questChoices = [];
    renderQuestRound();
  });

  /* -----------------------------------------
     08. SIX COMFORT BUTTONS
  ----------------------------------------- */
  const buttonFinale = $("#buttonFinale");
  const buttonFinaleTitle = $("#buttonFinaleTitle");
  const buttonFinaleText = $("#buttonFinaleText");

  const buttonMessages = {
    sorryButton: {
      title: "I'm truly sorry,",
      accent: "Jaan.",
      text: "Not a rushed sorry — a real one. I hate that I upset you by speaking badly about myself. You deserved patience and kindness, not my negativity."
    },
    choiceButton: {
      title: "Your choice",
      accent: "matters to me.",
      text: "You chose me out of everyone, and that is something I should wear with pride — not tear down. Calling myself bad was unfair to the heart that chose me."
    },
    kissButton: {
      title: "One forehead kiss,",
      accent: "delivered.",
      text: "Close your eyes for two seconds and let me kiss your forehead softly. Everything in me just wants to see you feeling calm and loved again. 😇"
    },
    hugButton: {
      title: "Come here,",
      accent: "makeup hug.",
      text: "The kind of hug where I hold you close until your shoulders drop and every ounce of frustration melts away. You're safe with me, always."
    },
    complimentButton: {
      title: "Why I adore",
      accent: "your heart.",
      text: "You care enough to get angry when I hurt myself with my own words. Having someone who loves me that fiercely is the biggest blessing of my life."
    },
    secretButton: {
      title: "One quiet promise",
      accent: "for always.",
      text: "Next time my mind gets loud, I won't put myself down. I'll remember I'm yours, hold onto your hand, and protect the love we're building."
    }
  };

  function showButtonMessage(button) {
    const item = buttonMessages[button.id];
    if (!item || !buttonFinale) return;

    button.classList.add("button-hit");
    setTimeout(() => button.classList.remove("button-hit"), 450);

    const rect = button.getBoundingClientRect();
    sparkleBurst(rect.left + rect.width / 2, rect.top + rect.height / 2, 26);

    buttonFinaleTitle.innerHTML = `${item.title}<br><em>${item.accent}</em>`;
    buttonFinaleText.textContent = item.text;

    buttonFinale.classList.remove("reveal-message");
    void buttonFinale.offsetWidth;
    buttonFinale.classList.add("reveal-message");

    requestAnimationFrame(() => {
      buttonFinale.scrollIntoView({ behavior: "smooth", block: "center" });
    });
  }

  ["sorryButton", "choiceButton", "kissButton", "hugButton", "complimentButton", "secretButton"].forEach((id) => {
    const btn = $("#" + id);
    if (btn) btn.addEventListener("click", () => showButtonMessage(btn));
  });

  /* -----------------------------------------
     09. FINAL FORGIVENESS PROMPT
  ----------------------------------------- */
  const forgiveBtn = $("#forgiveBtn");
  const stillMadBtn = $("#stillMadBtn");
  const endingSmall = $("#endingSmall");
  const endingTitle = $("#endingTitle");
  const endingCopy = $("#endingCopy");
  const endingActions = $("#endingActions");
  let madClicks = 0;

  if (forgiveBtn) {
    forgiveBtn.addEventListener("click", (e) => {
      sparkleBurst(e.clientX || innerWidth / 2, e.clientY || innerHeight / 2, 90);
      endingSmall.textContent = "You have the softest heart in the world…";
      endingTitle.innerHTML = "Thank you,<br><em>my Jaan 😇</em>";
      endingCopy.textContent =
        "I won't ever forget how much you care, and I'll never talk down on the person you chose again. I love you endlessly.";
      endingActions.innerHTML = `<div class="forgiven-badge">♡ Officially Forgiven · Always Yours, Kalyan</div>`;
      showToast("Thank you for forgiving me, Jaan 😇 ♡");
    });
  }

  if (stillMadBtn) {
    stillMadBtn.addEventListener("click", (e) => {
      madClicks++;
      sparkleBurst(e.clientX || innerWidth / 2, e.clientY || innerHeight / 2, 20);

      if (madClicks === 1) {
        endingSmall.textContent = "I completely understand, Jaan…";
        endingCopy.textContent =
          "I know I messed up by hurting you and talking badly about myself. Take your time — I'm right here with 100 extra sorrys and hugs.";
        $("span", stillMadBtn).textContent = "Need a few more sorrys 🥺";
      } else if (madClicks === 2) {
        endingSmall.textContent = "Still waiting patiently for your smile…";
        endingCopy.textContent =
          "You're right to hold me to my word. I promise to prove it with my actions: no more putting down the boy you chose.";
        $("span", stillMadBtn).textContent = "Okay… maybe softening a bit";
      } else {
        endingSmall.textContent = "Even grumpy, you're still my favorite girl ♡";
        endingCopy.textContent =
          "Whenever you're ready to talk, text me or call me. My arms are wide open for you, Jaan.";
        stillMadBtn.classList.add("hidden");
      }
    });
  }

  /* -----------------------------------------
     10. SPARKLE / HEART BURST & KEYBOARD
  ----------------------------------------- */
  function sparkleBurst(x, y, count) {
    const symbols = ["♡", "♥", "✦", "🌸", "✧"];
    const colors = ["#e8c3b3", "#f38ba0", "#b84a67", "#ffdce2"];

    for (let i = 0; i < count; i++) {
      const el = document.createElement("span");
      el.textContent = symbols[Math.floor(Math.random() * symbols.length)];
      el.style.position = "fixed";
      el.style.left = `${x}px`;
      el.style.top = `${y}px`;
      el.style.zIndex = "7500";
      el.style.pointerEvents = "none";
      el.style.color = colors[Math.floor(Math.random() * colors.length)];
      el.style.fontSize = `${Math.random() * 16 + 10}px`;
      el.style.transition = "transform 1.4s cubic-bezier(.16,1,.3,1), opacity 1.4s ease";
      el.style.transform = "translate(-50%, -50%) scale(0.5)";
      document.body.appendChild(el);

      const dx = (Math.random() - 0.5) * 320;
      const dy = -(Math.random() * 220 + 70);
      const rot = (Math.random() - 0.5) * 480;

      requestAnimationFrame(() => {
        el.style.transform = `translate(calc(-50% + ${dx}px), calc(-50% + ${dy}px)) rotate(${rot}deg) scale(1.25)`;
        el.style.opacity = "0";
      });

      setTimeout(() => el.remove(), 1450);
    }
  }

  // Subtle click hearts across main site
  document.addEventListener("click", (e) => {
    if (e.target.closest("button") || e.target.closest("a")) return;
    if (document.body.classList.contains("locked")) return;
    sparkleBurst(e.clientX, e.clientY, 5);
  });

  document.addEventListener("keydown", (e) => {
    if (e.key === "Escape") {
      closeModal();
      closeLightbox();
    }
  });
});
