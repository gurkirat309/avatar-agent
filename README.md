# Nell

**A lip-reading partner with a face.** You have a live conversation with Nell, and every time you understand her she gets quieter, until there is no sound at all and only her face is left.

### ▶ [Talk to Nell: nell-lip-reading.vercel.app](https://nell-lip-reading.vercel.app)

Nothing to install. Best in Chrome or Edge with the sound on. If your microphone doesn't work, type.

[![Nell and the four scenes you can practise](docs/start.png)](https://nell-lip-reading.vercel.app)

## Who she is

For thirty-one years Nell was the prompter in a small theatre: she sat in the wings and mouthed forgotten lines to actors, silently, so the audience never knew. She is dry, patient and a little mischievous. She never says "never mind", because people with hearing loss hear that all day. She is an AI character and says so if asked.

She is for people who are losing their hearing, and for the families and colleagues who want to know what it is like. Lip-reading is hard to practise: it needs a patient person who will repeat themselves exactly, at any speed, with no sound, without getting tired.

## Why a face, and not a voice or a chat window

Take the face away and there is nothing left. A voice is the thing she is teaching you to do without. A chat window would print the answer. Here the face is not decoration on a conversation, it is the only channel the message travels through.

It also lets her do what a human partner cannot: turn her voice down to exactly 12%, say a line again with identical lips, or slow down without exaggerating.

## What a conversation is like

![Nell mouthing a line, with a note about two words that look alike](docs/conversation.png)

1. Pick a scene: a coffee counter, a clinic desk, a station platform or a family dinner.
2. Nell speaks to you, then mouths a question. The dashes show how many words it has.
3. **Answer it, as you would in life.** Speak or type. "Cold, please" proves you read "Do you want that hot or cold?"
4. Her voice drops a step: full, low, whisper, lips only.

Things she does on purpose:

- **She catches bluffing.** Nodding along is how many people cope with not hearing. Her questions can't be answered with "yes", so when you try, she notices.
- **She explains honest mistakes.** "Fifteen" and "fifty" look almost the same on anyone's lips. The app works that out from the actual sounds and tells you it wasn't your fault.
- **She offers real repair strategies:** again, slower, another way, one word, tell me. These are what lip-reading classes teach people to ask for.

![The result at the end of a scene](docs/result.png)

The [mouth chart](public/shapes.html) shows every shape she makes, and which sounds share one.

![The mouth chart](docs/mouth-chart.png)

## Run it

You need Windows and Node 22 or newer. There is nothing to install.

```powershell
npm start
```

Open http://localhost:4173.

### Two brains

| | Rehearsed scenes | Live conversation |
|---|---|---|
| Needs | nothing | a free [Groq](https://console.groq.com/keys) key |
| Nell's lines | written ahead, 4 scenes of 5 lines | made up as you talk, following what you said |
| Hearing you | the browser's speech service (Chrome, Edge) | Whisper, through Groq, in any browser |

For live conversation, copy `.env.example` to `.env`, put your key in it, and start again. The key stays on your computer and is never sent to the page.

### The hosted version

[nell-lip-reading.vercel.app](https://nell-lip-reading.vercel.app) plays the rehearsed scenes only. A public site can't use the Windows voice, so it uses recorded clips and runs entirely in the browser. It has no server and no key. After changing a scene, run `npm install` and `npm run record` on Windows to record the clips again.

## How it works

```
 you speak ──► cut at the pause ──► speech to text ─┐
 you type ──────────────────────────────────────────┤
                                                    ▼
                             lip check: which of your words look like hers?
                                                    ▼
                                      Nell decides what to say
                                                    ▼
                  voice engine: sound + the exact time of every phoneme
                                                    ▼
                mouth: 25 shapes, blended, on the same clock as the sound
```

- **The mouth** ([mouth.js](public/mouth.js)) turns timed phonemes into eight controls such as jaw, rounding, lip press and tongue. Neighbouring sounds blend, so the *t* in "too" is rounder than the *t* in "tea". Lips always fully meet on *p*, *b* and *m*, however fast she talks.
- **The face** ([face.js](public/face.js)) is drawn in SVG, not a video, so every lip position is under control. She looks at you, nods when you start talking, and never blinks during a line.
- **The lip check** ([lipcheck.js](public/shared/lipcheck.js)) compares your words with hers as mouth shapes. It is plain code, so the claim "those two look the same" never comes from a language model.
- **The conversation** ([session.js](public/shared/session.js)) handles fading, scoring and help. Asking for help never waits for a model.

`npm test` checks the mouth, the lip check, the scenes and the recordings.

## Good to know

- Nell's mouth follows the usual groupings of which sounds look alike, but no lip-reading teacher has reviewed it. It is practice, not therapy or medical advice.
- She has a US English voice and mouth. The voice is the one built into Windows, so it sounds a little robotic. That bothers people less as it fades.
- Spoken answers go to Groq, or to your browser's speech service, to become text. Typing avoids both. Brave has no speech service of its own, so there you need a Groq key or the keyboard.
- Conversations are saved only when someone presses Save at the end.

Trying it with someone? Use the [tester sheet](TESTER.md).
