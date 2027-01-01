import type { Tale } from "./types";

export const kolam: Tale = {
  slug: "kolam",
  title: "Nineteen Dots",
  hook: "It is Margazhi, it is half past four, and your grandmother's wrist is in a bandage. The street's best kolam is now your job.",
  setting: "A street near the temple, a morning in January",
  minutes: "5 min",
  endings: 4,
  art: "kolam",
  meters: [
    { id: "calm", label: "Calm", start: 2, max: 5 },
    { id: "craft", label: "Craft", start: 1, max: 5 },
  ],
  start: "wake",
  scenes: {
    wake: {
      mood: "night",
      text: [
        "“Nineteen dots,” says Paati from the doorway, holding her bandaged wrist like a sleeping bird. “Nineteen, then seventeen, then fifteen. Even you can count backwards.”",
        "The street is wet and dark and smells of cow and jasmine. Across the road a light is already on. Mrs. Saraswathi is out with a bucket, pretending she hasn't seen you.",
        "“Forty years,” says Paati quietly. “Forty years I've finished before her.”",
      ],
      choices: [
        {
          say: "Ask Paati to show you the pattern on paper first.",
          to: "paper",
          add: { craft: 2 },
        },
        { say: "Start now. She's already sweeping.", to: "rush", add: { calm: -1 } },
        { say: "Go across and say good morning.", to: "across", add: { calm: 1 } },
      ],
    },
    paper: {
      mood: "night",
      text: [
        "She draws it with her left hand, on the back of an electricity bill. It comes out shaky and perfect. One line that goes round every dot, and never lifts, and ends where it began.",
        "“You can't see where it starts,” you say.",
        "“No,” she agrees, pleased. “Neither could your grandfather.”",
      ],
      choices: [
        { say: "Take the bill with you, and hold it like a map.", to: "dots", add: { craft: 1 } },
        {
          say: "Look at it until you don't need it. Give it back.",
          to: "dots",
          add: { calm: 1, craft: 1 },
        },
      ],
    },
    rush: {
      mood: "night",
      text: [
        "You throw the water, you sweep, you take a fistful of rice flour and begin. By the sixth dot you've noticed something about your dots. They're having a disagreement about which way the road goes.",
        "Across the street Mrs. Saraswathi's dots stand in rows like schoolchildren.",
      ],
      choices: [
        { say: "Sweep it away and start again. Breathe first.", to: "dots", add: { calm: 2 } },
        { say: "Carry on. Call it modern.", to: "crooked", add: { craft: -1 } },
      ],
    },
    across: {
      mood: "night",
      text: [
        "“So she's sent the child,” says Mrs. Saraswathi. She isn't unkind about it. She looks past you at the doorway, at the bandage, and for a moment her face forgets to be anything.",
        "“Is it broken?”",
        "“Only sprained.”",
        "“Hm,” she says, and goes back to her bucket, and misses the drain completely.",
      ],
      choices: [
        {
          say: "“She said to ask how your knee is.” (She did not say this.)",
          to: "dots",
          add: { calm: 1 },
        },
        {
          say: "Study how she pinches the flour, while she isn't looking.",
          to: "dots",
          add: { craft: 2 },
        },
      ],
    },
    crooked: {
      mood: "dawn",
      text: [
        "It's certainly a shape. A milkman stops his cycle, tilts his head one way, then the other, and then, respectfully, takes the long way round it.",
        "“Is it a crab?” asks a small boy.",
      ],
      choices: [
        { say: "“Yes. It's a crab.” Give it eyes.", to: "end-crab", add: { calm: 2 } },
        { say: "Wash it away. There's still half an hour.", to: "dots", add: { calm: 1 } },
      ],
    },
    dots: {
      mood: "night",
      text: [
        "Nineteen. Seventeen. Fifteen. The flour is cold and finer than sand, and it only behaves when you stop trying to make it.",
        "By the time the last dot goes down the sky has a grey edge to it. The temple speaker coughs twice and begins to sing.",
        "Now the line.",
      ],
      choices: [
        {
          say: "Draw it in one go, without stopping.",
          to: "line",
          need: { meter: "craft", min: 3 },
          locked: "One line, never lifting. You can see it in your head. Your hand can't, not yet.",
        },
        { say: "Draw it in pieces, and hide the joins.", to: "cow", add: { craft: 1 } },
        { say: "Stop, and look across the road.", to: "look" },
      ],
    },
    line: {
      mood: "dawn",
      text: [
        "You begin at the edge and you don't think. Round, under, back, round. There's a moment in the middle when you have no idea where you are, and your hand goes on without you, like somebody walking home in the dark.",
        "You're three dots from the end when you hear the bell.",
        "It's the cow. It's the large one. She's coming down the exact centre of the street, as she has every morning of her life.",
      ],
      choices: [
        {
          say: "Keep drawing. Finish before she gets here.",
          to: "finish",
          need: { meter: "calm", min: 3 },
          locked:
            "Three more dots. Your heart is going too fast and the flour is shaking out in lumps.",
        },
        { say: "Stand up and stop the cow.", to: "cow-stand", add: { calm: 1 } },
      ],
    },
    cow: {
      mood: "dawn",
      text: [
        "Piece by piece it comes together. If you don't know where to look, you can't see the joins. You know exactly where to look.",
        "Then comes a bell, and a smell, and the slow sound of four feet. It's the cow. She's walking down the middle of the road, and so is your kolam.",
      ],
      choices: [
        { say: "Stand in front of her with your arms out.", to: "cow-stand", add: { calm: 1 } },
        { say: "Shout for help.", to: "help" },
      ],
    },
    "cow-stand": {
      mood: "dawn",
      text: [
        "You and the cow regard each other. She has beautiful eyelashes and no interest at all in art.",
        "She takes one step. You take none.",
      ],
      choices: [
        { say: "Offer her the banana from the puja plate.", to: "finish", add: { calm: 1 } },
        { say: "Say, very politely, “Please.”", to: "help" },
      ],
    },
    help: {
      mood: "dawn",
      text: [
        "Somebody takes hold of the rope. It's Mrs. Saraswathi, with flour to the elbows. She's left her own kolam with one side still open to the road.",
        "“Well, go on,” she says, leaning back against a great deal of cow. “I can't hold her all day.”",
      ],
      choices: [
        { say: "Finish yours. Quickly.", to: "end-first" },
        { say: "Cross over, and finish hers.", to: "end-joined" },
      ],
    },
    look: {
      mood: "dawn",
      text: [
        "She's stopped too. She's standing over her dots with her hands hanging, looking at your doorway. Paati is looking back. Neither of them waves.",
        "It comes to you slowly that in forty years of finishing first, each of them has looked across this road every single morning to make sure the other one was there.",
      ],
      choices: [
        { say: "Draw your line out past the last dot, towards her side.", to: "end-joined" },
        { say: "Go back to your own. There's a contest on.", to: "cow", add: { craft: 1 } },
      ],
    },
    finish: {
      mood: "dawn",
      text: [
        "The last curve closes on the first. You can't see where it starts.",
        "The cow goes round. You'll swear to this for the rest of your life: she looks down, and she goes round.",
      ],
      choices: [
        { say: "Look to see if she's finished, across the road.", to: "end-first" },
        { say: "Take the flour over. She has one side still open.", to: "end-joined" },
        { say: "Go and sit by Paati on the step.", to: "end-step" },
      ],
    },
    "end-first": {
      mood: "day",
      text: [
        "You finish first, by about as long as it takes to say so. “Forty-one,” says Paati, with deep satisfaction, and goes in to make coffee.",
        "Later there's a steel cup on your wall that isn't yours. It's full of better rice flour than you've been using. There's no note. There's never been a note, says Paati. There was one the year before last, in the monsoon. It said: TOO COARSE.",
      ],
      ending: {
        id: "first",
        title: "Forty-one",
        note: "The cup goes back full. That's the rule. It has crossed the road more often than either of them.",
      },
    },
    "end-joined": {
      mood: "day",
      text: [
        "By the time the sun gets over the temple wall there is one kolam on the street. It starts at Mrs. Saraswathi's step and ends at yours, and a great many people have to walk round it to get to work.",
        "Two old women stand on either side, finding fault with the middle.",
        "“The child did that bit,” says one.",
        "“I know,” says the other. “It's the only straight part.”",
      ],
      ending: {
        id: "joined",
        title: "One line",
        note: "Nobody finished first. They've both told people it was their idea.",
      },
    },
    "end-step": {
      mood: "day",
      text: [
        "She doesn't say anything for a while. She's following the line with her good hand, in the air, round every dot.",
        "“Here,” she says at last, and stops. “You went under. I always go over.”",
        "You wait to be told it's wrong. She's still looking at it. “Forty years,” she says. “I never thought of going under.”",
      ],
      ending: {
        id: "step",
        title: "Going under",
        note: "Her wrist healed by Pongal. She still goes under, at that one dot.",
      },
    },
    "end-crab": {
      mood: "day",
      text: [
        "By seven there are eleven children. By half past there's a fish, two stars, something that may be a lorry, and a second, larger crab.",
        "Mrs. Saraswathi comes to the edge of it all with her lips pressed together. She looks for a long time. Then she bends, knees cracking, and adds a very small, perfectly symmetrical snail.",
      ],
      ending: {
        id: "crab",
        title: "The year of the crab",
        note: "Paati laughed so hard she hurt the other wrist.",
      },
    },
  },
};
