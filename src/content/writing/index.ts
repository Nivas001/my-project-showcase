/**
 * Short articles about how things on this site were built. Each is a list of
 * blocks; `figure` blocks name an interactive component in
 * components/writing/Figures.tsx, because the point is easier to feel than to
 * read.
 */
export type Block =
  | { p: string }
  | { h: string }
  | { code: string; caption?: string }
  | { list: string[] }
  | { figure: "seats" | "bot" | "modes"; caption: string };

export type Article = {
  slug: string;
  title: string;
  summary: string;
  /** ISO date. */
  date: string;
  minutes: number;
  project: { slug: string; label: string };
  blocks: Block[];
};

export const ARTICLES: readonly Article[] = [
  {
    slug: "the-last-seat",
    title: "Two people, one last seat",
    summary:
      "Checking how many seats are left is easy. Making sure the last one is only given away once is a different problem, and it belongs in the database.",
    date: "2027-01-01",
    minutes: 4,
    project: { slug: "through-vacations", label: "Through Vacations" },
    blocks: [
      {
        p: "Through Vacations runs group trips out of Puducherry. A trip has, say, twenty-two seats. When one is left, two people can have the page open at the same moment, both reading “1 seat left”, and both of them are right.",
      },
      {
        p: "The obvious code goes like this: read the count, check it is above zero, then save the hold. It works every time you test it, because you are one person with one mouse.",
      },
      {
        figure: "seats",
        caption:
          "Both travellers press Hold within a fraction of a second. Switch between the two ways of handling it, and change how close together they are.",
      },
      { h: "Why the gap matters" },
      {
        p: "Between reading the count and saving the hold, time passes. Not much: one trip to the database and back. But the second request can slip into that gap, read the same “1”, and carry on. Nobody made a mistake, and the coach is now a seat short.",
      },
      {
        p: "Checking again just before saving makes the gap smaller. It doesn't close it. Something has to do the check and the save as one act, and on this site that something is the database.",
      },
      { h: "Letting the database say no" },
      {
        p: "The bookings live in Cloudflare D1, which is SQLite. SQLite can run a rule before every insert, and that rule can refuse the insert. So the limit isn't in the page, or in the API. It's attached to the table itself:",
      },
      {
        code: `CREATE TRIGGER travel_hold_capacity
BEFORE INSERT ON travel_requests
WHEN /* this request holds seats */
BEGIN
  SELECT RAISE(ABORT, 'travel_capacity')
  WHERE NOT EXISTS (
    /* a departure with enough seats left */
  );
END;`,
        caption:
          "The shape of the rule, shortened. Writes to SQLite happen one at a time, so the second one always sees the first.",
      },
      {
        p: "The second traveller's request fails with a clear reason. The API turns that into a sentence, and the page offers them the next date instead of a seat that doesn't exist.",
      },
      { h: "What it cost" },
      {
        list: [
          "The rule lives in a migration file. Changing it is slower than changing code, and it should be.",
          "Every path is covered without being asked to be: the website, the travel desk, and whatever gets written next year.",
          "Holds expire. A scheduled job clears them, and availability is a view that only counts the live ones, so a forgotten tab can't keep a seat for ever.",
        ],
      },
      {
        p: "I think of it this way now: if breaking a rule would mean ringing a customer to apologise, the rule goes where nobody can walk around it.",
      },
    ],
  },
  {
    slug: "a-bot-that-farms",
    title: "I made a bot play my game before I did",
    summary:
      "Sunny Acres has no graphics in its rules. That let a bot play whole farms in the time it takes to blink, and tell me whether the game could be won at all.",
    date: "2027-01-01",
    minutes: 4,
    project: { slug: "", label: "Sunny Acres" },
    blocks: [
      {
        p: "Sunny Acres is the farming game on this site. You plant, water and sell, and if you do it well you win the county fair. Before drawing a single carrot, I wanted to know one thing: can it be won, and does it take ten minutes or ten hours?",
      },
      {
        p: "Playing it to find out is the slow way. So the game was split in two. One half knows the rules and nothing else: where the farmer is, how wet the soil is, what Meena ordered. The other half draws whatever the first half says.",
      },
      {
        figure: "bot",
        caption:
          "This is the real game running without its graphics, played by the same bot that tests it. Each square is a plot, and the blue dot is the farmer. Speed it up, or start a new farm.",
      },
      { h: "One verb" },
      {
        p: "It helps that the game only has one verb. You walk. Walk up to bare soil and it gets planted; walk up to a thirsty plant and it gets watered. So the bot only has to answer one question, thirty times a second: which way?",
      },
      {
        code: `if (somebody's order is in the basket)  go to the board
else if (the basket is full)            go to the market
else if (the can is empty)              go to the well
else if (something is ripe)             go and pick it
else if (something is thirsty)          go and water it
else                                    go and plant`,
        caption: "All of the bot's thinking. It gets no shortcuts, so if it can win, a person can.",
      },
      { h: "What it caught" },
      {
        list: [
          "Wheat seed is free. If it weren't, one bad day could leave you with no coins, no crops and no way back. Now you can't get stuck.",
          "The market leaves alone anything your neighbours have ordered. Otherwise walking past the stall would sell the tomatoes you were carrying to somebody.",
          "On every farm the test plays, the bot reaches the fair on day three or four. That's about seven minutes, which felt right for something you find inside a portfolio.",
        ],
      },
      { h: "Why it stays" },
      {
        p: "The test still runs. It plays five farms from five different starting seeds, and it fails if coins ever go below zero, if the basket holds more than it can, or if the fair can't be won. When I change a price, I don't wonder whether I broke the ending. I ask the bot.",
      },
      { p: "It has never once stopped to look at the hens. That's the part it can't test." },
    ],
  },
  {
    slug: "seventeen-dashboards",
    title: "Seventeen dashboards, one set of facts",
    summary:
      "My scooter can show your speed in a tiger's mouth. It can't ever show the wrong speed. Here is how a screen gets to be silly and careful at once.",
    date: "2027-01-01",
    minutes: 4,
    project: { slug: "s1-dash", label: "S1 Dash" },
    blocks: [
      {
        p: "S1 Dash is a set of animated riding screens for the Ola S1 electric scooter. There's a koi that turns into a dragon, a pinball table, a lorry from a Tamil Nadu highway. They look as different as I could make them. Underneath, they're all told exactly the same thing.",
      },
      {
        figure: "modes",
        caption:
          "Three of the layouts, in three riding modes. Stay in one mode and switch the layout: everything changes except the numbers.",
      },
      { h: "One frame" },
      {
        p: "Many times a second, the scooter's readings are gathered into one small object: speed, mode, battery, range, which way you're signalling, whether cruise is holding. It can't be changed after it's made. A layout receives it and draws it, and that is all a layout is allowed to do.",
      },
      {
        code: `RideFrame(
  speed: 46,
  mode: RideMode.normal,
  battery: 78,
  range: 92,
  turnLeft: false,
  cruise: false,
  stale: false,   // has the scooter stopped talking to us?
)`,
        caption:
          "Everything a layout knows about the world. It can't ask for more, and it can't answer back.",
      },
      {
        p: "So no layout can have its own idea of how fast you're going, and a new one can't forget what reverse means. That was settled once, before any of them were drawn.",
      },
      { h: "What a layout can't touch" },
      {
        p: "S1 Dash is a fork of OpenDash, an open-source project by Abhijith Vijayan, and the serious work is his: talking to the scooter, the side-stand warning, the fall alert, the lock. Those are drawn on top of whatever the layout is doing. The tiger can roar all it likes. It can't cover the warning.",
      },
      { h: "Being quiet" },
      {
        p: "A parked scooter doesn't need sixty pictures a second of a koi going nowhere. When you're standing still, and nothing is starting up, changing mode or signalling, every layout draws half as often. It's one small function, and it saves battery on a vehicle that's made of battery.",
      },
      { h: "What I'd tell myself at the start" },
      {
        list: [
          "Decide what's true in one place, and let everything else be decoration.",
          "Test the dull things: every layout is drawn in every mode, by day and by night, half way through a mode change, in an automatic test.",
          "Having strict rules about the facts is exactly what makes it safe to put a dragon on them.",
        ],
      },
    ],
  },
];

export const articleBySlug = (slug: string) => ARTICLES.find((a) => a.slug === slug);
