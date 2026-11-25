"use strict";

const Catalog = {
  subjects: [
    {
      id: "math",
      name: "Engineering Mathematics",
      units: [
        { name: "Differential Calculus", topics: ["Limits and Continuity", "Differentiation", "Applications of Derivatives"] },
        { name: "Integral Calculus", topics: ["Integration", "Definite Integrals"] },
        { name: "Differential Equations", topics: ["First-order Equations", "Second-order Linear Equations"] },
        { name: "Linear Algebra", topics: ["Matrices and Determinants", "Eigenvalues"] },
        { name: "Probability and Series", topics: ["Probability", "Sequences and Series"] },
        { name: "Vector Calculus", topics: ["Gradient Divergence Curl"] }
      ]
    },
    {
      id: "programming",
      name: "Programming",
      units: [
        { name: "Complexity and Data", topics: ["Complexity", "Arrays and Lists", "Stacks and Queues", "Trees and Graphs"] },
        { name: "Programming Practice", topics: ["Recursion", "Sorting", "Hashing"] },
        { name: "Object-oriented Design", topics: ["OOP Principles"] },
        { name: "Languages", topics: ["C Fundamentals", "JavaScript Fundamentals", "Databases"] }
      ]
    },
    {
      id: "physics",
      name: "Physics",
      units: [
        { name: "Mechanics", topics: ["Kinematics", "Newton's Laws", "Work and Energy", "Momentum"] },
        { name: "Electrostatics and Current", topics: ["Electrostatics", "Current Electricity"] },
        { name: "Waves and Optics", topics: ["Oscillations", "Optics"] },
        { name: "Modern Physics", topics: ["Photons and Photoelectric Effect"] }
      ]
    },
    {
      id: "chemistry",
      name: "Chemistry",
      units: [
        { name: "Physical Foundations", topics: ["Mole Concept", "Atomic Structure", "Chemical Bonding", "Thermodynamics", "Equilibrium", "Electrochemistry", "Ideal Gases"] },
        { name: "Organic Basics", topics: ["Organic Structures"] }
      ]
    }
  ],
  prerequisites: {
    "Differentiation": ["Limits and Continuity"],
    "Applications of Derivatives": ["Differentiation"],
    "Integration": ["Differentiation"],
    "Definite Integrals": ["Integration"],
    "First-order Equations": ["Differentiation", "Integration"],
    "Second-order Linear Equations": ["First-order Equations"],
    "Eigenvalues": ["Matrices and Determinants"],
    "Sequences and Series": ["Limits and Continuity"],
    "Gradient Divergence Curl": ["Differentiation"],
    "Sorting": ["Complexity", "Arrays and Lists"],
    "Trees and Graphs": ["Stacks and Queues"],
    "Hashing": ["Complexity"],
    "Recursion": ["Complexity"],
    "Work and Energy": ["Newton's Laws", "Kinematics"],
    "Momentum": ["Newton's Laws"],
    "Current Electricity": ["Electrostatics"],
    "Optics": ["Oscillations"],
    "Photons and Photoelectric Effect": ["Current Electricity"],
    "Chemical Bonding": ["Atomic Structure"],
    "Equilibrium": ["Thermodynamics", "Mole Concept"],
    "Electrochemistry": ["Chemical Bonding", "Equilibrium"],
    "Organic Structures": ["Chemical Bonding"]
  },
  subject(id) { return this.subjects.find((s) => s.id === id) || null; },
  subjectName(id) { return (this.subject(id) || {}).name || id; },
  units(subjectId) { return (this.subject(subjectId) || {}).units || []; },
  topics(subjectId) {
    return this.units(subjectId).flatMap((u) => u.topics.map((t) => ({ unit: u.name, topic: t })));
  },
  allTopics() {
    return this.subjects.flatMap((s) => this.topics(s.id).map((t) => ({ ...t, subjectId: s.id, subject: s.name })));
  }
};

const Defaults = {
  weights: { topic: 0.3, difficulty: 0.2, quality: 0.2, format: 0.1, time: 0.1, budget: 0.1 },
  plans: {
    explorer: {
      id: "explorer",
      name: "Free Explorer",
      monthly: 0,
      annual: 0,
      blurb: "Start with a real diagnostic and a sample full-length examination.",
      limits: { diagnostics: 1, topicTests: 3, fullMocks: 1, tutorMessages: 8, explanations: "brief", mistakeAnalysis: false, growth: "teaser", adaptive: false, custom: false, planner: "basic" }
    },
    plus: {
      id: "plus",
      name: "Student Plus",
      monthly: 149,
      annual: 1490,
      blurb: "A monthly examination rhythm, worked explanations and a revision planner.",
      limits: { diagnostics: 4, topicTests: 24, fullMocks: 4, tutorMessages: 40, explanations: "full", mistakeAnalysis: false, growth: "progress", adaptive: false, custom: false, planner: "full" }
    },
    pro: {
      id: "pro",
      name: "Academic Pro",
      monthly: 299,
      annual: 2990,
      blurb: "Adaptive testing, mistake analysis, pathways and the academic growth report.",
      limits: { diagnostics: 12, topicTests: 80, fullMocks: 12, tutorMessages: 200, explanations: "full", mistakeAnalysis: true, growth: "full", adaptive: true, custom: true, planner: "full" }
    }
  },
  annualNote: "Annual billing is ten times the monthly price: two months are included without extra charge.",
  institutionPricePerStudent: 49,
  packages: [
    {
      id: "math-topic",
      name: "Mathematics topic pack",
      price: 29,
      difficulty: "Easy to medium",
      validityDays: 180,
      description: "Eight original topic checks across limits, differentiation and integration. Useful when one subject needs a short, paid drill without a full subscription.",
      tests: [
        { title: "Limits checkpoint", category: "topic", subjectId: "math", topic: "Limits and Continuity", count: 6, durationMin: 12, difficulty: "mixed" },
        { title: "Differentiation checkpoint", category: "topic", subjectId: "math", topic: "Differentiation", count: 6, durationMin: 12, difficulty: "mixed" }
      ]
    },
    {
      id: "eng-math",
      name: "Engineering mathematics pack",
      price: 79,
      difficulty: "Mixed",
      validityDays: 180,
      description: "A subject-level paper plus a linear-algebra set. Built for semester mathematics, not as a claim of any university paper.",
      tests: [
        { title: "Engineering mathematics paper", category: "subject", subjectId: "math", count: 16, durationMin: 40, difficulty: "mixed" },
        { title: "Linear algebra set", category: "chapter", subjectId: "math", unit: "Linear Algebra", count: 8, durationMin: 18, difficulty: "mixed" }
      ]
    },
    {
      id: "semester",
      name: "Semester examination pack",
      price: 149,
      difficulty: "University level",
      validityDays: 365,
      description: "One timed paper in each of mathematics, physics, chemistry and programming. Original semester-style items with a published marking scheme.",
      tests: [
        { title: "Mathematics semester paper", category: "semester", subjectId: "math", count: 18, durationMin: 50, difficulty: "mixed" },
        { title: "Physics semester paper", category: "semester", subjectId: "physics", count: 16, durationMin: 45, difficulty: "mixed" },
        { title: "Chemistry semester paper", category: "semester", subjectId: "chemistry", count: 14, durationMin: 40, difficulty: "mixed" },
        { title: "Programming semester paper", category: "semester", subjectId: "programming", count: 16, durationMin: 45, difficulty: "mixed" }
      ]
    },
    {
      id: "jee-style",
      name: "JEE practice series",
      price: 199,
      difficulty: "Medium to hard",
      validityDays: 365,
      description: "Original competitive-style papers in physics, chemistry and mathematics. These are not previous-year JEE questions and are not affiliated with NTA.",
      tests: [
        { title: "JEE-style mathematics", category: "competitive", subjectId: "math", count: 18, durationMin: 50, difficulty: "hard" },
        { title: "JEE-style physics", category: "competitive", subjectId: "physics", count: 16, durationMin: 45, difficulty: "hard" },
        { title: "JEE-style chemistry", category: "competitive", subjectId: "chemistry", count: 14, durationMin: 40, difficulty: "hard" }
      ]
    },
    {
      id: "gate-style",
      name: "GATE subject practice series",
      price: 249,
      difficulty: "Hard",
      validityDays: 365,
      description: "Original GATE-style subject drills in engineering mathematics and programming. Not official GATE papers and not affiliated with the organising institutes.",
      tests: [
        { title: "GATE-style engineering mathematics", category: "competitive", subjectId: "math", count: 20, durationMin: 55, difficulty: "hard" },
        { title: "GATE-style programming", category: "competitive", subjectId: "programming", count: 18, durationMin: 50, difficulty: "hard" }
      ]
    },
    {
      id: "bundle",
      name: "Complete examination preparation bundle",
      price: 399,
      difficulty: "Full range",
      validityDays: 365,
      description: "Every test included in the individual packs, bought once. Already-owned packs are deducted so a student is not billed twice for the same paper.",
      includes: ["math-topic", "eng-math", "semester", "jee-style", "gate-style"],
      tests: []
    }
  ],
  resources: [
    {
      id: "lec-calc-1",
      title: "Essence of Calculus, chapter 1",
      subjectId: "math",
      topic: "Limits and Continuity",
      unit: "Differential Calculus",
      provider: "3Blue1Brown (public YouTube upload)",
      type: "video",
      difficulty: "easy",
      minutes: 18,
      price: 0,
      quality: 92,
      objectives: ["See why a limit describes local behaviour", "Connect the geometric picture to the standard limit of sin x / x"],
      embed: "WUvTyaaNkzM",
      summary: "A visual introduction to the ideas behind derivatives. Rights remain with the creator; Meridian only links the public upload.",
      status: "approved"
    },
    {
      id: "notes-limits",
      title: "Meridian notes: standard limits",
      subjectId: "math",
      topic: "Limits and Continuity",
      unit: "Differential Calculus",
      provider: "Meridian editorial",
      type: "notes",
      difficulty: "easy",
      minutes: 25,
      price: 0,
      quality: 84,
      objectives: ["State the standard limits used in first-year calculus", "Recognise the indeterminate form 0/0"],
      notes: [
        "A limit asks what value f(x) approaches, not what f does at the point.",
        "lim (x→0) sin x / x = 1 and lim (x→0) (1 − cos x) / x² = 1/2 are standard first-year results.",
        "lim (x→∞) (1 + 1/x)^x = e. Do not treat an indeterminate form as if it were already a number."
      ],
      summary: "Short original notes for the limits that the Meridian question bank actually tests.",
      status: "approved"
    },
    {
      id: "sheet-deriv",
      title: "Differentiation formula sheet",
      subjectId: "math",
      topic: "Differentiation",
      unit: "Differential Calculus",
      provider: "Meridian editorial",
      type: "formula",
      difficulty: "easy",
      minutes: 15,
      price: 0,
      quality: 80,
      objectives: ["Recall derivative rules before a timed paper"],
      notes: [
        "Power: d/dx x^n = n x^(n−1).",
        "Exponential: d/dx e^(kx) = k e^(kx). Natural log: d/dx ln x = 1/x.",
        "d/dx sin x = cos x. d/dx tan x = sec² x.",
        "Product: (uv)' = u'v + uv'. Quotient and chain rules stay in force for composite functions."
      ],
      summary: "A one-page formula sheet written for this prototype. It is not a published textbook extract.",
      status: "approved"
    },
    {
      id: "lec-linalg",
      title: "Essence of Linear Algebra: vectors",
      subjectId: "math",
      topic: "Matrices and Determinants",
      unit: "Linear Algebra",
      provider: "3Blue1Brown (public YouTube upload)",
      type: "video",
      difficulty: "medium",
      minutes: 16,
      price: 0,
      quality: 90,
      objectives: ["Read a matrix as a linear transformation", "See why determinant zero means the transformation collapses area"],
      embed: "fNk_zzaMoSs",
      summary: "Public lecture used as a free visual companion to the matrix items in the question bank.",
      status: "approved"
    },
    {
      id: "course-math-studio",
      title: "Engineering mathematics problem studio",
      subjectId: "math",
      topic: "Differential Equations",
      unit: "Differential Equations",
      provider: "Meridian studio (demonstration course)",
      type: "course",
      difficulty: "medium",
      minutes: 240,
      price: 199,
      quality: 86,
      objectives: ["Solve separable first-order equations", "Use the characteristic equation for constant-coefficient second-order equations"],
      notes: [
        "Demonstration course outline, not a live cohort.",
        "Session 1 — separable equations and initial conditions, including y' = y.",
        "Session 2 — second-order equations, characteristic roots, and the equation y'' + y = 0.",
        "A free alternative is the Meridian differential-equation note paired with a chapter test."
      ],
      freeAlternative: "notes-de",
      summary: "Paid pathway for students who want a longer, structured drill after the free note.",
      status: "approved"
    },
    {
      id: "notes-de",
      title: "Meridian notes: ordinary differential equations",
      subjectId: "math",
      topic: "First-order Equations",
      unit: "Differential Equations",
      provider: "Meridian editorial",
      type: "notes",
      difficulty: "medium",
      minutes: 30,
      price: 0,
      quality: 82,
      objectives: ["Identify order and degree", "Solve y' = ky with an initial condition"],
      notes: [
        "Order is the highest derivative present. Degree is the power of that derivative once the equation is polynomial in its derivatives.",
        "y' = y with y(0) = 1 has solution y = e^x.",
        "For y'' + y = 0 the characteristic equation is r² + 1 = 0, with roots ±i."
      ],
      summary: "Free notes that cover the same objectives as the paid problem studio, in a shorter format.",
      status: "approved"
    },
    {
      id: "ref-linalg",
      title: "Linear algebra worked reference (sample chapter)",
      subjectId: "math",
      topic: "Eigenvalues",
      unit: "Linear Algebra",
      provider: "Meridian editorial",
      type: "textbook",
      difficulty: "hard",
      minutes: 45,
      price: 149,
      quality: 78,
      objectives: ["Compute eigenvalues of diagonal matrices", "Connect a zero determinant with singularity"],
      notes: [
        "Sample chapter written for this prototype. It is not a commercial textbook and has no publisher endorsement.",
        "A diagonal matrix displays its eigenvalues on the diagonal.",
        "A matrix has an inverse exactly when its determinant is not zero."
      ],
      freeAlternative: "lec-linalg",
      summary: "A paid sample chapter for students who want a denser eigenvalue reference.",
      status: "approved"
    },
    {
      id: "prac-prob",
      title: "Probability practice set",
      subjectId: "math",
      topic: "Probability",
      unit: "Probability and Series",
      provider: "Meridian editorial",
      type: "practice",
      difficulty: "medium",
      minutes: 35,
      price: 0,
      quality: 83,
      objectives: ["Use the addition rule and conditional probability", "Separate independence from mutual exclusion"],
      summary: "Practice paired with the probability items. Open a topic test after reading the addition and product rules.",
      status: "approved"
    },
    {
      id: "lec-complexity",
      title: "Complexity in plain language",
      subjectId: "programming",
      topic: "Complexity",
      unit: "Complexity and Data",
      provider: "Meridian editorial",
      type: "notes",
      difficulty: "easy",
      minutes: 20,
      price: 0,
      quality: 88,
      objectives: ["Distinguish O(1), O(log n) and O(n²)", "Name the structures behind BFS, DFS and binary search"],
      notes: [
        "Binary search on a sorted array is O(log n). Indexing an array is O(1).",
        "A balanced search tree is O(log n) on average. A hash table is O(1) on average and can fall to O(n) when every key collides.",
        "Merge sort is O(n log n) time and O(n) extra space. Bubble sort is O(n²).",
        "BFS uses a queue. DFS can use a stack. Dijkstra's algorithm, in its usual form, requires non-negative weights."
      ],
      summary: "Original briefing that matches the programming question bank.",
      status: "approved"
    },
    {
      id: "tut-recursion",
      title: "Recursion and base cases",
      subjectId: "programming",
      topic: "Recursion",
      unit: "Programming Practice",
      provider: "Meridian editorial",
      type: "tutorial",
      difficulty: "easy",
      minutes: 25,
      price: 0,
      quality: 81,
      objectives: ["Write a base case before a recursive case", "Compute small factorials by hand"],
      notes: ["5! = 120.", "Every recursive definition in this course needs a case that stops the calls."],
      summary: "A short tutorial before the recursion items.",
      status: "approved"
    },
    {
      id: "course-dsa",
      title: "Data structures pathway",
      subjectId: "programming",
      topic: "Trees and Graphs",
      unit: "Complexity and Data",
      provider: "Meridian studio (demonstration course)",
      type: "course",
      difficulty: "medium",
      minutes: 300,
      price: 249,
      quality: 85,
      objectives: ["Choose a stack, queue, tree or hash table deliberately", "Explain time and extra space together"],
      notes: [
        "Demonstration pathway outline.",
        "Week 1 — arrays, lists, stacks, queues.",
        "Week 2 — trees, graphs, BFS and DFS.",
        "The free complexity briefing covers the same first week in about twenty minutes."
      ],
      freeAlternative: "lec-complexity",
      summary: "Paid multi-week pathway. The free briefing is the alternative for the first objectives.",
      status: "approved"
    },
    {
      id: "notes-oop",
      title: "OOP distinctions that papers actually test",
      subjectId: "programming",
      topic: "OOP Principles",
      unit: "Object-oriented Design",
      provider: "Meridian editorial",
      type: "notes",
      difficulty: "easy",
      minutes: 18,
      price: 0,
      quality: 80,
      objectives: ["Separate is-a from has-a", "Define encapsulation and polymorphism without slogans"],
      notes: [
        "Encapsulation keeps an object's state behind its methods.",
        "Inheritance models an is-a relationship. Composition models has-a.",
        "Polymorphism lets one interface take more than one implementation."
      ],
      summary: "Free notes aimed at the OOP items in the bank.",
      status: "approved"
    },
    {
      id: "notes-c",
      title: "C expressions and pointers",
      subjectId: "programming",
      topic: "C Fundamentals",
      unit: "Languages",
      provider: "Meridian editorial",
      type: "notes",
      difficulty: "medium",
      minutes: 22,
      price: 0,
      quality: 79,
      objectives: ["Predict post-increment in an expression", "State what * and & do"],
      notes: [
        "In printf(\"%d\", a++) the value printed is the value before the increment.",
        "The address-of operator is &. The dereference operator is *.",
        "A data pointer's size follows the architecture, not the size of the pointed-to type."
      ],
      summary: "Free language note for the C items.",
      status: "approved"
    },
    {
      id: "sim-kinematics",
      title: "Constant-acceleration checkpoint",
      subjectId: "physics",
      topic: "Kinematics",
      unit: "Mechanics",
      provider: "Meridian editorial",
      type: "simulation",
      difficulty: "easy",
      minutes: 15,
      price: 0,
      quality: 84,
      objectives: ["Use v = u + at and s = ut + ½at² with consistent units"],
      notes: [
        "This demonstration replaces a live simulation with a worked numerical path.",
        "From rest, a = 2 m/s² and t = 3 s gives v = 6 m/s.",
        "Displacement from rest is s = ½at². Keep the square on time."
      ],
      summary: "A guided numerical walkthrough. A full interactive simulation would be a later production asset.",
      status: "approved"
    },
    {
      id: "notes-newton",
      title: "Newton's laws without the usual mix-ups",
      subjectId: "physics",
      topic: "Newton's Laws",
      unit: "Mechanics",
      provider: "Meridian editorial",
      type: "notes",
      difficulty: "easy",
      minutes: 20,
      price: 0,
      quality: 86,
      objectives: ["Write F = ma with a resultant force", "Place action and reaction on different bodies"],
      notes: [
        "The second law relates the resultant force on a body to the acceleration of that same body.",
        "The two forces in a third-law pair act on two different bodies, so they do not cancel on a free-body diagram of one object."
      ],
      summary: "Free mechanics note.",
      status: "approved"
    },
    {
      id: "sheet-circuits",
      title: "Circuit formula sheet",
      subjectId: "physics",
      topic: "Current Electricity",
      unit: "Electrostatics and Current",
      provider: "Meridian editorial",
      type: "formula",
      difficulty: "easy",
      minutes: 12,
      price: 0,
      quality: 83,
      objectives: ["Combine series and parallel resistors", "Apply Ohm's law"],
      notes: [
        "Series resistors add: 2 Ω + 2 Ω = 4 Ω.",
        "Two equal resistors in parallel share the current. Two 6 Ω resistors in parallel give 3 Ω.",
        "V = IR. Kirchhoff's current law: the signed currents at a junction sum to zero."
      ],
      summary: "Free formula sheet used before current-electricity tests.",
      status: "approved"
    },
    {
      id: "course-physics",
      title: "Electrostatics to circuits pathway",
      subjectId: "physics",
      topic: "Electrostatics",
      unit: "Electrostatics and Current",
      provider: "Meridian studio (demonstration course)",
      type: "course",
      difficulty: "medium",
      minutes: 180,
      price: 179,
      quality: 82,
      objectives: ["Use Coulomb's inverse-square law", "Explain the zero field inside a uniform spherical shell", "Move from field ideas to Ohm's law"],
      notes: ["Paid outline. The circuit formula sheet is the free alternative for the circuit half."],
      freeAlternative: "sheet-circuits",
      summary: "Paid pathway across electrostatics and current electricity.",
      status: "approved"
    },
    {
      id: "notes-optics",
      title: "Ray optics identities",
      subjectId: "physics",
      topic: "Optics",
      unit: "Waves and Optics",
      provider: "Meridian editorial",
      type: "notes",
      difficulty: "medium",
      minutes: 18,
      price: 0,
      quality: 80,
      objectives: ["Write Snell's law and the mirror formula", "Say when a concave mirror forms a real image"],
      notes: [
        "Snell's law: n₁ sin i = n₂ sin r.",
        "Mirror formula used here: 1/v + 1/u = 1/f.",
        "A concave mirror can form a real image."
      ],
      summary: "Free optics note.",
      status: "approved"
    },
    {
      id: "notes-photo",
      title: "Photoelectric effect in one page",
      subjectId: "physics",
      topic: "Photons and Photoelectric Effect",
      unit: "Modern Physics",
      provider: "Meridian editorial",
      type: "notes",
      difficulty: "medium",
      minutes: 16,
      price: 0,
      quality: 87,
      objectives: ["Use E = hf", "Separate the effect of frequency from the effect of intensity"],
      notes: [
        "Photon energy is E = hf.",
        "Above the threshold frequency, the maximum kinetic energy of photoelectrons rises with frequency.",
        "The effect is evidence for a particle description of light in this energy exchange."
      ],
      summary: "Free modern-physics note.",
      status: "approved"
    },
    {
      id: "notes-mole",
      title: "The mole and molar mass",
      subjectId: "chemistry",
      topic: "Mole Concept",
      unit: "Physical Foundations",
      provider: "Meridian editorial",
      type: "notes",
      difficulty: "easy",
      minutes: 18,
      price: 0,
      quality: 86,
      objectives: ["Use 18 g/mol for water and 44 g/mol for CO₂", "Convert mass to amount of substance"],
      notes: [
        "One mole contains Avogadro's number of specified entities, 6.022 × 10²³.",
        "Molar mass of H₂O is 18 g/mol. Molar mass of CO₂ is 44 g/mol, so 44 g is 1 mol."
      ],
      summary: "Free stoichiometry note.",
      status: "approved"
    },
    {
      id: "notes-bond",
      title: "Bonding and polarity",
      subjectId: "chemistry",
      topic: "Chemical Bonding",
      unit: "Physical Foundations",
      provider: "Meridian editorial",
      type: "notes",
      difficulty: "easy",
      minutes: 20,
      price: 0,
      quality: 84,
      objectives: ["Separate electron transfer from electron sharing", "Explain why water is polar"],
      notes: [
        "An ionic bond is formed by electron transfer. A covalent bond is formed by sharing.",
        "Water is polar. Hydrogen bonding helps explain why water boils higher than H₂S."
      ],
      summary: "Free bonding note.",
      status: "approved"
    },
    {
      id: "sheet-chem",
      title: "Physical chemistry formula sheet",
      subjectId: "chemistry",
      topic: "Equilibrium",
      unit: "Physical Foundations",
      provider: "Meridian editorial",
      type: "formula",
      difficulty: "medium",
      minutes: 15,
      price: 0,
      quality: 85,
      objectives: ["Use pH for a strong acid", "State Le Chatelier's principle and PV = nRT"],
      notes: [
        "0.01 M HCl is treated as fully dissociated here, so pH = 2.",
        "Raising a reactant concentration shifts an equilibrium toward products.",
        "Ideal gas: PV = nRT. Hess's law: the enthalpy change does not depend on the path."
      ],
      summary: "Free formula sheet covering the equilibrium and gas items.",
      status: "approved"
    },
    {
      id: "ref-organic",
      title: "Organic structures sampler",
      subjectId: "chemistry",
      topic: "Organic Structures",
      unit: "Organic Basics",
      provider: "Meridian editorial",
      type: "textbook",
      difficulty: "easy",
      minutes: 30,
      price: 99,
      quality: 76,
      objectives: ["Name ethanol and methane", "Recognise the hydroxyl group and benzene's formula"],
      notes: [
        "Sample pages written for the prototype, not an extract from a published book.",
        "CH₄ is methane. The alcohol functional group is −OH. CH₃CH₂OH is ethanol.",
        "Benzene is C₆H₆ in the formula used here."
      ],
      freeAlternative: "notes-bond",
      summary: "A short paid sampler. Bonding notes are the free companion.",
      status: "approved"
    },
    {
      id: "path-first-year",
      title: "First-year engineering pathway",
      subjectId: "math",
      topic: "Limits and Continuity",
      unit: "Differential Calculus",
      provider: "Meridian studio (demonstration course)",
      type: "pathway",
      difficulty: "medium",
      minutes: 600,
      price: 399,
      quality: 88,
      objectives: ["Sequence mathematics, physics and programming across a semester", "Pair every lecture block with a Meridian assessment"],
      notes: [
        "This pathway is a product outline: calculus, mechanics, circuits and programming, each followed by a Meridian test.",
        "Students who only need one weak topic should use the free notes and a topic test instead of the full pathway."
      ],
      freeAlternative: "notes-limits",
      summary: "The bundle-sized learning pathway. It stays in the library after purchase.",
      status: "approved"
    },
    {
      id: "partner-nptel-style",
      title: "Partner lecture proposal: matrix methods",
      subjectId: "math",
      topic: "Matrices and Determinants",
      unit: "Linear Algebra",
      provider: "Proposed university partner (not contracted)",
      type: "video",
      difficulty: "hard",
      minutes: 48,
      price: 0,
      quality: 70,
      objectives: ["Review rank and invertibility"],
      summary: "A placeholder listing for an authorised partnership that has not been signed. It stays in the approval queue and is not shown to students.",
      status: "pending"
    }
  ],
  schemes: {
    standard: { id: "standard", name: "Standard academic", negativeMarking: true, partialMulti: false },
    practice: { id: "practice", name: "Practice, no negative marks", negativeMarking: false, partialMulti: true },
    competitive: { id: "competitive", name: "Competitive style", negativeMarking: true, partialMulti: false }
  },
  institution: {
    name: "Northbridge Institute of Technology",
    kind: "College",
    pricePerStudent: 49,
    activeStudents: 420,
    departments: [
      { name: "Computer Science", students: 180, avgAccuracy: 0.71 },
      { name: "Electronics", students: 140, avgAccuracy: 0.66 },
      { name: "Mechanical", students: 100, avgAccuracy: 0.63 }
    ],
    faculty: [
      { name: "Dr. Meera Krishnan", dept: "Computer Science", role: "Faculty" },
      { name: "Prof. Arun Deshpande", dept: "Electronics", role: "Faculty" },
      { name: "Dr. Sara Qureshi", dept: "Mechanical", role: "Faculty" },
      { name: "N. Iyer", dept: "Academic office", role: "Coordinator" }
    ],
    roster: [
      { name: "Aisha Raman", dept: "Computer Science", semester: 3, accuracy: 0.74 },
      { name: "Rohan Mehta", dept: "Computer Science", semester: 3, accuracy: 0.61 },
      { name: "Diya Shah", dept: "Electronics", semester: 3, accuracy: 0.58 },
      { name: "Kabir Nair", dept: "Electronics", semester: 5, accuracy: 0.81 },
      { name: "Leela Thomas", dept: "Mechanical", semester: 3, accuracy: 0.55 },
      { name: "Vikram Joshi", dept: "Mechanical", semester: 5, accuracy: 0.69 }
    ]
  },
  cohort: {
    registered: 12000,
    plusSubs: 900,
    proSubs: 300,
    packageRevenue: 185000,
    institutions: 12,
    avgStudents: 400,
    pricePerStudent: 49,
    operatingCosts: 420000,
    marketing: 180000,
    newPaid: 80,
    churnRate: 4.5,
    annualShare: 0.35,
    label: "Simulated market cohort. These figures are planning inputs, not transactions from a bank or payment gateway."
  }
};

function packageTests(pkg) {
  if (pkg.id !== "bundle") return pkg.tests;
  const owned = new Set(pkg.includes || []);
  return Defaults.packages.filter((p) => owned.has(p.id)).flatMap((p) => p.tests.map((t) => ({ ...t, title: t.title + " (bundle)" })));
}

const Seed = {
  ensure() {
    if (!Store.read("settings", null)) {
      Store.write("settings", {
        weights: { ...Defaults.weights },
        plans: JSON.parse(JSON.stringify(Defaults.plans)),
        institutionPricePerStudent: Defaults.institutionPricePerStudent,
        annualFreeMonths: 2,
        cohort: { ...Defaults.cohort }
      });
    } else {
      const settings = Store.read("settings");
      settings.weights = { ...Defaults.weights, ...(settings.weights || {}) };
      settings.plans = settings.plans || JSON.parse(JSON.stringify(Defaults.plans));
      settings.cohort = { ...Defaults.cohort, ...(settings.cohort || {}) };
      if (settings.annualFreeMonths == null) settings.annualFreeMonths = 2;
      Store.write("settings", settings);
    }
    if (!Store.read("users", null)) {
      Store.write("users", [
        { id: "usr-aisha", name: "Aisha Raman", email: "aisha@meridian.test", password: "meridian", role: "student", createdAt: "2026-09-01T09:00:00.000Z" },
        { id: "usr-admin", name: "Meridian Admin", email: "admin@meridian.test", password: "meridian", role: "admin", createdAt: "2026-08-01T09:00:00.000Z" },
        { id: "usr-inst", name: "Northbridge Office", email: "office@meridian.test", password: "meridian", role: "institution", createdAt: "2026-08-15T09:00:00.000Z" }
      ]);
    }
    if (!Store.read("profiles", null)) {
      Store.write("profiles", {
        "usr-aisha": sampleProfile("usr-aisha"),
        "usr-inst": {
          userId: "usr-inst",
          onboarded: true,
          organisation: Defaults.institution.name,
          kind: Defaults.institution.kind,
          contact: "Northbridge Office"
        }
      });
    }
    if (!Store.read("subscriptions", null)) {
      const month = monthKey(new Date());
      Store.write("subscriptions", {
        "usr-aisha": { plan: "explorer", cycle: "monthly", status: "active", since: "2026-09-01", renews: null, usage: emptyUsage(month), lifetime: { diagnostics: 1, fullMocks: 1 } },
        "usr-admin": { plan: "pro", cycle: "annual", status: "active", since: "2026-08-01", renews: "2027-08-01", usage: emptyUsage(month), lifetime: { diagnostics: 0, fullMocks: 0 }, comped: true },
        "usr-inst": { plan: "institution", cycle: "monthly", status: "active", since: "2026-08-15", renews: "2026-12-15", seats: 420, pricePerStudent: 49, usage: emptyUsage(month) }
      });
    }
    if (!Store.read("attempts", null)) Store.write("attempts", { "usr-aisha": aishaAttempts() });
    if (!Store.read("lectures", null)) {
      Store.write("lectures", {
        "usr-aisha": {
          "notes-limits": { completed: true, understood: "partial", minutes: 25, at: "2026-10-02T10:00:00.000Z", bookmarks: ["0/0 is indeterminate"] }
        }
      });
    }
    if (!Store.read("library", null)) Store.write("library", { "usr-aisha": ["notes-limits", "sheet-deriv"] });
    if (!Store.read("planner", null)) {
      Store.write("planner", {
        "usr-aisha": [
          { id: "task-1", title: "Redo standard limits", subjectId: "math", due: "2026-11-28", done: false, source: "recommendation" },
          { id: "task-2", title: "Circuit formula sheet", subjectId: "physics", due: "2026-11-30", done: true, source: "self" }
        ]
      });
    }
    if (!Store.read("billing", null)) Store.write("billing", {});
    if (!Store.read("purchases", null)) Store.write("purchases", {});
    if (!Store.read("revision", null)) Store.write("revision", {});
    if (!Store.read("questionOverrides", null)) Store.write("questionOverrides", { hidden: [], custom: [] });
    if (!Store.read("resourceOverrides", null)) Store.write("resourceOverrides", {});
    if (!Store.read("leads", null)) Store.write("leads", []);
    if (!Store.read("institutionState", null)) {
      Store.write("institutionState", {
        faculty: Defaults.institution.faculty.map((f) => ({ ...f, id: "fac-" + f.name.length + f.dept.length })),
        roster: Defaults.institution.roster.map((r, i) => ({ ...r, id: "ros-" + i })),
        exams: [
          {
            id: "inst-exam-1",
            title: "CSE semester 3 mathematics checkpoint",
            department: "Computer Science",
            subjectId: "math",
            category: "semester",
            durationMin: 40,
            count: 12,
            assignedTo: Defaults.institution.name,
            createdAt: "2026-11-10"
          }
        ]
      });
    }
    if (!Store.read("liveRevenue", null)) Store.write("liveRevenue", []);
  }
};

function monthKey(date) {
  return date.getFullYear() + "-" + String(date.getMonth() + 1).padStart(2, "0");
}

function emptyUsage(month) {
  return { month, diagnostics: 0, topicTests: 0, fullMocks: 0, tutorMessages: 0 };
}

function sampleProfile(userId) {
  return {
    userId,
    onboarded: true,
    name: "Aisha Raman",
    level: "Undergraduate",
    institution: Defaults.institution.name,
    course: "B.Tech",
    branch: "Computer Science",
    semester: "3",
    subjects: ["math", "programming", "physics", "chemistry"],
    goals: ["Stabilize engineering mathematics", "Prepare for semester examinations"],
    preparation: "intermediate",
    format: "notes",
    dailyMinutes: 90,
    budget: 200,
    sample: true
  };
}

function aishaAttempts() {
  return [
    {
      id: "att-aisha-1",
      userId: "usr-aisha",
      title: "Diagnostic assessment",
      category: "diagnostic",
      subjectId: "mixed",
      difficulty: "mixed",
      durationMin: 20,
      schemeId: "practice",
      mode: "exam",
      startedAt: "2026-10-01T08:00:00.000Z",
      submittedAt: "2026-10-01T08:16:00.000Z",
      reason: "manual",
      questionIds: ["MTH-001", "MTH-002", "MTH-003", "MTH-005", "PHY-009", "PHY-010", "PRG-001", "CHM-002"],
      answers: { "MTH-001": 0, "MTH-002": 0, "MTH-003": 0, "MTH-005": 1, "PHY-009": 1, "PHY-010": 1, "PRG-001": 0, "CHM-002": "18" },
      timeSpent: { "MTH-001": 70000, "MTH-002": 80000, "MTH-003": 65000, "MTH-005": 50000, "PHY-009": 60000, "PHY-010": 90000, "PRG-001": 50000, "CHM-002": 45000 }
    },
    {
      id: "att-aisha-2",
      userId: "usr-aisha",
      title: "Differentiation topic test",
      category: "topic",
      subjectId: "math",
      topic: "Differentiation",
      difficulty: "mixed",
      durationMin: 15,
      schemeId: "practice",
      mode: "exam",
      startedAt: "2026-10-20T08:00:00.000Z",
      submittedAt: "2026-10-20T08:12:00.000Z",
      reason: "manual",
      questionIds: ["MTH-005", "MTH-006", "MTH-007", "MTH-008"],
      answers: { "MTH-005": 1, "MTH-006": 1, "MTH-007": 1, "MTH-008": 0 },
      timeSpent: { "MTH-005": 40000, "MTH-006": 50000, "MTH-007": 40000, "MTH-008": 35000 }
    }
  ];
}

const SampleData = { Catalog, Defaults, Seed, packageTests, monthKey, emptyUsage, sampleProfile };
