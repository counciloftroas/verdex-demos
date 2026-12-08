/* Course content is grounded in BGA's published Entrepreneurial Leadership program.
   Learner names, progress, dates and grades are sample data. */
window.BGA = {
  learner: { first: 'Avery', name: 'Avery Collins', initials: 'AC', grade: 'Grade 12', cohort: 'Capstone Team 4' },

  courses: [
    {
      id: 'ame',
      title: 'Applied Models of Economics Honors',
      short: 'EL Capstone',
      img: 'assets/img/el-pitch-stage.jpg',
      length: 'Two semesters',
      credit: '1 credit · Grade 12',
      blurb: 'The Entrepreneurial Leadership capstone. Use the Lean LaunchPad method to answer a critical question for a local start-up, then build your own venture and pitch it to Nashville entrepreneurs and investors.',
      modules: [
        { t: 'The capstone year', l: ['How the two semesters fit together', 'Inventory your team’s skill sets', 'Team charter, timeline and deliverables'] },
        { t: 'Lean LaunchPad foundations', l: ['The business model canvas', 'Hypotheses are guesses, not facts', 'Getting out of the building'] },
        { t: 'Customer discovery', l: ['Interview questions that don’t lead', 'Running in-person interviews', 'In-market surveys that earn honest answers', 'Turning interview notes into evidence'] },
        { t: 'Your partner start-up’s critical question', l: ['First meeting with your founder', 'Framing the critical question', 'Research plan and data capture'] },
        { t: 'Delivering the solution set', l: ['Building a recommendation from evidence', 'Presenting to the founder', 'Team debrief: what we would pivot'] },
        { t: 'From problem to venture', l: ['Spotting opportunities worth solving', 'Problem–solution fit', 'Choosing your team’s venture'] },
        { t: 'Prototyping in the makerspace', l: ['Minimum viable product', 'Building a high-fidelity prototype', 'Testing the prototype with real users'] },
        { t: 'A path to market', l: ['Unit economics on one page', 'Pricing and channels', 'Funding the launch'] },
        { t: 'The pitch', l: ['Story structure for a five-minute pitch', 'Your numbers on one slide', 'Rehearsing for investor Q&A', 'Pitch competition day'] }
      ]
    },
    {
      id: 'mkt',
      title: 'Marketing for Entrepreneurs',
      short: 'EL elective',
      img: 'assets/img/students-quad.jpg',
      length: 'One semester',
      credit: '0.5 credit · Grades 10–12',
      blurb: 'How a start-up gets, keeps and grows its customers. Product, price, place and promotion through the lens of a new venture, plus PR, social media, crowdfunding and guerrilla tactics.',
      modules: [
        { t: 'Get, keep and grow', l: ['Why start-ups market differently', 'The customer life cycle', 'Reading a strategic marketing plan'] },
        { t: 'Knowing your customer', l: ['Segments and early adopters', 'Writing a customer profile', 'Jobs to be done'] },
        { t: 'Product', l: ['Value proposition', 'Features versus benefits', 'Positioning against alternatives'] },
        { t: 'Price', l: ['Cost, value and competitor pricing', 'Pricing experiments', 'Discounts and their hidden costs'] },
        { t: 'Place', l: ['Choosing channels', 'Partnerships and distribution', 'Direct-to-customer online'] },
        { t: 'Promotion', l: ['Message, audience, medium', 'Earned media and PR', 'Social media with a small budget'] },
        { t: 'Crowdfunding and guerrilla tactics', l: ['How a crowdfunding campaign is built', 'Guerrilla marketing that respects the audience', 'Measuring what worked'] },
        { t: 'Your strategic marketing plan', l: ['Assembling the plan', 'Budget and calendar', 'Presenting the plan'] }
      ]
    },
    {
      id: 'intern',
      title: 'EL Internship Preparation',
      short: 'After junior year',
      img: 'assets/img/college-center.jpg',
      length: 'Spring + summer',
      credit: 'Non-credit · Grade 11',
      blurb: 'Get ready for the internship the EL program organizes with its Advisory Board after junior year: your professional profile, interviews, working with a mentor, and a weekly log you can bring back to the capstone.',
      modules: [
        { t: 'Your professional profile', l: ['A one-page résumé', 'Your personal brand', 'Writing to a host organization'] },
        { t: 'Interview readiness', l: ['Researching the host', 'Answering with examples', 'Questions you should ask'] },
        { t: 'The first week on site', l: ['Expectations and etiquette', 'Learning how the business makes money', 'Setting goals with your supervisor'] },
        { t: 'Working with your mentor', l: ['Weekly check-ins', 'Asking for feedback', 'When something goes wrong'] },
        { t: 'Documenting your work', l: ['The weekly log', 'Collecting artifacts', 'Confidentiality and what you can share'] },
        { t: 'Reflection and presentation', l: ['What I learned about the work', 'What I learned about myself', 'Presenting to the EL program'] }
      ]
    }
  ],

  /* Sample progress: lessons completed, keyed "course-module-lesson" (0-based). */
  seedDone: [
    'ame-0-0','ame-0-1','ame-0-2','ame-1-0','ame-1-1','ame-1-2',
    'mkt-0-0','mkt-0-1','mkt-0-2','mkt-1-0','mkt-1-1','mkt-1-2','mkt-2-0','mkt-2-1','mkt-2-2','mkt-3-0','mkt-3-1','mkt-3-2','mkt-4-0','mkt-4-1','mkt-4-2','mkt-5-0',
    'intern-0-0','intern-0-1','intern-0-2','intern-1-0','intern-1-1','intern-1-2','intern-2-0','intern-2-1','intern-2-2','intern-3-0','intern-3-1','intern-3-2','intern-4-0','intern-4-1','intern-4-2','intern-5-0','intern-5-1','intern-5-2'
  ],

  /* The one fully built lesson */
  lessonKey: 'ame-2-0',

  upcoming: [
    { d: 'Dec 10', t: 'Interview guide due', s: 'Customer discovery · Team 4' },
    { d: 'Dec 14', t: 'Founder check-in', s: 'Critical question draft' },
    { d: 'Jan 12', t: 'Semester 2 kickoff', s: 'From problem to venture' }
  ],

  discussion: [
    { n: 'Jordan Patel', i: 'JP', when: '2h', t: 'We drafted 14 interview questions and cut it to 6. Every one we kept starts with “Tell me about the last time…”' },
    { n: 'Maya Brooks', i: 'MB', when: '5h', t: 'Two of our interviews contradicted our survey. Bringing both to Thursday so we can decide which to trust.' },
    { n: 'Sam Rivera', i: 'SR', when: '1d', t: 'Makerspace is open Wednesday after school if any team wants to start on a rough prototype early.' }
  ],

  roster: [
    { n: 'Avery Collins',  c: 'Capstone · Team 4', course: 'ame',    p: 21, last: 'Today',      s: 'On track' },
    { n: 'Jordan Patel',   c: 'Capstone · Team 4', course: 'ame',    p: 31, last: 'Today',      s: 'On track' },
    { n: 'Maya Brooks',    c: 'Capstone · Team 4', course: 'ame',    p: 28, last: 'Yesterday',  s: 'On track' },
    { n: 'Sam Rivera',     c: 'Capstone · Team 2', course: 'ame',    p: 35, last: 'Today',      s: 'On track' },
    { n: 'Ella Thompson',  c: 'Capstone · Team 2', course: 'ame',    p: 12, last: '9 days ago', s: 'Needs check-in' },
    { n: 'Noah Kim',       c: 'Capstone · Team 1', course: 'ame',    p: 30, last: '2 days ago', s: 'On track' },
    { n: 'Grace Nguyen',   c: 'Marketing · Fall',  course: 'mkt',    p: 88, last: 'Today',      s: 'On track' },
    { n: 'Luke Henderson', c: 'Marketing · Fall',  course: 'mkt',    p: 64, last: '6 days ago', s: 'Behind' },
    { n: 'Chloe Adams',    c: 'Marketing · Fall',  course: 'mkt',    p: 100, last: 'Dec 2',     s: 'Complete' },
    { n: 'Ben Okafor',     c: 'Internship · 2027', course: 'intern', p: 44, last: 'Yesterday',  s: 'On track' },
    { n: 'Lily Chen',      c: 'Internship · 2027', course: 'intern', p: 17, last: '12 days ago', s: 'Needs check-in' },
    { n: 'Wyatt Morgan',   c: 'Internship · 2027', course: 'intern', p: 52, last: '3 days ago', s: 'On track' }
  ]
};
