// ========================================================
// MiniGoogle - Daily Discoveries & Fun Facts Collection
// ========================================================

const DAILY_FACTS = [
  {
    topic: "Sea Otters",
    query: "Sea otter",
    fact: "Sea otters hold hands when they sleep so they don't drift away from each other in the water! They also have a secret pocket of skin under their forelegs to store their favorite rocks.",
    tag: "🐾 Cute Animals",
    emoji: "🦦"
  },
  {
    topic: "Honey Never Spoils",
    query: "Honey",
    fact: "Archaeologists have found pots of honey in ancient Egyptian tombs that are over 3,000 years old and still perfectly edible due to its unique chemical composition and low moisture.",
    tag: "🍯 Science",
    emoji: "🐝"
  },
  {
    topic: "Flamboyance of Flamingos",
    query: "Flamingo",
    fact: "A group of flamingos is officially called a 'flamboyance'. Their feathers turn pink only because their natural diet is rich in carotenoid pigments from algae and brine shrimp!",
    tag: "🦩 Nature",
    emoji: "✨"
  },
  {
    topic: "Space Smells Like Raspberries",
    query: "Sagittarius B2",
    fact: "At the center of the Milky Way, there is a giant molecular dust cloud called Sagittarius B2 that contains ethyl formate — the exact chemical compound that gives raspberries their flavor and smells like rum!",
    tag: "🪐 Space Facts",
    emoji: "🚀"
  },
  {
    topic: "Crows Have Grudges",
    query: "Crow intelligence",
    fact: "Crows can recognize human faces, remember individual humans for years, and even teach their flock and offspring which specific people are friendly or mean!",
    tag: "🐾 Animal Intelligence",
    emoji: "🐦"
  },
  {
    topic: "Puffins Form Lifelong Bonds",
    query: "Atlantic puffin",
    fact: "Atlantic puffins mate for life and often return to the exact same burrow on cliff tops year after year. They greet each other by tapping their colorful beaks together, a behavior called 'billing'.",
    tag: "🐧 Cute Animals",
    emoji: "🌸"
  },
  {
    topic: "Sunsets on Mars are Blue",
    query: "Atmosphere of Mars",
    fact: "While Earth enjoys orange and pink sunsets, the sunset on Mars appears bluish! This is because fine dust particles in the thin Martian atmosphere scatter red light away and allow blue light to penetrate.",
    tag: "🪐 Space Facts",
    emoji: "🌌"
  },
  {
    topic: "Nintendo was Founded in 1889",
    query: "History of Nintendo",
    fact: "Nintendo was established back in 1889 in Kyoto, Japan, more than a century before the Switch! They originally manufactured handcrafted 'Hanafuda' Japanese playing cards.",
    tag: "🎮 Technology History",
    emoji: "👾"
  },
  {
    topic: "Octopuses Have Three Hearts",
    query: "Octopus anatomy",
    fact: "An octopus has three hearts and copper-rich blue blood! Two hearts pump blood to the gills, while the third circulates blood to the rest of the body, which stops pumping whenever the octopus swims.",
    tag: "🐙 Ocean Curiosities",
    emoji: "🌊"
  },
  {
    topic: "The Pastel Colors of Rainbow Eucalyptus",
    query: "Eucalyptus deglupta",
    fact: "The Rainbow Eucalyptus tree sheds its outer bark at different times of the year, revealing neon green, pastel lilac, bright blue, orange, and maroon streaks like a living watercolor painting!",
    tag: "🌿 Botany & Nature",
    emoji: "🎨"
  },
  {
    topic: "Cows Have Best Friends",
    query: "Cattle intelligence and social behavior",
    fact: "Research shows that cows have close best friends within their herds and become noticeably stressed and have elevated heart rates when separated from them.",
    tag: "🐮 Cute Animals",
    emoji: "💖"
  },
  {
    topic: "The World's Quietest Room",
    query: "Anechoic chamber Orfield Laboratories",
    fact: "The anechoic chamber at Orfield Laboratories in Minnesota is so quiet (-20.6 dBA) that you can hear your own heartbeat, your lungs breathing, and even the tiny sound of your stomach digesting!",
    tag: "🔬 Fun Facts",
    emoji: "🤫"
  }
];

function getRandomFact() {
  const index = Math.floor(Math.random() * DAILY_FACTS.length);
  return DAILY_FACTS[index];
}

function getDailyFact() {
  // Use current date as deterministic seed for the "Daily" aspect,
  // but allow random shuffling when user clicks the shuffle button
  const today = new Date();
  const dayOfYear = Math.floor((today - new Date(today.getFullYear(), 0, 0)) / 1000 / 60 / 60 / 24);
  const index = dayOfYear % DAILY_FACTS.length;
  return DAILY_FACTS[index];
}

