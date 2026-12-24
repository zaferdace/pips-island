import { shared, trainStep, canPayWith } from "./engine.mjs";
import { react, celebrate } from "./farm.mjs";
const repeat = (n, fn) => Array.from({ length: n }, (_, i) => fn(i)).join("");
const prop = (name) => '<i class="prop ' + name + '"></i>';
export function mathHint(q, move) {
  switch (q.kind) {
    case "train":
      return "rail13";
    case "time":
      return "rail9";
    case "money":
      return "rail12";
    case "share":
      return shared(q, move) ? "rail11" : q.voice;
    case "gems":
      return move.length === q.take ? "rail10" : q.voice;
  }
}
function dial(q, help) {
  const marks = repeat(
    12,
    (k) => '<b style="--angle:' + k * 30 + 'deg">' + (k || 12) + "</b>",
  );
  return (
    '<div class="dial ' +
    (help ? "focusHand" : "") +
    '">' +
    marks +
    '<i style="--angle:' +
    (q.hour * 30 + (q.half ? 15 : 0)) +
    'deg"></i><i class="minutes" style="--angle:' +
    (q.half ? 180 : 0) +
    'deg"></i></div>'
  );
}
function coin(x) {
  return '<span class="pence p' + x + '"><b>' + x + "p</b></span>";
}
export function maths({
  root,
  btn,
  speaker,
  q,
  level,
  round,
  remaining,
  move,
  won,
  help,
  event,
  from,
  art,
}) {
  const { kind, answer } = q;
  const ready =
    kind === "share"
      ? shared(q, move)
      : kind === "gems"
        ? move.length === q.take
        : true;
  const pick = (x, k) => btn(x, "pick:" + k, "pick digit");
  const undo = btn("↶ Undo", "undo", "", move.length ? "" : "disabled");
  const check = (label) =>
    btn(label + " ✓", "check", "green", move.length ? "" : "disabled");
  let title = q.prompt,
    scene = "",
    choices = q.options.map(pick).join(""),
    controls = "",
    tip = "",
    correct = answer;
  if (kind === "train") {
    const step = trainStep(q),
      gap = q.train.indexOf("?");
    title = "Which number is missing?";
    tip = help
      ? help > 1
        ? "From " +
          q.train[gap - 1] +
          (step > 0 ? " add " : " take away ") +
          Math.abs(step)
        : "Count " + (step > 0 ? "on" : "back") + " in " + Math.abs(step) + "s."
      : "Tap or drag a number to the train";
    const cars = q.train
      .map(
        (x, k) =>
          '<b style="--k:' +
          k +
          '" class="car ' +
          (k === gap ? "missing" : "") +
          '">' +
          (x === "?" ? (move[0] ?? "?") : x) +
          "</b>",
      )
      .join("");
    scene = '<div class="railway" data-drop>' + cars + prop("loco") + "</div>";
    controls = check("Go");
    correct = q.train.map((x) => (x === "?" ? answer : x)).join("  →  ");
  } else if (kind === "gems") {
    const blind = ready && level.j === 1 && !help && !won;
    scene =
      '<div class="treasure">' +
      repeat(
        q.total > 10 ? 2 : 1,
        (b) =>
          '<div class="frame">' +
          repeat(
            10,
            (k) =>
              "<i>" +
              (b * 10 + k < q.total
                ? blind
                  ? ""
                  : b * 10 + k < q.total - move.length
                    ? prop("jewel")
                    : "<s>×</s>"
                : "") +
              "</i>",
          ) +
          "</div>",
      ) +
      (blind ? "<strong>How many are left?</strong>" : "") +
      "</div>";
    tip = ready
      ? help
        ? "Count the blue gems."
        : "How many are left?"
      : "Give the parrot " + q.take + (q.take === 1 ? " gem" : " gems");
    if (!ready)
      choices =
        btn(prop("bird") + "Take one", "gem", "green birdBtn") +
        '<b class="counter">' +
        move.length +
        " / " +
        q.take +
        "</b>";
    correct = q.prompt.replace("?", answer);
  } else if (kind === "share") {
    let left = answer * q.groups - move.length;
    tip = ready
      ? "How many in one chest?"
      : left
        ? help
          ? "Give one to each chest in turn."
          : "Tap a chest to give it a gem"
        : "Unequal shares. Undo and try again.";
    scene =
      '<div class="stash">' +
      (left
        ? repeat(left, () => prop("jewel"))
        : ready
          ? "Equal shares!"
          : "Make the piles equal") +
      '</div><div class="chests">' +
      repeat(q.groups, (k) => {
        let n = move.filter((x) => x === k).length;
        return btn(
          prop("chest") +
            (ready && !won && !help
              ? '<span class="contents">' +
                repeat(n, () => prop("jewel")) +
                "</span>"
              : "<strong>" + n + "</strong>"),
          "deal:" + k,
          "boxDeal",
          (!left ? "disabled " : "") +
            'aria-label="Chest ' +
            (k + 1) +
            ", " +
            n +
            ' gems"',
        );
      }) +
      "</div>";
    if (!ready)
      choices =
        undo +
        btn("Start again", "resetShare", "", move.length ? "" : "disabled");
    correct = title + " = " + answer;
  } else if (kind === "money") {
    const paid = move.reduce((a, b) => a + b, 0),
      diff = answer - paid;
    tip =
      event === "error" || help
        ? diff === 0
          ? "Ready to pay"
          : diff < 0
            ? "Over by " + -diff + "p. Try Undo."
            : "You need " + diff + "p more."
        : "Tap or drag coins to pay";
    scene =
      '<div class="price">' +
      art([5, 28, 27, 26, 29, 30][(answer - 1) % 6]) +
      "<strong>" +
      answer +
      'p</strong></div><div class="till" data-drop><div class="paid">' +
      (move.length > 10
        ? move.length + " coins"
        : move.map(coin).join("") || "Drop coins here") +
      "</div><b>" +
      paid +
      'p</b></div><div class="ruler">' +
      repeat(
        21,
        (k) =>
          '<i class="' +
          (k <= paid ? "paidTick " : "") +
          (k === answer ? "target" : "") +
          '">' +
          (k % 5 === 0 ? k : "") +
          "</i>",
      ) +
      "</div>";
    choices = q.options
      .map((x, k) =>
        btn(
          coin(x),
          "pick:" + k,
          "pick cash",
          canPayWith(move, x) ? "" : "disabled",
        ),
      )
      .join("");
    controls = undo + check("Pay");
    correct =
      move.length > 6
        ? "Paid " + answer + "p"
        : move.map((v) => v + "p").join(" + ") +
          (move.length > 1 ? " = " + answer + "p" : "");
  } else {
    scene = dial(q, help);
    tip = help
      ? help > 1
        ? "The short hand shows the hour."
        : q.hint
      : "Choose the matching time";
    correct = q.half ? "Half past " + q.hour : q.hour + " o’clock";
  }
  if (event === "new" || !root.querySelector(".mGame")) {
    root.innerHTML =
      '<section class="orchard enGame mGame m' +
      kind +
      '"><div class="worldArt"></div>' +
      btn("<i></i>", "tickle", "farmer", 'aria-label="Tickle Pip"') +
      '<div class="orchardHud"></div><div class="mathStage"></div><div class="mathFooter"></div></section>';
    window.scrollTo(0, 0);
  }
  const stage = root.querySelector(".mGame");
  stage.classList.toggle("entering", event === "new");
  stage.classList.toggle("complete", won);
  stage.classList.toggle("assisted", !!help);
  stage.querySelector(".orchardHud").innerHTML =
    btn("‹", "home", "round", 'aria-label="Home"') +
    '<div class="instruction">' +
    btn(speaker, "play", "round", 'aria-label="Replay"') +
    "<strong>" +
    title +
    "</strong>" +
    btn("💡", "hint", "round", 'aria-label="Hint" ' + (won ? "disabled" : "")) +
    '</div><span class="progress">' +
    (q.practice
      ? "Try it"
      : round - remaining + (won ? 0 : 1) + " / " + round) +
    "</span>";
  stage.querySelector(".mathStage").innerHTML = scene;
  stage.querySelector(".mathFooter").innerHTML =
    '<div class="label" role="status">' +
    (won ? correct : tip) +
    '</div><div class="mathRow">' +
    (won
      ? btn(
          q.practice ? "Back to game" : remaining ? "Next ▶" : "Finish ★",
          "next",
          "green",
        )
      : choices) +
    "</div>" +
    (!won && controls ? '<div class="mathRow">' + controls + "</div>" : "");
  if (won) {
    react("victory");
    celebrate();
  }
  if (event === "error") react("surprise");
  if (matchMedia("(prefers-reduced-motion: reduce)").matches) return;
  if (event === "gem") {
    let el = document.createElement("i");
    el.className = "prop jewel flyGem";
    stage.append(el);
    const rect = stage
      .querySelectorAll(".frame > i")
      [q.total - move.length].getBoundingClientRect();
    el.animate(
      [
        { left: rect.x + "px", top: rect.y + "px" },
        { left: "48%", top: "16%", rotate: "90deg" },
        { left: "82%", top: "9%", scale: 0, rotate: "270deg" },
      ],
      { duration: 600 },
    ).onfinish = () => el.remove();
  }
  if (event === "deal")
    stage
      .querySelectorAll(".boxDeal")
      [move.at(-1)].animate(
        [{ scale: 1 }, { scale: 1.14, rotate: "5deg" }, { scale: 1 }],
        280,
      );
  if (event === "pick" && from) {
    const el = stage.querySelector(".missing,.paid .pence:last-child");
    if (el) {
      const r = el.getBoundingClientRect();
      el.animate(
        [
          {
            translate:
              from.x -
              r.left -
              r.width / 2 +
              "px " +
              (from.y - r.top - r.height / 2) +
              "px",
          },
          { translate: "0 -10px" },
          { translate: "0 0" },
        ],
        320,
      );
    }
  }
}
