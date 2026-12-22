import type { Lesson } from '../lesson'
import { start } from './start'
import { blocks, type Block } from './course'

type QuestionText = Pick<Lesson['questions'][number], 'ask' | 'options' | 'why'>
type LessonText = Pick<Lesson, 'title' | 'intro' | 'steps' | 'example' | 'practice' | 'solution'> & {
  questions: QuestionText[]
}

function question(ask: string, options: QuestionText['options'], why: string): QuestionText {
  return { ask, options, why }
}

const text: Record<string, LessonText> = {
  cia: {
    title: 'Who saw your grade?',
    intro: 'You scored 92 points. Imagine three things that could happen in Moodle. Each affects a different property of information security.',
    steps: [
      'C stands for confidentiality. Someone without permission sees your grade. Who is allowed to read the data?',
      'I stands for integrity. Someone silently changes 92 to 29. Can you trust the data to be accurate?',
      'A stands for availability. The site goes down during the exam. Can you use the service when you need it?',
    ],
    example: 'Unauthorized viewing → C\nUndetected alteration → I\nService outage → A',
    practice: 'Your assignment is stored in an encrypted file. The drive fails and there is no other copy. Which property is affected?',
    solution: 'Availability. You need a backup and a tested way to restore it. Nothing in the scenario says someone else read the file.',
    questions: [
      question('The amount on a receipt silently changes from ₸500 to ₸5,000. Which property was violated?', ['Availability', 'Integrity', 'Confidentiality'], 'The receipt contents changed. That is an integrity problem.'),
      question('A student reads private feedback meant for someone else. Which property was violated?', ['Integrity', 'Availability', 'Confidentiality'], 'An unauthorized person saw the information.'),
      question('Which property does a standby server support during an outage?', ['Availability', 'Integrity', 'Confidentiality'], 'A standby server lets the service keep operating.'),
    ],
  },
  keys: {
    title: 'How to read a secret message',
    intro: 'You send your friend HELLO. During transmission, the visible text is KHOOR. How does your friend recover the original word?',
    steps: [
      'Plaintext is the original message. Encryption turns it into ciphertext. Decryption restores the original message.',
      'In the toy Caesar cipher, the rule is to shift letters around the alphabet. The key 3 specifies how many positions to move.',
      'Kerckhoffs’s principle says an encryption system should remain secure even if its algorithm is public. The Caesar cipher has too few keys for real protection.',
    ],
    example: 'H → I → J → K\nE → F → G → H\nHELLO + 3 → KHOOR\nKHOOR - 3 → HELLO',
    practice: 'Can you send your friend the key in the same unencrypted message if an observer can read the whole channel?',
    solution: 'That would expose the secret. Symmetric encryption requires both parties to hold the same secret key. A later lesson covers how to agree on one.',
    questions: [
      question('In HELLO → KHOOR, what is KHOOR?', ['Ciphertext', 'Key', 'Plaintext'], 'It is the output of encryption.'),
      question('What must stay secret in a secure symmetric encryption system?', ['The cipher’s name', 'The algorithm’s rules', 'The shared key'], 'Kerckhoffs’s principle allows the algorithm to be public.'),
    ],
  },
  auth: {
    title: 'Who really sent the message?',
    intro: 'A message in your chat claims to be from your teacher and says the exam was canceled. How can you verify who sent it?',
    steps: [
      'Authentication verifies an identity or a source. Anyone can copy a display name.',
      'A passive observer only listens. An active party can alter, replay or inject messages.',
      'A signature verified against the sender’s trusted public key binds that key to the exact message. It can provide evidence of origin in a dispute, supporting non-repudiation.',
    ],
    example: 'Who sent it? → authenticity\nWhat changed? → integrity\nHow can we provide evidence of origin? → signature',
    practice: 'Two people share one secret for authenticating messages. Can a third person tell which of the two created a given authentication tag?',
    solution: 'No. Both participants know the secret and can create the tag. Evidence of authorship calls for another mechanism, such as individual digital signatures.',
    questions: [
      question('What does authentication verify at sign-in?', ['Whether the site is available', 'The identity of the person signing in', 'The number of bytes in the password'], 'Authentication verifies identity. Authorization determines permissions.'),
      question('Which action is active?', ['Altering a message', 'Only listening', 'Only recording traffic'], 'Altering a message involves intervening in the transmission.'),
    ],
  },
  ascii: {
    title: 'Writing OA with zeros and ones',
    intro: 'The letter O has the ASCII value 79. Imagine eight switches, each with a different weight. A one includes the weight and a zero leaves it out.',
    steps: [
      'From left to right the weights are 128, 64, 32, 16, 8, 4, 2 and 1. Start with the largest weight that fits in the remaining value.',
      '79 - 64 = 15. Add weights 8, 4, 2 and 1 to get 01001111.',
      'To write hex, split the byte into two groups. 0100 gives 4 and 1111 gives 15, written as F. The result is 4F. For A, use weights 64 and 1.',
      'ASCII maps characters to numbers using a public encoding rule. It requires no secret key.',
    ],
    example: 'O → 79 → 0100 1111 → 4F\nA → 65 → 0100 0001 → 41\n\nPress Shift + Enter in Jupyter\nfor c in "OA":\n    print(c, ord(c), f"{ord(c):08b}", f"{ord(c):02X}")',
    practice: 'Turn O into A. Which three weights do you turn off? Work it out first.',
    solution: '79 - 65 = 14. Turn off 8, 4 and 2. The remaining weights are 64 and 1, adding up to 65.',
    questions: [
      question('What is 00001011 in decimal?', ['13', '10', '11'], 'Add the weights whose bits are set. 8 + 2 + 1 = 11.'),
      question('Which hex value represents 0100 0001?', ['41', '65', '4F'], 'The first group of four bits represents 4 and the second represents 1. The decimal value is 65.'),
    ],
  },
  xor: {
    title: 'Why XOR restores the original data',
    intro: 'Imagine a light switch. A command of 1 flips its state, and a command of 0 leaves it alone. Applying the same command twice returns the light to its original state.',
    steps: [
      'Compare the two bits in each column. Different bits give 1, and equal bits give 0.',
      'O and A differ at the bits with weights 8, 4 and 2. These weights add up to 14.',
      'The Python operator ^ means XOR. Applying the same mask again reverses the first operation. A short repeating mask is suitable only for this demonstration.',
    ],
    example: 'O        01001111\nmask     00001110\nresult   01000001  → A\n\nprint(chr(79 ^ 14))\nprint(chr(65 ^ 14))',
    practice: 'Work out 0110 XOR 1010 by hand. Then check the result in Jupyter with print(f"{6 ^ 10:04b}").',
    solution: '1100. The first two columns differ and the last two match. The decimal value is 12.',
    questions: [
      question('What is 1011 XOR 0011?', ['1110', '1000', '1011'], 'The mask flips only the two rightmost bits.'),
      question('What does print((79 ^ 14) ^ 14) display?', ['65', '14', '79'], 'Each affected bit flips twice.'),
    ],
  },
  mod: {
    title: 'Counting around a circle',
    intro: 'It is 9 o’clock. Five hours later, the clock will show 2. The hand wraps past 12 and moves two positions farther.',
    steps: [
      'The mod operation gives a remainder. Since 14 = 12 × 1 + 2, we have 14 mod 12 = 2.',
      'The Latin alphabet has 26 positions. A = 0, B = 1 and Z = 25. These are positions in the exercise, independent of ASCII.',
      'If the value is negative, add 26 until it is in the range 0 through 25. Python’s % 26 returns a value in that range.',
    ],
    example: 'Z + 3 → 25 + 3 = 28\n28 % 26 = 2 → C\nA - 3 → -3 + 26 = 23 → X\n\nprint(28 % 26, -3 % 26)',
    practice: 'Calculate 100 % 26 and give the corresponding letter.',
    solution: '26 × 3 = 78. Subtract 78 from 100 to get 22. Position 22 is W, with A at position 0.',
    questions: [
      question('What is (-1) % 26 in Python?', ['25', '1', '-1'], 'Moving one position left from 0 wraps to 25.'),
      question('Why are 53 and 1 congruent modulo 26?', ['Both are odd', 'Their difference is a multiple of 26', 'Both are less than 26'], '53 - 1 = 52 = 2 × 26.'),
    ],
  },
  caesar: {
    title: 'Which way do you shift?',
    intro: 'The same ciphertext KHOOR gives different results with keys 3 and 23.',
    steps: [
      'Add the key to encrypt and subtract it to decrypt. Take the result modulo 26.',
      'K is at position 10. For key 3, calculate 10 - 3 = 7, which is H.',
      'For key 23, calculate 10 - 23 = -13. Add 26 to get position 13, which is N.',
    ],
    example: 'Decrypting KHOOR\nkey 3 → HELLO\nkey 23 → NKRRU\n\nprint(chr(65 + (ord("K") - 65 - 23) % 26))',
    practice: 'Encrypt ZEBRA with a shift of 3. Pay special attention to Z.',
    solution: 'Z → C, E → H, B → E, R → U, A → D. The result is CHEUD.',
    questions: [
      question('Shift Y four positions forward. Which letter do you get?', ['D', 'B', 'C'], '24 + 4 = 28. The remainder 2 corresponds to C.'),
      question('How many nonzero shifts are possible in the Latin alphabet?', ['25', '26', '52'], 'There are 26 positions. Shift 0 leaves the text unchanged.'),
    ],
  },
  affine: {
    title: 'Why the affine cipher needs a GCD',
    intro: 'Suppose two different letters map to the same ciphertext letter. That output is ambiguous and cannot be uniquely decrypted.',
    steps: [
      'The affine cipher uses y = (a × x + b) mod 26. With a = 2, positions 0 and 13 coincide after multiplication modulo 26.',
      'Choose a that shares no divisor with 26 except 1. For 5, the Euclidean algorithm gives 26 = 5 × 5 + 1 and then 5 = 5 × 1 + 0. The final nonzero remainder 1 is the greatest common divisor.',
      'The inverse of 5 modulo 26 is 21, since 5 × 21 = 105 = 4 × 26 + 1. To reverse the operation, subtract b and then multiply by 21.',
    ],
    example: 'a = 5, b = 8, C = 2\n(5 × 2 + 8) % 26 = 18 → S\n21 × (18 - 8) % 26 = 2 → C\n\nprint(pow(5, -1, 26))',
    practice: 'Can you choose a = 13? Check positions 0 and 2 with b = 8.',
    solution: 'Both positions give 8. GCD(13, 26) = 13, so the multiplier has no inverse.',
    questions: [
      question('Which multiplier works modulo 26?', ['2', '13', '7'], 'Only 7 shares no divisor with 26 other than 1.'),
      question('What is the inverse of 3 modulo 26?', ['8', '9', '13'], '3 × 9 = 27, and 27 % 26 = 1.'),
    ],
  },
  substitution: {
    title: 'What repeated letters reveal',
    intro: 'In HELLO, the third and fourth letters match. A simple one-to-one substitution preserves that pattern.',
    steps: [
      'Under a simple substitution, each letter always has the same replacement. Different letters have different replacements.',
      'Label the first new letter 1 and the next new letter 2. Reuse the label whenever a letter repeats.',
      'Letter frequencies can suggest a hypothesis for a long sample. In a short sample, the most frequent letter may represent any letter.',
    ],
    example: 'HELLO → 1 2 3 3 4\nAPPLE → 1 2 2 3 4\nJELLY → 1 2 3 3 4',
    practice: 'Could BOOK become XYYZ under a simple substitution? What about XYZZ?',
    solution: 'XYYZ has the matching pattern 1 2 2 3. XYZZ has the pattern 1 2 3 3, which is different.',
    questions: [
      question('What is the pattern of LEVEL?', ['1 2 3 2 1', '1 2 2 3 1', '1 2 3 4 5'], 'L and E repeat in reverse order.'),
      question('Can a pattern uniquely identify a word?', ['Yes, always', 'No, different words can share a pattern', 'Yes, if two letters are identical'], 'HELLO and JELLY give the same sequence of labels.'),
    ],
  },
  vigenere: {
    title: 'One letter, several shifts',
    intro: 'A Caesar cipher turns two instances of A into the same letter. What changes when the shift depends on the position?',
    steps: [
      'Repeat the key until it spans the message. For the key BC, the shifts are 1 and 2.',
      'Add the number of each message letter to the number of the corresponding key letter. Take the remainder modulo 26.',
      'To recover the text, repeat the key starting in the same position and subtract the shifts.',
    ],
    example: 'Text      A A A A\nKey       B C B C\nShifts    1 2 1 2\nResult    B C B C',
    practice: 'Encrypt ZAZ with key BC. Write the third key letter first.',
    solution: 'The repeated key is BCB. The sums modulo 26 are 25 + 1 → 0, 0 + 2 → 2 and 25 + 1 → 0. The result is ACA.',
    questions: [
      question('What does the key KEY become for five letters?', ['KEYYY', 'KEKEY', 'KEYKE'], 'Repeat KEY from the start and take the first five characters.'),
      question('What cipher do you get with a one-letter key D?', ['XOR', 'Caesar with a shift of 3', 'A simple transposition'], 'Each position uses the same shift of 3.'),
    ],
  },
}

const englishLessons = new Map(start.map(lesson => {
  const translation = text[lesson.id]
  return [lesson.id, {
    ...lesson, ...translation,
    questions: lesson.questions.map((q, index) => ({ ...q, ...translation.questions[index] })),
  }] as const
}))

const englishBlockNames = ['Information security and keys', 'Bits, XOR and modular arithmetic', 'Classical ciphers']

export function englishLesson(lesson: Lesson): Lesson {
  return englishLessons.get(lesson.id) ?? lesson
}

export function englishBlockTitle(block: Block): string {
  return englishBlockNames[blocks.indexOf(block)] ?? block.title
}

export function englishQuestion(item: Block['questions'][number]): Block['questions'][number] {
  const lesson = englishLesson(item.lesson)
  const index = Number(item.key.slice(item.key.lastIndexOf('-') + 1))
  return { ...item, ...lesson.questions[index], lesson }
}
