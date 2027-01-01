import type { Tale } from "./types";

export const firstClient: Tale = {
  slug: "first-client",
  title: "The First Client",
  hook: "A baker on Mission Street needs a website by Friday. It is Tuesday. You have said yes before asking a single question.",
  setting: "Pondicherry, a Tuesday",
  minutes: "5 min",
  endings: 5,
  art: "desk",
  meters: [
    { id: "trust", label: "Trust", start: 2, max: 6 },
    { id: "sleep", label: "Sleep", start: 3, max: 4 },
  ],
  start: "call",
  scenes: {
    call: {
      mood: "day",
      text: [
        "“So it is simple,” says Mrs. Fernandes. In the background somebody drops a tray and somebody else says a word you will not put in the contract. “People see the cake, people order the cake. Friday my niece gets married, everyone will ask for the link.”",
        "You look at the calendar. You look at the three cups on your desk, each holding a different age of coffee.",
        "“And how much,” she adds, “for simple?”",
      ],
      choices: [
        { say: "Ask to come and see the bakery first.", to: "bakery", add: { trust: 2 } },
        { say: "Name a number quickly, before you lose your nerve.", to: "number" },
        { say: "Say it is free, for the exposure.", to: "free", add: { trust: -1, sleep: -1 } },
      ],
    },
    bakery: {
      mood: "day",
      text: [
        "The bakery is the width of a corridor and smells like every good morning you have ever had. Orders live in a school notebook. Half are crossed out. One just says BLUE, underlined twice.",
        "“That was a serious one,” she says.",
        "You watch for an hour. Nobody asks to see a cake. They ask whether the cake can be ready by six.",
      ],
      choices: [
        {
          say: "“You don't need a gallery. You need this notebook, but it can't forget.”",
          to: "insight",
          add: { trust: 2 },
        },
        { say: "Keep quiet and sketch the gallery she asked for.", to: "build" },
      ],
    },
    number: {
      mood: "day",
      text: [
        "You say a number. There is a silence in which you age visibly.",
        "“Okay,” she says, far too fast, and you understand two things at once: you have a client, and you could have said more.",
        "An advance arrives before you have put the phone down, with the note WEBSITE BOY.",
      ],
      choices: [
        {
          say: "Spend the evening writing down exactly what Friday includes.",
          to: "scope",
          add: { trust: 1 },
        },
        {
          say: "Start building. You know what a bakery site looks like.",
          to: "build",
          add: { sleep: -1 },
        },
      ],
    },
    free: {
      mood: "day",
      text: [
        "“Free?” she repeats, with the suspicion of a woman who has bought a second-hand oven. “What is wrong with it?”",
        "By evening she has told two cousins. By night you have three free clients, and one of them has a logo made of clip art grapes he would like to discuss.",
      ],
      choices: [
        {
          say: "Call back. “I made a mistake. It isn't free, and here is why.”",
          to: "scope",
          add: { trust: 2 },
        },
        {
          say: "Carry on. Exposure is a kind of money, somewhere.",
          to: "build",
          add: { sleep: -1 },
        },
      ],
    },
    insight: {
      mood: "day",
      text: [
        "She stops wiping the counter. She looks at the notebook the way people look at a dog that has started talking.",
        "“It would tell me what is for six o'clock?”",
        "“It would tell you at four.”",
        "She puts a slice of plum cake in front of you. It is not offered. It is assigned.",
      ],
      choices: [
        { say: "Agree on that, and only that, for Friday.", to: "scope", add: { trust: 1 } },
        { say: "Promise that, and the gallery, and an app.", to: "build", add: { sleep: -2 } },
      ],
    },
    scope: {
      mood: "dusk",
      text: [
        "You write one page. It says what will exist on Friday, and then, in the same size of letters, what will not.",
        "She reads it standing up, flour on both thumbs. “No app,” she says.",
        "“No app.”",
        "“Good. My son put an app on my phone. Now it asks me how I slept.”",
      ],
      choices: [
        {
          say: "Build the order page tonight, then actually go to bed.",
          to: "thursday",
          add: { trust: 1, sleep: 1 },
        },
        {
          say: "Build it tonight, and polish the animation of a rotating croissant.",
          to: "croissant",
          add: { sleep: -1 },
        },
      ],
    },
    build: {
      mood: "night",
      text: [
        "Two in the morning. The site has a gallery, a slider, a second slider, and a font you chose for eleven minutes.",
        "Your phone lights up. MRS FERNANDES: Can the cakes fall from top like rain.",
        "A moment later: Only the eggless ones.",
      ],
      choices: [
        {
          say: "“I can do that, or I can do orders. By Friday, only one.”",
          to: "thursday",
          add: { trust: 1 },
        },
        { say: "Make the eggless cakes fall like rain.", to: "croissant", add: { sleep: -2 } },
      ],
    },
    croissant: {
      mood: "night",
      text: [
        "It is beautiful. It turns with weight, as if it remembers butter. You show it to nobody, because everybody is asleep, because it is ten past four.",
        "It runs at nine frames per second on your own phone.",
      ],
      choices: [
        { say: "Delete it. Keep a video for yourself.", to: "thursday", add: { trust: 1 } },
        { say: "Leave it in. Art is allowed to be heavy.", to: "thursday", add: { trust: -2 } },
      ],
    },
    thursday: {
      mood: "day",
      text: [
        "Thursday, noon. Mrs. Fernandes tries the order page with one finger, slowly, as if the phone might be hot.",
        "The screen says: Order placed. Nothing arrives in the kitchen. It has gone, politely and completely, nowhere.",
        "“It says placed,” she says. “Where did he place it?”",
      ],
      choices: [
        {
          say: "“I don't know yet. Give me an hour and I'll tell you exactly.”",
          to: "fix",
          add: { trust: 2 },
        },
        { say: "“It works on my machine.”", to: "machine", add: { trust: -2 } },
      ],
    },
    machine: {
      mood: "day",
      text: [
        "She considers this.",
        "“Then we will put your machine in my kitchen,” she says, and you realise she is not joking, and is already clearing a space beside the eggs.",
      ],
      choices: [
        {
          say: "Laugh, apologise, and sit down by the eggs to fix it properly.",
          to: "fix",
          add: { trust: 1 },
        },
        { say: "Go home and fix it alone, all night.", to: "friday", add: { sleep: -3 } },
      ],
    },
    fix: {
      mood: "dusk",
      text: [
        "You find it at last: one missing setting, on the one computer that is not yours. You explain it to her with two bowls and a strainer. She nods. She explains it to her assistant better than you did.",
        "The next order lands with a small bell. The whole kitchen turns to look at it.",
      ],
      choices: [
        {
          say: "Show her how to change a price without calling you.",
          to: "friday",
          add: { trust: 2 },
        },
        { say: "Say goodnight. Friday starts early.", to: "friday", add: { sleep: 1 } },
      ],
    },
    friday: {
      mood: "day",
      text: [],
      route: [{ to: "end-partner", when: { meter: "trust", min: 6 } }, { to: "slept" }],
    },
    slept: {
      mood: "day",
      text: [],
      route: [{ to: "choice-friday", when: { meter: "sleep", min: 1 } }, { to: "end-asleep" }],
    },
    "choice-friday": {
      mood: "day",
      text: [
        "Friday. The link goes out to four hundred wedding guests between the vows and the biryani. Orders begin to ring. Then they begin to ring like a fire.",
        "At the far table a man in a very good shirt waves you over. He owns eleven hotels. He would like “the same thing, but for hotels, by Monday”.",
      ],
      choices: [
        {
          say: "“I'd like to come and see a hotel first.”",
          to: "end-slow",
          need: { meter: "trust", min: 3 },
          locked: "You would like to say something wise here. You have not earned it yet.",
        },
        { say: "“Monday. No problem.”", to: "end-loop" },
        { say: "Hand him a slice of cake and go back to watching the orders.", to: "end-cake" },
      ],
    },
    "end-partner": {
      mood: "dusk",
      text: [
        "Friday runs itself. The bell rings, the bread goes out, and Mrs. Fernandes changes the price of plum cake twice before lunch, purely because she can.",
        "At six she turns the school notebook to a clean page, writes your name at the top, and slides it over. Under it is a list: her cousin's pharmacy, the tailor, the man with the boats.",
        "“I told them you ask questions first,” she says. “They said, how strange.”",
      ],
      ending: {
        id: "partner",
        title: "The notebook retires",
        note: "Trust did this, not code. The clip art grapes man is on the list too.",
      },
    },
    "end-slow": {
      mood: "dusk",
      text: [
        "The man in the good shirt looks at you for a while.",
        "“Everyone else said Monday,” he says.",
        "He gives you an address, and a time, and it is a week from now. You walk home along the sea wall with cake in your pocket and nothing due until morning.",
      ],
      ending: {
        id: "slow",
        title: "A week from now",
        note: "You asked to see it first. That's most of the job.",
      },
    },
    "end-loop": {
      mood: "night",
      text: [
        "It is Tuesday. Your phone rings. “So it is simple,” says a voice, and behind it somebody drops a tray of hotel cutlery.",
        "You look at the calendar. You look at the four cups.",
      ],
      ending: {
        id: "loop",
        title: "So it is simple",
        note: "You will be very busy and very fast and you will do this again.",
      },
    },
    "end-cake": {
      mood: "dusk",
      text: [
        "You never learn his name. You stand by the oven and watch the orders come in: six o'clock, six o'clock, six thirty, BLUE.",
        "“Ah,” says Mrs. Fernandes, softly. “He's back.”",
      ],
      ending: {
        id: "cake",
        title: "BLUE",
        note: "Some things you build just to see them used once by the right person.",
      },
    },
    "end-asleep": {
      mood: "day",
      text: [
        "You are told the site did well. You are told there was a speech, and a dance, and an incident with the ice sculpture.",
        "You were under table nine, asleep on your laptop bag. Somebody had put a tablecloth over you, and, on top of that, very carefully, a slice of cake.",
      ],
      ending: {
        id: "asleep",
        title: "Table nine",
        note: "It shipped. You did not see it. Try going to bed once.",
      },
    },
  },
};
