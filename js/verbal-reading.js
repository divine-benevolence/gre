/* Reading comprehension. t: sentences ('¶' starts a new paragraph).
   q.f: 'one' (first choice is right), 'many' (a lists the right ones), 'sent' (a is the sentence to pick).
   q.k: the skill it practises: main, detail or argument. */
(function (root) {
  'use strict';
  root.GRE.PASSAGES = [
    { id: 'rc-lichen', t: [
      'When the botanist Simon Schwendener proposed in the 1860s that a lichen is not a single plant but a partnership between a fungus and an alga, many leading lichenologists scoffed.',
      'To them, the idea turned a respectable organism into something like a kidnapper and its captive.',
      'The evidence, however, steadily favored Schwendener, and for more than a century textbooks repeated a tidy formula: one fungus, one photosynthetic partner.',
      'In 2016 researchers complicated that formula by reporting that many lichens also contain yeasts, embedded in the outer layer of the lichen body.',
      'What the yeasts do there is still being worked out.',
      'Yet the finding is a reminder that a successful correction can harden into a dogma of its own.'],
      q: [
        { k: 'main', f: 'one', d: 2, s: 'The primary purpose of the passage is to', c: ['trace how the accepted understanding of an organism has been revised more than once', 'argue that lichens should no longer be studied by botanists', 'defend nineteenth-century lichenologists against unfair criticism', 'explain in detail how fungi and algae exchange nutrients', 'show that Schwendener’s proposal was mistaken'], x: 'The passage moves from one view to Schwendener’s correction and then to a further correction in 2016. Schwendener was not wrong, only incomplete.' },
        { k: 'argument', f: 'sent', d: 2, s: 'Select the sentence in which the author draws a general lesson that goes beyond lichens.', a: 5, x: 'The last sentence is about corrections and dogmas in general. The others stay with lichens and the people who study them.' },
        { k: 'detail', f: 'many', d: 2, s: 'According to the passage, which of the following is true of Schwendener’s proposal? Consider each choice separately.', c: ['It was resisted by established experts.', 'It came to be widely accepted.', 'It identified yeasts as part of the lichen body.'], a: [0, 1], x: 'Leading lichenologists scoffed, and textbooks later repeated the formula. The yeasts were reported in 2016, not by Schwendener.' }] },

    { id: 'rc-mercator', t: [
      'The Mercator projection is routinely condemned for swelling the far north, so that Greenland appears to rival Africa, a continent some fourteen times its size.',
      'As a picture of the relative size of nations, the map is indeed misleading.',
      'But Mercator did not design it as a picture of that kind.',
      'He designed it for sailors, and for them its distortion was the whole point: only by stretching the high latitudes could he ensure that a line of constant compass bearing would appear on the chart as a straight line.',
      'The fault lies less with the map than with those who later hung a navigator’s tool on the classroom wall.'],
      q: [
        { k: 'main', f: 'one', d: 1, s: 'The author’s main point is that the Mercator projection', c: ['is a sound tool that has been used for a purpose it was not meant to serve', 'should be redrawn so that Greenland and Africa appear at their true sizes', 'was less useful to sailors than is commonly believed', 'was intended to make northern countries look important', 'is the most accurate map available for general use'], x: 'The final sentence puts the blame on those who moved a navigation tool into the classroom.' },
        { k: 'argument', f: 'one', d: 2, s: 'The second sentence (“As a picture … misleading”) serves mainly to', c: ['concede a point to critics before the author responds to them', 'state the conclusion that the rest of the passage supports', 'introduce a fact that the critics have overlooked', 'offer an example of a distortion useful to sailors', 'question whether Greenland is really smaller than Africa'], x: '“Indeed” grants the critics their point, and “But” in the next sentence begins the reply.' },
        { k: 'detail', f: 'one', d: 2, s: 'The passage suggests that if Mercator had not stretched the high latitudes,', c: ['courses of constant compass bearing would not have appeared as straight lines', 'sailors would have had no maps of the far north', 'his map would have been used more widely in classrooms', 'Africa would have appeared smaller than Greenland', 'the map would have been easier to use for navigation'], x: '“Only by stretching the high latitudes” could he keep those lines straight. Without the stretching, they would not be.' }] },

    { id: 'rc-buslane', t: [
      'When the city turned a lane of Harbor Street over to buses, shop owners predicted ruin.',
      'A year later, total sales on the street were 6 percent higher than before the change.',
      'The city’s transport office concluded that the bus lane had brought more customers to the street’s shops, and it now proposes similar lanes on four other shopping streets.'],
      q: [
        { k: 'argument', f: 'one', d: 2, s: 'Which of the following, if true, most seriously weakens the transport office’s conclusion?', c: ['During the same year, sales on comparable streets without bus lanes rose by 9 percent.', 'Some shop owners still say that they dislike the bus lane.', 'The bus lane cost slightly more to build than the city had planned.', 'Buses on Harbor Street now run more often than they did ten years ago.', 'Two of the four other streets are narrower than Harbor Street.'], x: 'If similar streets did better without a bus lane, the rise on Harbor Street probably came from something city-wide, and the lane may even have held it back.' },
        { k: 'argument', f: 'one', d: 3, s: 'The transport office’s conclusion depends on which of the following assumptions?', c: ['The increase in sales was not caused by something unrelated to the bus lane.', 'Every shop on Harbor Street sold more than it had the year before.', 'Shoppers on the other four streets would prefer buses to cars.', 'No customers drove to Harbor Street after the change.', 'Shop owners can usually predict the effects of changes in traffic.'], x: 'Going from “sales rose after the lane” to “the lane raised sales” assumes that nothing else explains the rise. The figure is a total, so not every shop has to have gained.' },
        { k: 'detail', f: 'many', d: 2, s: 'Which of the following can be inferred from the passage? Consider each choice separately.', c: ['The shop owners’ prediction was not borne out by the street’s total sales.', 'Every shop on the street benefited from the change.', 'The transport office takes the results on Harbor Street as a guide to other streets.'], a: [0, 2], x: 'Total sales rose, which is not ruin, and the office proposes copying the lane elsewhere. A rise in the total says nothing about every single shop.' }] },

    { id: 'rc-letters', t: [
      'Novels told entirely through letters flourished in the eighteenth century and then, within a few decades, all but disappeared.',
      'The usual explanation is technical: letters are clumsy vehicles for a story, since characters must keep finding reasons to write at moments when any sensible person would run.',
      'But readers had long tolerated the clumsiness, and it is not obvious why they should have lost patience when they did.',
      'A better explanation may lie in the changing status of the letter itself.',
      '¶So long as letters were commonly passed around and read aloud, a published correspondence seemed only a small extension of ordinary practice.',
      'As the letter came to be thought of as private, reading someone else’s, even an invented someone’s, began to feel like an intrusion.',
      'The all-knowing narrator, who may enter any mind without opening an envelope, offered the same intimacy without the trespass.'],
      q: [
        { k: 'main', f: 'one', d: 3, s: 'The passage is primarily concerned with', c: ['proposing an alternative to a common account of a literary form’s decline', 'praising the technical skill of eighteenth-century novelists', 'describing how letters were delivered and shared in the eighteenth century', 'arguing that novels told in letters deserve to be revived', 'comparing two novels that use different kinds of narrator'], x: 'It states “the usual explanation”, doubts it, and offers “a better explanation”.' },
        { k: 'argument', f: 'one', d: 3, s: 'The author’s objection to the “usual explanation” is that it', c: ['does not account for the timing of the decline', 'relies on novels that few people have read', 'exaggerates how popular novels in letters once were', 'overlooks the clumsiness of telling a story through letters', 'treats invented letters as though they were real'], x: 'Readers had long put up with the clumsiness, so it cannot explain why they stopped “when they did”.' },
        { k: 'detail', f: 'one', d: 3, s: 'The passage suggests that the all-knowing narrator appealed to readers because it', c: ['gave access to characters’ inner lives without the sense of prying', 'was easier for authors to handle than a series of letters', 'made stories seem more truthful than letters did', 'allowed several characters to tell the same story', 'kept the thoughts of characters hidden from the reader'], x: 'It offered “the same intimacy without the trespass”.' }] },

    { id: 'rc-rings', t: [
      'Because trees in dry regions add a wide ring in a wet year and a narrow one in a dry year, their trunks preserve a record of past rainfall.',
      'By matching overlapping patterns from living trees, old beams and buried logs, researchers can extend that record back many centuries before the first rain gauge.',
      'The record has limits.',
      'A tree cannot grow a ring narrower than nothing, so once a drought is severe enough to stop growth, the rings can no longer tell a harsh year from a catastrophic one.',
      'Tree rings may therefore understate the worst droughts of the past, which are exactly the ones that planners most need to know about.'],
      q: [
        { k: 'detail', f: 'one', d: 2, s: 'According to the passage, tree rings are least informative about', c: ['differences in severity among extremely dry years', 'years with unusually heavy rainfall', 'the period before rain gauges were invented', 'regions where trees grow in dry conditions', 'the age of beams in old buildings'], x: 'Once growth has stopped, a harsh year and a catastrophic one look the same.' },
        { k: 'argument', f: 'sent', d: 1, s: 'Select the sentence that explains how researchers lengthen the record beyond the life of a single tree.', a: 1, x: 'The second sentence describes matching overlapping patterns from trees, beams and logs.' },
        { k: 'main', f: 'one', d: 2, s: 'Which of the following best describes the structure of the passage?', c: ['A method is described, and then a weakness with practical consequences is explained.', 'A theory is presented and then rejected in favor of another.', 'Two competing methods are compared, and one is recommended.', 'A problem is posed, and several solutions are weighed.', 'A historical event is narrated, and then its causes are analyzed.'], x: 'The first two sentences explain the method. “The record has limits” turns to the weakness, and the end says why it matters to planners.' }] },

    { id: 'rc-museum', t: [
      'A museum that stopped charging for admission found that visits rose by 40 percent in the first year.',
      'Its director told the press that the policy had succeeded in its aim, which was to reach people who had never before set foot in the museum.'],
      q: [
        { k: 'argument', f: 'one', d: 2, s: 'Which of the following would be most useful to know in evaluating the director’s claim?', c: ['What share of the additional visits were made by people who had visited before', 'How much the museum used to charge for admission', 'Whether other museums in the region charge for admission', 'How many people work at the museum', 'Which of the museum’s galleries is the most popular'], x: 'The aim was new people, but the evidence counts visits. If regulars simply came more often, the aim was not met.' },
        { k: 'argument', f: 'many', d: 3, s: 'Which of the following, if true, would strengthen the director’s claim? Consider each choice separately.', c: ['In a survey at the entrance, the proportion of first-time visitors was much higher than in the year before.', 'The number of people buying annual memberships fell after admission became free.', 'Many of the additional visits were made by school groups from districts that had never sent a group before.'], a: [0, 2], x: 'The first and third are direct evidence of new visitors. Memberships would fall anyway once entry was free, whoever was visiting.' },
        { k: 'detail', f: 'one', d: 1, s: 'The passage states that the number of visits', c: ['increased in the year after admission became free', 'increased by the same amount every year', 'increased because of coverage in the press', 'was higher than at any other museum', 'increased mainly among local residents'], x: 'Only the first-year rise is stated. Everything else would be added by the reader.' }] },

    { id: 'rc-semmelweis', t: [
      'The story of Ignaz Semmelweis is usually told as a parable of stubbornness.',
      'In 1847, working in a Vienna maternity clinic, he required doctors to wash their hands in a chlorine solution, and deaths from childbed fever fell sharply.',
      'His colleagues, the story goes, were too proud to admit that their own hands had carried the disease, and they ignored him.',
      '¶Pride surely played a part.',
      'Yet the parable leaves out what the doubters could reasonably say.',
      'Semmelweis could not explain why the washing worked, since the germ theory that would have made sense of it lay years in the future.',
      'He held for a time that a single cause, decaying organic matter, lay behind every case, a claim stronger than his evidence allowed.',
      'And he was slow to publish: his full account did not appear until 1861, by which time others had been describing his views, not always accurately, for more than a decade.',
      '¶None of this diminishes what he achieved.',
      'It does suggest that the lesson to be drawn is not simply that experts are vain.',
      'A true result, poorly explained and late in arriving, can look very much like a false one.'],
      q: [
        { k: 'main', f: 'one', d: 2, s: 'The author’s main purpose is to', c: ['complicate a familiar story by showing that some doubts about Semmelweis were understandable', 'prove that Semmelweis was wrong about the value of washing hands', 'show that pride played no part in the reaction to Semmelweis', 'explain how germ theory came to be accepted', 'argue that Semmelweis does not deserve credit for his work'], x: 'The author grants that pride “surely played a part” and that the achievement stands, but adds what the simple story leaves out.' },
        { k: 'detail', f: 'many', d: 2, s: 'The passage mentions which of the following as reasons for doubt that were open to Semmelweis’s contemporaries? Consider each choice separately.', c: ['He could not say why hand washing worked.', 'He claimed more than his evidence supported.', 'Deaths in the clinic did not fall after hand washing began.'], a: [0, 1], x: 'The second paragraph gives both of the first two. The third contradicts the first paragraph, which says that deaths fell sharply.' },
        { k: 'argument', f: 'sent', d: 3, s: 'Select the sentence in which the author guards against being read as belittling Semmelweis.', a: 8, x: '“None of this diminishes what he achieved” heads off that reading.' },
        { k: 'detail', f: 'one', d: 3, s: 'It can be inferred that the author would agree with which of the following?', c: ['How a discovery is presented can affect whether it is accepted.', 'A discovery should not be published until its cause is known.', 'Experts reject new ideas chiefly because of vanity.', 'Semmelweis’s colleagues described his views accurately.', 'Germ theory would have been accepted earlier if Semmelweis had published sooner.'], x: 'The last sentence says that a true result can look false when it is poorly explained and late.' }] },

    { id: 'rc-crow', t: [
      'New Caledonian crows make hooked tools from twigs and use them to draw insects out of wood.',
      'It is tempting to conclude that each bird works out the trick by reasoning.',
      'But young crows raised by hand, with no adult to copy, have also been seen to pick up twigs and probe with them, which suggests that some part of the behavior is inherited.',
      'That finding does not make the birds dull.',
      'An inherited urge to poke at holes with sticks may be the starting point that experience then refines, much as an infant’s babbling is the starting point of speech.'],
      q: [
        { k: 'argument', f: 'one', d: 2, s: 'The author mentions an infant’s babbling in order to', c: ['illustrate how an inborn tendency can be developed by experience', 'show that crows communicate in much the same way as humans', 'argue that human speech is entirely inherited', 'contrast the slow learning of infants with the quick learning of crows', 'suggest that crows can be taught to imitate speech'], x: '“Much as” links the two: each is an inborn starting point that experience refines.' },
        { k: 'detail', f: 'one', d: 2, s: 'The behavior of the hand-raised crows is presented as evidence that', c: ['some tool use does not depend on watching other crows', 'crows cannot improve their tools with practice', 'adult crows teach their young to make hooks', 'crows reason as well as human infants do', 'crows raised by people are less able than wild ones'], x: 'They had no adult to copy and still probed with twigs.' },
        { k: 'main', f: 'one', d: 2, s: 'Which of the following best expresses the main idea of the passage?', c: ['Tool use in these crows probably combines inherited tendencies with learning.', 'Tool use in these crows is a product of pure reasoning.', 'These crows are less intelligent than was once believed.', 'Studying birds raised by hand gives misleading results.', 'Only one species of bird is able to make tools.'], x: 'The author rejects reasoning alone, and also rejects the idea that inheritance makes the birds dull.' }] },

    { id: 'rc-jevons', t: [
      'In 1865 the economist William Stanley Jevons observed that as steam engines came to burn coal more efficiently, Britain’s use of coal went up, not down.',
      'Better engines made steam power cheaper, and cheaper power was put to work in more places.',
      'Some writers now cite Jevons to argue that efficiency is useless as a way of saving energy.',
      'This goes too far.',
      'How much of a saving is lost to extra use depends on how much untapped demand there is.',
      'A factory that gets cheaper power may well double its output, but a household that buys a more efficient refrigerator does not start keeping twice as much milk.'],
      q: [
        { k: 'main', f: 'one', d: 2, s: 'The author’s attitude toward those who say that efficiency is useless for saving energy is best described as', c: ['critical of a conclusion drawn too broadly from a valid observation', 'enthusiastic about a neglected insight', 'dismissive of Jevons’s original observation', 'undecided between two equally strong positions', 'indifferent to the practical consequences'], x: '“This goes too far” objects to how far the claim is stretched, not to what Jevons saw.' },
        { k: 'argument', f: 'one', d: 2, s: 'The example of the refrigerator is used to show that', c: ['in some cases demand is limited, so greater efficiency does save energy', 'households waste more energy than factories do', 'efficient appliances cost too much for most households', 'Jevons’s observation about coal was inaccurate', 'demand for energy always rises when its price falls'], x: 'Nobody doubles their milk because the refrigerator costs less to run. With little untapped demand, most of the saving stays.' },
        { k: 'detail', f: 'one', d: 3, s: 'According to the author’s reasoning, an improvement in efficiency would be most likely to increase total energy use when', c: ['many potential uses had been held back by the high cost of energy', 'the improved machines were more expensive than the old ones', 'people already used as much of the service as they wanted', 'the improvement was made to a household appliance', 'the price of energy rose at the same time'], x: 'Extra use depends on “how much untapped demand there is”. High costs holding back many uses means a great deal of it.' }] },

    { id: 'rc-whale', t: [
      'The floor of the deep sea is, for the most part, a hungry place, fed only by a thin drizzle of particles from above.',
      'When a whale dies and sinks, it delivers in a single moment what might otherwise take many centuries to arrive.',
      'Scavengers strip the flesh within months or years; worms and snails then colonize the enriched mud; finally, bacteria that break down the fats locked in the bones support a community that can persist for decades.',
      'Some of the animals in this last stage closely resemble those found at hydrothermal vents, and this has led some biologists to suggest that whale skeletons served as stepping-stones between scattered vents.'],
      q: [
        { k: 'detail', f: 'one', d: 2, s: 'According to the passage, the longest-lasting stage of life on a sunken whale depends on', c: ['bacteria that draw on fats within the bones', 'scavengers that remove the flesh', 'particles drifting down from above', 'heat from nearby hydrothermal vents', 'worms that live in the enriched mud'], x: 'The final community, which can persist for decades, is supported by bacteria that break down fats in the bones.' },
        { k: 'argument', f: 'one', d: 3, s: 'Which of the following, if true, would most weaken the suggestion made by “some biologists”?', c: ['The vent animals had spread among distant vents long before large whales existed.', 'Whale skeletons are less common today than they were before commercial whaling.', 'Some animals found on whale skeletons are not found at vents.', 'Hydrothermal vents can become inactive after a few decades.', 'Whales sometimes sink in places far from any vent.'], x: 'If the animals had already spread before there were whales, skeletons cannot have been the stepping-stones that carried them.' },
        { k: 'main', f: 'one', d: 2, s: 'In the context of the passage, “hungry” (first sentence) most nearly means', c: ['poor in nutrients', 'eager for change', 'crowded with predators', 'rarely explored', 'dangerous to visitors'], x: 'The rest of the sentence explains it: the seafloor is “fed only by a thin drizzle of particles”.' }] },

    { id: 'rc-translate', t: [
      'Readers often praise a translation for sounding as though it had been written in their own language.',
      'The compliment conceals a choice.',
      'A translator who smooths away every foreign turn of phrase spares the reader effort but also hides the fact that the author thought in other patterns.',
      'A translator who preserves those patterns risks awkwardness, yet lets something of the original’s strangeness through.',
      '¶Neither course is simply faithful.',
      'The first is faithful to the ease with which the original’s first readers read it; the second is faithful to its form.',
      'To ask which translation is more accurate, without asking accurate to what, is to ask half a question.'],
      q: [
        { k: 'main', f: 'one', d: 3, s: 'The passage is primarily concerned with', c: ['showing that faithfulness in translation can mean more than one thing', 'recommending that translators preserve foreign turns of phrase', 'explaining why most translations are inaccurate', 'defending translators against careless readers', 'tracing changes in the way translations are judged'], x: 'The second paragraph says that each course is faithful to something different, and the last sentence draws the lesson.' },
        { k: 'argument', f: 'sent', d: 2, s: 'Select the sentence that states what is gained and what is lost when a translation reads smoothly.', a: 2, x: 'The third sentence gives both sides: it “spares the reader effort but also hides” the author’s patterns.' },
        { k: 'detail', f: 'one', d: 3, s: 'The author suggests that a smooth translation may resemble its original in', c: ['how easily it can be read by its audience', 'the order in which its words appear', 'its use of unfamiliar expressions', 'the awkwardness of its phrasing', 'the patterns in which its author thought'], x: 'The first course is “faithful to the ease with which the original’s first readers read it”.' }] }
  ];
})(typeof window !== 'undefined' ? window : globalThis);
