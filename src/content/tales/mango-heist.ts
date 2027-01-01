import type { Tale } from "./types";

export const mangoHeist: Tale = {
  slug: "mango-heist",
  title: "The Great Mango Heist",
  hook: "You are eleven. The tree is on the other side of the wall. Colonel Uncle has counted every mango, and he has a whistle.",
  setting: "A street of tiled roofs, the last week of May",
  minutes: "4 min",
  endings: 5,
  art: "mango",
  meters: [
    { id: "nerve", label: "Nerve", start: 2, max: 5 },
    { id: "noise", label: "Noise", start: 0, max: 5 },
  ],
  start: "plan",
  scenes: {
    plan: {
      mood: "day",
      text: [
        "Two in the afternoon. Too hot for dogs. Every adult on the street has been switched off by lunch.",
        "Priya has drawn a map in chalk. It shows the wall, the tree, Colonel Uncle's chair, and, for some reason, a shark.",
        "“That's you if you get caught,” she says. “That's what'll be in the water.” There is no water. You don't bring it up.",
      ],
      choices: [
        { say: "Over the wall, fast and quiet.", to: "wall", add: { nerve: 1 } },
        { say: "Along the roofs, like professionals.", to: "roof", add: { noise: 1 } },
        { say: "Bring Bala. He's small and owes you a marble.", to: "bala", add: { noise: 2 } },
      ],
    },
    wall: {
      mood: "day",
      text: [
        "The wall is the kind with glass on top, but the glass is older than you and has lost interest. You go over on a folded school bag.",
        "On the other side it's ten degrees cooler and smells green. The Colonel is in his chair. His hat is over his face. His hand is on the whistle.",
      ],
      choices: [
        { say: "Crawl. Elbows, like in films.", to: "tree", add: { nerve: 1 } },
        { say: "Walk. Nobody suspects a person who is walking.", to: "tree", add: { noise: 1 } },
      ],
    },
    roof: {
      mood: "day",
      text: [
        "The tiles are so hot you have to keep moving, which turns out to be the same as dancing. Below you a radio is singing to nobody.",
        "Halfway across, one tile says tk, thinks about it, and begins to slide.",
      ],
      choices: [
        { say: "Catch it with your foot.", to: "tree", add: { nerve: 2 } },
        { say: "Let it go, and freeze.", to: "crash", add: { noise: 2 } },
      ],
    },
    bala: {
      mood: "day",
      text: [
        "Bala is seven and has never in his life been quiet. He whispers at the volume of a pressure cooker.",
        "“IS THAT THE TREE,” whispers Bala.",
      ],
      choices: [
        {
          say: "Give him the most important job: lookout, far away.",
          to: "wall",
          add: { noise: -1 },
        },
        {
          say: "Give him a toffee. He can't whisper with a toffee.",
          to: "tree",
          add: { noise: -2 },
        },
        {
          say: "Accept it. Send him to the front gate to ask for a glass of water.",
          to: "gate",
          add: { nerve: 1 },
        },
      ],
    },
    crash: {
      mood: "day",
      text: [
        "It lands in a bucket. It could not have landed in a better bucket for noise. Somewhere a pigeon resigns.",
        "The hat comes off. “WHO,” says Colonel Uncle, not as a question.",
      ],
      choices: [
        { say: "Meow.", to: "meow", add: { nerve: 1 } },
        {
          say: "Jump for the tree. It's that or the shark.",
          to: "tree",
          add: { noise: 1, nerve: 1 },
        },
      ],
    },
    meow: {
      mood: "day",
      text: [
        "It's the best meow of your career. There's a long silence.",
        "“Hm,” says Colonel Uncle. Then, in a completely different voice, one you've never heard him use: “Puss? Puss puss? Is that you, Lakshmi?”",
      ],
      choices: [
        { say: "Meow again, softly. He sounds so hopeful.", to: "lakshmi", add: { nerve: 1 } },
        { say: "Use the distraction. Tree. Now.", to: "tree" },
      ],
    },
    gate: {
      mood: "day",
      text: [
        "“UNCLE,” says Bala at the gate, “CAN I HAVE WATER,” and then, because he is honest to the bone, “THIS IS A TRICK.”",
        "You shut your eyes. But the Colonel only laughs. You didn't know he could. He takes Bala inside and the garden is, unbelievably, empty.",
      ],
      choices: [
        { say: "Fill the bag. All of it. Go, go, go.", to: "greedy" },
        { say: "Take three. One each.", to: "three" },
        {
          say: "Follow them in. You want to know what's so funny.",
          to: "lakshmi",
          add: { nerve: 1 },
        },
      ],
    },
    tree: {
      mood: "day",
      text: [
        "Up close the tree is enormous and full of private light. The mangoes hang like lamps somebody forgot to turn off. Each has a tiny number on it, in white paint.",
        "He really did count them.",
      ],
      choices: [
        { say: "Take three. One each.", to: "three" },
        { say: "Fill the bag.", to: "greedy", add: { noise: 2 } },
        {
          say: "Take number 14, and paint a 14 on the next one.",
          to: "forge",
          need: { meter: "nerve", min: 4 },
          locked:
            "There's a pot of white paint by the trunk. You have an idea, but your hands are shaking too much for it.",
        },
      ],
    },
    greedy: {
      mood: "day",
      text: [
        "Eleven mangoes weigh more than you'd think. Eleven mangoes weigh almost exactly as much as being sorry.",
        "You're astride the wall when the bag begins to tear, one stitch at a time, in no hurry at all.",
      ],
      choices: [
        { say: "Hold the bag shut with your teeth.", to: "escape", add: { noise: 1, nerve: 1 } },
        { say: "Let eight go. Keep three.", to: "three", add: { noise: 2 } },
      ],
    },
    three: {
      mood: "day",
      text: [
        "Three mangoes: numbers 7, 22 and 31. They're hot from the sun. You can feel your heart in your hands, or possibly that's the mango.",
        "Between you and the wall there are twenty steps of dry leaves.",
      ],
      choices: [
        { say: "Run.", to: "escape", add: { noise: 2 } },
        { say: "Go slowly, in your socks.", to: "escape" },
        {
          say: "Leave your best marble on the chair, as payment.",
          to: "marble",
          add: { nerve: 1 },
        },
      ],
    },
    escape: {
      mood: "day",
      text: [],
      route: [{ to: "end-whistle", when: { meter: "noise", min: 4 } }, { to: "end-roof" }],
    },
    forge: {
      mood: "day",
      text: [
        "You do it with the end of a twig, tongue between your teeth. It's a better 14 than his.",
        "Then you take number 14 and step backwards out of the garden, over the wall, and into legend.",
      ],
      choices: [{ say: "Tell nobody. For years.", to: "end-fourteen" }],
    },
    marble: {
      mood: "day",
      text: [
        "It's the green one, with the twist of white inside. You set it in the dent his elbow has worn in the arm of the chair.",
        "It's only when you straighten up that you see the eye under the hat. It's open. It has been open for some time.",
      ],
      choices: [
        { say: "Hold out the mangoes.", to: "lakshmi", add: { nerve: 1 } },
        { say: "Nod, as one gentleman to another, and keep walking.", to: "end-marble" },
      ],
    },
    lakshmi: {
      mood: "dusk",
      text: [
        "Lakshmi was a cat. There's a photograph. She's sitting in the tree, among the numbers, looking like the owner of a hotel.",
        "“She used to knock them down,” says Colonel Uncle. “I numbered them to see which ones she liked. Then she was gone, and I had got into the habit.”",
        "He looks at the whistle in his hand as though somebody else had put it there.",
      ],
      choices: [
        { say: "“Which ones did she like?”", to: "end-lakshmi" },
        { say: "Say sorry, and mean it, and go home.", to: "end-marble" },
      ],
    },
    "end-whistle": {
      mood: "dusk",
      text: [
        "You'd always wondered what the whistle sounded like. It sounds like every adult on the street being switched back on.",
        "Your punishment is to rake his leaves for a week. On the second day there's a plate on the wall. Sliced. Chilled. With salt and chilli.",
        "On the third day you bring Priya. On the fourth, God help him, Bala.",
      ],
      ending: {
        id: "whistle",
        title: "A week of leaves",
        note: "It turned into the whole summer. Nobody could say exactly how.",
      },
    },
    "end-roof": {
      mood: "dusk",
      text: [
        "You eat them on the roof with the juice running to your elbows while the sky goes the same colour as your hands.",
        "No mango you ever buy will taste like number 22. You'll spend some money, later, finding this out.",
      ],
      ending: {
        id: "roof",
        title: "Number 22",
        note: "A clean getaway. The stain never came out of the shirt.",
      },
    },
    "end-fourteen": {
      mood: "day",
      text: [
        "Every evening for a week he counts them. Every evening he stops at 14, goes one past it, and comes back.",
        "“Two fourteens,” you hear him say at last over the wall, with enormous satisfaction. “I knew it. I KNEW it.”",
      ],
      ending: {
        id: "fourteen",
        title: "Two fourteens",
        note: "The perfect crime: the victim was delighted.",
      },
    },
    "end-marble": {
      mood: "dusk",
      text: [
        "Nothing happens. Nothing happens all evening, which is unbearable.",
        "In the morning there's a mango on your own gatepost, number 1, and beside it a marble. It isn't yours. It's blue, and very old, and somebody has kept it polished.",
      ],
      ending: {
        id: "marble",
        title: "Payment received",
        note: "You still have it. You've never found another that colour.",
      },
    },
    "end-lakshmi": {
      mood: "dusk",
      text: [
        "“The high ones,” he says. “Always the high ones, that nobody could reach.”",
        "You look at the tree. You look at Priya, who's already taking her shoes off.",
        "By the time the lights come on there are nine children in the branches, and Colonel Uncle is underneath in his hat, calling the numbers out like a man running a lottery.",
      ],
      ending: {
        id: "lakshmi",
        title: "The high ones",
        note: "In June a thin grey kitten turned up on the wall. He says he had nothing to do with it.",
      },
    },
  },
};
