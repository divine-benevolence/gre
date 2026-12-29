/* Analyze an Issue: original prompts in the style of the test. Each pairs a claim with one instruction. */
(function (root) {
  'use strict';
  var AGREE = 'Discuss how far you agree or disagree with the statement, and explain your reasons. Consider situations in which the statement might or might not hold true, and how these shape your position.';
  var POLICY = 'Discuss your view of the policy and explain your reasons. Consider the possible consequences of putting it into practice, and how these shape your position.';
  var REC = 'Discuss how far you agree or disagree with the recommendation, and explain your reasons. Describe specific circumstances in which following it would or would not be wise.';
  var REASON = 'Discuss how far you agree or disagree with the claim and with the reason on which it is based.';
  root.GRE.ESSAYS = [
    ['Boredom does more for the imagination than entertainment ever could.', AGREE],
    ['A society is better judged by how it treats its old buildings than by how it designs its new ones.', AGREE],
    ['The best way to learn a subject is to be asked to teach it before one feels ready.', AGREE],
    ['Universities should require every student to complete at least one course in which the final grade is not recorded.', POLICY],
    ['Cities should close their central streets to private cars, even if some businesses object.', POLICY],
    ['Governments should fund only that scientific research whose practical benefits can be explained to the public in advance.', POLICY],
    ['Anyone who wishes to succeed in a field should spend their early years imitating its masters and only later try to be original.', REC],
    ['When a group cannot reach agreement, it should adopt the simplest proposal, not the most popular one.', REC],
    ['Claim: People should change their minds in public more often. Reason: Seeing others admit mistakes makes it easier to admit one’s own.', REASON],
    ['Claim: Leaders should not rely heavily on expert advice. Reason: Experts tend to see every problem as one that their own field can solve.', REASON],
    ['Technology that saves time rarely leaves people with more of it.', AGREE],
    ['Rules that are often broken should be abolished, since they teach people to ignore rules.', AGREE],
    ['Schools should teach students how to argue for positions they do not hold.', POLICY],
    ['The most useful criticism comes from people who know little about the work they are criticizing.', AGREE]
  ];
  root.GRE.ESSAY_CHECKS = [
    'My position is clear by the end of the first paragraph.',
    'I answered the exact instruction, not only the topic.',
    'Each body paragraph makes one point and supports it with a specific example.',
    'I took the strongest objection seriously and replied to it.',
    'Someone skimming the first sentences could follow my argument.',
    'I left a few minutes to reread and fix slips.'
  ];
})(typeof window !== 'undefined' ? window : globalThis);
