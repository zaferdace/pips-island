// Keep all evidence and progress in the same profile as the original four levels.
const reduced = () => matchMedia("(prefers-reduced-motion: reduce)").matches;
const fx = new Audio();
function playFX(name) {
  fx.pause();
  fx.src = "voice/" + name + ".mp3";
  fx.volume = 0.52;
  fx.play().catch(() => {});
}
const colours = ["#ffe047", "#f16846", "#fff6bc", "#55dcba", "#60aeff"];
export function celebrate() {
  const host = document.querySelector(".orchard");
  playFX("party");
  if (reduced()) return;
  for (let j = 0; j < 46; j++) {
    const p = document.createElement("i");
    p.className = "paper";
    p.style.background = colours[j % 5];
    p.style.left = (j % 2 ? 91 : 9) + "%";
    host.append(p);
    let dx = (j % 2 ? -1 : 1) * (10 + Math.random() * 75),
      height = 70 + Math.random() * 120;
    p.animate(
      Array.from({ length: 23 }, (_, n) => {
        let t = n / 22;
        return {
          transform:
            "translate(" +
            dx * t +
            "vw," +
            (40 * t - height * 3 * t * (1 - t)) +
            "vh) rotate(" +
            720 * t +
            "deg)",
          opacity: 1 - t ** 4,
        };
      }),
      {
        duration: 1250 + Math.random() * 650,
        delay: Math.random() * 180,
        fill: "both",
      },
    ).onfinish = () => p.remove();
  }
}
export function react(mode) {
  const pip = document.querySelector(".farmer");
  if (!pip) return;
  clearTimeout(pip.reset);
  pip.dataset.pose = mode;
  if (mode !== "victory") playFX("spring");
  if (!reduced())
    pip.animate(
      mode === "laugh"
        ? [
            { translate: "0 0" },
            { translate: "0 -4%", rotate: "5deg" },
            { translate: "0 0" },
          ]
        : [
            { translate: "0 0" },
            { translate: "0 -14%", rotate: "-9deg", offset: 0.32 },
            { translate: "0 0", offset: 0.72 },
            { translate: "0 -4%", rotate: "3deg" },
            { translate: "0 0" },
          ],
      {
        duration: mode === "laugh" ? 230 : 800,
        iterations: mode === "laugh" ? 4 : 1,
      },
    );
  if (mode !== "victory")
    pip.reset = setTimeout(() => (pip.dataset.pose = "ready"), 1650);
}
export function farmVoice(q) {
  if (q.kind !== "farm") return "twenty" + (20 - q.answer);
  if (q.end === 20) return "twenty" + q.start;
  return q.prompt.startsWith("Pick") ? "pick" + (q.end - 2) : "ten" + q.start;
}
export function orchard({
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
}) {
  const numeric = q.kind !== "farm",
    start = numeric ? 20 - q.answer : q.start,
    goal = numeric ? 20 : q.end;
  const amount = numeric ? (won ? q.answer : 0) : move.length;
  const count = start + amount;
  const missing = goal - count;
  const feedback = won
    ? "Spot on!"
    : event === "error"
      ? numeric
        ? "Count on to 20."
        : missing > 0
          ? "A few more!"
          : "Oops! Too many!"
      : help > 1
        ? numeric
          ? "Try " + q.answer
          : missing > 0
            ? "Add " + missing
            : missing < 0
              ? "Take out " + -missing
              : "Ready to check!"
        : help
          ? "Look for the empty spaces."
          : "";
  const prompt = won
    ? q.prompt.startsWith("Pick")
      ? goal + " apples!"
      : start + " + " + q.answer + " = " + goal
    : q.prompt.startsWith("Pick")
      ? q.prompt
      : start + " + ? = " + goal;
  const branch = numeric
    ? ""
    : Array.from({ length: 4 }, (_, i) =>
        btn(
          '<img alt="" draggable="false" src="art/fruit.webp">',
          "pick:0",
          "onTree apple" + i,
          'aria-label="Pick an apple" ' + (won ? "disabled" : ""),
        ),
      ).join("");
  const boxes = goal > 10 ? 2 : 1;
  const crates = Array.from({ length: boxes }, (_, b) => {
    const slots = Array.from({ length: 10 }, (_, n) => {
      let ix = b * 10 + n;
      let inside = ix < count;
      return (
        '<div class="cell ' +
        (ix < start ? "given" : "") +
        (inside ? " filled" : help && ix < goal ? " needed" : "") +
        (help && ix >= goal && inside ? " extra" : "") +
        '">' +
        (inside ? '<img alt="" draggable="false" src="art/fruit.webp">' : "") +
        "</div>"
      );
    }).join("");
    return '<div class="crate">' + slots + "</div>";
  }).join("");
  const overflow =
    count > boxes * 10
      ? '<strong class="overflow">+ ' + (count - boxes * 10) + "</strong>"
      : "";
  const actions = won
    ? btn(
        q.practice ? "Back to farm" : remaining ? "Next ▶" : "Finish ★",
        "next",
        "green",
      )
    : numeric
      ? q.options.map((x, i) => btn(x, "pick:" + i, "number pick")).join("")
      : btn(
          "↶ Undo",
          "undo",
          "take",
          'aria-label="Undo" ' + (move.length ? "" : "disabled"),
        ) + btn("Check ✓", "check", "green");
  const status =
    feedback ||
    (numeric
      ? "How many more to make 20?"
      : q.prompt.startsWith("Pick")
        ? "Tap or drag the apples"
        : "Add apples to make " + goal);
  if (!root.querySelector(".orchard") || event === "new") {
    root.innerHTML =
      '<section class="orchard"><div class="sky"></div><div class="bough">' +
      branch +
      "</div>" +
      btn("<i></i>", "tickle", "farmer", 'aria-label="Tickle Pip"') +
      '<div class="orchardHud"></div><div class="produce" data-drop></div><div class="farmBar"></div></section>';
    window.scrollTo(0, 0);
  }
  root.querySelectorAll(".onTree").forEach((x) => (x.disabled = won));
  const stage = root.querySelector(".orchard");
  stage.classList.toggle("harvested", won);
  stage.classList.toggle("two", boxes === 2);
  stage.classList.toggle("quiz", numeric);
  root.querySelector(".orchardHud").innerHTML =
    btn("‹", "home", "round", 'aria-label="Home"') +
    '<div class="instruction">' +
    btn(speaker, "play", "round", 'aria-label="Replay"') +
    "<strong>" +
    prompt +
    "</strong>" +
    btn("💡", "hint", "round", 'aria-label="Hint" ' + (won ? "disabled" : "")) +
    '</div><span class="progress">' +
    (q.practice
      ? "Try it"
      : round - remaining + (won ? 0 : 1) + " / " + round) +
    "</span>";
  root.querySelector(".produce").innerHTML =
    '<div class="label" role="status">' +
    status +
    '</div><div class="crates" aria-label="' +
    count +
    ' apples">' +
    crates +
    overflow +
    "</div>";
  root.querySelector(".farmBar").innerHTML = actions;
  if (event === "error") {
    react("surprise");
    if (!reduced())
      stage
        .querySelectorAll(".needed")
        .forEach((cell, i) =>
          cell.animate(
            [
              { scale: "1" },
              { background: "#fffaac", scale: "1.09" },
              { scale: "1" },
            ],
            { duration: 360, delay: i * 240 },
          ),
        );
  }
  if (won) {
    react("victory");
    celebrate();
  }
  if (event === "pick") {
    playFX("plop");
    let target = [...root.querySelectorAll(".filled img")].pop();
    if (from && target && !reduced()) {
      let r = target.getBoundingClientRect();
      let dx = from.x - r.x - r.width / 2,
        dy = from.y - r.y - r.height / 2;
      target.animate(
        Array.from({ length: 19 }, (_, i) => {
          let t = i / 18;
          return {
            transform:
              "translate(" +
              dx * (1 - t) +
              "px," +
              (dy * (1 - t) - 260 * t * (1 - t)) +
              "px) rotate(" +
              -45 * (1 - t) +
              "deg)",
          };
        }),
        { duration: 390 },
      );
    }
  }
}
