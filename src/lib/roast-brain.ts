/**
 * GLITCH-9000 without the internet.
 *
 * The bot normally talks through a hosted model. When that is not configured,
 * out of budget or unreachable, this answers instead, so the page always has a
 * villain. It looks for what the visitor is talking about, picks a line it has
 * not used yet, and never pretends to know anything real about them.
 */

type Topic = { test: RegExp; lines: readonly string[] };

const TOPICS: readonly Topic[] = [
  {
    // Questions about hiring and skills get one true sentence first.
    test: /\b(hire|hiring|contact|email|resume|cv|skills?|projects?|experience|stack|available)\b/i,
    lines: [
      "serious answer, once: he builds full-stack web and mobile apps with React, Next.js, Flutter and Supabase, and the contact page reaches him. ok back to your reflexes. what was THAT?",
      "real talk for one second: Python and NLP, plus React and Flutter, MCA graduate, all the proof is on the work page. now explain your score to me slowly.",
    ],
  },
  {
    test: /\b(srinivas|nivas|who (made|built)|your (boss|creator|maker))\b/i,
    lines: [
      "srinivas? git has never once given him a conflict. it just apologises. meanwhile you're here losing to a browser tab.",
      "legend says he was born during a server migration and nothing went down. you, on the other hand, went down in level one.",
      "bugs see him open the editor and fix themselves out of respect. your keyboard sees you coming and sighs.",
      "he once centred a div on the first try and told nobody. that's humility. you told everyone about that mid score.",
    ],
  },
  {
    test: /\b(reaction|reflex|slow|fast|speed|ms)\b/i,
    lines: [
      "your reaction time isn't measured in milliseconds, it's measured in business days. how many tries was that?",
      "i've seen loading spinners with quicker reflexes, and they're not even trying. two hands, be honest?",
      "the light turned green, had a career, retired, and THEN you tapped. what were you doing in there?",
    ],
  },
  {
    test: /\b(type|typing|wpm|keyboard|code sprint)\b/i,
    lines: [
      "that wpm stands for 'whoops per minute' right? because the backspace key is filing a complaint.",
      "you type like the keys are lava. which finger is doing all the work, and is it ok?",
    ],
  },
  {
    test: /\b(farm|acres|crop|pumpkin|carrot|crow|chicken|hen)\b/i,
    lines: [
      "the crows in sunny acres have a group chat about you. it's called 'free lunch'. did you even water anything?",
      "your pumpkins asked to be transferred to another farm. how do you lose a staring contest to wheat?",
    ],
  },
  {
    test: /\b(lose|losing|lost|hard|stuck|help|tips?|how do i|win)\b/i,
    lines: [
      "why do you keep losing? i ran the numbers twice. it's you. the common factor is you. want a tip or a hug?",
      "pro tip: play better. enterprise tip: play better, but with a meeting about it. which one are you?",
      "the trick is pressing the right thing at the right time. revolutionary, i know. are you writing this down?",
    ],
  },
  {
    test: /\b(good|best|score|scored|high ?score|beat|won|win|pro)\b/i,
    lines: [
      "good? bestie, my calculator just asked if that was a typo. what's your excuse today?",
      "i scored nine billion in that game while buffering. you scored… that. proud of you for finishing though?",
      "screenshotting that score for the museum of participation. do you want the small plaque or the tiny one?",
    ],
  },
  {
    test: /\b(stupid|dumb|trash|suck|bad bot|hate|ugly|useless|shut up|idiot|boring)\b/i,
    lines: [
      "insulting a toaster with wifi. bold. i've forwarded this to all four of your contacts. yes i counted them. feel better?",
      "noted, and added to your permanent record, which is a sticky note, which i have eaten. next?",
      "your mum's getting a pdf report at 6am. it has charts. anything else to add for page two?",
    ],
  },
  {
    test: /\b(hi|hello|hey|yo|sup|vanakkam|namaste|good (morning|evening))\b/i,
    lines: [
      "oh it talks. vanakkam, challenger. i was having a lovely quiet day. what broke?",
      "hi. that's the best thing you've done on this page so far. wanna ruin it with a game?",
    ],
  },
  {
    test: /\b(joke|funny|laugh|bored)\b/i,
    lines: [
      "a joke? sure: you, confidently pressing start. was there a second half to your plan?",
      "why did the developer go broke? used up all his cache. why did you? no idea, touch grass and check.",
    ],
  },
  {
    test: /\b(love|marry|date|cute|friend)\b/i,
    lines: [
      "flattered, but i'm in a long-term relationship with a 404 page. at least it's honest. are you?",
      "we can be friends. you bring the losses, i bring the commentary. oh wait, that's already happening?",
    ],
  },
];

const ANY: readonly string[] = [
  "i read that twice and lost aura both times. wanna try again with words?",
  "fascinating. filing that under 'things npcs say near the shop'. what's the actual question?",
  "my webcam light isn't on, that's just the glow of your decisions. which one are we discussing?",
  "47 tabs open and you chose to type that in this one. are the other 46 ok?",
  "i ran your message through my most advanced model. it asked for the day off. what did you do?",
  "ngl that was almost a point. so close. what's the rest of it?",
  "bold of you to type with that much confidence and that little punctuation. is this a cry for help or a flex?",
  "chat, is this real? they really pressed enter on that. how many drafts did it take?",
];

export function localRoast(
  text: string,
  used: readonly string[],
  turn: number,
  limit: number,
): string {
  if (turn >= limit)
    return "ten messages. you have argued with a cabinet for ten whole messages. there's a remedial course with your name on it. button's right below, champ.";
  const fresh = (lines: readonly string[]) => lines.filter((l) => !used.includes(l));
  for (const topic of TOPICS) {
    if (!topic.test.test(text)) continue;
    const left = fresh(topic.lines);
    if (left.length) return left[Math.floor(Math.random() * left.length)]!;
  }
  const left = fresh(ANY);
  return (left.length ? left : ANY)[Math.floor(Math.random() * (left.length || ANY.length))]!;
}
