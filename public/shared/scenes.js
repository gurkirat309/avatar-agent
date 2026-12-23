// The scenes Nell can play. `accept` is only used by the rehearsed brain (no key);
// with a key, the model plays the same scene freely and judges the answers itself.
export const SCENES = {
  cafe: {
    title: 'The coffee counter',
    blurb: 'A queue behind you and a very loud espresso machine.',
    intro: "I'm behind the coffee counter and the grinder is roaring. Watch my mouth, then answer me as you would in the shop.",
    lines: [
      { text: 'Do you want that hot or cold?', another: 'Hot, or iced?', keyword: 'hot', accept: /\b(hot|cold|iced?|warm)\b/ },
      { text: 'Small, medium or large?', another: 'What size would you like?', keyword: 'large', accept: /\b(small|medium|large|big|regular|biggest|smallest)\b/ },
      { text: 'Is it for here or to take away?', another: 'Are you staying, or going?', keyword: 'away', accept: /\b(here|take|away|go|going|out|sit|stay|staying|in)\b/ },
      { text: 'We have no lemon cake. Carrot or chocolate?', another: 'Which cake, chocolate or carrot?', keyword: 'cake', accept: /\b(carrot|chocolate|neither|both|no cake|none)\b/ },
      { text: 'Will you pay by cash or card?', another: 'How are you paying?', keyword: 'pay', accept: /\b(cash|card|phone|upi|tap|contactless)\b/ },
    ],
  },
  clinic: {
    title: 'The clinic desk',
    blurb: 'The place where misreading one word matters most.',
    intro: "I'm on the front desk at the clinic, and I will not raise my voice about your business. Read me.",
    lines: [
      { text: 'How long have you felt unwell?', another: 'When did this start?', keyword: 'long', accept: /\b(days?|weeks?|months?|years?|hours?|yesterday|since|morning|today|last|ages)\b/ },
      { text: 'Which arm hurts, left or right?', another: 'Is it your right arm, or your left?', keyword: 'arm', accept: /\b(left|right|both|neither)\b/ },
      { text: 'Do you take it before or after food?', another: 'Do you eat first, or after?', keyword: 'food', accept: /\b(before|after|empty|with|first|during)\b/ },
      { text: 'Is morning or evening better for you?', another: 'What time of day suits you?', keyword: 'evening', accept: /\b(morning|evening|afternoon|either|night|noon|any ?time)\b/ },
      { text: 'Sit by the window. Where should you sit?', another: 'Your seat is near the window. Where is it?', keyword: 'window', accept: /\bwindow\b/ },
    ],
  },
  station: {
    title: 'Platform change',
    blurb: 'The announcement was useless. I am your only hope.',
    intro: "The loudspeaker has just said something nobody understood. I'm the guard on the far platform, and I'm mouthing it to you.",
    lines: [
      { text: 'Where are you going, north or south?', another: 'Is it the north train, or the south?', keyword: 'south', accept: /\b(north|south)\b/ },
      { text: 'Your train is on platform four. Which platform?', another: 'Go to number four. What number?', keyword: 'platform', accept: /\b(four|for|4)\b/ },
      { text: 'It leaves in fifteen minutes. How long have you got?', another: 'You have a quarter of an hour. How long?', keyword: 'minutes', accept: /\b(fifteen|15|quarter)\b/ },
      { text: 'One way, or return?', another: 'Are you coming back again?', keyword: 'return', accept: /\b(one way|single|return|round|coming back|not coming)\b/ },
      { text: 'Window seat or aisle?', another: 'Where do you like to sit?', keyword: 'window', accept: /\b(window|aisle|i'll|either|middle)\b/ },
    ],
  },
  dinner: {
    title: 'Family dinner',
    blurb: 'Six people talking at once. This is the hard one.',
    intro: "Big family table, everybody talking over everybody. I'm across from you, and I've got gossip.",
    lines: [
      { text: 'Would you like rice or bread?', another: 'Bread, or rice?', keyword: 'rice', accept: /\b(rice|bread|both|neither)\b/ },
      { text: 'Your cousin Mark is getting married. Who is?', another: 'Mark has a wedding soon. Who has?', keyword: 'married', accept: /\bmark\b/ },
      { text: 'Did you come by bus or by car?', another: 'How did you get here?', keyword: 'bus', accept: /\b(bus|car|train|walk(ed)?|bike|auto|cab|taxi|metro|drove|flew)\b/ },
      { text: 'Are you more like your mother or your father?', another: 'Who are you like, your father or your mother?', keyword: 'mother', accept: /\b(mother|father|mum|mom|dad|amma|appa|both|neither)\b/ },
      { text: 'Tea or coffee after this?', another: 'Coffee, or a cup of tea?', keyword: 'coffee', accept: /\b(tea|coffee|chai|neither|both|water)\b/ },
    ],
  },
};
export const LINES_PER_SCENE = 5;
