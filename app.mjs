import {
  names,
  games,
  levels,
  words,
  pictures,
  deck,
  shuffle,
  update,
  recommend,
} from "./engine.mjs";
const $ = (s) => document.querySelector(s),
  root = $("#root"),
  avatars = ["🦊", "🐼", "🐸", "🐯"],
  player = new Audio();
let profile = Number(localStorage.getItem("pip.profile") || 0),
  subject = 0,
  level,
  q,
  state,
  move = [],
  errors = 0,
  help = 0,
  won = false,
  round,
  remaining = 0;
const key = () => "pip.v1." + profile;
let data = JSON.parse(localStorage.getItem(key()) || "{}");
function save() {
  try {
    localStorage.setItem(key(), JSON.stringify(data));
  } catch {
    $("#notice").textContent =
      "Storage full. Keep this page open and export your progress.";
  }
}
import { english, promptVoice } from "./english.mjs";
import { orchard, react, farmVoice } from "./farm.mjs";
for (const ev of ["playing", "ended", "pause", "error"])
  player.addEventListener(ev, () =>
    $(".enGame")?.classList.toggle(
      "listening",
      !player.paused && !player.ended && !player.error,
    ),
  );
function sound(code) {
  player.pause();
  player.src = "voice/" + code + ".mp3";
  player.play().catch((e) => {
    if (e.name !== "AbortError")
      $("#notice").textContent = "Tap the speaker to play audio.";
  });
}
function page(html) {
  player.pause();
  root.innerHTML = html;
  window.scrollTo(0, 0);
  $("#notice").textContent = "";
}
function btn(text, id, style = "", attr = "") {
  return (
    '<button class="' +
    style +
    '" data-id="' +
    id +
    '" ' +
    attr +
    ">" +
    text +
    "</button>"
  );
}
const mascot = (size = "") =>
  btn(
    '<img draggable="false" src="art/pip.webp" alt="Pip">',
    "pip",
    "pip " + size,
  );
const back = () => btn("‹", "home", "round", 'aria-label="Home"');
const speaker =
  '<svg viewBox="0 0 32 32" width="32" height="32" fill="currentColor"><path d="M3 11h6l8-7v24l-8-7H3z"/><path d="M21 10q6 6 0 12M25 5q10 11 0 22" fill="none" stroke="currentColor" stroke-width="3" stroke-linecap="round"/></svg>';
const medal = (s) =>
  s?.kept
    ? "Remembered"
    : s?.step
      ? "Review " + s.step + "/3"
      : s?.attempts
        ? "Practising"
        : "Start";
function badge(i) {
  return (
    '<span class="picture ' +
    (i < 4 ? "eng" : "math") +
    '" style="background-position:' +
    (i % 2 ? "100%" : "0") +
    " " +
    (i % 4 > 1 ? "100%" : "0") +
    '"></span>'
  );
}
function home() {
  subject = +(localStorage.getItem(key() + ".subject") || 0);
  let next = recommend(data, Date.now(), subject),
    stars = levels.reduce((a, l) => a + (data[l.id]?.wins || 0), 0);
  page(
    '<header><strong class="logo">Pip’s <em>Island</em></strong><div class="grow"></div>' +
      btn("⭐ " + stars, "report", "nav") +
      btn(avatars[profile] + " Family", "report", "nav") +
      btn("⚙", "settings", "round", 'aria-label="Settings"') +
      "</header>" +
      '<section class="hero">' +
      mascot() +
      '<div class="call"><small>' +
      (data[next.id]?.due <= Date.now() && data[next.id]?.due
        ? "REVIEW TIME"
        : "YOUR NEXT ADVENTURE") +
      "</small><h1>" +
      next.label +
      "</h1>" +
      btn("▶ &nbsp; Play now", "level:" + next.id, "green") +
      "</div></section>" +
      "<nav>" +
      ["English", "Maths"]
        .map((s, i) => btn(s, "subject:" + i, subject === i ? "active" : ""))
        .join("") +
      "</nav>" +
      '<section class="cards">' +
      games
        .map((g, i) =>
          Math.floor(i / 4) === subject
            ? btn(
                badge(i) +
                  "<b>" +
                  g[0] +
                  "</b><small>" +
                  g[1] +
                  " &nbsp; • &nbsp; " +
                  levels.filter((l) => l.i === i && data[l.id]?.step).length +
                  "/" +
                  (g.length - 2) +
                  "</small>",
                "game:" + i,
                "card",
              )
            : "",
        )
        .join("") +
      "</section>",
  );
}
function panel(title, content) {
  page(
    "<header>" +
      back() +
      "<h2>" +
      title +
      '</h2></header><section class="panel">' +
      content +
      "</section>",
  );
}
const demos = [
  ["Listen first. Tap the matching picture. Say the word aloud.", [0, 4, 6]],
  [
    "Slide your finger along the letters. Blend them, then pick a picture.",
    [0, 14, 25],
  ],
  [
    "Say the word. Tap each letter group in order. Two letters can make one sound.",
    [1, 12, 23],
  ],
  [
    "Listen for who did what. Tell the story back. Use a capital to start a sentence.",
    [13, 5],
  ],
  [
    "Count the green apples first. Add red apples until you reach the target.",
    ["🍏 🍏 + 🍎 = 3"],
  ],
  ["Look at two neighbours. Use the same jump again.", ["2 → 4 → 6 → 8"]],
  [
    "Take gems away and count what stays. For equal shares, count one group.",
    ["💎💎💎 − 💎 = 2"],
  ],
  [
    "Add the values on the coins. For time, look at the long hand first.",
    ["5p + 2p = 7p", "🕝 2:30"],
  ],
];
function lesson(i) {
  let [tip, items] = demos[i];
  panel(
    games[i][0],
    '<h2>Try with Pip</h2><div class="flex">' +
      items
        .map((n) =>
          typeof n === "number"
            ? btn(art(n) + words[n], "hear:" + n)
            : "<h2>" + n + "</h2>",
        )
        .join("") +
      "</div><p>" +
      tip +
      "</p>" +
      btn("Choose a level", "game:" + i, "green"),
  );
  if (i < 4) sound("c18");
}
function map(i) {
  const ls = levels.filter((l) => l.i === i);
  panel(
    games[i][0],
    '<div class="intro">' +
      badge(i) +
      "<div><h2>" +
      games[i][1] +
      "</h2>Choose a challenge. Try the gold path first.</div></div>" +
      btn("Try with Pip", "demo:" + i, "green") +
      ls
        .map((l, n) =>
          btn(
            "<b>" +
              (n + 1) +
              " &nbsp; " +
              l.label +
              "</b><small>" +
              medal(data[l.id]) +
              "  ›</small>",
            "level:" + l.id,
            "row " +
              (l === (ls.find((x) => !data[x.id]?.step) || ls[0])
                ? "gold"
                : ""),
          ),
        )
        .join("") +
      (i === 0 ? btn("Picture dictionary", "dictionary", "green") : ""),
  );
}
function family(settings = false) {
  panel(
    settings ? "Settings" : "Family Hub",
    '<h3>Choose a player on this device</h3><div class="flex">' +
      avatars
        .map((a, n) => btn(a, "profile:" + n, profile === n ? "active" : ""))
        .join("") +
      "</div><p>Progress stays in this browser. Clearing site data removes it. No sign-in or cloud sync.</p>" +
      (settings
        ? "<h3>Version 1.2.0</h3>" +
          btn("Export progress", "export") +
          btn("Delete Account", "delete", "danger") +
          "<p>This deletes only the selected local profile.</p>"
        : "<h3>" +
          avatars[profile] +
          " Next up</h3>" +
          [0, 1]
            .map((i) => {
              let l = recommend(data, Date.now(), i);
              return btn(
                games[l.i][0] + " · " + l.label + " ›",
                "level:" + l.id,
                "row",
              );
            })
            .join("") +
          "<p>Four independent first tries out of five unlock review. Practise any level freely. Remembered requires two independent answers at each check on days 1, 7 and 30. Audio replay is free.</p>" +
          levels
            .map((l) => {
              let s = data[l.id];
              return (
                (l.id === "0-0" || l.id === "4-0"
                  ? "<h2>" + (l.i ? "Maths" : "English") + "</h2>"
                  : "") +
                (!s?.attempts
                  ? ""
                  : "<article><b>" +
                    l.label +
                    " · " +
                    medal(s) +
                    "</b><br>" +
                    s.wins +
                    " independent / " +
                    s.attempts +
                    " started · " +
                    (s.done - s.wins) +
                    " supported · " +
                    s.hints +
                    " used hints" +
                    (s.due
                      ? " · Review " +
                        new Date(s.due).toLocaleDateString("en-GB")
                      : "") +
                    "<br><small>" +
                    s.log
                      .slice(-5)
                      .map((x) => x.label + " " + (x.ok ? "✓" : "↻"))
                      .join(" · ") +
                    "</small></article>")
              );
            })
            .join("") +
          btn("Settings", "settings")),
  );
}
function enter(id) {
  level = levels.find((l) => l.id === id);
  subject = Math.floor(level.i / 4);
  localStorage.setItem(key() + ".subject", subject);
  state = data[id] ??= {
    wins: 0,
    done: 0,
    hints: 0,
    attempts: 0,
    log: [],
    queue: [],
  };
  remaining =
    state.due && state.due <= Date.now()
      ? 2 - (state.batch?.length || 0)
      : state.due || state.kept
        ? 5
        : 5 - (state.batch?.length || 0);
  round = remaining;
  begin();
}
function begin() {
  if (!state.current) {
    let list = deck(level.i, level.j);
    if (!state.queue.length)
      state.queue = shuffle(list.map((_, n) => n)).sort(
        (a, b) =>
          Number(state.recent?.includes(a) || 0) -
          Number(state.recent?.includes(b) || 0),
      );
    state.recent = [...(state.recent || []), state.queue[0]].slice(-3);
    state.current = {
      q: list[state.queue.shift()],
      errors: 0,
      help: 0,
      move: [],
      plays: 0,
    };
    state.attempts++;
  }
  ({ q, errors, help, move } = state.current);
  won = false;
  if (!q.practice) save();
  if (level.i < 4) q.voice = promptVoice(q, level);
  if (level.i === 4) q.voice = farmVoice(q);
  draw("new");
  sound(q.voice);
}
function position(p) {
  return '<span class="scene ' + p + '"><i>📦</i><b>⚽</b></span>';
}
function art(n) {
  if (n < 0) n = 32;
  let i = n % 16;
  return (
    '<span class="tileArt" style="background-image:url(art/icons' +
    (n >= 32 ? "3" : n >= 16 ? "2" : "") +
    ".webp);background-position:" +
    ((i % 4) * 100) / 3 +
    "% " +
    (Math.floor(i / 4) * 100) / 3 +
    '%" role="img" aria-label="' +
    names[n] +
    '"></span>'
  );
}
function face(x) {
  return q.kind === "picture"
    ? art(x)
    : q.kind === "story"
      ? art([...pictures, "🥕", "🍰", "🍐", "🍞", "🧀", "🐰"].indexOf(x))
      : q.kind === "position"
        ? position(x)
        : x;
}
const total = () => move.reduce((a, b) => a + Number(b), 0);
function visual() {
  switch (q.kind) {
    case "spell":
    case "sentence":
      return (
        '<div class="glyph">' +
        (q.icon ? art(words.indexOf(q.answer)) : "✉️") +
        '</div><div class="slots">' +
        q.parts.map((x, i) => "<b>" + (move[i] ?? "&nbsp;") + "</b>").join("") +
        (q.kind === "sentence" ? "." : "") +
        "</div>"
      );
    case "story":
      return '<div class="story">' + (help || won ? q.story : "📖") + "</div>";
    case "train":
      return (
        '<div class="train">🚂' +
        q.train
          .map(
            (x) =>
              '<b class="' +
              (x === "?" ? "gap" : "") +
              '">' +
              (won && x === "?" ? q.answer : x) +
              "</b>",
          )
          .join("") +
        "</div>"
      );
    case "money":
      return (
        '<div class="money">🥐 <b>' +
        q.answer +
        "p</b> &nbsp; 🛒 " +
        total() +
        'p</div><div class="tray">' +
        move.map((x) => "<span>" + x + "p</span>").join("") +
        "</div>"
      );
    case "farm": {
      let count = q.start + move.length;
      return (
        '<div class="tray farm">' +
        Array.from({ length: help ? Math.max(q.end, count) : count }, (_, n) =>
          n < q.start ? "🍏" : n < count ? "<span>🍎</span>" : "<i></i>",
        ).join("") +
        "</div><b>" +
        (help || won ? count + " / " + q.end : "🧺") +
        "</b>"
      );
    }
    case "gems":
      return (
        '<div class="jewels">' +
        "💎".repeat(q.total - move.length) +
        "</div><div>🦀 &nbsp; " +
        move.length +
        " / " +
        q.take +
        "</div>"
      );
    case "share":
      return (
        '<div class="split">' +
        Array.from(
          { length: q.groups },
          () => "<b>" + "💎".repeat(q.answer) + "</b>",
        ).join("") +
        "</div>"
      );
    case "time":
      return (
        '<div class="clock">' +
        Array.from(
          { length: 12 },
          (_, i) => '<b style="--a:' + 30 * i + 'deg">' + (i || 12) + "</b>",
        ).join("") +
        '<i style="transform:rotate(' +
        (q.hour * 30 + (q.half ? 15 : 0)) +
        'deg)"></i><i class="long" style="transform:rotate(' +
        (q.half ? 180 : 0) +
        'deg)"></i></div>'
      );
    default:
      return q.icon
        ? '<div class="jewels">' + q.icon + "</div>"
        : q.word
          ? '<div class="parts">' + (help ? q.hint : q.word) + "</div>"
          : q.kind === "picture" || q.kind === "position"
            ? won
              ? face(q.answer)
              : btn(speaker, "play", "listen", 'aria-label="Listen"')
            : "";
  }
}
function controls() {
  if (won)
    return btn(
      remaining ? "Next &nbsp; ▶" : "See stars &nbsp; ★",
      "next",
      "green",
    );
  if (q.kind === "gems" && move.length < q.take)
    return btn("💎 → 🦀", "gem", "green pick");
  let editing = ["money", "farm", "spell", "sentence"].includes(q.kind);
  let picks = q.options
    .map((x, i) => {
      let value =
        q.kind === "farm"
          ? art(5) + " +"
          : q.kind === "money"
            ? x + "p"
            : face(x);
      let used = q.parts && move.includes(x);
      return btn(
        value,
        "pick:" + i,
        "pick " + (q.kind || ""),
        used ? "disabled" : "",
      );
    })
    .join("");
  return (
    '<div class="flex">' +
    picks +
    "</div>" +
    (editing
      ? '<div class="flex">' +
        btn("↶", "undo", "", 'aria-label="Undo"') +
        btn("Check ✓", "check", "green") +
        "</div>"
      : "")
  );
}
function draw(event, from) {
  if (level.i < 4)
    return english({
      root,
      level,
      btn,
      speaker,
      q,
      round,
      remaining,
      move,
      won,
      help,
      event,
      from,
      art,
    });
  if (level.i === 4)
    return orchard({
      root,
      btn,
      speaker,
      q,
      round,
      remaining,
      move,
      won,
      help,
      errors,
      event,
      from,
    });
  const good = won
    ? (errors || help ? "Together! " : "Brilliant! ") +
      (q.kind === "picture"
        ? pictures[q.answer] + " " + words[q.answer]
        : q.kind === "position"
          ? q.answer
          : q.kind === "gems"
            ? q.answer + " left"
            : q.kind === "money"
              ? q.answer + "p"
              : q.answer)
    : "";
  root.innerHTML =
    "<header>" +
    back() +
    "<h2>" +
    games[level.i][0] +
    '</h2><b class="nav">' +
    (round - remaining + (won ? 0 : 1)) +
    " / " +
    round +
    '</b></header><section class="play world' +
    level.i +
    " " +
    (won ? "won" : "") +
    '"><div class="task">' +
    btn(speaker, "play", "round", 'aria-label="Replay"') +
    "<b>" +
    (q.word ? "Read and choose" : q.prompt) +
    "</b>" +
    btn("💡", "hint", "round", 'aria-label="Hint" ' + (won ? "disabled" : "")) +
    '</div><div class="stage" data-drop>' +
    mascot("mini") +
    '<div class="centre">' +
    visual() +
    '</div></div><div role="status" class="feedback">' +
    (good ||
      (help
        ? q.hint +
          (help > 1
            ? " → " +
              (q.kind === "gems"
                ? q.answer + " left"
                : q.reveal || q.word || q.answer)
            : "")
        : errors
          ? "Try again!"
          : "&nbsp;")) +
    "</div>" +
    controls() +
    "</section>";
}
function persist() {
  Object.assign(state.current, { move, help, errors });
  if (!q.practice) save();
}
function check(ok) {
  if (won) return;
  if (!ok) {
    let delta = q.answer - total();
    errors++;
    help = Math.max(help, Math.min(2, errors));
    if (level.i < 4 && q.parts) {
      const wrong = move.findIndex((x, i) => x !== q.parts[i]);
      if (wrong >= 0) move = move.slice(0, wrong);
    }
    if (level.i > 4) move = [];
    if (q.kind === "gems") move = Array(q.take).fill(1);
    persist();
    if (level.i < 4) {
      draw("error");
      return sound(level.i === 1 ? "w" + q.answer : q.voice);
    }
    if (level.i === 4) return draw("error");
    draw();
    $(".play").classList.add("retry");
    if (["farm", "money"].includes(q.kind))
      $(".feedback").textContent =
        (delta > 0 ? "Not enough. " : "Too many! ") +
        (q.kind === "money"
          ? Math.abs(delta) + "p " + (delta > 0 ? "more." : "over.")
          : q.hint);
    sound(q.helpVoice || "c16");
    return;
  }
  won = true;
  remaining--;
  if (q.practice) {
    player.pause();
    return draw();
  }
  let independent = !errors && !help,
    now = Date.now();
  state.last = now;
  state.done++;
  state.wins += +independent;
  state.hints += +(help > 0);
  state.log.push({
    item: state.recent.at(-1),
    label:
      q.word ||
      q.parts?.join(q.kind === "spell" ? "" : " ") ||
      q.story?.split(".").at(-1) ||
      (q.kind === "picture"
        ? words[q.answer]
        : q.kind === "position"
          ? q.answer
          : q.prompt),
    ok: independent,
    errors,
    help,
    plays: state.current.plays,
    now,
  });
  state.log = state.log.slice(-120);
  delete state.current;
  update(state, independent, now);
  save();
  draw();
  if (level.i < 4) {
    player.pause();
    if (q.kind === "picture") return sound("w" + q.answer);
    if (q.kind !== "story") return sound(q.voice);
    return;
  }
  if (level.i === 4) {
    player.pause();
    return;
  }
  sound(q.kind === "picture" ? "w" + q.answer : "c17");
  for (let i = 0; i < 22; i++) {
    let f = document.createElement("i");
    f.className = "spark";
    f.style.cssText =
      "left:" +
      Math.random() * 97 +
      "%;animation-delay:" +
      Math.random() * 0.4 +
      "s";
    f.textContent = ["⭐", "✨", "🌟"][i % 3];
    root.append(f);
    setTimeout(() => f.remove(), 1700);
  }
}
function action(id, from) {
  const [cmd, arg] = id.split(":");
  switch (cmd) {
    case "tickle":
      return react(Math.random() < 0.5 ? "laugh" : "surprise");
    case "pip":
      $(".pip").animate(
        [
          { transform: "rotate(0)" },
          { transform: "translateY(-24px) rotate(-20deg)" },
          { transform: "rotate(12deg)" },
          { transform: "none" },
        ],
        550,
      );
      return;
    case "home":
      return home();
    case "subject":
      subject = +arg;
      localStorage.setItem(key() + ".subject", subject);
      return home();
    case "demo":
      if (+arg < 4) {
        level = levels.find((l) => l.id === arg + "-" + [0, 1, 1, 0][+arg]);
        const example = deck(level.i, level.j)[[0, 1, 1, 5][+arg]];
        state = {
          current: {
            q: { ...example, practice: true },
            errors: 0,
            help: 0,
            move: [],
            plays: 0,
          },
        };
        round = remaining = 1;
        return begin();
      }
      if (+arg === 4) {
        level = levels.find((l) => l.id === "4-1");
        state = {
          current: {
            q: { ...deck(4, 1).find((x) => x.start === 7), practice: true },
            errors: 0,
            help: 1,
            move: [],
            plays: 0,
          },
        };
        round = remaining = 1;
        return begin();
      }
      return lesson(+arg);
    case "game":
      return map(+arg);
    case "level":
      return enter(arg);
    case "report":
      return family();
    case "settings":
      return family(true);
    case "profile":
      profile = +arg;
      localStorage.setItem("pip.profile", profile);
      data = JSON.parse(localStorage.getItem(key()) || "{}");
      return home();
    case "export": {
      let a = document.createElement("a");
      a.href = URL.createObjectURL(
        new Blob([JSON.stringify(data)], { type: "application/json" }),
      );
      a.download = "pip-progress.json";
      a.click();
      setTimeout(() => URL.revokeObjectURL(a.href), 2000);
      return;
    }
    case "delete":
      if (
        confirm(
          "Delete Account for " +
            avatars[profile] +
            "? This permanently removes its local progress. Other players keep theirs.",
        )
      ) {
        localStorage.removeItem(key());
        localStorage.removeItem(key() + ".subject");
        data = {};
        home();
      }
      return;
    case "dictionary":
      return panel(
        "Listen & say",
        '<div class="flex">' +
          words.map((w, n) => btn(art(n) + " " + w, "hear:" + n)).join("") +
          "</div>",
      );
    case "hear":
      return sound("w" + arg);
    case "play":
      if (state.current) {
        state.current.plays++;
        if (!q.practice) save();
      }
      return sound(won && q.kind === "picture" ? "w" + q.answer : q.voice);
    case "hint":
      if (won) return;
      help = Math.min(2, help + 1);
      persist();
      draw();
      return sound(
        level.i === 1
          ? "w" + q.answer
          : level.i <= 4
            ? q.voice
            : q.helpVoice || q.voice,
      );
    case "next":
      if (!won) return;
      if (q.practice) return map(level.i);
      if (remaining) return begin();
      {
        let wins = state.log.slice(-round).filter((x) => x.ok).length;
        return panel(
          "Adventure complete",
          mascot("prize") +
            "<h2>" +
            wins +
            " / " +
            round +
            " on your own</h2><p>" +
            (round - wins) +
            " with support · " +
            medal(state) +
            "</p>" +
            btn(
              "Continue ▶",
              "level:" + recommend(data, Date.now(), subject).id,
              "green",
            ) +
            btn("Choose a game", "home"),
        );
      }
  }
  if (won) return;
  if (cmd === "pick") {
    let x = q.options[+arg];
    if (q.parts && move.includes(x)) return;
    if (!q.parts && !["farm", "money"].includes(q.kind))
      return check(x === q.answer);
    if (
      (q.parts && move.length >= q.parts.length) ||
      (q.kind === "farm" && move.length >= q.end - q.start + 2) ||
      (q.kind !== "farm" && move.length >= 20)
    )
      return;
    move.push(x);
  } else if (cmd === "gem") {
    move.push(1);
    if (move.length === q.take) sound("c20");
  } else if (cmd === "undo") move.pop();
  else if (cmd === "check")
    return check(
      q.parts ? move.join("|") === q.parts.join("|") : total() === q.answer,
    );
  persist();
  if (level.i <= 4) return draw(cmd, from);
  draw();
  if (cmd === "pick" || cmd === "gem") {
    let target = $(".centre");
    if (target && !matchMedia("(prefers-reduced-motion: reduce)").matches) {
      const el = document.createElement("span");
      el.className = "flying";
      el.textContent =
        { farm: "🍎", gems: "💎", money: q.options[+arg] + "p" }[q.kind] || "";
      if (!el.textContent) return;
      target.append(el);
      const a = el.animate(
        Array.from({ length: 19 }, (_, i) => {
          let t = i / 18;
          return {
            transform:
              "translate(" +
              -90 * (1 - t) +
              "px," +
              (140 * (1 - t) - 440 * t * (1 - t)) +
              "px) rotate(" +
              t * 300 +
              "deg)",
            opacity: 1 - t ** 6,
          };
        }),
        480,
      );
      a.onfinish = () => el.remove();
    }
  }
}
let drag;
root.onpointerdown = (e) => {
  if (drag || !e.isPrimary) return;
  let t = e.target.closest(".pick:not(:disabled),.onTree:not(:disabled)");
  if (!t) return;
  delete t.dataset.ignore;
  drag = { t, id: e.pointerId, x: e.clientX, y: e.clientY };
  t.setPointerCapture(e.pointerId);
};
root.onpointermove = (e) => {
  if (!drag || e.pointerId !== drag.id) return;
  let x = e.clientX - drag.x,
    y = e.clientY - drag.y;
  if (Math.hypot(x, y) > 10) {
    drag.moved = true;
    drag.t.style.transform = "translate(" + x + "px," + y + "px)";
    drag.t.style.zIndex = 9;
  }
};
root.onpointercancel = () => {
  if (drag) drag.t.removeAttribute("style");
  drag = null;
};
root.onpointerup = (e) => {
  if (!drag || e.pointerId !== drag.id) return;
  let { t, moved } = drag;
  root.onpointercancel();
  if (moved) {
    t.dataset.ignore = "1";
    setTimeout(() => delete t.dataset.ignore, 350);
    t.style.pointerEvents = "none";
    let dropped = document
      .elementFromPoint(e.clientX, e.clientY)
      ?.closest("[data-drop]");
    t.style.pointerEvents = "";
    if (dropped) action(t.dataset.id, { x: e.clientX, y: e.clientY });
  }
};
root.onclick = (e) => {
  let t = e.target.closest("button");
  if (!t && e.target.closest(".enFocus") && $(".wave")) return action("play");
  if (t && !t.dataset.ignore) {
    const r = t.getBoundingClientRect();
    action(t.dataset.id, { x: r.left + r.width / 2, y: r.top + r.height / 2 });
  }
};
home();
if ("serviceWorker" in navigator) navigator.serviceWorker.register("./sw.js");
