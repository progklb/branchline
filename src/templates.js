// Built-in task templates. Each subtask's `at` is days from the goal's date (the shoot or trip day);
// it's only used when the goal has a date. `stage` marks a subtask as a post in the content pipeline.
(function (root, factory) {
  const api = factory();
  if (typeof module === 'object' && module.exports) module.exports = api;
  else root.BranchlineTemplates = api;
})(typeof self !== 'undefined' ? self : this, function () {
  const T = (name, pillar, desc, kids, extra = {}) => ({ id: name.toLowerCase().replace(/[^a-z0-9]+/g, '-'), name, pillar, desc, kids, builtIn: true, ...extra });
  const k = (title, at, o = {}) => ({ title, at, ...o });
  const post = (title, at, o = {}) => k(title, at, { stage: 'idea', ...o });

  // A shoot often becomes several sets, posted a few days apart with other shoots in between.
  const sets = (n, from, gap, label = 'Set') => Array.from({ length: n }, (_, i) =>
    post(`${label} ${i + 1} of ${n}`, from + i * gap, { format: 'carousel', pri: i ? 3 : 2, desc: i ? 'Post a few days after the last set. Slot another shoot in between to vary the feed.' : '' }));
  const stories = (at, what = 'POV clips and stills from the trail') =>
    post('Stories: ' + what, at, { format: 'story', pri: 3, desc: 'Loose, in-the-moment. Post the same day or the next.' });

  return [
    T('Hike', 'adventure', 'A trail day: lead lines, views, details. Anchor date is hike day.', [
      k('Pick the trail and check sunrise/sunset times', -7),
      k('Check the weather and pack', -1, { desc: 'Wide + tele, polariser, spare batteries, phone/action cam for POV clips.' }),
      k('Hike and shoot (stills + POV clips)', 0, { pri: 1 }),
      stories(0),
      k('Cull and group into sets', 2),
      k('Grade every set in one sitting', 3),
      ...sets(3, 4, 4),
    ]),
    T('Landscape shoot', 'portfolio', 'One location, planned around the light. Anchor date is shoot day.', [
      k('Scout the spot and plan the light (sun/moon position)', -5),
      k('Shoot at golden or blue hour', 0, { pri: 1, desc: 'Tripod, ND/grad filters, remote release.' }),
      stories(0, 'setting up, the light changing'),
      k('Cull and pick the hero frame', 1),
      k('Grade the set', 3),
      post('Hero shot', 4, { format: 'photo', pri: 2 }),
      post('Set 2: details and alternates', 9, { format: 'carousel', pri: 3 }),
    ]),
    T('Macro and close-ups', 'portfolio', 'Leaves, flowers, textures. Anchor date is shoot day.', [
      k('Find subjects in season', -3),
      k('Shoot (macro, diffuser, maybe focus stacking)', 0, { pri: 1 }),
      k('Stack, clean up and grade', 2),
      post('Close-ups set 1', 3, { format: 'carousel', pri: 2 }),
      post('Close-ups set 2', 8, { format: 'carousel', pri: 3 }),
    ]),
    T('Wildlife outing', 'portfolio', 'A reserve, park or birding spot. Anchor date is outing day.', [
      k('Research the spot, best times and permits', -7),
      k('Pack long lens, beanbag, spare cards', -1),
      k('Shoot', 0, { pri: 1 }),
      stories(0, 'sightings as they happen'),
      k('Cull hard (keep only the sharpest)', 2, { pri: 1 }),
      k('Grade the keepers', 4),
      post('Hero animal shot', 5, { format: 'photo', pri: 2 }),
      post('Set 2: behaviour and habitat', 10, { format: 'carousel', pri: 3 }),
    ]),
    T('Trip', 'adventure', 'A multi-day trip: a city break, a road trip, a Camino stage. Anchor date is departure.', [
      k('Plan the route and a loose shot list', -14),
      k('Pack and charge everything', -1),
      k('Travel and shoot', 0, { pri: 1 }),
      stories(0, 'daily POV clips and stills'),
      k('Cull and group into sets by place', 7),
      k('Grade every set in one sitting', 9),
      ...sets(4, 10, 4),
    ]),
    T('Street walk', 'portfolio', 'A neighbourhood on foot. Anchor date is the walk.', [
      k('Pick the route and the time of day', -2),
      k('Walk and shoot', 0, { pri: 1 }),
      stories(0, 'the walk in clips'),
      k('Cull and choose colour or black and white for the set', 2),
      k('Grade the set', 3),
      post('Street set', 4, { format: 'carousel', pri: 2 }),
    ]),
    T('Portrait session', 'portfolio', 'A personal or test shoot to build the portfolio. Anchor date is shoot day.', [
      k('Moodboard and references', -10),
      k('Book the model(s)', -7, { pri: 1 }),
      k('Scout the location at the same time of day', -4),
      k('Shoot day', 0, { pri: 1, desc: 'Reflector, fast prime, spare batteries, model release.' }),
      k('Cull and pick selects', 1),
      k('Edit and send the model their favourites', 4),
      post('Portrait post 1', 5, { format: 'photo', pri: 2 }),
      post('Portrait post 2', 9, { format: 'photo' }),
      post('Behind the scenes', 12, { format: 'reel', pri: 3 }),
    ]),
    T('Client or brand shoot', 'portfolio', 'A paid or pitched job. Anchor date is shoot day.', [
      k('Brief, shot list and usage agreed', -10, { pri: 1 }),
      k('Quote sent and booking confirmed', -7),
      k('Shoot day', 0, { pri: 1 }),
      k('Edit and deliver the gallery', 5, { pri: 1 }),
      k('Ask for a testimonial and permission to share', 7),
      post('Portfolio post: the hero image', 9, { format: 'photo', pri: 2 }),
      post('Case study carousel', 14, { format: 'carousel' }),
    ]),
    T('Short film', 'adventure', 'A longer, landscape edit of a hike or trip. Anchor date is release day.', [
      k('Outline the story and a shot list', -21),
      k('Shoot: wide establishing shots, details, POV and B-roll', -14, { pri: 1, desc: 'Shoot landscape. Grab extra B-roll and some clean ambient sound.' }),
      k('Choose music and sound', -10),
      k('Rough cut', -8, { pri: 1 }),
      k('Fine cut, colour and sound mix', -4),
      k('Titles, captions and thumbnail', -2),
      post('Teaser reel (vertical cut)', -1, { format: 'reel' }),
      post('Release the film', 0, { format: 'film', pri: 1 }),
      stories(0, 'stills and behind the scenes'),
    ]),
    T('Best-of carousel', 'portfolio', 'A year, season or theme in ten frames. Anchor date is post day.', [
      k('Cull the archive to the top 50', -10),
      k('Pick the final 10', -6, { pri: 1 }),
      k('Grade for one consistent look', -4),
      k('Export 4:5 crops', -2),
      k('Write the caption', -1),
      post('Post the carousel', 0, { format: 'carousel', pri: 1 }),
    ]),
    T('Zine', 'portfolio', 'A small printed run. Anchor date is launch.', [
      k('Theme and edit pool (about 60 images)', -60),
      k('Sequence 24 images', -40, { pri: 1 }),
      k('Layout and typography', -30),
      k('Get printer quotes and pick paper', -25),
      k('Print a proof and fix it', -14, { pri: 1 }),
      k('Final print run', -7),
      post('Launch post and pre-orders', 0, { format: 'carousel', pri: 1 }),
      post('Flip-through reel', 3, { format: 'reel' }),
    ], { format: 'print' }),
    T('Photo book', 'portfolio', 'A coffee table book. Anchor date is launch. Allow plenty of time.', [
      k('Theme, title and who it is for', -150),
      k('Gather the candidate pool', -130),
      k('Rough sequence and chapters', -110, { pri: 1 }),
      k('Choose size, paper and printer', -95),
      k('Shoot the gaps', -80),
      k('Layout and design', -60, { pri: 1 }),
      k('Write the text and captions', -50),
      k('Order a proof', -35, { pri: 1 }),
      k('Revise and place the final order', -20),
      post('Teaser post', -14, { format: 'carousel' }),
      post('Launch post and pre-orders', 0, { format: 'carousel', pri: 1 }),
    ], { format: 'print' }),
    T('Print release', 'portfolio', 'A small run of photo prints to sell or give. Anchor date is launch.', [
      k('Pick 3 to 6 images that work on a wall', -30, { pri: 1 }),
      k('Order test prints on two papers', -24),
      k('Choose sizes, paper and prices', -18),
      k('Order the stock', -14, { pri: 1 }),
      k('Set up the shop listing or order form', -7),
      post('Behind the scenes: prints arriving', -3, { format: 'story' }),
      post('Launch post', 0, { format: 'carousel', pri: 1 }),
    ], { format: 'print' }),
  ];
});
