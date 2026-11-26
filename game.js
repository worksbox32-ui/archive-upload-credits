(() => {
  "use strict";

  const QUESTIONS_PER_REALM = 5;
  const MAX_HEARTS = 3;
  const STORE_KEY = "english-quest-v1";

  // ---------- Content ----------
  const REALMS = [
    {
      id: "vocab", icon: "🌲", name: "Vocabulary Woods", blurb: "Match words to their meanings.",
      kind: "Choose the meaning",
      pool: [
        { type: "choice", prompt: "What does “enormous” mean?", options: ["very big", "very old", "very quiet", "very fast"], answer: "very big" },
        { type: "choice", prompt: "What does “reluctant” mean?", options: ["unwilling", "excited", "careful", "angry"], answer: "unwilling" },
        { type: "choice", prompt: "What does “fragile” mean?", options: ["easily broken", "very heavy", "brightly coloured", "full of holes"], answer: "easily broken" },
        { type: "choice", prompt: "What does “ancient” mean?", options: ["very old", "very new", "very small", "very loud"], answer: "very old" },
        { type: "choice", prompt: "What does “generous” mean?", options: ["happy to give", "easy to scare", "hard to find", "quick to forget"], answer: "happy to give" },
        { type: "choice", prompt: "Which word means “to look at something carefully”?", options: ["examine", "ignore", "borrow", "whisper"], answer: "examine" },
        { type: "choice", prompt: "Which word is the opposite of “brave”?", options: ["cowardly", "strong", "honest", "clever"], answer: "cowardly" },
      ],
    },
    {
      id: "grammar", icon: "🕯️", name: "Grammar Grotto", blurb: "Fill the gap with the right form.",
      kind: "Complete the sentence",
      pool: [
        { type: "blank", sentence: "She ___ to school every day.", options: ["go", "goes", "going", "gone"], answer: "goes" },
        { type: "blank", sentence: "Yesterday we ___ a film at home.", options: ["watch", "watches", "watched", "watching"], answer: "watched" },
        { type: "blank", sentence: "There aren’t ___ apples left.", options: ["some", "any", "much", "a"], answer: "any" },
        { type: "blank", sentence: "This is the ___ book I have ever read.", options: ["good", "better", "best", "most good"], answer: "best" },
        { type: "blank", sentence: "I have lived here ___ 2019.", options: ["for", "since", "from", "during"], answer: "since" },
        { type: "blank", sentence: "If it rains, we ___ stay inside.", options: ["will", "would", "are", "did"], answer: "will" },
        { type: "blank", sentence: "He is good ___ playing the piano.", options: ["in", "on", "at", "for"], answer: "at" },
      ],
    },
    {
      id: "spelling", icon: "🗼", name: "Spelling Spire", blurb: "Unscramble the letters.",
      kind: "Unscramble the word",
      pool: [
        { type: "scramble", hint: "A place where you borrow books.", answer: "library" },
        { type: "scramble", hint: "The day after today.", answer: "tomorrow" },
        { type: "scramble", hint: "A person who lives next to you.", answer: "neighbour" },
        { type: "scramble", hint: "Not the same; unlike.", answer: "different" },
        { type: "scramble", hint: "Lovely; pleasing to look at.", answer: "beautiful" },
        { type: "scramble", hint: "A building where you learn.", answer: "school" },
        { type: "scramble", hint: "The meal you eat in the morning.", answer: "breakfast" },
      ],
    },
    {
      id: "listening", icon: "🌊", name: "Listening Lake", blurb: "Hear a word, then type it.",
      kind: "Listen and type",
      pool: [
        { type: "listen", answer: "weather", hint: "Sunny, rainy or windy." },
        { type: "listen", answer: "kitchen", hint: "The room where you cook." },
        { type: "listen", answer: "favourite", hint: "The one you like most.", alt: ["favorite"] },
        { type: "listen", answer: "journey", hint: "A trip from one place to another." },
        { type: "listen", answer: "quiet", hint: "Making very little noise." },
        { type: "listen", answer: "through", hint: "In one side and out the other." },
        { type: "listen", answer: "island", hint: "Land with water all around it." },
      ],
    },
    {
      id: "phrases", icon: "⛰️", name: "Phrase Peak", blurb: "Master idioms and phrasal verbs.",
      kind: "Everyday expressions",
      pool: [
        { type: "choice", prompt: "“It’s raining cats and dogs” means…", options: ["it’s raining heavily", "animals are outside", "the weather is strange", "it will stop soon"], answer: "it’s raining heavily" },
        { type: "choice", prompt: "“Break the ice” means…", options: ["start a friendly conversation", "go skating", "make a mistake", "feel very cold"], answer: "start a friendly conversation" },
        { type: "blank", sentence: "Please ___ off your shoes at the door.", options: ["take", "put", "give", "make"], answer: "take" },
        { type: "blank", sentence: "Can you look ___ my cat while I’m away?", options: ["after", "up", "into", "over"], answer: "after" },
        { type: "choice", prompt: "“A piece of cake” describes something…", options: ["very easy", "very sweet", "very small", "very expensive"], answer: "very easy" },
        { type: "blank", sentence: "I need to ___ up early tomorrow.", options: ["get", "take", "turn", "look"], answer: "get" },
        { type: "choice", prompt: "“Under the weather” means…", options: ["feeling ill", "outside in the rain", "very happy", "late for work"], answer: "feeling ill" },
      ],
    },
  ];

  // ---------- State ----------
  const load = () => {
    try { return JSON.parse(localStorage.getItem(STORE_KEY)) || {}; } catch { return {}; }
  };
  let save = load();
  save.xp = save.xp || 0;
  save.stars = save.stars || {};
  const persist = () => { try { localStorage.setItem(STORE_KEY, JSON.stringify(save)); } catch { /* storage unavailable */ } };

  let run = null; // { realm, questions, index, hearts, correct }

  // ---------- Helpers ----------
  const $ = (id) => document.getElementById(id);
  const el = (tag, attrs = {}, ...children) => {
    const node = document.createElement(tag);
    for (const [k, v] of Object.entries(attrs)) {
      if (k === "class") node.className = v;
      else if (k.startsWith("on")) node.addEventListener(k.slice(2), v);
      else if (v === true) node.setAttribute(k, "");
      else if (v !== false && v != null) node.setAttribute(k, v);
    }
    for (const c of children) node.append(c);
    return node;
  };
  const shuffle = (arr) => {
    const a = arr.slice();
    for (let i = a.length - 1; i > 0; i--) {
      const j = Math.floor(Math.random() * (i + 1));
      [a[i], a[j]] = [a[j], a[i]];
    }
    return a;
  };
  const starsHtml = (n, total = 3) => "★".repeat(n) + `<span class="off">${"★".repeat(total - n)}</span>`;
  const totalStars = () => Object.values(save.stars).reduce((a, b) => a + b, 0);
  const isUnlocked = (i) => i === 0 || (save.stars[REALMS[i - 1].id] || 0) > 0;
  const canSpeak = "speechSynthesis" in window;

  const show = (name) => {
    document.querySelectorAll(".screen").forEach((s) => s.classList.toggle("active", s.id === `screen-${name}`));
    window.scrollTo({ top: 0 });
  };

  // ---------- Map ----------
  function renderStats() {
    $("xp").textContent = save.xp;
    $("stars").textContent = totalStars();
  }

  function renderMap() {
    renderStats();
    const list = $("realms");
    list.replaceChildren();
    REALMS.forEach((r, i) => {
      const unlocked = isUnlocked(i);
      const earned = save.stars[r.id] || 0;
      const stars = el("span", { class: "realm-stars", "aria-label": `${earned} of 3 stars` });
      stars.innerHTML = unlocked ? starsHtml(earned) : "🔒";
      const btn = el("button", {
        class: "realm", disabled: !unlocked,
        "aria-label": `${r.name}${unlocked ? "" : " (locked)"}`,
        onclick: () => startRealm(i),
      },
        el("span", { class: "realm-icon", "aria-hidden": "true" }, r.icon),
        el("span", {}, el("h3", {}, `${i + 1}. ${r.name}`), el("p", {}, unlocked ? r.blurb : `Earn a star in ${REALMS[i - 1].name} to unlock.`)),
        stars,
      );
      list.append(el("li", {}, btn));
    });
    show("map");
  }

  // ---------- Play ----------
  function startRealm(i) {
    const realm = REALMS[i];
    run = {
      realmIndex: i, realm,
      questions: shuffle(realm.pool).slice(0, QUESTIONS_PER_REALM),
      index: 0, hearts: MAX_HEARTS, correct: 0,
    };
    show("play");
    renderQuestion();
  }

  function renderHud() {
    $("hearts").innerHTML = "♥".repeat(run.hearts) + `<span class="lost">${"♥".repeat(MAX_HEARTS - run.hearts)}</span>`;
    $("hearts").setAttribute("aria-label", `${run.hearts} hearts remaining`);
    $("progress-bar").style.width = `${(run.index / QUESTIONS_PER_REALM) * 100}%`;
    $("progress").setAttribute("aria-valuenow", run.index);
  }

  function renderQuestion() {
    renderHud();
    const q = run.questions[run.index];
    const body = $("q-body");
    body.replaceChildren();
    $("feedback").className = "feedback";
    $("feedback").textContent = "";
    $("btn-next").hidden = true;
    $("q-kind").textContent = `${run.realm.name} · ${run.realm.kind} · ${run.index + 1}/${QUESTIONS_PER_REALM}`;

    if (q.type === "choice") {
      $("q-prompt").textContent = q.prompt;
      body.append(optionButtons(q));
    } else if (q.type === "blank") {
      $("q-prompt").textContent = "Pick the word that fits the gap.";
      const [before, after] = q.sentence.split("___");
      const s = el("p", { class: "sentence" }, before, el("span", { class: "blank", id: "blank" }, " "), after);
      body.append(s, optionButtons(q));
    } else if (q.type === "scramble") {
      $("q-prompt").textContent = q.hint;
      renderScramble(q, body);
    } else if (q.type === "listen") {
      renderListen(q, body);
    }
    const first = body.querySelector("button, input");
    if (first) first.focus({ preventScroll: true });
  }

  function optionButtons(q) {
    const wrap = el("div", { class: "options" });
    shuffle(q.options).forEach((opt) => {
      wrap.append(el("button", {
        class: "opt", onclick: (e) => {
          const ok = opt === q.answer;
          wrap.querySelectorAll(".opt").forEach((b) => {
            b.disabled = true;
            if (b.textContent === q.answer) b.classList.add("correct");
          });
          if (!ok) e.currentTarget.classList.add("wrong");
          const blank = document.getElementById("blank");
          if (blank) blank.textContent = q.answer;
          answer(ok, q.answer);
        },
      }, opt));
    });
    return wrap;
  }

  function renderScramble(q, body) {
    let letters = shuffle(q.answer.split(""));
    if (letters.join("") === q.answer) letters = letters.reverse();
    const picked = []; // indices into letters
    const line = el("div", { class: "answer-line", "aria-label": "Your answer" });
    const pool = el("div", { class: "tiles" });
    const tiles = letters.map((ch, i) => el("button", {
      class: "tile", "aria-label": `Letter ${ch}`,
      onclick: () => { picked.push(i); tiles[i].classList.add("used"); tiles[i].disabled = true; draw(); },
    }, ch));
    pool.append(...tiles);

    const undo = el("button", { class: "ghost", onclick: () => {
      const i = picked.pop();
      if (i == null) return;
      tiles[i].classList.remove("used"); tiles[i].disabled = false; draw();
    } }, "Undo");
    const check = el("button", { class: "primary", disabled: true, onclick: () => {
      const guess = picked.map((i) => letters[i]).join("");
      [...tiles, undo, check].forEach((b) => (b.disabled = true));
      answer(guess === q.answer, q.answer);
    } }, "Check");

    function draw() {
      line.replaceChildren(...picked.map((i) => el("span", { class: "tile", "aria-hidden": "true", style: "display:inline-grid;place-items:center" }, letters[i])));
      check.disabled = picked.length !== letters.length;
    }
    body.append(line, pool, el("div", { class: "row" }, undo, check));
  }

  function speak(word) {
    if (!canSpeak) return;
    speechSynthesis.cancel();
    const u = new SpeechSynthesisUtterance(word);
    u.lang = "en-GB";
    u.rate = 0.85;
    speechSynthesis.speak(u);
  }

  function renderListen(q, body) {
    if (canSpeak) {
      $("q-prompt").textContent = "Listen, then type the word you hear.";
      body.append(el("button", { class: "ghost speak", onclick: () => speak(q.answer) }, "🔊 Play word"));
      body.append(el("p", { class: "sentence" }, `Clue: ${q.hint}`));
      setTimeout(() => speak(q.answer), 350);
    } else {
      // No speech support: fall back to clue-only typing.
      $("q-prompt").textContent = "Type the word that matches the clue.";
      body.append(el("p", { class: "sentence" }, `Clue: ${q.hint} (${q.answer.length} letters)`));
    }
    const input = el("input", { class: "text-input", type: "text", autocomplete: "off", autocapitalize: "off", spellcheck: "false", "aria-label": "Type the word" });
    const check = el("button", { class: "primary", type: "submit" }, "Check");
    const form = el("form", { class: "row", onsubmit: (e) => {
      e.preventDefault();
      const guess = input.value.trim().toLowerCase();
      if (!guess) return;
      input.disabled = true; check.disabled = true;
      const ok = guess === q.answer || (q.alt || []).includes(guess);
      answer(ok, q.answer);
    } }, input, check);
    body.append(form);
  }

  function answer(ok, correctText) {
    const fb = $("feedback");
    if (ok) {
      run.correct++;
      save.xp += 10;
      fb.className = "feedback good";
      fb.textContent = ["Brilliant!", "Well done!", "Spot on!", "Excellent!"][Math.floor(Math.random() * 4)] + " +10 XP";
    } else {
      run.hearts--;
      fb.className = "feedback bad";
      fb.textContent = "Not quite.";
      fb.append(el("small", {}, `The answer is “${correctText}”.`));
    }
    persist();
    renderStats();
    renderHud();
    const next = $("btn-next");
    next.hidden = false;
    next.textContent = run.hearts === 0 || run.index === QUESTIONS_PER_REALM - 1 ? "See results →" : "Continue →";
    next.focus({ preventScroll: true });
  }

  $("btn-next").addEventListener("click", () => {
    if (run.hearts === 0 || run.index === QUESTIONS_PER_REALM - 1) return finishRealm();
    run.index++;
    renderQuestion();
  });

  function finishRealm() {
    const earned = run.hearts; // 3 hearts left = 3 stars; 0 = failed
    const prev = save.stars[run.realm.id] || 0;
    if (earned > prev) save.stars[run.realm.id] = earned;
    persist();
    renderStats();

    $("result-stars").innerHTML = starsHtml(earned);
    const next = REALMS[run.realmIndex + 1];
    if (earned === 0) {
      $("result-title").textContent = "Out of hearts!";
      $("result-text").textContent = `You answered ${run.correct} correctly. Rest a moment and try ${run.realm.name} again.`;
    } else if (!next) {
      $("result-title").textContent = totalStars() === 15 ? "Lexicon is fully restored!" : "You reached the summit!";
      $("result-text").textContent = `You cleared every realm. ${totalStars()} of 15 stars collected — can you get them all?`;
    } else {
      $("result-title").textContent = `${run.realm.name} cleared!`;
      $("result-text").textContent = `${run.correct}/${QUESTIONS_PER_REALM} correct. ${next.name} is now open.`;
    }
    show("result");
    $("screen-result").querySelector(".primary").focus({ preventScroll: true });
  }

  // ---------- Global actions ----------
  document.addEventListener("click", (e) => {
    const t = e.target.closest("[data-action]");
    if (!t) return;
    const action = t.dataset.action;
    if (action === "home") { e.preventDefault(); if (canSpeak) speechSynthesis.cancel(); renderMap(); }
    else if (action === "retry" && run) startRealm(run.realmIndex);
    else if (action === "reset" && confirm("Reset all progress?")) {
      save = { xp: 0, stars: {} }; persist(); renderMap();
    }
  });

  renderMap();
})();
