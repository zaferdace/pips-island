import { names, pictures, words } from "./engine.mjs";
import { react, celebrate } from "./farm.mjs";
const positions = ["on", "under", "in", "beside", "above"];
const icons = [...pictures, "🥕", "🍰", "🍐", "🍞", "🧀", "🐰", "🐷"];
const imageId = (x) => (typeof x === "number" ? x : icons.indexOf(x));
const hints = [
  "Who had the apple, not the banana?",
  "The cake was gone. Look for a vegetable.",
  "First means before the bread.",
  "Find the animal with long ears.",
  "What goes on your head?",
  "The dog got off. Who stayed?",
  "What was the frog sitting in?",
  "Where was the bag, not the book?",
  "Think about when you sleep.",
  "Look for the thing the goat kicked.",
];
export function promptVoice(q, l) {
  if (l.i === 1) return "tale8";
  if (q.kind === "position") return "line" + (25 + positions.indexOf(q.answer));
  if (q.kind === "sentence" && q.voice === "c3") return "tale10";
  if (l.i === 3 && l.j === 3 && q.voice === "c23") return "tale9";
  return q.voice;
}
function box(p) {
  return (
    '<span role="img" aria-label="Ball ' +
    p +
    ' the box" class="boxPic pos-' +
    p +
    '"><i></i><b></b></span>'
  );
}
export function english({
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
}) {
  const { i, j } = level,
    read = i === 1,
    spell = i === 2,
    story = q.kind === "story",
    pos = q.kind === "position",
    punct = i === 3 && j === 3;
  const number = round - remaining + (won ? 0 : 1);
  const title = read
    ? "Read and match"
    : pos
      ? "Find the ball"
      : punct
        ? "Full stop or question mark?"
        : q.prompt;
  const answer =
    story || q.kind === "picture"
      ? names[imageId(q.answer)]
      : pos
        ? "The ball is " + q.answer + " the box."
        : punct
          ? q.prompt.replace(" ___", q.answer)
          : q.answer;
  let clue = "";
  if (help) {
    clue = story
      ? hints[+q.voice.slice(1)] || q.hint
      : q.parts
        ? move.length < q.parts.length
          ? "Next, try “" + q.parts[move.length] + "”."
          : "Check your order."
        : q.hint;
    if (help > 1 && !q.parts) clue = answer;
  }
  const editing = !!q.parts;
  if (editing && help && move.some((x, k) => q.parts[k] !== x))
    clue = "Use Undo. Check the first different block.";
  const text = won
    ? help
      ? "Together!"
      : "Brilliant!"
    : clue ||
      (editing
        ? "Tap or drag the blocks"
        : read
          ? "Which picture matches?"
          : story
            ? "Tap your answer"
            : punct
              ? "Choose the missing mark"
              : pos
                ? "Listen and choose"
                : "Tap the matching picture");
  const slots = editing
    ? '<div class="wordSlots" data-drop>' +
      q.parts
        .map(
          (x, k) =>
            '<b class="' +
            (k === move.length ? "here" : "") +
            '">' +
            (move[k] || "") +
            "</b>",
        )
        .join("") +
      (spell ? "" : "<span>.</span>") +
      "</div>"
    : "";
  let focus = won
    ? "<strong>" + answer + "</strong>"
    : story
      ? '<div class="storyBook">' +
        q.story.replace(/([^.!?]+\?)$/, "<strong>$1</strong>") +
        "</div>"
      : read
        ? "<strong>" + q.word + "</strong>"
        : spell
          ? art(words.indexOf(q.answer))
          : punct
            ? "<strong>" + q.prompt.replace(" ___", " …") + "</strong>"
            : editing
              ? ""
              : '<div class="wave" aria-hidden="true">' +
                Array.from(
                  { length: 11 },
                  (_, k) =>
                    '<i style="--k:' +
                    k +
                    ";height:" +
                    [24, 48, 70, 43, 82, 100, 65, 38, 60, 40, 20][k] +
                    '%"></i>',
                ).join("") +
                "</div>";
  let choices = q.options
    .map((x, k) => {
      let pic = story || q.kind === "picture";
      const shown = pos ? box(x) : pic ? art(imageId(x)) : x;
      return btn(
        shown,
        "pick:" + k,
        "pick " +
          (pic || pos ? "flashcard" : punct ? "mark" : "block") +
          (won && x === q.answer ? " right" : ""),
        (won || (editing && move.includes(x)) ? "disabled " : "") +
          (punct
            ? 'aria-label="' + (x === "." ? "Full stop" : "Question mark") + '"'
            : ""),
      );
    })
    .join("");
  let controls = won
    ? btn(
        q.practice ? "Back to game" : remaining ? "Next ▶" : "Finish ★",
        "next",
        "green",
      )
    : editing
      ? btn("↶ Undo", "undo", "", move.length ? "" : "disabled") +
        btn(
          "Check ✓",
          "check",
          "green",
          move.length === q.parts.length ? "" : "disabled",
        )
      : "";
  if (event === "new" || !root.querySelector(".enGame")) {
    root.innerHTML =
      '<section class="orchard enGame world' +
      i +
      " " +
      (editing ? "building" : "") +
      " " +
      (story ? "tales" : "") +
      '"><div class="worldArt"></div>' +
      btn("<i></i>", "tickle", "farmer", 'aria-label="Tickle Pip"') +
      '<div class="orchardHud"></div><div class="enFocus"></div><div class="enBottom"></div></section>';
    window.scrollTo(0, 0);
  }
  const stage = root.querySelector(".enGame");
  stage.classList.toggle("solved", won);
  stage.querySelector(".orchardHud").innerHTML =
    btn("‹", "home", "round", 'aria-label="Home"') +
    '<div class="instruction">' +
    btn(speaker, "play", "round", 'aria-label="Replay"') +
    "<strong>" +
    title +
    "</strong>" +
    btn("💡", "hint", "round", 'aria-label="Hint" ' + (won ? "disabled" : "")) +
    '</div><span class="progress">' +
    (q.practice ? "Try it" : number + " / " + round) +
    "</span>";
  stage.querySelector(".enFocus").innerHTML = focus
    ? '<div class="bubble">' + focus + "</div>"
    : "";
  stage.querySelector(".enBottom").innerHTML =
    '<div class="label" role="status">' +
    text +
    "</div>" +
    slots +
    (!won || !editing ? '<div class="choices">' + choices + "</div>" : "") +
    (controls ? '<div class="enControls">' + controls + "</div>" : "");
  if (event === "error") react("surprise");
  if (won) {
    react("victory");
    celebrate();
  }
  if (matchMedia("(prefers-reduced-motion:reduce)").matches) return;
  if (event === "pick" && from) {
    const tile = stage.querySelectorAll(".wordSlots b")[move.length - 1];
    const r = tile.getBoundingClientRect();
    tile.animate(
      [
        {
          transform:
            "translate(" +
            (from.x - r.left - r.width / 2) +
            "px," +
            (from.y - r.top - r.height / 2) +
            "px) rotate(-12deg)",
        },
        { transform: "translateY(-9px)" },
        { transform: "none" },
      ],
      { duration: 310 },
    );
  }
  if (event === "new")
    stage
      .querySelectorAll(".choices button")
      .forEach((el, k) =>
        el.animate(
          [
            { translate: "0 24px", opacity: 0.82 },
            { translate: "0 -5px" },
            { translate: "0 0", opacity: 1 },
          ],
          { delay: k * 60, duration: 320, fill: "backwards" },
        ),
      );
}
