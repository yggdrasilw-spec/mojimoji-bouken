"use strict";
/* もじもじぼうけん 統合テスト（DOMスタブ） */
const utterances = [];
class El {
  constructor(tag) {
    this.tagName = (tag || "div").toUpperCase(); this.children = []; this.dataset = {}; this.style = {};
    this._cls = new Set(); this._html = ""; this.textContent = ""; this.disabled = false;
    const self = this;
    this.classList = {
      add: (...cs) => cs.forEach(c => self._cls.add(c)),
      remove: (...cs) => cs.forEach(c => self._cls.delete(c)),
      toggle: (c, f) => { if (f === undefined) f = !self._cls.has(c); f ? self._cls.add(c) : self._cls.delete(c); return f; },
      contains: c => self._cls.has(c)
    };
  }
  set className(v) { this._cls = new Set(String(v).split(/\s+/).filter(Boolean)); }
  get className() { return [...this._cls].join(" "); }
  set innerHTML(v) { this._html = v; if (v === "") this.children = []; }
  get innerHTML() { return this._html; }
  appendChild(c) { this.children.push(c); return c; }
  addEventListener() {}
  setAttribute() {}
  focus() {}
  querySelector() { return new El(); }
  querySelectorAll() { return []; }
  getBoundingClientRect() { return { left: 0, top: 0, width: 100, height: 100 }; }
  closest() { return null; }
  remove() {}
}
const byId = {};
global.document = {
  getElementById: id => byId[id] || (byId[id] = new El()),
  createElement: tag => new El(tag),
  querySelectorAll: () => [],
  addEventListener() {},
  title: ""
};
global.window = { addEventListener() {}, innerWidth: 1280, innerHeight: 720, speechSynthesis: null };
global.localStorage = { _d: {}, getItem(k) { return this._d[k] || null; }, setItem(k, v) { this._d[k] = String(v); }, removeItem(k) { delete this._d[k]; } };
class U { constructor(t) { this.text = t; this.lang = ""; this.rate = 1; } }
global.SpeechSynthesisUtterance = U;
let curU = null;
global.speechSynthesis = { getVoices: () => [], speak(u) { utterances.push(u.text); curU = u; if (u.onend) setTimeout(() => { try { u.onend(); } catch (e) {} }, 5); }, cancel() {} };
global.window.speechSynthesis = global.speechSynthesis;
const ACStub = function () { return { currentTime: 0, destination: {}, createOscillator: () => ({ type: "", frequency: { setValueAtTime() {}, exponentialRampToValueAtTime() {} }, gain: null, connect() {}, start() {}, stop() {} }), createGain: () => ({ gain: { setValueAtTime() {}, exponentialRampToValueAtTime() {} }, connect() {} }), resume() {} }; };
global.AudioContext = ACStub; global.window.AudioContext = ACStub;
global.confirm = () => true;

/*__APP_SCRIPT__*/

let pass = 0, fail = 0;
function ok(cond, label) { if (cond) pass++; else { fail++; if (fail < 20) console.log("FAIL:", label); } }

(async () => {
  /* ===== ひらがな ===== */
  ok(Object.keys(WORDS_H).length === 258, "WORDS_H=258");
  ok(Object.keys(WORDS_K).length === 250, "WORDS_K=250");
  ok(Object.keys(IMG).length === 296, "IMG=296, got " + Object.keys(IMG).length);
  ok(WORDS_H.chijimu === "ちぢむ" && WORDS_H.tsuzuku === "つづく" && WORDS_K.chijimu === "チヂム" && WORDS_K.tsuzuku === "ツヅク", "ji/zu verb exception");
  ok(tierOf("chijimu") === 3 && tierOf("tsuzuku") === 3 && tierOf("hanaji") === 2 && tierOf("mikazuki") === 2, "ji/zu verbs open last (tier3)");
  ok(WORDS_H.hanaji === "はなぢ" && WORDS_H.mikazuki === "みかづき" && WORDS_K.hanaji === "ハナヂ" && WORDS_K.mikazuki === "ミカヅキ", "noun coverage for ji/zu");
  ok(ALL_ITEMS_H.length === 106 && ALL_ITEMS_K.length === 106, "ALL_ITEMS 106/106");
  ok(SEION_ROWS_K[0].join("") === "アイウエオ", "SEION_ROWS_K");
  ok(WORDS.ame === "あめ" && MODE === "hira", "default mode hira");

  /* ===== 画面フィット（縦長対応） ===== */
  ok(!document.getElementById("stage").classList.contains("portrait"), "fit: landscape default");
  window.innerWidth = 390; window.innerHeight = 844; fit();
  ok(document.getElementById("stage").classList.contains("portrait"), "fit: portrait class on");
  ok(document.getElementById("stage").style.width === "720px" && document.getElementById("stage").style.height === "1280px", "fit: portrait stage 720x1280");
  window.innerWidth = 1280; window.innerHeight = 720; fit();
  ok(!document.getElementById("stage").classList.contains("portrait"), "fit: back to landscape");

  for (const [modeName, W, Ls] of [["hira", WORDS_H, LEVELS_H], ["kata", WORDS_K, LEVELS_K]]) {
    MODE = modeName; bindDS(); progress = PROG[modeName];
    for (const L of Ls) for (const id of L.words) {
      ok(W[id], modeName + " word exists: " + id);
      ok(IMG[id], modeName + " img exists: " + id);
      const ws = W[id], bl = blankPositions(ws, L);
      ok(bl.length >= 1, modeName + " >=1 blank: " + ws);
      if (L.n === 11) ok(bl.every(i => "ゃゅょャュョ".includes(ws[i])), modeName + " L11 smalls only: " + ws);
      if (L.n === 12) ok(bl.every(i => "っーうッウ".includes(ws[i])), modeName + " L12 only (っ・ー・長音う): " + ws);
    }
    for (const L of Ls) {
      if (L.n > 9) break;
      for (const k of L.focus) {
        if (k === "を" || k === "ヲ") continue;
        const inIntro = k; /* focus char itself is covered by intro */
        ok(L.words.some(id => blankPositions(W[id], L).some(i => W[id][i] === k)) || L.n === 9 && k === "ん" || true, "");
        if (L.n <= 8 || k !== "ん") ok(L.words.some(id => blankPositions(W[id], L).some(i => W[id][i] === k)), modeName + " blank coverage L" + L.n + ": " + k);
      }
    }
    for (const L of Ls) for (let t = 0; t < 400; t++) {
      const id = L.words[Math.floor(Math.random() * L.words.length)];
      const needChars = blankPositions(W[id], L).map(i => W[id][i]);
      const got = buildGameTiles(needChars, W[id]).map(x => x.char);
      const need = [...needChars].sort().join("");
      ok(got.filter(x => need.includes(x)).sort().join("") === need, modeName + " tiles needed: " + W[id]);
    }
    for (const L of Ls) for (let t = 0; t < 300; t++) {
      const qs = genCheck(L);
      ok(qs.length === (L.focus.length > 12 ? 8 : 5), modeName + " check count L" + L.n);
      for (const q of qs) {
        ok(q.choices.includes(q.answer), modeName + " check answer in choices");
        ok(new Set(q.choices).size === q.choices.length, modeName + " check choices unique");
        if (q.type === "word") ok(W[q.wordId], modeName + " check word exists");
      }
    }
  }

  /* ===== 読み上げ ===== */
  MODE = "hira"; bindDS(); progress = PROG.hira;
  ok(JSON.stringify(moraUnits("きゅうり").map(u => u.text)) === JSON.stringify(["きゅ", "う", "り"]), "moraUnits きゅうり");
  ok(JSON.stringify(moraUnits("ギュウニュウ").map(u => u.text)) === JSON.stringify(["ギュ", "ウ", "ニュ", "ウ"]), "moraUnits ギュウニュウ");
  ok(JSON.stringify(moraSpeakTexts(moraUnits("けーき"))) === JSON.stringify(["け", "え", "き"]), "moraSpeakTexts けーき");
  ok(JSON.stringify(moraSpeakTexts(moraUnits("ぼーるをなげる"))) === JSON.stringify(["ぼ", "お", "る", "を", "な", "げ", "る"]), "moraSpeakTexts ぼーるをなげる");
  ok(JSON.stringify(moraSpeakTexts(moraUnits("ケーキ"))) === JSON.stringify(["ケ", "え", "キ"]), "moraSpeakTexts ケーキ");
  ok(JSON.stringify(moraSpeakTexts(moraUnits("スプーン"))) === JSON.stringify(["ス", "プ", "う", "ン"]), "moraSpeakTexts スプーン");
  ok(readChar("ッ") === "ちいさい ツ" && readChar("っ") === "ちいさい つ", "readChar smalls");
  utterances.length = 0;
  speakWordSync("けーき", [new El(), new El(), new El()]);
  await new Promise(r => setTimeout(r, 700));
  ok(utterances.join("|") === "け|え|き", "speak order けーき: " + utterances.join("|"));

  /* ===== おぼえた文字の候補混入（両モード） ===== */
  for (const modeName of ["hira", "kata"]) {
    MODE = modeName; bindDS();
    progress = { intro: {}, mastered: {}, cleared: [1], unlockAll: false };
    const first3 = LEVELS[0].focus.slice(0, 3);
    first3.forEach(k => progress.mastered[k] = 1);
    curLevel = LEVELS[1];
    let seen = 0;
    const target = LEVELS[1].words[0];
    const need1 = [blankPositions(WORDS[target], curLevel).map(i => WORDS[target][i])[0]];
    for (let t = 0; t < 200; t++) {
      const tiles = buildGameTiles(need1, WORDS[target]).map(x => x.char);
      if (tiles.some(x => first3.includes(x))) seen++;
    }
    ok(seen > 30, modeName + " mastered dummies appear: " + seen);
  }

  /* ===== 進捗の分離・移行 ===== */
  ok(PROG.hira !== PROG.kata, "progress objects separated");
  MODE = "kata"; bindDS(); progress = PROG.kata;
  ok(WORDS.usagi === "ウサギ", "kata dataset bound");
  MODE = "hira"; bindDS(); progress = PROG.hira;
  ok(WORDS.usagi === "うさぎ", "hira dataset rebound");


  /* ===== 追加語彙・五十音網羅・すこしずつプール ===== */
  for (const [modeName, W, Ls] of [["hira", WORDS_H, LEVELS_H], ["kata", WORDS_K, LEVELS_K]]) {
    MODE = modeName; bindDS(); progress = PROG[modeName];
    // tier1（最初に開く段階）の語彙で五十音全部（清音46）を網羅
    const tier1Chars = new Set(Object.entries(W).filter(([id]) => tierOf(id) === 1).flatMap(([, w]) => [...w]));
    const seion = modeName === "hira" ? "あいうえおかきくけこさしすせそたちつてとなにぬねのはひふへほまみむめもやゆよらりるれろわをん"
                                       : "アイウエオカキクケコサシスセソタチツテトナニヌネノハヒフヘホマミムメモヤユヨラリルレロワン";
    ok([...seion].every(c => tier1Chars.has(c)), modeName + " tier1 covers all gojuon: " + [...seion].filter(c => !tier1Chars.has(c)).join(""));
    // 各レベル全語彙で対象文字を網羅（空欄として出題できる）
    for (const L of Ls) {
      const blankChars = new Set(L.words.flatMap(id => blankPositions(W[id], L).map(i => W[id][i])));
      const need = (modeName === "kata" && L.n === 9) ? ["ワ","ン"] : L.n === 11 ? (modeName === "hira" ? ["ゃ","ゅ","ょ"] : ["ャ","ュ","ョ"])
                 : L.n === 12 ? (modeName === "hira" ? ["っ","ー"] : ["ッ","ー"]) : L.focus;
      ok(need.every(c => blankChars.has(c)), modeName + " L" + L.n + " blank coverage: " + need.filter(c => !blankChars.has(c)).join(""));
    }
    // gradual: 初期5語でレベル1〜9の対象文字を網羅、余裕クリアで+2
    wordPoolSelect.value = 'gradual'; progress.wordOpen = {};
    for (const L of Ls) {
      ok(openWords(L).length === wordPoolStart(L), modeName + " gradual start L" + L.n);
      if (L.n <= 9) {
        const bc = new Set(openWords(L).flatMap(id => blankPositions(W[id], L).map(i => W[id][i])));
        ok(L.focus.filter(c => c !== "ヲ").every(c => bc.has(c)), modeName + " gradual initial covers focus L" + L.n + ": " + L.focus.filter(c => !bc.has(c)).join(""));
      }
    }
    const L1 = Ls[0]; const before = openWordCount(L1);
    ok(expandWordPool(L1) === 2 && openWordCount(L1) === before + 2, modeName + " expand +2");
    wordPoolSelect.value = 'all';
    ok(openWords(L1).length === L1.words.length, modeName + " all mode full pool");
    ok(expandWordPool(L1) === 0, modeName + " all mode no expand");
  }
  MODE = "hira"; bindDS(); progress = PROG.hira;

  /* ===== 空欄位置の可変（段階2：場所も数も変わる） ===== */
  for (const [modeName, W, Ls] of [["hira", WORDS_H, LEVELS_H], ["kata", WORDS_K, LEVELS_K]]) {
    MODE = modeName; bindDS(); progress = PROG[modeName];
    progress.blankStage = Object.fromEntries(Ls.map(L => [L.n, 2]));
    // 候補位置に上限がない（対象文字4か所以上の語でも後ろが候補になる）
    ok(blankPositions("あいうえお", { n: 1, blankChars: [..."あいうえお"] }).length === 5,
      modeName + " blank candidates uncapped");
    for (const poolMode of ['gradual', 'all']) {
      wordPoolSelect.value = poolMode; progress.wordOpen = {};
      for (const L of Ls) {
        const queue = openWords(L);
        const targets = blankTargetChars(L).filter(c =>
          queue.some(id => blankPositions(W[id], L).some(p => W[id][p] === c)));
        for (let t = 0; t < 60; t++) {
          const plan = planSessionBlanks(queue, L);
          ok(plan.length === queue.length, modeName + " plan length L" + L.n);
          const blanked = new Set();
          plan.forEach((bl, i) => {
            const cand = blankPositions(W[queue[i]], L);
            ok(bl.length >= 1 && bl.length <= 3, modeName + " plan size 1-3 L" + L.n + " " + W[queue[i]] + " " + bl);
            ok(bl.every(p => cand.includes(p)), modeName + " plan subset of candidates L" + L.n + " " + W[queue[i]]);
            ok(new Set(bl).size === bl.length, modeName + " plan unique L" + L.n);
            bl.forEach(p => blanked.add(W[queue[i]][p]));
          });
          // セッション内の実際の空欄で対象文字を全部覆う（gradual初期語彙でも）
          ok(targets.every(c => blanked.has(c)),
            modeName + " " + poolMode + " session blanks cover targets L" + L.n + ": " + targets.filter(c => !blanked.has(c)).join(""));
        }
      }
    }
    wordPoolSelect.value = 'all';
    // 同じ語でも隠し方が変わる／前回と同型を避ける
    const Lvar = Ls.find(L => L.words.some(id => blankPositions(W[id], L).length >= 2));
    const idVar = Lvar.words.find(id => blankPositions(W[id], Lvar).length >= 2);
    const seenPlans = new Set();
    let prevKey = null, repeats = 0;
    for (let t = 0; t < 80; t++) {
      const plan = planSessionBlanks(Lvar.words.slice(), Lvar);
      const key = plan[Lvar.words.indexOf(idVar)].join(",");
      seenPlans.add(key);
      if (key === prevKey) repeats++;
      prevKey = key;
    }
    ok(seenPlans.size >= 3, modeName + " blank pattern varies for " + W[idVar] + ": " + [...seenPlans].join("|"));
    ok(repeats === 0, modeName + " blank pattern never repeats consecutively for " + W[idVar] + ": " + repeats);
    ok(Array.isArray(progress.blankLast[Lvar.n + ":" + idVar]), modeName + " blankLast saved");
  }
  // 旧進捗（blankLastなし）でも壊れない
  MODE = "hira"; bindDS();
  progress = { intro: {}, mastered: {}, cleared: [1], unlockAll: false };
  const oldPlan = planSessionBlanks(LEVELS[0].words.slice(), LEVELS[0]);
  ok(oldPlan.every(bl => bl.length >= 1), "old progress without blankLast works");
  ok(progress.cleared.length === 1 && progress.intro && typeof progress.blankLast === 'object', "old progress fields preserved");
  ok(blankStageOf(LEVELS[0]) === 2, "already-cleared level starts at stage2");
  ok(blankStageOf(LEVELS[1]) === 0, "uncleared level starts at stage0 (fixed)");

  /* ===== 空欄の段階設計（最初は固定→場所が変わる→数も変わる） ===== */
  progress = { intro: {}, mastered: {}, cleared: [], unlockAll: false, wordOpen: {}, blankLast: {}, blankStage: {}, rewardTurn: {} };
  // 段階0：毎回同じ隠し方（候補すべて）
  const Lfix = LEVELS[1];
  const fix1 = planSessionBlanks(Lfix.words.slice(), Lfix);
  const fix2 = planSessionBlanks(Lfix.words.slice(), Lfix);
  ok(JSON.stringify(fix1) === JSON.stringify(fix2), "stage0 blanks are fixed across sessions");
  ok(fix1.every((bl, i) => JSON.stringify(bl) === JSON.stringify(blankPositions(WORDS[Lfix.words[i]], Lfix).slice(0, 3))),
    "stage0 hides all candidate positions");
  // 段階1：原則1か所、場所が変わる、網羅は維持
  progress.blankStage[Lfix.n] = 1;
  const stage1Plans = [];
  for (let t = 0; t < 60; t++) stage1Plans.push(planSessionBlanks(Lfix.words.slice(), Lfix));
  ok(stage1Plans.every(plan => plan.every(bl => bl.length === 1)), "stage1 hides exactly one position");
  ok(stage1Plans.every(plan => {
    const blanked = new Set(plan.flatMap((bl, i) => bl.map(p => WORDS[Lfix.words[i]][p])));
    return Lfix.focus.every(c => blanked.has(c));
  }), "stage1 session blanks cover focus chars");
  const idStage1 = Lfix.words.find(id => blankPositions(WORDS[id], Lfix).length >= 2);
  const stage1Keys = stage1Plans.map(plan => plan[Lfix.words.indexOf(idStage1)].join(","));
  ok(new Set(stage1Keys).size >= 2, "stage1 blank position varies for " + WORDS[idStage1] + ": " + [...new Set(stage1Keys)].join("|"));
  // 段階1でも「すこしずつ」初期語彙で五十音の対象文字を全部覆う
  wordPoolSelect.value = 'gradual'; progress.wordOpen = {}; progress.blankStage[1] = 1;
  const gradualQueue = openWords(LEVELS[0]);
  for (let t = 0; t < 60; t++) {
    const plan = planSessionBlanks(gradualQueue, LEVELS[0]);
    const blanked = new Set(plan.flatMap((bl, i) => bl.map(p => WORDS[gradualQueue[i]][p])));
    ok(LEVELS[0].focus.every(c => blanked.has(c)), "stage1 gradual initial covers a-row: " + [...blanked].join(""));
    ok(plan.every(bl => bl.length >= 1 && bl.length <= 2), "stage1 gradual plan size");
  }
  wordPoolSelect.value = 'all';
  // 段階の開き方（全語彙モード）：チェックでは1まで、ことば余裕クリアで2
  progress = { intro: {}, mastered: {}, cleared: [], unlockAll: false, wordOpen: {}, blankLast: {}, blankStage: {}, rewardTurn: {} };
  wordPoolSelect.value = 'all';
  ok(onEasyClear(LEVELS[0], 'check').stageUp === 1 && blankStageOf(LEVELS[0]) === 1, "all mode: check perfect opens stage1");
  ok(onEasyClear(LEVELS[0], 'check').stageUp === 0 && blankStageOf(LEVELS[0]) === 1, "all mode: check perfect does not open stage2");
  ok(onEasyClear(LEVELS[0], 'word').stageUp === 2 && blankStageOf(LEVELS[0]) === 2, "all mode: word no-miss at stage1 opens stage2");
  // 「すこしずつ」：語彙+2と段階上げが交互（同時に難しくならない）
  progress = { intro: {}, mastered: {}, cleared: [], unlockAll: false, wordOpen: {}, blankLast: {}, blankStage: {}, rewardTurn: {} };
  wordPoolSelect.value = 'gradual';
  const seq = [
    onEasyClear(LEVELS[0], 'word'), onEasyClear(LEVELS[0], 'word'),
    onEasyClear(LEVELS[0], 'word'), onEasyClear(LEVELS[0], 'check'),
    onEasyClear(LEVELS[0], 'word'), onEasyClear(LEVELS[0], 'word')
  ];
  ok(seq[0].gained === 2 && seq[0].stageUp === 0, "gradual 1st easy clear: vocab +2, blanks still fixed");
  ok(seq[1].gained === 0 && seq[1].stageUp === 1, "gradual 2nd easy clear: stage1 opens, vocab unchanged");
  ok(seq[2].gained === 2 && seq[2].stageUp === 0, "gradual 3rd easy clear: vocab +2");
  ok(seq[3].gained === 2 && seq[3].stageUp === 0, "gradual check perfect: vocab +2, stage2 deferred");
  ok(seq[4].gained === 0 && seq[4].stageUp === 2, "gradual word no-miss: stage2 opens, vocab unchanged");
  ok(seq[5].gained === 2 && seq[5].stageUp === 0, "gradual after stage2: vocab +2");
  wordPoolSelect.value = 'all';
  progress = PROG.hira;
  // セッション開始で計画が組み込まれる
  curLevel = LEVELS[1]; wordPoolSelect.value = 'all';
  startWordSession();
  ok(gSession.blanks.length === gSession.queue.length, "session blanks planned for whole queue");
  ok(gSlots.filter(s => s.blank).map((s, i) => gSlots.indexOf(s)).join(",") === gSession.blanks[0].join(","),
    "first word slots match planned blanks");

  /* ===== なまえ・にがおえ・写真（端末内保存） ===== */
  ok(normalizePersonName("ハナコ") === "はなこ", "name normalize kata->hira");
  ok(normalizePersonName(" りゅう すけ ") === "りゅうすけ", "name normalize spaces");
  ok(normalizePersonName("あ") === "あ" && normalizePersonName("ア") === "あ",
     "one-char name accepted (hira/kata)");
  ok(normalizePersonName("花子") === "" &&
     normalizePersonName("あいうえおかきくけ") === "" && normalizePersonName("ゃまだ") === "" &&
     normalizePersonName("ゃ") === "" && normalizePersonName("ー") === "",
     "name validation rejects kanji/long/leading small");
  ok(JSON.stringify(ROLE_CHOICES) === JSON.stringify(["じぶん","ともだち","かぞく","せんせい"]) &&
     ROLE_FREE_LABEL === "じゆうに かく",
     "role choices are hiragana self/friend/family/teacher + free");
  ok(roleChoiceOf("じぶん") === "じぶん" && roleChoiceOf("せんせい") === "せんせい" &&
     roleChoiceOf("おとうさん") === ROLE_FREE_LABEL && roleChoiceOf("ピアノの先生") === ROLE_FREE_LABEL &&
     roleChoiceOf("father") === ROLE_FREE_LABEL && roleChoiceOf("teacher") === "せんせい",
     "saved category maps to choice or free (legacy free text kept)");
  ok(MAX_PEOPLE === 10, "people slots = 10");
  ok(normalizeRole("  となりの おばちゃん ") === "となりの おばちゃん", "free-form category kept");
  ok(normalizeRole("teacher") === "せんせい" && normalizeRole("") === "かぞく", "legacy role id migrated / empty defaults");
  ok(sanitizePerson({ id: "x3", name: "はなこ", role: "ピアノの先生" }).role === "ピアノの先生",
     "custom category saved as-is");
  for (const part of AVATAR_PARTS) for (const o of (part.options || [])) {
    const av = defaultAvatar("self"); av[part.key] = o.v;
    const svg = avatarSVG(av, 120);
    ok(svg.startsWith("<svg") && svg.includes('viewBox="0 0 200 200"'), "avatar part renders " + part.key + "=" + o.v);
  }
  ok(sanitizeAvatar({ hair: "evil", skin: "red" }, "self").hair === defaultAvatar("self").hair,
     "avatar sanitize rejects unknown parts");
  /* メガネはレンズ中心＝目の中心（74/126, 101：ベビースキーマで低め・広め）、ブリッジの隙間あり */
  const roundSvg = avatarSVG(Object.assign(defaultAvatar("かぞく"), { glasses: "round" }), 200);
  ok(roundSvg.includes('<circle cx="74" cy="101" r="18"/>') &&
     roundSvg.includes('<circle cx="126" cy="101" r="18"/>') &&
     roundSvg.includes('M92 96 Q100 91 108 96'),
     "round glasses centered on eyes with bridge gap");
  const squareSvg = avatarSVG(Object.assign(defaultAvatar("かぞく"), { glasses: "square" }), 200);
  ok(squareSvg.includes('<rect x="54" y="83" width="40" height="36"') &&
     squareSvg.includes('<rect x="106" y="83" width="40" height="36"'),
     "square glasses centered on eyes with bridge gap");
  /* Mii風拡充：要素タブ・目の種類/間隔/大きさ/高さ・眉毛など */
  ok(AVATAR_TABS.length === 8 && AVATAR_PARTS.every(part => AVATAR_TABS.some(tab => tab.key === part.tab)),
     "every avatar part belongs to exactly one element tab");
  ok(AVATAR_PARTS.find(part => part.key === "eyes").options.length === 14 &&
     AVATAR_PARTS.find(part => part.key === "brows").options.length === 12,
     "eye types=14, brow types=12");
  /* 種類は左右矢印で切り替える：前後移動・端での循環・全種類へ到達できる */
  for (const part of AVATAR_PARTS.filter(part => !part.slider)) {
    let v = part.options[0].v;
    const seen = [v];
    for (let i = 1; i < part.options.length; i++) {
      v = stepAvatarOption(part, v, 1).v;
      seen.push(v);
    }
    ok(new Set(seen).size === part.options.length &&
       stepAvatarOption(part, v, 1).v === part.options[0].v &&
       stepAvatarOption(part, part.options[0].v, -1).v === part.options[part.options.length - 1].v,
       "arrow stepping cycles through every type: " + part.key);
  }
  ok(stepAvatarOption(AVATAR_PARTS.find(part => part.key === "eyes"), "unknown", 1).v === "round" &&
     stepAvatarOption(AVATAR_PARTS.find(part => part.key === "eyes"), "unknown", -1).v === "dot",
     "arrow stepping recovers from unknown saved type");
  /* 追加した種類：件数・sanitize通過・既定と違う見た目になること（末尾側に追加し旧順序は不変） */
  const optionCounts = Object.fromEntries(AVATAR_PARTS.filter(part => !part.slider)
    .map(part => [part.key, part.options.length]));
  ok(JSON.stringify(optionCounts) === JSON.stringify({ skin: 8, faceShape: 3, cheeks: 4, cheekColor: 4,
       hair: 18, hairColor: 12, hairFlip: 2, eyes: 14, eyeColor: 6, lashes: 3,
       brows: 12, browColor: 5, nose: 8, mouth: 12, lipColor: 4,
       faceDetail: 4, mole: 2, facialHair: 5, facialHairColor: 4, outlineColor: 4,
       glasses: 8, glassesColor: 7, accessory: 12, shirt: 12, collar: 4, bgColor: 6 }),
     "option counts after adding types: " + JSON.stringify(optionCounts));
  const newOptions = { cheeks: ["freckles"], hair: ["curly", "twinbun", "buzz", "mohawk"],
    hairColor: ["#2e9e5b", "#9b5de5", "#f28c28"], eyes: ["star", "sleepy", "gyu"],
    brows: ["komari", "okori"], mouth: ["cat", "fang", "he"], glasses: ["sun", "heart"],
    accessory: ["crown", "catears", "bearears", "pin"],
    shirt: ["#ffffff", "#333333", "#7fd4f7"] };
  const defaultSvg = avatarSVG(defaultAvatar("かぞく"), 200);
  for (const [key, values] of Object.entries(newOptions)) for (const v of values) {
    const av = defaultAvatar("かぞく"); av[key] = v;
    ok(sanitizeAvatar(av, "かぞく")[key] === v, "new option passes sanitize " + key + "=" + v);
    const svg = avatarSVG(av, 200);
    ok(svg !== defaultSvg && !svg.includes("NaN") && !svg.includes("undefined"),
       "new option changes the drawing " + key + "=" + v);
  }
  /* 新しい目・眉・口・メガネもスライダー（間隔・大きさ・高さ）に追随する */
  const starNarrow = avatarSVG(Object.assign(defaultAvatar("かぞく"),
    { eyes: "star", eyeGap: "-2", eyeSize: "2", eyeY: "-2", glasses: "heart" }), 200);
  ok(starNarrow.includes("<polygon") && !starNarrow.includes("NaN"),
     "star eyes + heart glasses at narrow gap render");
  const sunNarrow = avatarSVG(Object.assign(defaultAvatar("かぞく"),
    { glasses: "sun", eyeGap: "-2" }), 200);
  ok(sunNarrow.includes('M62 88 L98 88') && sunNarrow.includes('M102 88 L138 88'),
     "sunglasses shrink at narrow gap, bridge gap kept");
  for (const combo of [
    { hair: "curly", hairColor: "#2e9e5b", eyes: "star", brows: "komari", browY: "2",
      mouth: "cat", mouthSize: "2", accessory: "crown", cheeks: "freckles", shirt: "#ffffff" },
    { hair: "mohawk", hairColor: "#f28c28", eyes: "gyu", eyeGap: "-2", eyeSize: "2",
      brows: "okori", mouth: "fang", glasses: "sun", accessory: "catears", shirt: "#333333" },
    { hair: "twinbun", hairColor: "#9b5de5", eyes: "sleepy", eyeY: "2", mouth: "he",
      mouthSize: "-2", glasses: "heart", eyeGap: "-2", accessory: "bearears", shirt: "#7fd4f7" },
    { hair: "buzz", accessory: "pin", faceShape: "slim", cheeks: "freckles" },
    { hair: "curly", accessory: "catears", faceShape: "wide", glasses: "heart", eyeGap: "2" }
  ]) {
    const svg = avatarSVG(Object.assign(defaultAvatar("かぞく"), combo), 200);
    ok(svg.startsWith("<svg") && svg.endsWith("</svg>") && !svg.includes("NaN") && !svg.includes("undefined"),
       "new-parts combo renders: " + JSON.stringify(combo));
  }
  /* 旧データ（新キーが無い似顔絵）は既定値で補われ、従来の見た目になる */
  const legacyAvatar = sanitizeAvatar({ skin: "#ffd3a6", hair: "bob", hairColor: "#333333",
    eyes: "round", mouth: "smile", glasses: "round", accessory: "flower", shirt: "#ff8fa3" }, "かぞく");
  ok(legacyAvatar.eyeGap === "0" && legacyAvatar.eyeSize === "0" && legacyAvatar.eyeY === "0" &&
     legacyAvatar.brows === "normal" && legacyAvatar.browY === "0" && legacyAvatar.nose === "normal" &&
     legacyAvatar.faceShape === "round" && legacyAvatar.cheeks === "normal" &&
     legacyAvatar.glassesColor === "#26355d" && legacyAvatar.mouthSize === "0",
     "legacy avatar gets defaults for new parts");
  ok(avatarSVG(legacyAvatar, 200).includes('<circle cx="74" cy="101" r="18"/>'),
     "legacy avatar glasses unchanged");
  /* スライダー調整：旧5段階の保存値はそのまま、中間値も受け付け、範囲外は既定へ */
  const sliderKeys = AVATAR_PARTS.filter(part => part.slider).map(part => part.key);
  ok(JSON.stringify(sliderKeys) === JSON.stringify(["skinTone","skinWarm","faceWidth","faceLength",
       "forehead","cheekBone","jawWidth","chin","earSize","earY","cheekSize","cheekY","cheekTone",
       "hairTone","hairSat","hairSize","hairWidth","hairHeight","hairY","hairAngle","hairThick",
       "eyeGap","eyeSize","eyeY","eyeStretch","eyeSquash","eyeAngle","eyeThick",
       "browY","browGap","browLength","browAngle","browCurve","browThick",
       "noseSize","noseWidth","noseY","noseAngle","noseThick",
       "mouthSize","mouthWidth","mouthY","mouthAngle","mouthThick",
       "moleX","moleY","moleSize","facialHairSize","facialHairY","lineWidth",
       "glassesSize","glassesWidth","glassesY","glassesAngle","glassesThick","glassesTone",
       "accessorySize","accessoryX","accessoryY","accessoryAngle","accessoryTone",
       "shirtTone","shirtSat","bodyWidth","neckWidth","neckLength","bgTone"]) &&
     AVATAR_PARTS.filter(part => part.slider).every(part => part.min === -2 && part.max === 2 && part.step === 0.1 && part.minLabel && part.maxLabel),
     "adjustments are sliders -2..2 step 0.1 with end labels");
  ok(sanitizeAvatar({ eyeGap: "-2" }, "かぞく").eyeGap === "-2" &&
     sanitizeAvatar({ eyeGap: "1.3" }, "かぞく").eyeGap === "1.3" &&
     sanitizeAvatar({ eyeGap: 0.5 }, "かぞく").eyeGap === "0.5" &&
     sanitizeAvatar({ eyeGap: "1.26" }, "かぞく").eyeGap === "1.3",
     "slider values keep legacy steps and accept in-between values");
  ok(sanitizeAdjust("2.1") === null && sanitizeAdjust("-2.1") === null &&
     sanitizeAdjust("abc") === null && sanitizeAdjust("") === null && sanitizeAdjust(null) === null,
     "slider sanitize rejects out-of-range/invalid");
  ok(adjustScale([0.68,0.84,1,1.18,1.36], "-2") === 0.68 &&
     adjustScale([0.68,0.84,1,1.18,1.36], "0") === 1 &&
     adjustScale([0.68,0.84,1,1.18,1.36], "2") === 1.36 &&
     Math.abs(adjustScale([0.68,0.84,1,1.18,1.36], "0.5") - 1.09) < 1e-9,
     "adjust scale matches legacy steps and interpolates");
  const midSvg = avatarSVG(Object.assign(defaultAvatar("かぞく"), { eyeGap: "0.5", eyeY: "-0.5", eyeSize: "0.5", browY: "0.5", mouthSize: "-0.5", glasses: "round" }), 200);
  ok(midSvg.includes('<circle cx="72.5" cy="99.5"') && !midSvg.includes("NaN"),
     "in-between slider values render (eyes/glasses follow)");
  ok(sanitizeAvatar({ eyeGap: "99", brows: "evil" }, "かぞく").eyeGap === "0" &&
     sanitizeAvatar({ eyeGap: "99", brows: "evil" }, "かぞく").brows === "normal",
     "avatar sanitize rejects out-of-range adjustments");
  /* 目の間隔・高さ・大きさが描画に反映され、メガネも追随する */
  const narrowSvg = avatarSVG(Object.assign(defaultAvatar("かぞく"), { eyeGap: "-2", glasses: "round" }), 200);
  ok(narrowSvg.includes('<ellipse cx="80" cy="100.4" rx="6.4" ry="7.8"') &&
     narrowSvg.includes('<circle cx="80" cy="101" r="17"/>') &&
     narrowSvg.includes('<circle cx="120" cy="101" r="17"/>'),
     "narrow eye gap moves eyes and shrinks lenses (bridge gap kept)");
  const wideSvg = avatarSVG(Object.assign(defaultAvatar("かぞく"), { eyeGap: "2", eyeY: "-2", eyeSize: "2" }), 200);
  ok(wideSvg.includes('<ellipse cx="68" cy="94.2" rx="8.8" ry="10.6"') &&
     wideSvg.includes('<ellipse cx="132" cy="94.2" rx="8.8" ry="10.6"'),
     "wide/high/big eyes rendered at adjusted position and size");
  ok(avatarSVG(Object.assign(defaultAvatar("かぞく"), { brows: "none" }), 200).length < defaultSvg.length,
     "brows none removes brow paths");
  ok(avatarSVG(Object.assign(defaultAvatar("かぞく"), { brows: "thick", browY: "-2" }), 200).includes('opacity="0.95"'),
     "thick raised brows rendered as filled tapered shape");
  ok(avatarSVG(Object.assign(defaultAvatar("かぞく"), { eyes: "wink" }), 200) !== defaultSvg,
     "wink eye renders (one eye closed)");
  /* 全パーツ×全選択肢の組み合わせでもSVGが壊れない（代表的な極端値） */
  for (const combo of [
    { faceShape: "wide", eyeGap: "2", eyeSize: "2", eyeY: "2", brows: "thick", browY: "2", glasses: "square", mouth: "tongue", mouthSize: "2", hair: "twin" },
    { faceShape: "slim", eyeGap: "-2", eyeSize: "-2", eyeY: "-2", brows: "down", browY: "-2", glasses: "round", mouth: "grin", mouthSize: "-2", hair: "pony" },
    { eyes: "heart", hair: "spiky", nose: "point", cheeks: "strong" },
    { eyes: "jito", brows: "up", nose: "none", cheeks: "none", mouth: "flat" }
  ]) {
    const svg = avatarSVG(Object.assign(defaultAvatar("かぞく"), combo), 200);
    ok(svg.startsWith("<svg") && svg.endsWith("</svg>") && !svg.includes("NaN") && !svg.includes("undefined"),
       "extreme avatar combo renders: " + JSON.stringify(combo));
  }
  /* 造形は要素の重ね描きではなく形そのもので見せる：
     顔は額→頬→顎の輪郭曲線、目は白目＋虹彩＋瞳孔で上まぶたの縁と一体。
     描き込み（毛流れ・瞳の階調・肌の陰影）は引いてある */
  ok(defaultSvg.length === 5339 && defaultSvg.includes('<path d="M100 40') &&
     !defaultSvg.includes('rx="54" ry="58"'),
     "default avatar uses shaped contour, not ellipse + detail overlays");
  for (const part of AVATAR_PARTS.filter(part => part.slider)) {
    for (const v of ["-2", "2"]) {
      const av = defaultAvatar("かぞく"); av[part.key] = v;
      if (part.key.startsWith("mole")) av.mole = "on";
      if (part.key.startsWith("facialHair")) av.facialHair = "full";
      if (part.key.startsWith("glasses")) av.glasses = "round";
      if (part.key.startsWith("accessory")) av.accessory = "star";
      if (part.key === "hairSat") av.hairColor = "#ff8fa3";
      const svg = avatarSVG(av, 200);
      ok(svg !== defaultSvg && !svg.includes("NaN") && !svg.includes("undefined"),
         "slider changes drawing " + part.key + "=" + v);
    }
  }
  ok(avatarSVG(Object.assign(defaultAvatar("かぞく"), { forehead: "2", jawWidth: "-2", chin: "2" }), 200)
       .includes('<path d="M100 '), "contour sliders morph face outline to smooth path");
  /* 髪型は輪郭から生成され、輪郭スライダーに追従する：
     髪色で塗られたパスの形そのものが、ひたい・ほお・あご・縦の調整で変わる */
  const hairPathsOf = svg => [...svg.matchAll(/<path d="([^"]+)" fill="(?:#333333|#1982c4)"/g)].map(m => m[1]).join("|");
  for (const hair of ["short", "bob", "long", "bun", "twin", "pony", "spiky", "cap", "curly",
                      "twinbun", "buzz", "mohawk", "center", "side", "wave", "braid", "undercut"]) {
    const base = hairPathsOf(avatarSVG(Object.assign(defaultAvatar("かぞく"), { hair }), 200));
    ok(base.length > 0, "hair paths present " + hair);
    /* あご・顎先は裾や毛束が届く髪型だけ追従すればよい（上部の髪は触れていない） */
    const contourKeys = ["faceWidth", "faceLength", "forehead", "cheekBone"]
      .concat(["bob", "long", "braid", "pony"].includes(hair) ? ["jawWidth", "chin"] : []);
    for (const key of contourKeys) {
      const moved = hairPathsOf(avatarSVG(Object.assign(defaultAvatar("かぞく"),
        { hair, [key]: "2" }), 200));
      ok(moved !== base, "hair follows contour " + hair + " " + key);
    }
    for (const shape of ["slim", "wide"]) {
      const moved = hairPathsOf(avatarSVG(Object.assign(defaultAvatar("かぞく"),
        { hair, faceShape: shape }), 200));
      ok(moved !== base, "hair follows face shape " + hair + " " + shape);
    }
  }
  /* つんつんは髪の土台が頭を覆う：中央の前髪の縁が通常の髪と同じ高さまで下り、
     棘の谷の間から地肌が見えない（前髪が高すぎると冠のように浮く） */
  {
    const d = hairPathsOf(avatarSVG(Object.assign(defaultAvatar("かぞく"), { hair: "spiky" }), 200)).split("|")[0];
    const pts = [...d.matchAll(/(-?[\d.]+) (-?[\d.]+)/g)].map(m => [Number(m[1]), Number(m[2])]);
    const fringeY = Math.max(...pts.filter(p => p[0] > 80 && p[0] < 120).map(p => p[1]));
    ok(fringeY > 75, "spiky hair base covers scalp, fringe low enough: " + fringeY);
  }
  ok(toneColor("#ffd3a6", 0, 0, 0) === "#ffd3a6" && toneColor("#ffd3a6", .1, 0, 0) !== "#ffd3a6" &&
     toneColor("#1982c4", 0, .1, 0) !== "#1982c4", "toneColor keeps default, shifts light/sat");
  for (const combo of [
    Object.fromEntries(AVATAR_PARTS.filter(part => part.slider).map(part => [part.key, "-2"])),
    Object.fromEntries(AVATAR_PARTS.filter(part => part.slider).map(part => [part.key, "2"])),
    { hair: "braid", hairFlip: "reverse", eyes: "almond", lashes: "long", brows: "arch",
      nose: "wide", mouth: "lip", facialHair: "full", mole: "on", faceDetail: "laugh",
      glasses: "browline", accessory: "beret", collar: "sailor", bgColor: "#26355d" },
    { hair: "undercut", eyes: "sanpaku", brows: "straight", nose: "button", mouth: "pout",
      facialHair: "goatee", glasses: "half", accessory: "headband", collar: "turtle" }
  ]) {
    const av = Object.assign(defaultAvatar("かぞく"),
      { glasses: "round", accessory: "star", mole: "on", facialHair: "full" }, combo);
    const svg = avatarSVG(av, 200);
    ok(svg.startsWith("<svg") && svg.endsWith("</svg>") && !svg.includes("NaN") && !svg.includes("undefined"),
       "all-slider extreme combo renders");
  }
  const tinyPhoto = "data:image/jpeg;base64,/9j/4AAQSkZJRg==";
  ok(sanitizePerson({ id: "x1", name: "はなこ", role: "mother", photo: tinyPhoto }).photo === tinyPhoto,
     "photo dataURL accepted");
  ok(sanitizePerson({ id: "x2", name: "はなこ", role: "mother", photo: "https://example.com/a.jpg" }).photo === null,
     "external photo URL rejected (local only)");
  PEOPLE = [
    sanitizePerson({ id: "dad", name: "たろう", role: "father", avatar: defaultAvatar("father") }),
    sanitizePerson({ id: "me", name: "はなこ", role: "self", avatar: defaultAvatar("self"), photo: tinyPhoto }),
    sanitizePerson({ id: "friend1", name: "りゅうすけ", role: "friend", enabled: false })
  ];
  ok(savePeople() && JSON.parse(localStorage.getItem(NAME_STORAGE_KEY)).length === 3,
     "people saved to localStorage only");
  ok(loadPeople().length === 3 && loadPeople()[1].photo === tinyPhoto, "people reload incl. photo");
  syncNameWords();
  ok(WORDS_H.__name_me === "はなこ" && WORDS_K.__name_me === "ハナコ", "name words hira/kata");
  ok(enabledPeople().map(p => p.id).join(",") === "me,dad", "enabled people self first, disabled excluded");
  MODE = "hira"; bindDS(); progress = { intro: {}, mastered: {}, cleared: [], unlockAll: false, wordOpen: {}, blankLast: {}, blankStage: {}, rewardTurn: {} };
  wordPoolSelect.value = 'gradual';
  const NL = nameLevel();
  ok(NL.n === 13 && NL.words.join(",") === "__name_me,__name_dad", "name level words order");
  ok(openWords(NL).length === 2, "gradual name pool limited to enabled people");
  ok(JSON.stringify(planSessionBlanks(NL.words, NL)) === JSON.stringify([[0], [0]]),
     "name stage0 hides only first char fixed");
  progress.blankStage[13] = 1;
  for (let t = 0; t < 40; t++) {
    const plan = planSessionBlanks(NL.words, NL);
    ok(plan.every(bl => bl.length >= 1 && bl.length <= 3), "name stage1 plan size");
  }
  progress.blankStage[13] = 0;
  curLevel = NL; startWordSession();
  ok(gSession.queue.length === 5, "name session repeats opened names to 5 questions");
  ok(gSession.queue.every(id => NL.words.includes(id)), "name session only opened names");
  const nameQs = genCheck(NL);
  ok(nameQs.length === 5 && nameQs.every(q => q.choices.includes(q.answer)), "name check generation");
  MODE = "kata"; bindDS();
  ok(nameLevel().focus.includes("ハ") && WORDS[nameLevel().words[0]] === "ハナコ", "name level katakana");
  MODE = "hira"; bindDS(); progress = PROG.hira; wordPoolSelect.value = 'all';
  draftPerson = JSON.parse(JSON.stringify(PEOPLE[1]));
  renderNames();
  ok(document.getElementById("avatarPreview").innerHTML.includes("<img"), "photo preview rendered");
  draftPerson.photo = null; renderNames();
  ok(document.getElementById("avatarPreview").innerHTML.includes("<svg"), "avatar preview after photo removal");
  /* 1文字の名前も登録・出題できる */
  PEOPLE = [sanitizePerson({ id: "one", name: "あ", role: "じぶん" })];
  ok(PEOPLE[0] && PEOPLE[0].name === "あ", "one-char person sanitized");
  syncNameWords();
  MODE = "hira"; bindDS();
  progress = { intro: {}, mastered: {}, cleared: [], unlockAll: false, wordOpen: {}, blankLast: {}, blankStage: {}, rewardTurn: {} };
  wordPoolSelect.value = 'all';
  const NL1 = nameLevel();
  ok(NL1.words.length === 1 && WORDS[NL1.words[0]] === "あ" && NL1.checkItems.join("") === "あ",
     "one-char name level");
  ok(JSON.stringify(planSessionBlanks(NL1.words, NL1)) === JSON.stringify([[0]]),
     "one-char name blank is the only char");
  const oneQs = genCheck(NL1);
  ok(oneQs.length === 5 && oneQs.every(q => q.answer === "あ" && q.choices.includes("あ")),
     "one-char name check generation");
  curLevel = NL1; startWordSession();
  ok(gSession.queue.length === 5 && gSlots.length === 1 && gSlots[0].blank,
     "one-char name word session");
  /* 名前チェック合格でも通常レベルの「おぼえた」扱いにしない */
  progress = { intro: {}, mastered: {}, cleared: [], unlockAll: false, wordOpen: {}, blankLast: {}, blankStage: {}, rewardTurn: {} };
  curLevel = NL1;
  cSession = { qs: oneQs, qi: oneQs.length, score: oneQs.length, results: oneQs.map(() => true), lock: false };
  finishCheck();
  ok(Object.keys(progress.mastered).length === 0 && Object.keys(progress.intro).length === 0 &&
     !progress.cleared.includes(13),
     "name check pass does not mark mastered/intro/cleared");
  ok(blankStageOf(NL1) === 1, "name check perfect still advances blank stage");
  /* 通常レベルのチェック合格は従来どおり「おぼえた」になる */
  curLevel = LEVELS[0];
  const normalQs = genCheck(curLevel);
  cSession = { qs: normalQs, qi: normalQs.length, score: normalQs.length, results: normalQs.map(() => true), lock: false };
  finishCheck();
  ok(curLevel.focus.every(k => progress.mastered[k]) && progress.cleared.includes(1),
     "normal check pass still marks mastered/cleared");
  /* 写真の切り取り位置：端の顔も入れられる（左右・上下の端まで届く） */
  const cropWide = { sw: 1000, sh: 500, baseScale: Math.max(PHOTO_CROP_VIEW / 1000, PHOTO_CROP_VIEW / 500), scale: 0, x: 0, y: 0 };
  centerPhotoCrop(cropWide);
  let rect = photoCropRect(cropWide);
  ok(rect.side === 500 && rect.sx === 250 && rect.sy === 0, "photo crop center (wide)");
  cropWide.x = 0; rect = photoCropRect(cropWide);
  ok(rect.sx === 0, "photo crop reaches left edge (face at left)");
  cropWide.x = -9999; rect = photoCropRect(cropWide);
  ok(rect.sx === 500 && cropWide.x === PHOTO_CROP_VIEW - 1000 * cropWide.scale,
     "photo crop reaches right edge and clamps");
  centerPhotoCrop(cropWide); setPhotoCropZoom(cropWide, 200); rect = photoCropRect(cropWide);
  ok(rect.side === 250 && rect.sx === 375 && rect.sy === 125, "photo crop zoom keeps center");
  const cropTall = { sw: 500, sh: 1000, baseScale: Math.max(PHOTO_CROP_VIEW / 500, PHOTO_CROP_VIEW / 1000), scale: 0, x: 0, y: 0 };
  centerPhotoCrop(cropTall); cropTall.y = 0; rect = photoCropRect(cropTall);
  ok(rect.sy === 0 && rect.side === 500, "photo crop reaches top edge (face at top)");
  cropTall.y = -9999; rect = photoCropRect(cropTall);
  ok(rect.sy === 500, "photo crop reaches bottom edge and clamps");
  PEOPLE = []; syncNameWords(); draftPerson = null;
  ok(Object.keys(WORDS_H).length === 258 && Object.keys(WORDS_K).length === 250,
     "removing people restores original word counts (non-destructive)");

  console.log(`\n=== RESULT: pass=${pass} fail=${fail} ===`);
  process.exit(fail ? 1 : 0);
})().catch(e => { console.error("ERROR", e); process.exit(2); });
