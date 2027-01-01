// Course outline built on the Michigan Academic Standards: Common Core for math and English,
// and the Michigan Science Standards (based on Next Generation Science Standards).
// Each unit is [id, title, topics, standard codes]. Codes are at cluster or domain level.
// Michigan bands science and high school standards, so placing them in a grade is our choice.
const course = (name, units) => ({ name, units: units.map(([id, title, topics, standards]) => ({ id, title, topics, standards })) });

export const curriculum = {
  Mathematics: {
    7: course("Grade 7 Mathematics", [
      ["m7-1", "Ratios and proportional relationships", "Unit rates, constant of proportionality, percent problems", "7.RP.A"],
      ["m7-2", "Rational numbers", "Adding, subtracting, multiplying and dividing positive and negative numbers", "7.NS.A"],
      ["m7-3", "Expressions and equations", "Rewriting linear expressions, two-step equations and inequalities", "7.EE.A, 7.EE.B"],
      ["m7-4", "Geometry", "Scale drawings, circles, angle relationships, area, surface area and volume", "7.G.A, 7.G.B"],
      ["m7-5", "Statistics and probability", "Sampling, comparing two groups, chance of simple and compound events", "7.SP.A, 7.SP.B, 7.SP.C"]
    ]),
    8: course("Grade 8 Mathematics", [
      ["m8-1", "Irrational numbers and exponents", "Approximating irrationals, exponent rules, roots, scientific notation", "8.NS.A, 8.EE.A"],
      ["m8-2", "Linear equations and systems", "Slope, solving linear equations, pairs of simultaneous equations", "8.EE.B, 8.EE.C"],
      ["m8-3", "Functions", "Defining, comparing and modeling with functions", "8.F.A, 8.F.B"],
      ["m8-4", "Transformations and the Pythagorean theorem", "Congruence, similarity, Pythagorean theorem, volume of cylinders, cones and spheres", "8.G.A, 8.G.B, 8.G.C"],
      ["m8-5", "Patterns in data", "Scatter plots, lines of fit, two-way tables", "8.SP.A"]
    ]),
    9: course("Algebra 1", [
      ["m9-1", "Expressions and equations", "Structure of expressions, creating equations, solving linear equations and inequalities", "HSA.SSE.A, HSA.CED.A, HSA.REI.B"],
      ["m9-2", "Systems and graphs", "Systems of equations and inequalities, solutions as points on graphs", "HSA.REI.C, HSA.REI.D"],
      ["m9-3", "Functions", "Function notation, key features of graphs, building new functions", "HSF.IF.A, HSF.IF.B, HSF.BF.A"],
      ["m9-4", "Linear and exponential models", "Comparing linear and exponential growth", "HSF.LE.A"],
      ["m9-5", "Quadratics", "Factoring, completing the square, quadratic formula", "HSA.SSE.B, HSA.REI.B"],
      ["m9-6", "Describing data", "Distributions, spread, correlation and fitting a line", "HSS.ID.A, HSS.ID.B"]
    ]),
    10: course("Geometry", [
      ["m10-1", "Transformations and congruence", "Rigid motions, triangle congruence", "HSG.CO.A, HSG.CO.B"],
      ["m10-2", "Proof", "Theorems about lines, angles, triangles and parallelograms", "HSG.CO.C"],
      ["m10-3", "Similarity and trigonometry", "Dilations, similar triangles, sine, cosine and tangent", "HSG.SRT.A, HSG.SRT.B, HSG.SRT.C"],
      ["m10-4", "Circles", "Angles, chords, tangents, arc length and sector area", "HSG.C.A, HSG.C.B"],
      ["m10-5", "Coordinate geometry and solids", "Proving theorems with coordinates, volume formulas", "HSG.GPE.B, HSG.GMD.A"],
      ["m10-6", "Probability", "Independence and conditional probability", "HSS.CP.A"]
    ])
  },
  Science: {
    7: course("Grade 7 Science", [
      ["s7-1", "Matter and its interactions", "Atoms, molecules, physical and chemical changes", "MS-PS1"],
      ["s7-2", "Energy", "Kinetic and potential energy, heat transfer", "MS-PS3"],
      ["s7-3", "Cells and body systems", "Cell structure, how body systems work together", "MS-LS1"],
      ["s7-4", "Ecosystems", "Food webs, cycling of matter, energy flow", "MS-LS2"],
      ["s7-5", "Earth's systems", "Rock and water cycles, weather and climate", "MS-ESS2"]
    ]),
    8: course("Grade 8 Science", [
      ["s8-1", "Forces and motion", "Newton's laws, balanced and unbalanced forces, gravity and magnetism", "MS-PS2"],
      ["s8-2", "Waves", "Amplitude, frequency, light, sound and digital signals", "MS-PS4"],
      ["s8-3", "Heredity and evolution", "Genes, variation, natural selection", "MS-LS3, MS-LS4"],
      ["s8-4", "Space systems", "Seasons, eclipses, the solar system", "MS-ESS1"],
      ["s8-5", "Earth and human activity", "Natural resources, hazards, human impact", "MS-ESS3"]
    ]),
    9: course("Biology", [
      ["s9-1", "From molecules to organisms", "DNA, proteins, cell division, photosynthesis and respiration", "HS-LS1"],
      ["s9-2", "Ecosystems", "Carrying capacity, matter and energy flow", "HS-LS2"],
      ["s9-3", "Heredity", "Chromosomes, inheritance and variation", "HS-LS3"],
      ["s9-4", "Evolution", "Evidence for evolution, natural selection, adaptation", "HS-LS4"]
    ]),
    10: course("Chemistry and Physics", [
      ["s10-1", "Matter and reactions", "Periodic table, bonding, balancing reactions", "HS-PS1"],
      ["s10-2", "Motion and forces", "Newton's second law, momentum, gravity and electric forces", "HS-PS2"],
      ["s10-3", "Energy", "Conservation and transfer of energy", "HS-PS3"],
      ["s10-4", "Waves and radiation", "Wave behavior, electromagnetic radiation, information transfer", "HS-PS4"]
    ])
  },
  English: {
    7: course("Grade 7 English", [
      ["e7-1", "Reading literature", "Theme, evidence, structure, point of view", "RL.7"],
      ["e7-2", "Reading informational text", "Central ideas, evidence, evaluating arguments", "RI.7"],
      ["e7-3", "Argument writing", "Claims, reasons, evidence, counterclaims", "W.7.1"],
      ["e7-4", "Informative and narrative writing", "Organization, detail, narrative technique", "W.7.2, W.7.3"],
      ["e7-5", "Language and vocabulary", "Grammar, punctuation, word meaning", "L.7"]
    ]),
    8: course("Grade 8 English", [
      ["e8-1", "Reading literature", "Theme, dialogue and incident, comparing structures, irony", "RL.8"],
      ["e8-2", "Reading informational text", "Central ideas, connections, conflicting information", "RI.8"],
      ["e8-3", "Argument writing", "Claims, opposing claims, relevant evidence", "W.8.1"],
      ["e8-4", "Informative and narrative writing", "Organization, precise language, pacing", "W.8.2, W.8.3"],
      ["e8-5", "Language and vocabulary", "Verbals, verb voice and mood, figurative language", "L.8"]
    ]),
    9: course("English 9", [
      ["e9-1", "Reading literature", "Theme development, complex characters, word choice", "RL.9-10"],
      ["e9-2", "Reading informational text", "Author's claims, rhetoric, analyzing arguments", "RI.9-10"],
      ["e9-3", "Writing arguments and explanations", "Precise claims, evidence, clear organization", "W.9-10.1, W.9-10.2"],
      ["e9-4", "Language", "Parallel structure, phrases and clauses, semicolons and colons", "L.9-10"]
    ]),
    10: course("English 10", [
      ["e10-1", "World literature", "Cultural point of view, source material, structure and tension", "RL.9-10"],
      ["e10-2", "Seminal texts and rhetoric", "Important U.S. documents, evaluating reasoning", "RI.9-10"],
      ["e10-3", "Research and narrative writing", "Research questions, citing sources, narrative technique", "W.9-10.3, W.9-10.7, W.9-10.8"],
      ["e10-4", "Language and style", "Style guides, academic vocabulary, nuance", "L.9-10"]
    ])
  }
};

export function findUnit(subject, grade, id) {
  return curriculum[subject]?.[grade]?.units.find(unit => unit.id === id);
}
