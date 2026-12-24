export const words = [
  "cat",
  "dog",
  "fish",
  "sun",
  "hat",
  "apple",
  "bus",
  "cup",
  "ball",
  "bag",
  "book",
  "car",
  "duck",
  "frog",
  "ship",
  "sock",
  "pin",
  "hen",
  "chick",
  "ring",
  "moth",
  "rain",
  "feet",
  "moon",
  "goat",
  "sheep",
];
export const pictures =
  "🐱 🐶 🐟 ☀️ 🎩 🍎 🚌 ☕ ⚽ 🎒 📖 🚗 🦆 🐸 ⛵ 🧦 📌 🐔 🐥 💍 🦋 🌧️ 🦶🦶 🌙 🐐 🐑".split(
    " ",
  );
export const stories = [
  "Dog has a banana. Frog has an apple. Who has the apple?",
  "Dog wants cake. The cake is gone! Dog eats a carrot. What does Dog eat?",
  "Cat eats a pear. Then bread. Last, cheese. What does Cat eat first?",
  "Someone is in the box. It has long ears. It loves carrots. Who is it?",
  "The sun is hot. Cat puts on a hat. What does Cat wear?",
  "The bus stops. A dog gets off. A duck stays on. Who is still on the bus?",
  "The frog hops into a cup. The cup tips over. What tips over?",
  "The book is in a bag. The bag is in a car. Where is the bag?",
  "The moon is out. The sheep are asleep. Is it day or night?",
  "The goat kicks a ball. It lands in the pond. What lands in the pond?",
];
const sets = [
  "🐸 🐶 🐱",
  "🥕 🍰 🍎",
  "🍐 🍞 🧀",
  "🐰 🐷 🐸",
  "🎩 🧦 🎒",
  "🦆 🐶 🐸",
  "☕ 🐸 📖",
  "🚗 📖 🚌",
  "🌙 ☀️",
  "⚽ 🐐 🐸",
];
const written = [
  "A cat sits.",
  "A dog runs.",
  "The sun shines.",
  "The frog jumps.",
  "The duck swims.",
  "A bus stops.",
  "I see a ship.",
  "The goat eats grass.",
  "We go to school.",
  "She has a book.",
  "He has a hat.",
  "I love my dog.",
  "My bag is red.",
  "The moon is bright.",
  "The fish can swim.",
];
const punctuation = [
  "Where is my bag?",
  "The bus is here.",
  "Can you swim?",
  "Do you like apples?",
  "My dog is small.",
  "Is that your hat?",
  "The sun is hot.",
  "We can jump.",
  "Who has the ball?",
  "A cat is asleep.",
];
const positions = ["on", "under", "in", "beside", "above"];
const splits =
  "c-a-t p-i-n d-o-g b-u-s h-e-n s-u-n h-a-t b-a-g c-u-p d-u-ck sh-i-p f-i-sh ch-i-ck r-i-ng s-o-ck b-oo-k r-ai-n f-ee-t m-oo-n g-oa-t sh-ee-p".split(
    " ",
  );
export const games = [
  [
    "Sound Safari",
    "Listening",
    "Listen for words",
    "Similar sounds",
    "Where is the ball?",
  ],
  [
    "Reading Nest",
    "Word reading",
    "Short words",
    "Two letters, one sound",
    "Vowel teams",
  ],
  [
    "Dragon Blocks",
    "Spelling",
    "Build short words",
    "Build with digraphs",
    "Build with vowel teams",
  ],
  [
    "Story Castle",
    "Understanding",
    "Listen for details",
    "Order and meaning",
    "Build a sentence",
    "Full stops and questions",
  ],
  [
    "Apple Farm",
    "Addition",
    "Count to ten",
    "Make ten",
    "Bonds to twenty",
    "Missing numbers",
  ],
  [
    "Number Train",
    "Counting",
    "Count on",
    "Count back",
    "Count in steps",
    "Reverse steps",
  ],
  [
    "Pirate Island",
    "Subtraction",
    "Take away",
    "Subtract to twenty",
    "Find half",
    "Find a quarter",
  ],
  [
    "Pip’s Market",
    "Money & time",
    "Pay up to 10p",
    "Pay up to 20p",
    "On the hour",
    "Half past",
  ],
];
export const levels = games.flatMap((g, i) =>
  g.slice(2).map((label, j) => ({ id: i + "-" + j, i, j, label })),
);
export function shuffle(xs) {
  let a = xs.slice();
  for (let i = a.length - 1; i > 0; i--) {
    let j = Math.floor(Math.random() * (i + 1));
    [a[i], a[j]] = [a[j], a[i]];
  }
  return a;
}
const range = (n) => Array.from({ length: n }, (_, i) => i);
const item = (prompt, voice, answer, options, hint, extra = {}) => ({
  prompt,
  voice,
  answer,
  options: shuffle(options),
  hint,
  ...extra,
});
function numeric(prompt, voice, a, max, hint, extra = {}, skip = []) {
  let others = shuffle(
    range(max + 1).filter((x) => x !== a && !skip.includes(x)),
  ).sort((b, c) => Math.abs(a - b) - Math.abs(a - c));
  return item(prompt, voice, a, [a, ...others.slice(0, 2)], hint, extra);
}
export function deck(i, j) {
  if (i === 0 && j === 2)
    return positions.map((p, n) =>
      item(
        "Where is the ball?",
        "c" + (11 + n),
        p,
        [p, ...shuffle(positions.filter((x) => x !== p)).slice(0, 2)],
        [
          "It touches the top.",
          "Look below the box.",
          "Look inside the box.",
          "Look next to the box.",
          "Look higher, with a gap.",
        ][n],
        { kind: "position", reveal: p },
      ),
    );
  if (i === 0)
    return range(j ? 16 : 12).map((n) => {
      const groups = [
        [0, 4, 9],
        [1, 13, 15],
        [6, 7, 3],
        [2, 14, 6],
        [8, 10, 9],
        [11, 0, 8],
        [12, 1, 7],
        [5, 4, 6],
      ];
      let pool = j ? groups.find((g) => g.includes(n)) : null;
      let options = pool || [
        n,
        ...shuffle(range(16).filter((x) => x !== n)).slice(0, 2),
      ];
      return item(
        "Listen and choose",
        "w" + n,
        n,
        options,
        "Say it with Pip. " + words[n],
        { kind: "picture", reveal: pictures[n] },
      );
    });
  if (i === 1 || i === 2)
    return [splits.slice(0, 9), splits.slice(9, 16), splits.slice(16)][j].map(
      (s) => {
        let parts = s.split("-"),
          word = parts.join(""),
          n = words.indexOf(word);
        if (i === 1)
          return item(
            word,
            "c2",
            n,
            [
              n,
              ...shuffle(range(26).filter((x) => x !== n && x !== 20)).slice(
                0,
                2,
              ),
            ],
            parts.join(" · "),
            { kind: "picture", helpVoice: "w" + n, word },
          );
        return item("Build the word", "w" + n, word, parts, parts.join(" · "), {
          kind: "spell",
          parts,
          icon: pictures[n],
        });
      },
    );
  if (i === 3) {
    if (j < 2)
      return [
        [0, 1, 4, 6, 7],
        [2, 3, 5, 8, 9],
      ][j].map((n) => {
        let choices = sets[n].split(" ");
        return item(
          "Listen to the story",
          "s" + n,
          choices[0],
          choices,
          stories[n],
          { kind: "story", story: stories[n] },
        );
      });
    if (j === 2)
      return written.map((s) => {
        let parts = s.slice(0, -1).split(" ");
        return item(
          "Build a sentence",
          "c3",
          s,
          parts,
          "Start with “" + parts[0] + "”.",
          { kind: "sentence", parts },
        );
      });
    return punctuation.map((s) =>
      item(
        s.slice(0, -1) + " ___",
        "c23",
        s.at(-1),
        [".", "?"],
        s.endsWith("?") ? "It asks for an answer." : "It tells you something.",
      ),
    );
  }
  if (i === 4) {
    if (j === 3)
      return range(15).map((n) => {
        let a = 3 + n,
          b = 20 - a;
        return item(
          b + " + ? = 20",
          "twenty" + b,
          a,
          [...new Set([a, a - 1, a + 1, b, 20])].slice(0, 4),
          "Count on from " + b + " to 20.",
          { icon: "🍏".repeat(b) },
        );
      });
    return range(j === 0 ? 9 : j === 1 ? 10 : 18).map((n) => {
      let start = j ? n : 0,
        end = j === 1 ? 10 : j === 2 ? 20 : n + 2;
      return item(
        j ? start + " + ? = " + end : "Pick " + end + " apples",
        j === 0 ? "pick" + n : (j === 1 ? "ten" : "twenty") + start,
        end - start,
        [1],
        "Add one apple for each empty space.",
        { kind: "farm", start, end },
      );
    });
  }
  if (i === 5)
    return range(20).map((n) => {
      let step = (j >= 2 ? [2, 5, 10][n % 3] : 1) * (j % 2 ? -1 : 1),
        d = Math.abs(step),
        start =
          j < 2
            ? n * (j ? 5 : 1)
            : (Math.floor(n / 3) % ((101 / d - 4) | 0)) * d;
      let train = range(5).map((x) => start + (step < 0 ? 4 - x : x) * d),
        gap = j < 2 ? 4 : 1 + (n % 3);
      let a = train[gap];
      train[gap] = "?";
      return numeric(
        "Find the missing wagon",
        "c6",
        a,
        100,
        "Count " + (step > 0 ? "on" : "back") + " in " + d + "s.",
        { kind: "train", train },
        train,
      );
    });
  if (i === 6) {
    if (j < 2)
      return range(j ? 10 : 9).map((n) => {
        let total = n + (j ? 11 : 2),
          take = 1 + ((n * 3) % (total - 1));
        return numeric(
          total + " − " + take + " = ?",
          "c7",
          total - take,
          20,
          "Move " + take + " gems. Count the ones left.",
          { kind: "gems", total, take },
        );
      });
    let groups = j === 2 ? 2 : 4;
    return range(20 / groups).map((n) =>
      numeric(
        (j === 2 ? "Half" : "A quarter") + " of " + groups * (n + 1),
        "c22",
        n + 1,
        10,
        "Count just one of the " + groups + " equal groups.",
        { kind: "share", groups },
      ),
    );
  }
  if (j < 2)
    return range(10).map((n) =>
      item(
        "Pay " + (n + 1 + j * 10) + "p",
        "c8",
        n + 1 + j * 10,
        [1, 2, 5, 10],
        "Start with the largest coin that fits.",
        { kind: "money" },
      ),
    );
  return range(12).map((n) => {
    let a = n + 1 + (j === 3 ? ":30" : ":00");
    return item(
      "What time is it?",
      "c9",
      a,
      [
        a,
        n + 1 + (j === 3 ? ":00" : ":30"),
        ((n % 12) + 1 === 12 ? 1 : n + 2) + (j === 3 ? ":30" : ":00"),
      ],
      j === 3
        ? "Long hand on 6 means half past."
        : "Long hand on 12 means o’clock.",
      { kind: "time", hour: n + 1, half: j === 3 },
    );
  });
}
export const day = 86400000;
export function update(s, ok, now) {
  let review = !!s.due && now >= s.due;
  if ((s.due && !review) || s.kept) return;
  s.batch = [...(s.batch || []), ok];
  if (s.batch.length < (review ? 2 : 5)) return;
  let pass = s.batch.filter(Boolean).length >= (review ? 2 : 4);
  s.batch = [];
  if (pass) {
    s.step = (s.step || 0) + 1;
    if (s.step === 1) s.initial = now;
    s.kept = s.step === 4;
    s.due = s.kept
      ? 0
      : Math.max(now + day, s.initial + [0, 1, 7, 30][s.step] * day);
  } else if (review) s.due = now + day;
}
export function recommend(data, now, subject) {
  let subset = levels.filter(
    (l) => subject === undefined || (l.i < 4 ? 0 : 1) === subject,
  );
  let due = subset
    .filter((l) => data[l.id]?.due && data[l.id].due <= now)
    .sort((a, b) => data[a.id].due - data[b.id].due);
  return (
    due[0] ||
    subset.find((l) => !data[l.id]?.step) ||
    subset
      .slice()
      .sort((a, b) => (data[a.id]?.last || 0) - (data[b.id]?.last || 0))[0]
  );
}
