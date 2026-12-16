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

  return [
    T('Landscape hike', 'adventure', 'A hike planned around the light. Anchor date is hike day.', [
      k('Pick the trail and check sunrise/sunset times', -7),
      k('Check the weather and pack the gear list', -1, { desc: 'Wide + tele, tripod, ND/polariser, spare batteries, headlamp, layers.' }),
      k('Hike and shoot', 0, { pri: 1 }),
      k('Cull to the best 10', 2),
      k('Edit the selects', 4),
      post('Hero shot post', 5, { pri: 2 }),
      post('Carousel: the hike, start to finish', 8),
      post('Reel or stories: trail moments', 10, { pri: 3 }),
    ]),
    T('Portrait session', 'portfolio', 'A personal or test shoot to build the portfolio. Anchor date is shoot day.', [
      k('Moodboard and references', -10),
      k('Book the model(s)', -7, { pri: 1 }),
      k('Scout the location at the same time of day', -4),
      k('Shoot day', 0, { pri: 1, desc: 'Reflector, fast prime, spare batteries, model release.' }),
      k('Cull and pick selects', 1),
      k('Edit and send the model their favourites', 4),
      post('Portrait post 1', 5, { pri: 2 }),
      post('Portrait post 2', 9),
      post('Behind the scenes', 12, { pri: 3 }),
    ]),
    T('Client or brand shoot', 'portfolio', 'A paid or pitched job. Anchor date is shoot day.', [
      k('Brief, shot list and usage agreed', -10, { pri: 1 }),
      k('Quote sent and booking confirmed', -7),
      k('Shoot day', 0, { pri: 1 }),
      k('Edit and deliver the gallery', 5, { pri: 1 }),
      k('Ask for a testimonial and permission to share', 7),
      post('Portfolio post: the hero image', 9, { pri: 2 }),
      post('Case study carousel', 14),
    ]),
    T('Adventure trip', 'adventure', 'Bikepacking, an overnight camp or a multi-day ride. Anchor date is departure.', [
      k('Route, permits and campsite', -14),
      k('Gear check and a shot list', -3),
      k('Ride, camp and shoot', 0, { pri: 1 }),
      k('Cull and edit', 3),
      post('Gear flat-lay post', -1, { pri: 3 }),
      post('Trip carousel', 6, { pri: 2 }),
      post('Reel: highlights', 9),
      post('Camp at night', 12, { pri: 3 }),
    ]),
    T('Best-of carousel', 'portfolio', 'A year, season or theme in ten frames. Anchor date is post day.', [
      k('Cull the archive to the top 50', -10),
      k('Pick the final 10', -6, { pri: 1 }),
      k('Grade for one consistent look', -4),
      k('Export 4:5 crops', -2),
      k('Write the caption', -1),
      post('Post the carousel', 0, { pri: 1 }),
    ]),
    T('Zine', 'portfolio', 'A small printed run. Anchor date is launch.', [
      k('Theme and edit pool (about 60 images)', -60),
      k('Sequence 24 images', -40, { pri: 1 }),
      k('Layout and typography', -30),
      k('Get printer quotes and pick paper', -25),
      k('Print a proof and fix it', -14, { pri: 1 }),
      k('Final print run', -7),
      post('Launch post and pre-orders', 0, { pri: 1 }),
      post('Flip-through reel', 3),
    ]),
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
      post('Teaser post', -14),
      post('Launch post and pre-orders', 0, { pri: 1 }),
    ]),
  ];
});
