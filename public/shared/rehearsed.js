// Nell without a model behind her: fixed scenes, honest grading, no internet.
import { SCENES } from './scenes.js';

const READ = ['Got it in one.', "Yes. You're watching now, not just listening.", 'Exactly what I said.', 'There you are. You could do this in the dark. Well, no.', 'Clean as a whistle.'];
const MISSED = [
  "Not quite. Don't chase every word, catch the shape of the question. Again.",
  "Still not it, and that's fine. I'll put it another way.",
];
const BLUFF = /^(yes|yeah|yep|yup|no|nope|ok|okay|sure|right|mm+|uh ?huh|of course|great|fine|thanks|thank you)[.!, ]*$/;

export class RehearsedBrain {
  name = 'rehearsed';
  constructor(sceneId) { this.scene = SCENES[sceneId]; this.at = 0; }

  #line(i = this.at) { const l = this.scene.lines[i]; return l ? { text: l.text, another: l.another, keyword: l.keyword } : null; }

  async open() { return { say: this.scene.intro, line: this.#line(), face: 'warm' }; }

  async reply({ text, line, lips, told }) {
    const current = this.scene.lines[this.at];
    if (!current) return { verdict: 'chat', say: "That's this scene done. Pick another whenever you like.", line: null, face: 'warm' };
    const said = text.toLowerCase();
    if (current.accept.test(said) || lips.similarity >= 0.85) {
      const react = told ? 'Good. Now you know what that one looks like.' : READ[this.at % READ.length];
      this.at++;
      const next = this.#line();
      return next
        ? { verdict: 'yes', say: react, line: next, face: 'proud' }
        : { verdict: 'yes', say: `${react} And that's the scene. Curtain.`, line: null, face: 'proud' };
    }
    if (BLUFF.test(said)) {
      return { verdict: 'no', say: "Ah. That was a polite nod, and I've seen a thousand of them. It wasn't a yes or no question. Watch again.", line, face: 'amused' };
    }
    if (lips.lookalikes.length) return { verdict: 'partly', say: 'So close. Look at the shape of it once more.', line, face: 'curious' };
    if (lips.similarity >= 0.45) return { verdict: 'partly', say: 'You have most of it. Once more, same words.', line, face: 'curious' };
    const again = line.tries >= 1;
    return { verdict: 'no', say: MISSED[again ? 1 : 0], line: again ? { ...line, text: line.another, another: line.text } : line, face: 'warm' };
  }
}
