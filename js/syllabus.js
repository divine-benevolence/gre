/* What the GRE is made of. Format and timings follow ETS's published structure (in effect since September 2023).
   The "why" lines are this project's own plain-English summaries. */
(function (root) {
  'use strict';
  var GRE = root.GRE;
  GRE.MEASURES = [
    { id: 'quant', name: 'Quantitative Reasoning', short: 'Maths', minutes: 47, shape: '2 sections, 27 questions', scale: 'Scored 130 to 170',
      why: 'Can you reason with numbers? The maths stops at high-school level, so the challenge is the thinking.' },
    { id: 'verbal', name: 'Verbal Reasoning', short: 'English', minutes: 41, shape: '2 sections, 27 questions', scale: 'Scored 130 to 170',
      why: 'Graduate work runs on dense reading. This checks that you can take it in and weigh it up.' },
    { id: 'writing', name: 'Analytical Writing', short: 'Essay', minutes: 30, shape: '1 essay', scale: 'Scored 0 to 6',
      why: 'Having a view is easy. This asks you to build one, defend it and make it clear.' }
  ];
  GRE.AREAS = [
    { id: 'arithmetic', m: 'quant', name: 'Arithmetic', why: 'The base for everything else. Percents and ratios are how results, prices and risks get reported.', skills: ['numbers', 'percents', 'ratios', 'powers'] },
    { id: 'algebra', m: 'quant', name: 'Algebra', why: 'Turns a described situation into something you can solve, which is the first step of any model.', skills: ['equations', 'inequalities', 'wordproblems', 'functions'] },
    { id: 'geometry', m: 'quant', name: 'Geometry', why: 'Practice in arguing from what is given, not from how a picture looks. Figures may not be to scale.', skills: ['triangles', 'circles', 'solids'] },
    { id: 'data', m: 'quant', name: 'Data analysis', why: 'Every field runs on evidence. You need to read a chart, judge a spread and think about chance.', skills: ['stats', 'probability', 'counting', 'charts'] },
    { id: 'reading', m: 'verbal', name: 'Reading comprehension', why: 'About half of Verbal. Research means finding what an author claims, implies and leaves out.', skills: ['main', 'detail', 'argument'] },
    { id: 'completion', m: 'verbal', name: 'Text completion', why: 'Rebuilding a sentence shows that you follow its logic: the contrasts, causes and turns.', skills: ['tc1', 'tc2'] },
    { id: 'equivalence', m: 'verbal', name: 'Sentence equivalence', why: 'Two words that give one meaning. It tests exact vocabulary, the kind precise writing needs.', skills: ['se'] },
    { id: 'issue', m: 'writing', name: 'Analyze an issue', why: 'Take a position on a broad claim and support it with reasons and examples. There is no right answer.', skills: ['essay'] }
  ];
  GRE.SKILLS = {
    numbers: 'Number properties', percents: 'Percents', ratios: 'Ratios', powers: 'Powers and roots',
    equations: 'Equations', inequalities: 'Inequalities', wordproblems: 'Word problems', functions: 'Functions and lines',
    triangles: 'Triangles', circles: 'Circles', solids: 'Polygons and solids',
    stats: 'Averages and spread', probability: 'Probability', counting: 'Counting', charts: 'Charts and tables',
    main: 'Main idea', detail: 'Detail and inference', argument: 'Argument and structure',
    tc1: 'One blank', tc2: 'Two or three blanks', se: 'Matching pairs', essay: 'Building an argument'
  };
  GRE.areaOf = {}; GRE.measureOf = {};
  GRE.AREAS.forEach(function (a) { a.skills.forEach(function (k) { GRE.areaOf[k] = a; GRE.measureOf[k] = a.m; }); });
  GRE.FORMATS = {
    qc: ['Quantitative comparison', 'Compare the two quantities, using anything given above them.'],
    one: ['Multiple choice', 'Select one answer choice.'],
    many: ['Select all that apply', 'One or more choices may be right. You need every right one and no wrong ones.'],
    num: ['Numeric entry', 'Type your answer. Fractions such as 3/4 and decimals both work.'],
    tc: ['Text completion', 'Choose one word or phrase for each blank. Every blank must be right.'],
    se: ['Sentence equivalence', 'Select the two choices that fit the sentence and give it the same meaning.'],
    sent: ['Select in passage', 'Choose the sentence in the passage that fits the description.']
  };
  /* Average seconds per question on the real test: 47 min / 27 and 41 min / 27 */
  GRE.PACE = { quant: 104, verbal: 91 };
})(typeof window !== 'undefined' ? window : globalThis);
