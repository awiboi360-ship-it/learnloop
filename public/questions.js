// answer is the index of the correct option.
export const questions = {
  Mathematics: [
    { q: "What is the first step to solve 3x + 4 = 19?", options: ["Subtract 4 from both sides", "Divide both sides by 3", "Add 4 to both sides"], answer: 0, hint: "Undo the + 4 first.", why: "Subtracting 4 keeps both sides balanced and leaves 3x = 15." },
    { q: "Solve 5x = 35.", options: ["x = 30", "x = 7", "x = 40"], answer: 1, hint: "x is being multiplied by 5. What undoes that?", why: "Divide both sides by 5 to get x = 7." },
    { q: "Simplify 2a + 3 + 4a.", options: ["9a", "6a + 3", "2a + 7"], answer: 1, hint: "Only combine terms that have the same letter.", why: "2a and 4a make 6a. The 3 stays on its own." },
    { q: "What is the slope of y = 2x - 5?", options: ["-5", "5", "2"], answer: 2, hint: "Compare it with y = mx + b.", why: "In y = mx + b the slope is m, which is 2." }
  ],
  Science: [
    { q: "An object has balanced forces on it. What happens?", options: ["Its motion does not change", "It always stops", "It speeds up"], answer: 0, hint: "Balanced forces add up to zero.", why: "With zero net force, it stays still or keeps moving at the same velocity." },
    { q: "What is the unit of force?", options: ["Joule", "Newton", "Watt"], answer: 1, hint: "It is named after the person who wrote three laws of motion.", why: "Force is measured in newtons (N)." },
    { q: "A car travels 100 metres in 5 seconds. What is its average speed?", options: ["500 m/s", "95 m/s", "20 m/s"], answer: 2, hint: "Speed is distance divided by time.", why: "100 divided by 5 is 20 metres per second." },
    { q: "Which force slows a book sliding across a table?", options: ["Friction", "Magnetism", "Buoyancy"], answer: 0, hint: "It acts where the two surfaces touch.", why: "Friction acts against the direction of sliding." }
  ],
  English: [
    { q: "What is the main idea of a paragraph?", options: ["Its longest sentence", "The most important point it makes", "Its first word"], answer: 1, hint: "Ask what all the sentences have in common.", why: "The other sentences support the main idea." },
    { q: "\"The wind whispered through the trees\" is an example of what?", options: ["Personification", "Simile", "Hyperbole"], answer: 0, hint: "Can wind really whisper?", why: "It gives a human action to something that is not human." },
    { q: "Which sentence is punctuated correctly?", options: ["Its raining, take a coat.", "It's raining, take a coat.", "It's raining; take a coat."], answer: 2, hint: "Both halves could stand alone as sentences.", why: "A semicolon can join two complete sentences. \"It's\" means \"it is\"." },
    { q: "What does it mean to infer something from a text?", options: ["Copy it word for word", "Work it out from clues", "Disagree with it"], answer: 1, hint: "The text does not say it directly.", why: "An inference uses clues plus what you already know." }
  ]
};
