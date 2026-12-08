/* Course catalog for the demo. Course themes come from real Family Church
   programs (First Connection, Serve teams, Residency); outlines are a
   proposed design. Learner names and progress are sample data. */
window.FC = window.FC || {};

FC.learner = { name: "Jordan Ellis", first: "Jordan", initials: "JE", meta: "Residency cohort · Sample learner" };

FC.courses = [
  {
    id: "residency",
    title: "Residency Foundations: Planting Neighborhood Churches",
    short: "Residency Foundations",
    audience: "For Family Church residents",
    photo: "assets/img/farms-campus.jpg",
    length: "8 weeks",
    hours: "16 hrs",
    desc: "For residents preparing to plant or lead a neighborhood church. Built around the Relentless Pursuit strategy: a neighborhood church in a neighborhood building with a neighborhood pastor who speaks the neighborhood language.",
    modules: [
      { t: "The Call and Character of a Planter", lessons: [["Discerning a call to plant", "Reading · 12 min"], ["Character before competency", "Reading · 10 min"], ["Your family and the call", "Video · 14 min"], ["Meeting with your residency coach", "Assignment"]] },
      { t: "A Neighborhood Church for Every Neighborhood", lessons: [["A neighborhood church for every neighborhood", "Reading · 5 min", "lesson.html"], ["Exegeting your neighborhood", "Reading · 11 min"], ["Speaking the neighborhood language", "Video · 16 min"], ["Neighborhood check", "Quiz · 5 questions", "quiz.html"]] },
      { t: "Teaching the Bible", lessons: [["The Bible as God's final authority", "Reading · 10 min"], ["Topical and verse-by-verse teaching", "Reading · 12 min"], ["One message for adults, students and kids", "Video · 15 min"], ["Preach a 20-minute message", "Assignment"]] },
      { t: "Building Families", lessons: [["Discovering God's design for families", "Reading · 10 min"], ["Ministering to every kind of family", "Reading · 12 min"], ["Partnering with parents", "Video · 12 min"]] },
      { t: "Groups: Where We Grow Together", lessons: [["Why groups are the front door to family", "Reading · 9 min"], ["Launching your first groups", "Reading · 11 min"], ["Training group leaders", "Video · 18 min"]] },
      { t: "Serve Teams and Leaders", lessons: [["Every believer is gifted to serve", "Reading · 10 min"], ["Building Kids, Students and Connections teams", "Reading · 14 min"], ["Developing the next leader", "Assignment"]] },
      { t: "Loving Your Neighbors", lessons: [["Gather together, scatter together", "Reading · 9 min"], ["Serving neighborhood schools", "Reading · 10 min"], ["Working with community partners", "Video · 13 min"]] },
      { t: "From Residency to Launch", lessons: [["First Connection and membership", "Reading · 10 min"], ["Your launch plan", "Assignment"], ["Commissioning and next steps", "Video · 8 min"]] }
    ]
  },
  {
    id: "serve",
    title: "Serve Your Church: Team Onboarding",
    short: "Serve Team Onboarding",
    audience: "For new serve team members",
    photo: "assets/img/farms-kids.jpg",
    length: "3 weeks",
    hours: "4 hrs",
    desc: "Everything a new volunteer needs before their first Sunday at The Farms: why we serve, choosing a team, how Sunday works, and the essentials for serving kids and students well.",
    modules: [
      { t: "Called to Serve", lessons: [["God has given you gifts", "Reading · 6 min"], ["Serving as worship", "Video · 5 min"]] },
      { t: "Find Your Team", lessons: [["Kids, Students and Connections", "Reading · 7 min"], ["Worship & Production Arts, Creative and Church Support", "Reading · 7 min"], ["Choose your team", "Form"]] },
      { t: "Sunday at The Farms", lessons: [["How a Sunday runs at 8 and 9:30", "Reading · 6 min"], ["Arrive, huddle, serve", "Video · 6 min"]] },
      { t: "Kids: Partnering with Parents", lessons: [["Birth through Grade 5", "Reading · 8 min"], ["Teaching what the adults are learning", "Video · 7 min"], ["Check-in and pick-up", "Reading · 6 min"]] },
      { t: "Keeping Kids and Students Safe", lessons: [["Safety essentials for every volunteer", "Reading · 10 min"], ["What to do when something is wrong", "Reading · 8 min"], ["Safety acknowledgement", "Sign-off"]] },
      { t: "Connections: Friends Feel Like Family", lessons: [["Welcoming a first-time guest", "Reading · 6 min"], ["Plan Your Visit guests", "Video · 5 min"]] },
      { t: "Serving Outside the Walls", lessons: [["Neighborhood schools", "Reading · 6 min"], ["Our community partners", "Reading · 6 min"], ["Your first serve date", "Checklist"]] }
    ]
  },
  {
    id: "first-connection",
    title: "First Connection: Joining the Family",
    short: "First Connection",
    audience: "For guests ready to become members",
    photo: "assets/img/first-connection.jpg",
    length: "2 weeks",
    hours: "2.5 hrs",
    desc: "An online companion to First Connection. Learn who Family Church is, what we believe, and the four membership expectations, then share your faith story before you sign the card.",
    modules: [
      { t: "Welcome to the Family", lessons: [["Our mission and vision", "Video · 6 min"], ["Learn the Bible, build your family, love your neighbors", "Reading · 7 min"]] },
      { t: "What We Believe", lessons: [["The Bible is God's final authority", "Reading · 8 min"], ["The gospel of Jesus", "Reading · 8 min"]] },
      { t: "Why Membership", lessons: [["The New Testament pattern", "Reading · 6 min"], ["Pastors who shepherd your soul", "Video · 5 min"]] },
      { t: "The Four Expectations", lessons: [["Join a group", "Reading · 5 min"], ["Serve faithfully", "Reading · 5 min"], ["Give to Relentless Pursuit", "Reading · 6 min"], ["Be the Church Out There", "Reading · 5 min"]] },
      { t: "Your Faith Story", lessons: [["How to tell your story in three minutes", "Reading · 6 min"], ["Write your story", "Reflection"]] },
      { t: "Sign the Card", lessons: [["What happens at First Connection", "Reading · 4 min"], ["Your next step at The Farms", "Checklist"]] }
    ]
  }
];

/* Sample progress: lesson keys "<courseId>:<moduleIndex>:<lessonIndex>" */
FC.seedDone = (function () {
  var done = [];
  function all(id, upto) { var c = FC.courses.find(function (x) { return x.id === id; }); c.modules.forEach(function (m, mi) { m.lessons.forEach(function (_, li) { if (mi < upto) done.push(id + ":" + mi + ":" + li); }); }); }
  all("first-connection", 6);
  all("serve", 5);
  all("residency", 1);
  done.push("serve:5:0");
  return done;
})();

FC.roster = [
  { n: "Jordan Ellis", c: "Residency 2026", p: 38, a: "Today", s: "On track" },
  { n: "Marisol Vega", c: "Residency 2026", p: 52, a: "Today", s: "On track" },
  { n: "Caleb Turner", c: "Residency 2026", p: 19, a: "9 days ago", s: "At risk" },
  { n: "Hannah Brooks", c: "Residency 2026", p: 44, a: "Yesterday", s: "On track" },
  { n: "Andre Wallace", c: "Serve teams · Kids", p: 100, a: "3 days ago", s: "Completed" },
  { n: "Lena Fischer", c: "Serve teams · Kids", p: 71, a: "Yesterday", s: "On track" },
  { n: "Tyler Nguyen", c: "Serve teams · Students", p: 33, a: "6 days ago", s: "Behind" },
  { n: "Grace Okafor", c: "Serve teams · Connections", p: 100, a: "2 days ago", s: "Completed" },
  { n: "Ben Castillo", c: "Serve teams · Students", p: 86, a: "Today", s: "On track" },
  { n: "Rachel Moreno", c: "First Connection · Dec", p: 100, a: "Yesterday", s: "Completed" },
  { n: "Sam & Kelsey Hart", c: "First Connection · Dec", p: 58, a: "4 days ago", s: "On track" },
  { n: "Owen Pratt", c: "First Connection · Dec", p: 8, a: "14 days ago", s: "At risk" }
];
