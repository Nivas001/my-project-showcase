import type { Tale } from "./types";

export const lastBus: Tale = {
  slug: "last-bus",
  title: "The Last Bus in the Rain",
  hook: "The 10:40 is nearly empty. Somebody has left a tiffin box on seat nine. It is still warm.",
  setting: "Between Pondicherry and Villianur, October",
  minutes: "5 min",
  endings: 4,
  art: "bus",
  meters: [
    { id: "kind", label: "Kindness", start: 0, max: 5 },
    { id: "clues", label: "Clues", start: 0, max: 4 },
  ],
  start: "board",
  scenes: {
    board: {
      mood: "rain",
      text: [
        "The rain has been going since four and has stopped pretending it will end. You are the last one on. The conductor folds your change into a ticket and waves you back.",
        "There are five people on board, and a steel tiffin box sitting upright on seat nine like a sixth. You touch the lid. Warm.",
      ],
      choices: [
        { say: "Sit beside it, so it doesn't fall.", to: "beside", add: { kind: 1 } },
        { say: "Ask the conductor whose it is.", to: "conductor", add: { clues: 1 } },
        { say: "Open it. Just to look.", to: "open" },
      ],
    },
    beside: {
      mood: "rain",
      text: [
        "At the first bend it slides, and you catch it without thinking, the way you would catch a child's elbow.",
        "The old man across the aisle sees this. “Good hands,” he says. He has a cello case, or something the size of one, wrapped in fertiliser bags.",
      ],
      choices: [
        { say: "Ask if he saw who left it.", to: "oldman", add: { clues: 1 } },
        { say: "Ask about the case.", to: "case", add: { kind: 1 } },
      ],
    },
    conductor: {
      mood: "rain",
      text: [
        "“Nurse,” says the conductor. “Blue umbrella. Gets on at the hospital, gets off at the temple, every night. Today she was crying, so I didn't ask.”",
        "He thinks about it. “Maybe I should have asked.”",
      ],
      choices: [
        { say: "“Does she always carry a tiffin?”", to: "nurse", add: { clues: 1 } },
        {
          say: "“You let her ride without talking. That's something.”",
          to: "nurse",
          add: { kind: 1 },
        },
      ],
    },
    open: {
      mood: "rain",
      text: [
        "Lemon rice. Two boiled eggs, peeled. A folded square of paper that says, in very careful letters: EAT FIRST. THEN WORRY.",
        "You close it again. You feel exactly as if somebody had looked up and seen you.",
      ],
      choices: [
        { say: "Read the back of the note too.", to: "note", add: { clues: 2 } },
        { say: "Put it back the way it was, and mind your own business.", to: "nurse" },
      ],
    },
    oldman: {
      mood: "rain",
      text: [
        "“A girl in white shoes,” he says. “She was on the telephone. She kept saying, he's awake, he's awake. She went off like a bird. I called out, but I have a small voice.”",
        "He pats the enormous case. “This has the big voice.”",
      ],
      choices: [
        { say: "Tell him to come and sit nearer, out of the leak.", to: "nurse", add: { kind: 1 } },
        { say: "Work out which stop she ran off at.", to: "nurse", add: { clues: 1 } },
      ],
    },
    case: {
      mood: "rain",
      text: [
        "“Nadaswaram,” he says, and then, seeing your face, “and my clothes, and a fan. I play weddings. Tonight they cancelled for the rain. They paid me in bananas.”",
        "He shows you. It is a truly serious number of bananas.",
      ],
      choices: [
        { say: "Accept a banana. Give one to everyone on the bus.", to: "nurse", add: { kind: 2 } },
        { say: "Ask if he noticed who sat at seat nine.", to: "nurse", add: { clues: 1 } },
      ],
    },
    note: {
      mood: "rain",
      text: [
        "On the back, in the same careful letters: Ward 6, bed 2. Appa. And under it a telephone number with one digit blurred by the lemon.",
        "So it was for somebody, and it was going somewhere, and it got off the bus without either.",
      ],
      choices: [
        { say: "Try the number with a 7 where the blur is.", to: "nurse", add: { clues: 1 } },
        { say: "Dry the note carefully against your shirt.", to: "nurse", add: { kind: 1 } },
      ],
    },
    nurse: {
      mood: "night",
      text: [
        "The bus stops. Not at a stop: in the road, in a brown sheet of water, with the engine coughing. Ahead, a tree has lain down across both lanes as though it were tired.",
        "“Half an hour,” says the driver. “Or morning.”",
        "Behind you, far back along the road, is the hospital, a few lit windows in the rain. Ahead is your house, and your bed, and your dry towel.",
      ],
      choices: [
        { say: "Help move the tree.", to: "tree", add: { kind: 1 } },
        { say: "Take the tiffin and walk back to the hospital.", to: "walk", add: { kind: 1 } },
        { say: "Wait on the bus. It's warm, and it isn't yours.", to: "wait" },
      ],
    },
    tree: {
      mood: "night",
      text: [
        "It takes the driver, the conductor, you, two boys who had been asleep, and finally the old man, who does not lift anything. He stands on the step, unwraps the case, and plays.",
        "You would not have believed a tree could be moved by a tune. It moves about the width of a bus.",
      ],
      choices: [
        {
          say: "Ask the driver to turn round. “There's somebody at the hospital who hasn't eaten.”",
          to: "turn",
          need: { meter: "kind", min: 3 },
          locked:
            "You nearly ask the driver to turn round. You don't know these people well enough. Not yet.",
        },
        { say: "Hop off and take it on foot, now the road is clear.", to: "walk" },
        { say: "Leave it with the conductor for tomorrow.", to: "end-tomorrow" },
      ],
    },
    walk: {
      mood: "rain",
      text: [
        "You put the tiffin under your shirt, where it is the warmest thing for a kilometre in any direction. The road is a river with opinions.",
        "The hospital has four floors, one sleeping guard and a great many doors.",
      ],
      choices: [
        {
          say: "Go straight to where she must be.",
          to: "end-ward",
          need: { meter: "clues", min: 2 },
          locked: "You know there is a nurse. You don't know much else. There are so many doors.",
        },
        { say: "Wake the guard and explain about the lemon rice.", to: "guard" },
      ],
    },
    guard: {
      mood: "night",
      text: [
        "“A nurse,” says the guard. “With white shoes. In a hospital.” He lets the sentence stand there and drip.",
        "But he looks at the box, and at the state of you, and he reaches slowly for the telephone.",
      ],
      choices: [
        { say: "Wait on the bench until somebody comes down.", to: "end-bench" },
        {
          say: "Leave it with him and start the long walk home.",
          to: "end-tomorrow",
          add: { kind: 1 },
        },
      ],
    },
    wait: {
      mood: "night",
      text: [
        "You wait. The rain counts the roof. Across the aisle the tiffin box goes, very slowly, from warm to not.",
        "The old man looks at it, and then at you, and doesn't say anything, and it's the loudest thing that has happened all night.",
      ],
      choices: [
        { say: "Stand up. “Is anyone else walking back?”", to: "walk", add: { kind: 2, clues: 1 } },
        { say: "Close your eyes.", to: "end-tomorrow" },
      ],
    },
    turn: {
      mood: "night",
      text: [
        "The driver looks at the conductor. The conductor looks at his watch, which has been under water since eight.",
        "“Officially,” says the driver, “this bus is broken down.” He puts it in reverse. “So officially, we are not going anywhere.”",
      ],
      choices: [{ say: "Hold on.", to: "end-bus" }],
    },
    "end-bus": {
      mood: "dawn",
      text: [
        "Five wet strangers, one enormous case and several bananas arrive at Ward 6 at ten past midnight. A girl in white shoes is standing in the corridor, and she puts both hands over her mouth.",
        "Her father is awake. He has been awake for four hours. He has asked for two things: her, and something that isn't hospital idli.",
        "Very quietly, because there are rules, the old man plays him the tune that moved the tree.",
      ],
      ending: {
        id: "bus",
        title: "Officially broken down",
        note: "Nobody on that bus ever mentioned it again. All of them still take the 10:40.",
      },
    },
    "end-ward": {
      mood: "dawn",
      text: [
        "Third floor, left, second bed. She's asleep in the chair with one white shoe off. The man in the bed isn't asleep at all. He looks at you, drowned, holding his dinner.",
        "He puts a finger to his lips. Then he holds out his hand for the spoon.",
        "He eats first. You both let her sleep.",
      ],
      ending: {
        id: "ward",
        title: "Eat first",
        note: "Then worry. There was a little left, and he made you finish it.",
      },
    },
    "end-bench": {
      mood: "dawn",
      text: [
        "You don't see who comes for it. You've gone to sleep on the bench, and when you wake it is grey and quiet and the rain has finally run out.",
        "There's a hospital blanket round you. In your lap is the steel box, washed and dried, and a folded square of paper.",
        "THANK YOU, say the careful letters. And on the back: BRING IT BACK FRIDAY. THERE WILL BE FISH.",
      ],
      ending: {
        id: "bench",
        title: "There will be fish",
        note: "There was. You've been going on Fridays for some time now.",
      },
    },
    "end-tomorrow": {
      mood: "night",
      text: [
        "It's a reasonable thing to do. You go home, you find the dry towel, you sleep.",
        "For a week you look for a blue umbrella on the 10:40. On the eighth night she's there, by the window, with a new box on her lap. You think about saying something. She looks up, tired, and smiles at you anyway.",
      ],
      ending: {
        id: "tomorrow",
        title: "Seat ten",
        note: "You could still say something. The bus runs every night.",
      },
    },
  },
};
