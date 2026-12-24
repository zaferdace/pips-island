import assert from "node:assert/strict";
import { existsSync } from "node:fs";
import {
  mathsVoice,
  shared,
  canPayWith,
  levels,
  names,
  deck,
  day,
  update,
  words,
  recommend,
} from "../engine.mjs";
let count = 0;
for (let n = 0; n < 50; n++)
  for (let l of levels) {
    let list = deck(l.i, l.j);
    assert(list.length >= 5);
    for (let q of list) {
      count++;
      assert(existsSync("voice/" + q.voice + ".mp3"), q.voice);
      assert(new Set(q.options).size === q.options.length, q.prompt);
      if (l.i > 4) assert.equal(mathsVoice(q), q.voice);
      if (q.kind === "train") assert.equal(q.options.length, 4);
      if (q.kind === "money") {
        const move = [];
        for (let amount = q.answer; amount;) {
          let v = [10, 5, 2, 1].find((x) => x <= amount && canPayWith(move, x));
          assert(v);
          amount -= v;
          move.push(v);
        }
        assert(!canPayWith([1, 1, 1], 1));
      }
      if (q.kind === "share") {
        const fair = Array.from(
          { length: q.answer * q.groups },
          (_, k) => k % q.groups,
        );
        assert(shared(q, fair));
        fair[0] = 1;
        assert(!shared(q, fair));
      }
      if (q.kind === "time")
        assert.equal(q.answer, q.hour + (q.half ? ":30" : ":00"));
      if (l.i === 4) {
        assert.equal(
          q.voice,
          l.j === 0
            ? "pick" + (q.answer - 2)
            : (l.j === 1 ? "ten" : "twenty") +
                ((l.j === 1 ? 10 : 20) - q.answer),
        );
        if (l.j === 3) assert.equal(q.options.length, 4);
      }
      if (l.i < 4) {
        if (q.kind === "spell")
          assert.equal(q.options.length, q.parts.length + 1);
        if (q.parts) assert(q.parts.every((x) => q.options.includes(x)));
        if (q.kind === "story") assert(q.story.endsWith("?"));
        if (q.kind === "picture") assert(words[q.answer]);
        if (l.i === 1) assert.notEqual(q.voice, q.helpVoice);
      }
      if (q.parts)
        assert.equal(
          q.parts.join(q.kind === "spell" ? "" : " ") +
            (q.kind === "spell" ? "" : "."),
          q.answer,
        );
      else if (!["money", "farm"].includes(q.kind))
        assert(q.options.includes(q.answer));
      if (q.kind === "picture") assert(q.options.every((x) => names[x]));
      if (q.kind === "train") {
        assert(!q.options.some((x) => x < 0 || x > 100 || q.train.includes(x)));
        let t = q.train.map((x) => (x === "?" ? q.answer : x));
        assert(t.every((x, i) => !i || x - t[i - 1] === t[1] - t[0]));
      }
      if (q.kind === "farm") assert.equal(q.start + q.answer, q.end);
      if (q.kind === "gems") assert.equal(q.total - q.take, q.answer);
    }
  }
let s = {},
  now = Date.now();
for (let ok of [1, 1, 1, 0, 0]) update(s, ok, now);
assert(!s.step);
for (let ok of [1, 1, 1, 1, 0]) update(s, ok, now);
assert.equal(s.step, 1);
assert.equal(s.due, now + day);
update(s, true, now);
assert.equal(s.batch.length, 0);
for (let t of [1, 7, 30]) {
  assert.equal(s.due, now + t * day);
  for (let i = 0; i < 2; i++) update(s, true, s.due);
}
assert(s.kept);
assert.equal(s.due, 0);
assert.equal(recommend({ "7-3": { due: 1 } }, now, 1).id, "7-3");
console.log("Validated", count, "generated tasks and review rules");
