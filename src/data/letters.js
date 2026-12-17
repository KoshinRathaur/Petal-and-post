// Everything the letter composer offers: themes, papers, handwriting,
// stamps, wax seal colours and pressed-flower corners.

// Occasions come in two groups, shown separately in the composer.
// A theme can also carry a suggested `look` for the letter.
export const THEME_GROUPS = [
  { id: 'everyday', label: 'Everyday' },
  { id: 'romantic', label: 'Romantic' },
];

export const THEMES = [
  {
    id: 'appreciation',
    label: 'Appreciation',
    starters: [
      "I don't say it enough, but I notice everything you do.",
      "Thank you for being the steady one when I wasn't.",
      'Some help is too big for a thank-you card, so here are flowers.',
    ],
  },
  {
    id: 'friendship',
    label: 'Friendship',
    starters: [
      "You're still the first person I want to tell things to.",
      'Years go by and you are still my favourite person to talk to.',
      'Do you remember the night we stayed up talking until the birds started?',
    ],
  },
  {
    id: 'birthday',
    label: 'Birthday',
    starters: [
      'Happy birthday! Another year of you is good news for everyone.',
      'I hope this year is gentle with you and generous too.',
      "Here's to more cake, more laughing and less worrying.",
    ],
  },
  {
    id: 'congratulations',
    label: 'Congratulations',
    starters: [
      "You did it, and you made it look easy (I know it wasn't).",
      "I'm so proud of you I've told people who have never met you.",
      'All that work paid off. Enjoy every bit of this.',
    ],
  },
  {
    id: 'encouragement',
    label: 'Encouragement',
    starters: [
      "This part is hard, and you're doing better than you think.",
      "You don't have to have it all figured out today.",
      "I believe in you on the days you don't.",
    ],
  },
  {
    id: 'apology',
    label: 'Apology',
    starters: [
      "I'm sorry. I got it wrong, and you deserved better.",
      "I've been thinking about what I said, and I want to make it right.",
      "No excuses. I'm sorry, and I miss us.",
    ],
  },
  {
    id: 'justbecause',
    label: 'Just because',
    starters: ['No reason. I just thought of you.', 'I saw these and they reminded me of you.', 'A small something to brighten your week.'],
  },
  {
    id: 'compliment',
    label: 'Anonymous compliment',
    anonymous: true,
    starters: [
      "You probably don't know this, but you make every room lighter.",
      'Someone noticed how kind you are.',
      'Your laugh is one of the best sounds there is.',
    ],
  },

  /* ---------- romantic ---------- */
  {
    id: 'confession',
    group: 'romantic',
    label: 'Love confession',
    starters: [
      "I've wanted to tell you this for a long time, so here it is: I'm falling for you.",
      'Every time you laugh, I forget what I was going to say. I think that means something.',
      "I like you. Not as a friend. There, I said it.",
    ],
    look: { paper: 'blush', font: 'dancing', stamp: 'heart', seal: 'crimson', corners: 'rose' },
  },
  {
    id: 'proposal',
    group: 'romantic',
    label: 'Proposal',
    starters: [
      "I can't imagine a single future that doesn't have you in it.",
      "Every good day I've had lately has had you in it. Will you marry me?",
      "I'd choose you in every lifetime. Will you choose me back?",
    ],
    look: { paper: 'ruled', font: 'greatvibes', stamp: 'ring', seal: 'gold', corners: 'rose' },
  },
  {
    id: 'anniversary',
    group: 'romantic',
    label: 'Anniversary',
    starters: [
      "Another year with you, and I'd still choose you all over again.",
      "Happy anniversary. You're still my favourite person to come home to.",
      "Here's to us: the inside jokes, the hard days we got through, and all the good ones.",
    ],
    look: { paper: 'night', font: 'parisienne', stamp: 'rose', seal: 'gold', corners: 'forgetmenot' },
  },
  {
    id: 'missingyou',
    group: 'romantic',
    label: 'Missing you',
    starters: [
      "The distance is the worst part, but you're worth every mile.",
      "I miss you most in the small moments, when something funny happens and you're not there.",
      'Counting the days until I can see you again.',
    ],
    look: { paper: 'airmail', font: 'caveat', stamp: 'forgetmenot', seal: 'rose', corners: 'forgetmenot' },
  },
  {
    id: 'valentine',
    group: 'romantic',
    label: "Valentine's Day",
    starters: [
      "Happy Valentine's Day to the person who makes ordinary days feel special.",
      "I'm still not good at poems, but I'm very good at loving you.",
      "Be my Valentine? (You don't really have a choice.)",
    ],
    look: { paper: 'blush', font: 'dancing', stamp: 'heart', seal: 'crimson', corners: 'rose' },
  },
  {
    id: 'admirer',
    group: 'romantic',
    label: 'Secret admirer',
    anonymous: true,
    starters: [
      "You don't know who I am, but I notice you every day.",
      'Someone thinks you are wonderful. That someone is too shy to sign this.',
      "Just so you know, you've made someone's heart skip more than once.",
    ],
    look: { paper: 'night', font: 'aurore', stamp: 'butterfly', seal: 'lilac', corners: 'cherry' },
  },
];

export const LETTER_PAPERS = [
  { id: 'ruled', name: 'Ruled cream', bg: '#FBF6EA', ink: '#2F3B5C', accent: '#E0607A' },
  { id: 'airmail', name: 'Airmail', bg: '#FFFFFF', ink: '#26407F', accent: '#D9475E' },
  { id: 'blush', name: 'Blush', bg: '#FCE4EA', ink: '#6B2140', accent: '#E0607A' },
  { id: 'sage', name: 'Sage', bg: '#E5F1E1', ink: '#24452F', accent: '#4F7D52' },
  { id: 'night', name: 'Midnight', bg: '#1F2B4A', ink: '#F5DFA0', accent: '#F5C842' },
];

// `size` evens out how big each font looks at the same setting.
export const HANDWRITING = [
  { id: 'aurore', name: 'Romantic', family: "'La Belle Aurore', cursive", size: 1.15 },
  { id: 'caveat', name: 'Easy to read', family: "'Caveat Variable', cursive", size: 1.5 },
  { id: 'apple', name: 'Loopy', family: "'Homemade Apple', cursive", size: 0.98 },
  { id: 'dancing', name: 'Flowing', family: "'Dancing Script Variable', cursive", size: 1.35 },
  { id: 'greatvibes', name: 'Formal script', family: "'Great Vibes', cursive", size: 1.55 },
  { id: 'parisienne', name: 'Parisian', family: "'Parisienne', cursive", size: 1.35 },
  { id: 'patrick', name: 'Neat print', family: "'Patrick Hand', cursive", size: 1.3 },
  { id: 'kalam', name: 'Hindi & English', family: "'Kalam', cursive", size: 1.2, note: 'Also writes Devanagari' },
  { id: 'typewriter', name: 'Typewriter', family: "'Special Elite', monospace", size: 1.05 },
  { id: 'storybook', name: 'Storybook', family: "'Cormorant Garamond Variable', serif", size: 1.3, italic: true },
];

export const STAMPS = [
  { id: 'rose', name: 'Rose', bg: '#F9C9D3', flower: 'rose', variant: 'crimson' },
  { id: 'sunflower', name: 'Sunflower', bg: '#BFD7FA', flower: 'sunflower', variant: 'golden' },
  { id: 'butterfly', name: 'Butterfly', bg: '#FBE7A1', flower: 'butterfly', variant: 'blue' },
  { id: 'forgetmenot', name: 'Forget-me-not', bg: '#FFF4DC', flower: 'forgetmenot', variant: 'blue' },
  { id: 'heart', name: 'Heart', bg: '#FCE4EA' },
  { id: 'ring', name: 'Ring', bg: '#F9D7E0' },
  { id: 'none', name: 'No stamp' },
];

export const SEALS = [
  { id: 'crimson', name: 'Crimson', color: '#C2364D', shade: '#8A1F33' },
  { id: 'rose', name: 'Rose', color: '#E58AA0', shade: '#C2566F' },
  { id: 'lilac', name: 'Lilac', color: '#9B7FDB', shade: '#6C4FB8' },
  { id: 'gold', name: 'Gold', color: '#D9A520', shade: '#A27410' },
  { id: 'spruce', name: 'Spruce', color: '#2F5A4D', shade: '#1E3A33' },
];

export const CORNERS = [
  { id: 'lavender', name: 'Lavender', flower: 'lavender', variant: 'purple' },
  { id: 'daisy', name: 'Daisies', flower: 'daisy', variant: 'white' },
  { id: 'forgetmenot', name: 'Forget-me-nots', flower: 'forgetmenot', variant: 'blue' },
  { id: 'fern', name: 'Fern', flower: 'fern', variant: 'green' },
  { id: 'rose', name: 'Rosebuds', flower: 'rose', variant: 'crimson' },
  { id: 'cherry', name: 'Cherry blossom', flower: 'cherry', variant: 'pale' },
  { id: 'none', name: 'None' },
];

export const EMPTY_LETTER = {
  theme: 'appreciation',
  title: '',
  recipient: '',
  message: '',
  signature: '',
  anonymous: false,
  paper: 'ruled',
  font: 'aurore',
  signFont: 'same', // 'same' or a different handwriting for the signature
  stamp: 'rose',
  seal: 'crimson',
  corners: 'lavender',
  replyTo: '',
};

export const LIMITS = { title: 60, message: 1000, signature: 40 };
export const USERNAME_PATTERN = /^[a-z0-9_]{3,20}$/;

const find = (list, id) => list.find((x) => x.id === id) ?? list[0];
export const themesIn = (group) => THEMES.filter((t) => (t.group ?? 'everyday') === group);
export const getTheme = (id) => find(THEMES, id);
export const getLetterPaper = (id) => find(LETTER_PAPERS, id);
export const getHandwriting = (id) => find(HANDWRITING, id);
export const getStamp = (id) => find(STAMPS, id);
export const getSeal = (id) => find(SEALS, id);
export const getCorners = (id) => find(CORNERS, id);

// Check a letter before saving. Returns { field: 'what to fix' } (empty when fine).
export function validateLetter(letter) {
  const errors = {};
  const title = letter.title.trim();
  const message = letter.message.trim();
  if (!title) errors.title = 'Give your bouquet a name. They’ll see it on the envelope.';
  else if (title.length > LIMITS.title) errors.title = `Keep the name under ${LIMITS.title} characters.`;
  if (!message) errors.message = 'Write a few words. Even one line is enough.';
  else if (message.length > LIMITS.message) errors.message = `Letters can be up to ${LIMITS.message} characters.`;
  if (letter.recipient && !USERNAME_PATTERN.test(letter.recipient))
    errors.recipient = 'Usernames are 3 to 20 characters: lowercase letters, numbers and underscores.';
  if (letter.signature.length > LIMITS.signature) errors.signature = `Keep the signature under ${LIMITS.signature} characters.`;
  return errors;
}
