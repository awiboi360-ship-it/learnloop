// Course outline built on the Michigan Academic Standards: Common Core for math and English,
// and the Michigan Science Standards (based on Next Generation Science Standards).
// Each unit is [id, title, topics, standard codes, lessons]. Codes are at cluster or domain level.
// Michigan bands science and high school standards, so placing them in a grade is our choice.
const course = (name, units) => ({ name, units: units.map(([id, title, topics, standards, lessons]) => ({
  id, title, topics, standards,
  lessons: lessons.map((name, index) => ({ id: id + "-" + index, title: name }))
})) });

export const curriculum = {
  Mathematics: {
    7: course("Grade 7 Mathematics", [
      ["m7-1", "Ratios and proportional relationships", "Unit rates, constant of proportionality, percent problems", "7.RP.A", ["Unit rates with fractions", "Identifying proportional relationships", "Constant of proportionality", "Graphs of proportional relationships", "Percent increase and decrease", "Tax, tips and discounts"]],
      ["m7-2", "Rational numbers", "Adding, subtracting, multiplying and dividing positive and negative numbers", "7.NS.A", ["Adding integers", "Subtracting integers", "Multiplying and dividing negative numbers", "Fractions and decimals with signs", "Converting fractions to decimals", "Word problems with rational numbers"]],
      ["m7-3", "Expressions and equations", "Rewriting linear expressions, two-step equations and inequalities", "7.EE.A, 7.EE.B", ["Combining like terms", "The distributive property", "Factoring linear expressions", "Two-step equations", "Two-step inequalities", "Writing equations from word problems"]],
      ["m7-4", "Geometry", "Scale drawings, circles, angle relationships, area, surface area and volume", "7.G.A, 7.G.B", ["Scale drawings", "Triangle side and angle conditions", "Complementary, supplementary and vertical angles", "Circumference and area of circles", "Surface area", "Volume of prisms"]],
      ["m7-5", "Statistics and probability", "Sampling, comparing two groups, chance of simple and compound events", "7.SP.A, 7.SP.B, 7.SP.C", ["Random sampling", "Comparing two data sets", "Probability of simple events", "Experimental and theoretical probability", "Compound events"]]
    ]),
    8: course("Grade 8 Mathematics", [
      ["m8-1", "Irrational numbers and exponents", "Approximating irrationals, exponent rules, roots, scientific notation", "8.NS.A, 8.EE.A", ["Rational and irrational numbers", "Approximating square roots", "Properties of integer exponents", "Square and cube roots", "Scientific notation", "Operations in scientific notation"]],
      ["m8-2", "Linear equations and systems", "Slope, solving linear equations, pairs of simultaneous equations", "8.EE.B, 8.EE.C", ["Slope", "Graphing proportional relationships", "The equation y = mx + b", "Equations with variables on both sides", "Number of solutions", "Systems of two linear equations"]],
      ["m8-3", "Functions", "Defining, comparing and modeling with functions", "8.F.A, 8.F.B", ["What is a function", "Comparing functions", "Linear and nonlinear functions", "Rate of change and initial value", "Describing graphs"]],
      ["m8-4", "Transformations and the Pythagorean theorem", "Congruence, similarity, Pythagorean theorem, volume of cylinders, cones and spheres", "8.G.A, 8.G.B, 8.G.C", ["Translations, rotations and reflections", "Dilations and similarity", "Angles with parallel lines", "The Pythagorean theorem", "Distance on the coordinate plane", "Volume of cylinders, cones and spheres"]],
      ["m8-5", "Patterns in data", "Scatter plots, lines of fit, two-way tables", "8.SP.A", ["Scatter plots", "Lines of best fit", "Using linear models", "Two-way tables"]]
    ]),
    9: course("Algebra 1", [
      ["m9-1", "Expressions and equations", "Structure of expressions, creating equations, solving linear equations and inequalities", "HSA.SSE.A, HSA.CED.A, HSA.REI.B", ["Structure of expressions", "Creating equations from situations", "Solving linear equations", "Solving linear inequalities", "Rearranging formulas"]],
      ["m9-2", "Systems and graphs", "Systems of equations and inequalities, solutions as points on graphs", "HSA.REI.C, HSA.REI.D", ["Solving systems by graphing", "Substitution", "Elimination", "Systems word problems", "Graphing linear inequalities"]],
      ["m9-3", "Functions", "Function notation, key features of graphs, building new functions", "HSF.IF.A, HSF.IF.B, HSF.BF.A", ["Function notation", "Domain and range", "Features of graphs", "Average rate of change", "Transforming functions", "Arithmetic and geometric sequences"]],
      ["m9-4", "Linear and exponential models", "Comparing linear and exponential growth", "HSF.LE.A", ["Linear versus exponential growth", "Writing exponential functions", "Growth and decay", "Interpreting parameters"]],
      ["m9-5", "Quadratics", "Factoring, completing the square, quadratic formula", "HSA.SSE.B, HSA.REI.B", ["Adding and multiplying polynomials", "Factoring quadratics", "Completing the square", "The quadratic formula", "Graphing parabolas"]],
      ["m9-6", "Describing data", "Distributions, spread, correlation and fitting a line", "HSS.ID.A, HSS.ID.B", ["Dot plots, histograms and box plots", "Center and spread", "Standard deviation", "Correlation and causation", "Fitting and using a line"]]
    ]),
    10: course("Geometry", [
      ["m10-1", "Transformations and congruence", "Rigid motions, triangle congruence", "HSG.CO.A, HSG.CO.B", ["Translations and reflections", "Rotations and symmetry", "Congruence through rigid motions", "Triangle congruence criteria"]],
      ["m10-2", "Proof", "Theorems about lines, angles, triangles and parallelograms", "HSG.CO.C", ["Proofs about lines and angles", "Proofs about triangles", "Proofs about parallelograms", "Constructions"]],
      ["m10-3", "Similarity and trigonometry", "Dilations, similar triangles, sine, cosine and tangent", "HSG.SRT.A, HSG.SRT.B, HSG.SRT.C", ["Dilations", "Similar triangles", "Sine, cosine and tangent", "Complementary angle relationships", "Solving right triangles"]],
      ["m10-4", "Circles", "Angles, chords, tangents, arc length and sector area", "HSG.C.A, HSG.C.B", ["Circle vocabulary", "Central and inscribed angles", "Tangents", "Arc length", "Sector area"]],
      ["m10-5", "Coordinate geometry and solids", "Proving theorems with coordinates, volume formulas", "HSG.GPE.B, HSG.GMD.A", ["Equation of a circle", "Slopes of parallel and perpendicular lines", "Dividing a segment in a ratio", "Coordinate proofs", "Volume of solids"]],
      ["m10-6", "Probability", "Independence and conditional probability", "HSS.CP.A", ["Sample spaces", "Independent events", "Conditional probability", "Two-way tables and probability", "Addition and multiplication rules"]]
    ])
  },
  Science: {
    7: course("Grade 7 Science", [
      ["s7-1", "Matter and its interactions", "Atoms, molecules, physical and chemical changes", "MS-PS1", ["Atoms and molecules", "Properties of substances", "States of matter and particles", "Chemical reactions", "Conservation of mass"]],
      ["s7-2", "Energy", "Kinetic and potential energy, heat transfer", "MS-PS3", ["Kinetic energy", "Potential energy", "Temperature and particles", "Heat transfer", "Designing to control heat"]],
      ["s7-3", "Cells and body systems", "Cell structure, how body systems work together", "MS-LS1", ["Cell theory", "Parts of a cell", "Photosynthesis", "Body systems", "Senses and the brain"]],
      ["s7-4", "Ecosystems", "Food webs, cycling of matter, energy flow", "MS-LS2", ["Resources and populations", "Interactions between organisms", "Food chains and food webs", "Cycling of matter", "Changes to ecosystems"]],
      ["s7-5", "Earth's systems", "Rock and water cycles, weather and climate", "MS-ESS2", ["The rock cycle", "The water cycle", "Air masses and weather", "Global circulation and climate"]]
    ]),
    8: course("Grade 8 Science", [
      ["s8-1", "Forces and motion", "Newton's laws, balanced and unbalanced forces, gravity and magnetism", "MS-PS2", ["Newton's first law", "Mass, force and acceleration", "Newton's third law", "Gravity", "Electric and magnetic forces"]],
      ["s8-2", "Waves", "Amplitude, frequency, light, sound and digital signals", "MS-PS4", ["Parts of a wave", "Wave energy and amplitude", "Reflection, absorption and transmission", "Sound and light", "Analog and digital signals"]],
      ["s8-3", "Heredity and evolution", "Genes, variation, natural selection", "MS-LS3, MS-LS4", ["Genes and proteins", "Mutations", "Sexual and asexual reproduction", "Fossil evidence", "Natural selection"]],
      ["s8-4", "Space systems", "Seasons, eclipses, the solar system", "MS-ESS1", ["Moon phases", "Eclipses", "Seasons", "Gravity in the solar system", "Geologic time"]],
      ["s8-5", "Earth and human activity", "Natural resources, hazards, human impact", "MS-ESS3", ["Natural resources", "Natural hazards", "Human impact on the environment", "Population and resource use", "Climate change"]]
    ]),
    9: course("Biology", [
      ["s9-1", "From molecules to organisms", "DNA, proteins, cell division, photosynthesis and respiration", "HS-LS1", ["DNA and protein structure", "Levels of organization", "Homeostasis", "Mitosis and cell differentiation", "Photosynthesis", "Cellular respiration"]],
      ["s9-2", "Ecosystems", "Carrying capacity, matter and energy flow", "HS-LS2", ["Carrying capacity", "Biodiversity", "Energy flow through trophic levels", "The carbon cycle", "Disturbance and stability"]],
      ["s9-3", "Heredity", "Chromosomes, inheritance and variation", "HS-LS3", ["DNA and chromosomes", "Meiosis", "Mutations and variation", "Patterns of inheritance", "Probability of traits"]],
      ["s9-4", "Evolution", "Evidence for evolution, natural selection, adaptation", "HS-LS4", ["Evidence for common ancestry", "Mechanisms of natural selection", "Adaptation", "Speciation and extinction"]]
    ]),
    10: course("Chemistry and Physics", [
      ["s10-1", "Matter and reactions", "Periodic table, bonding, balancing reactions", "HS-PS1", ["Atomic structure", "Periodic table trends", "Ionic and covalent bonds", "Balancing equations", "Reaction rates", "Equilibrium", "Nuclear processes"]],
      ["s10-2", "Motion and forces", "Newton's second law, momentum, gravity and electric forces", "HS-PS2", ["Describing motion", "Newton's second law", "Momentum and impulse", "Gravitation", "Coulomb's law", "Electromagnetism"]],
      ["s10-3", "Energy", "Conservation and transfer of energy", "HS-PS3", ["Forms of energy", "Conservation of energy", "Energy conversion devices", "Thermal equilibrium", "Fields and energy"]],
      ["s10-4", "Waves and radiation", "Wave behavior, electromagnetic radiation, information transfer", "HS-PS4", ["Frequency, wavelength and speed", "Digital information", "Wave and particle models of light", "Effects of radiation", "Waves in technology"]]
    ])
  },
  English: {
    7: course("Grade 7 English", [
      ["e7-1", "Reading literature", "Theme, evidence, structure, point of view", "RL.7", ["Citing textual evidence", "Finding the theme", "How story elements interact", "Word meaning and tone", "Point of view"]],
      ["e7-2", "Reading informational text", "Central ideas, evidence, evaluating arguments", "RI.7", ["Central ideas", "Citing evidence in nonfiction", "How ideas influence each other", "Text structure", "Author's purpose", "Evaluating an argument"]],
      ["e7-3", "Argument writing", "Claims, reasons, evidence, counterclaims", "W.7.1", ["Writing a clear claim", "Reasons and evidence", "Addressing counterclaims", "Transitions and conclusions"]],
      ["e7-4", "Informative and narrative writing", "Organization, detail, narrative technique", "W.7.2, W.7.3", ["Organizing an explanation", "Developing with facts and examples", "Narrative point of view", "Dialogue and pacing", "Sensory details"]],
      ["e7-5", "Language and vocabulary", "Grammar, punctuation, word meaning", "L.7", ["Phrases and clauses", "Sentence types", "Misplaced and dangling modifiers", "Commas between adjectives", "Context clues and word roots"]]
    ]),
    8: course("Grade 8 English", [
      ["e8-1", "Reading literature", "Theme, dialogue and incident, comparing structures, irony", "RL.8", ["Strongest textual evidence", "Theme and summary", "Dialogue and incidents", "Comparing text structures", "Point of view and irony"]],
      ["e8-2", "Reading informational text", "Central ideas, connections, conflicting information", "RI.8", ["Central ideas and summary", "Connections between ideas", "Analyzing paragraph structure", "Author's viewpoint", "Conflicting information"]],
      ["e8-3", "Argument writing", "Claims, opposing claims, relevant evidence", "W.8.1", ["Introducing claims", "Logical reasoning and evidence", "Opposing claims", "Formal style"]],
      ["e8-4", "Informative and narrative writing", "Organization, precise language, pacing", "W.8.2, W.8.3", ["Introducing a topic", "Precise language", "Narrative pacing", "Reflection and description", "Conclusions"]],
      ["e8-5", "Language and vocabulary", "Verbals, verb voice and mood, figurative language", "L.8", ["Gerunds, participles and infinitives", "Active and passive voice", "Verb mood", "Commas, ellipses and dashes", "Figurative language"]]
    ]),
    9: course("English 9", [
      ["e9-1", "Reading literature", "Theme development, complex characters, word choice", "RL.9-10", ["Theme development", "Complex characters", "Figurative and connotative meaning", "Structure, order and time", "Citing strong evidence"]],
      ["e9-2", "Reading informational text", "Author's claims, rhetoric, analyzing arguments", "RI.9-10", ["Determining central ideas", "Order of an author's analysis", "Rhetoric and purpose", "Evaluating claims and reasoning", "Comparing accounts"]],
      ["e9-3", "Writing arguments and explanations", "Precise claims, evidence, clear organization", "W.9-10.1, W.9-10.2", ["Precise claims", "Developing counterclaims", "Organizing complex ideas", "Integrating evidence", "Revising for clarity"]],
      ["e9-4", "Language", "Parallel structure, phrases and clauses, semicolons and colons", "L.9-10", ["Parallel structure", "Types of phrases", "Types of clauses", "Semicolons and colons", "Using reference works"]]
    ]),
    10: course("English 10", [
      ["e10-1", "World literature", "Cultural point of view, source material, structure and tension", "RL.9-10", ["Cultural point of view", "Transforming source material", "Tension and mystery", "Comparing art and text"]],
      ["e10-2", "Seminal texts and rhetoric", "Important U.S. documents, evaluating reasoning", "RI.9-10", ["Analyzing founding documents", "Delineating an argument", "Detecting fallacious reasoning", "Related themes across texts"]],
      ["e10-3", "Research and narrative writing", "Research questions, citing sources, narrative technique", "W.9-10.3, W.9-10.7, W.9-10.8", ["Framing a research question", "Evaluating sources", "Quoting and paraphrasing", "Avoiding plagiarism", "Narrative technique"]],
      ["e10-4", "Language and style", "Style guides, academic vocabulary, nuance", "L.9-10", ["Style guides and citation", "Academic vocabulary", "Euphemism and oxymoron", "Connotation and nuance", "Editing for conventions"]]
    ])
  }
};

export function findUnit(subject, grade, id) {
  return curriculum[subject]?.[grade]?.units.find(unit => unit.id === id);
}

export function courseLessons(subject, grade) {
  return curriculum[subject]?.[grade]?.units.flatMap(unit => unit.lessons) || [];
}
