const Admin = require("../models/Admin");
const BlogPost = require("../models/BlogPost");
const AudioTrack = require("../models/AudioTrack");
const GalleryItem = require("../models/GalleryItem");
const VideoItem = require("../models/VideoItem");
const WorkItem = require("../models/WorkItem");
const Achievement = require("../models/Achievement");

const initialAudioTracks = [
  {
    title: "Big Chai with Anshuman - Morning Show Promo",
    category: "Morning Show Promo",
    duration: "2:14",
    durationSeconds: 134,
    description:
      "The official morning signature broadcast promo on 92.7 BIG FM Udaipur, setting an energizing tone for the city.",
    audioFile: {
      url: "https://www.soundhelix.com/examples/mp3/SoundHelix-Song-2.mp3",
      publicId: "",
    },
    station: "92.7 BIG FM",
    badge: "Flagship Show",
    isSample: true,
    sortOrder: 1,
    active: true,
  },
  {
    title: "Signature Radio Intro & Listener Call-in",
    category: "RJ Intro",
    duration: "1:48",
    durationSeconds: 108,
    description:
      "Classic on-air greeting, witty morning banter, and spontaneous listener interaction live from the studio booth.",
    audioFile: {
      url: "https://www.soundhelix.com/examples/mp3/SoundHelix-Song-1.mp3",
      publicId: "",
    },
    station: "92.7 BIG FM",
    badge: "Live Radio",
    isSample: true,
    sortOrder: 2,
    active: true,
  },
  {
    title: "Commercial & Corporate Voice Reel",
    category: "Voice Pack",
    duration: "1:32",
    durationSeconds: 92,
    description:
      "Versatile vocal modulation demonstrating warm commercial narration, energetic punchlines, and promo deliveries.",
    audioFile: {
      url: "https://www.soundhelix.com/examples/mp3/SoundHelix-Song-3.mp3",
      publicId: "",
    },
    station: "Studio Voice Pack",
    badge: "Voice Pack",
    isSample: true,
    sortOrder: 3,
    active: true,
  },
  {
    title: "Lake City Cultural Festival - Live Stage Anchor",
    category: "Event Hosting Highlights",
    duration: "2:05",
    durationSeconds: 125,
    description:
      "Electrifying crowd countdown, artist introductions, and high-energy stage presence at the Udaipur Lakeside Cultural Fest.",
    audioFile: {
      url: "https://www.soundhelix.com/examples/mp3/SoundHelix-Song-4.mp3",
      publicId: "",
    },
    station: "Live Concert Stage",
    badge: "Stage Hosting",
    isSample: true,
    sortOrder: 4,
    active: true,
  },
  {
    title: "Udaipur Heritage & Monsoons Storytelling",
    category: "Radio Highlights",
    duration: "2:30",
    durationSeconds: 150,
    description:
      "An evocative audio diary celebrating Lake Pichola, Rajasthani heritage, and the charm of Mewar.",
    audioFile: {
      url: "https://www.soundhelix.com/examples/mp3/SoundHelix-Song-8.mp3",
      publicId: "",
    },
    station: "Radio Feature",
    badge: "Storytelling",
    isSample: true,
    sortOrder: 5,
    active: true,
  },
];

const initialBlogs = [
  {
    slug: "behind-the-mic-92-7-big-fm-morning-show",
    title: "Behind the Mic: What Happens Before the 'On Air' Light Glows at 92.7 BIG FM",
    excerpt:
      "From 6:00 AM coffee and city headlines to fine-tuning voice modulations, explore the early morning routine that shapes 'Big Chai with Anshuman'.",
    content: [
      "Every morning at 6:15 AM, while Udaipur is still wrapped in quiet mist rising off Lake Pichola, the studio door clicks shut, the audio console hums to life, and the red 'ON AIR' indicator enters standby mode.",
      "Hosting a flagship morning broadcast like 'Big Chai with Anshuman' is not merely about playing popular tracks or reading daily headlines. It is about emotional tuning. The listeners tuning in on their car radios, in kitchen corners, or through smart speakers are looking for positivity to power their day.",
      "Our pre-show routine starts with scanning local developments across southern Rajasthan, curating listener voice notes, and identifying one central thought or conversational spark for the day. Whether it's discussing a newly opened heritage viewpoint or addressing a civic initiative, authenticity is the golden rule.",
      "When that microphone slider pushes up and the clock strikes 7:00 AM, the goal is simple: make every listener feel like they are having a warm cup of morning chai with their trusted friend.",
    ],
    publishedDate: "2026-08-10",
    readTime: "4 min read",
    category: "Radio Stories",
    coverImage: {
      url: "/rj.jpg",
      publicId: "",
    },
    tags: ["Radio", "92.7 BIG FM", "Morning Show", "Udaipur", "Broadcasting"],
    author: "RJ Anshuman",
    featured: true,
    published: true,
    views: 1420,
  },
  {
    slug: "kumbalgarh-fort-walking-the-great-wall-of-mewar",
    title: "Kumbalgarh Fort: Walking the World's Second-Longest Wall Through A Storyteller's Eyes",
    excerpt:
      "Hidden bastions, Rajput architecture, and misty mountain winds — why Kumbalgarh remains one of the most cinematic travel experiences in Rajasthan.",
    content: [
      "Standing on the ramparts of Kumbalgarh Fort as the morning clouds sweep over the Aravalli hills, you realize why Mewar's history was forged with unyielding resilience.",
      "Extending over 36 kilometers, this monumental stone wall is the second longest continuous wall in the world after the Great Wall of China. As a travel blogger and documentarian, walking these ancient cobblestone tracks offers more than scenic vistas — it tells tales of Maharana Kumbha's architectural genius.",
      "During our documentary shoot, we focused on lesser-known bastions and the Badal Mahal (Palace of Clouds) perched at the pinnacle. The panoramic 360-degree viewpoint lets you overlook the rugged Thar desert fringes on one side and the lush green valleys of Mewar on the other.",
      "If you're visiting, plan your timing for the golden hour just before sunset, when the light and sound show brings stone arches to life with royal ballads.",
    ],
    publishedDate: "2026-07-28",
    readTime: "5 min read",
    category: "Travel",
    coverImage: {
      url: "/Kumbalgarh.jpg",
      publicId: "",
    },
    tags: ["Travel", "Kumbalgarh", "Rajasthan Heritage", "Vlogging", "Culture"],
    author: "RJ Anshuman",
    featured: true,
    published: true,
    views: 2840,
  },
  {
    slug: "mastering-live-stage-anchoring-energy-flow-and-crowd-connection",
    title: "From the Booth to the Stage: How Live Anchoring Demands Instant Improvisation",
    excerpt:
      "In a studio, you speak to an unseen friend. On stage in front of 5,000 spectators, every second is live, dynamic, and charged with unpredictability.",
    content: [
      "One question I am frequently asked during events in Udaipur is: 'What is more challenging — morning radio hosting or anchoring a massive live event?'",
      "The truth is they tap into completely complementary faculties. In the radio studio, your intimacy and tone carry the entire emotional weight because listeners have no visual cues. On stage, your body language, eye contact, and pacing become fifty percent of the performance.",
      "At the Lakeside Cultural Festival, an unexpected technical glitch delayed the headline musical performance by seven minutes. A silent stage can kill an evening's momentum within twenty seconds. By stepping in, interacting with front-row families, launching an impromptu Udaipur trivia contest, and rallying applause for the sound technicians, we turned a nerve-wracking pause into one of the most memorable segments of the night.",
      "Great stage hosting is never about following a static script — it is about reading the room's energy and guiding it upward.",
    ],
    publishedDate: "2026-06-20",
    readTime: "4 min read",
    category: "Events",
    coverImage: {
      url: "/first.jpg",
      publicId: "",
    },
    tags: ["Anchoring", "Stage Host", "Live Events", "Public Speaking"],
    author: "RJ Anshuman",
    featured: true,
    published: true,
    views: 1890,
  },
];

const initialGallery = [
  {
    image: {
      url: "/images/gallery/radio/rj-studio.jpg",
      publicId: "",
    },
    category: "Radio Studio",
    title: "92.7 BIG FM Morning Broadcast",
    description:
      "RJ Anshuman hosting the flagship show 'Big Chai with Anshuman' live in the 92.7 BIG FM studio, connecting with listeners across Udaipur.",
    location: "BIG FM Studio, Udaipur",
    date: "2026-08-15",
    featured: true,
    sortOrder: 1,
  },
  {
    image: {
      url: "/images/gallery/events/cultural-festival.jpg",
      publicId: "",
    },
    category: "Events",
    title: "Lakeside Cultural Festival",
    description:
      "Hosting the inaugural evening of Udaipur's premier lakeside heritage festival, facilitating artist transitions and crowd engagement.",
    location: "Fateh Sagar Lake, Udaipur",
    date: "2026-05-12",
    featured: true,
    sortOrder: 2,
  },
  {
    image: {
      url: "/images/gallery/celebrity/celebrity-01.jpg",
      publicId: "",
    },
    category: "Celebrity Moments",
    title: "Star Interaction & Media Interview",
    description:
      "RJ Anshuman interviewing visiting bollywood celebrities and stars during a promotional event in Udaipur.",
    location: "Celebrity Meetup, Udaipur",
    date: "2026-07-22",
    featured: true,
    sortOrder: 3,
  },
  {
    image: {
      url: "/Kumbalgarh.jpg",
      publicId: "",
    },
    category: "Travel",
    title: "Kumbalgarh Fort Exploration",
    description:
      "Documenting hidden stories, historical insights, and majesty of Kumbalgarh Fort for the heritage vlog series.",
    location: "Kumbalgarh, Rajasthan",
    date: "2026-06-18",
    featured: true,
    sortOrder: 4,
  },
];

const initialVideos = [
  {
    title: "Big Chai Live Broadcast: Morning Special on 92.7 BIG FM",
    category: "Radio Shows",
    duration: "1:45",
    thumbnail: {
      url: "/images/gallery/radio/rj-studio.jpg",
      publicId: "",
    },
    description:
      "RJ Anshuman behind the studio microphone during a high-energy morning broadcast, addressing listener call-ins and sharing Udaipur news.",
    videoUrl: "https://commondatastorage.googleapis.com/gtv-videos-bucket/sample/BigBuckBunny.mp4",
    views: "18.4K",
    date: "Aug 2026",
    location: "BIG FM Studio, Udaipur",
    badge: "Radio Special",
    sortOrder: 1,
  },
  {
    title: "Lakeside Cultural Night 2026: Grand Stage Opening Act",
    category: "Event Hosting",
    duration: "2:10",
    thumbnail: {
      url: "/cultural.jpg",
      publicId: "",
    },
    description:
      "High-octane stage anchoring, engaging an energetic crowd of thousands by the scenic shores of Fateh Sagar Lake in Udaipur.",
    videoUrl: "https://commondatastorage.googleapis.com/gtv-videos-bucket/sample/ElephantsDream.mp4",
    views: "34.2K",
    date: "May 2026",
    location: "Fateh Sagar, Udaipur",
    badge: "Live Stage",
    sortOrder: 2,
  },
];

const initialWork = [
  {
    title: "Big Chai Morning Broadcast on 92.7 BIG FM",
    category: "RADIO",
    description:
      "Hosting Udaipur's premier morning radio show, connecting daily with listeners through news, positivity, and conversation.",
    image: {
      url: "/images/gallery/radio/rj-studio.jpg",
      publicId: "",
    },
    location: "92.7 BIG FM Studio, Udaipur",
    details:
      "Our daily morning broadcast features local city updates, listener calls, celebrity interviews, and music curation. It focuses heavily on building Udaipur-centric storytelling that keeps the city engaged during morning hours.",
    hasVideo: false,
    sortOrder: 1,
  },
  {
    title: "Udaipur Lakeside Cultural Festival Stage Anchoring",
    category: "EVENTS",
    description:
      "Stage anchoring and crowd engagement for Udaipur's premier lakeside festival before thousands of attendees.",
    image: {
      url: "/cultural.jpg",
      publicId: "",
    },
    location: "Fateh Sagar, Udaipur",
    details:
      "Anchored the inaugural ceremony and multi-day stage proceedings of the festival in front of thousands of visitors. Handled live crowd interaction and coordinated transitions with guest artists and musicians.",
    hasVideo: true,
    sortOrder: 2,
  },
];

const initialAchievements = [
  {
    year: "2024 - Present",
    title: "Host of Flagship Morning Show 'Big Chai with Anshuman'",
    organization: "92.7 BIG FM Udaipur",
    category: "Radio Milestone",
    description:
      "Spearheading Udaipur's beloved prime morning drive radio slot, establishing deep daily listener engagement across Southern Rajasthan.",
    badge: "Prime Morning Slot",
    sortOrder: 1,
  },
  {
    year: "2025",
    title: "Lead Anchor - Udaipur Lakeside Cultural Festival",
    organization: "Department of Tourism & Cultural Affairs",
    category: "Stage Host",
    description:
      "Anchored the inaugural ceremonies and main concert evenings before thousands of attendees at Fateh Sagar, receiving widespread acclaim.",
    badge: "5,000+ Audience",
    sortOrder: 2,
  },
  {
    year: "2025",
    title: "Regional Voice & Media Impact Recognition",
    organization: "Rajasthan Radio & Media Honors",
    category: "Award",
    description:
      "Recognized for innovative community storytelling, civic awareness segments, and listener engagement during morning broadcasts.",
    badge: "Broadcast Excellence",
    sortOrder: 3,
  },
];

const seedCollectionIfEmpty = async (Model, items, label) => {
  const count = await Model.countDocuments();
  if (count === 0 && items.length > 0) {
    await Model.insertMany(items);
    console.log(`🌱 [SEED]: Inserted ${items.length} ${label} into MongoDB.`);
  }
};

const seedAdminIfEmpty = async () => {
  const count = await Admin.countDocuments();
  if (count > 0) return;

  const username = process.env.DEFAULT_ADMIN_USERNAME;
  const email = process.env.DEFAULT_ADMIN_EMAIL;
  const password = process.env.DEFAULT_ADMIN_PASSWORD;

  if (!username || !email || !password || password.length < 8) {
    console.warn(
      "⚠️  [ADMIN SEED SKIPPED]: No admin exists yet and DEFAULT_ADMIN_* env vars are missing/weak. Run 'npm run seed:admin' after configuring .env."
    );
    return;
  }

  await Admin.create({
    username: username.trim(),
    email: email.trim().toLowerCase(),
    password,
    role: "superadmin",
    name: "RJ Anshuman Studio",
  });
  console.log(`🌱 [SEED]: Created initial Admin account (${username.trim()}) in MongoDB.`);
};

let seedPromise = null;
let seededSuccessfully = false;

/**
 * Populate MongoDB collections with initial portfolio content if empty.
 * Runs at most once per connected runtime (safe for serverless warm instances).
 */
const seedDatabaseIfEmpty = async () => {
  if (seededSuccessfully) return;

  if (!seedPromise) {
    seedPromise = Promise.all([
      seedAdminIfEmpty(),
      seedCollectionIfEmpty(AudioTrack, initialAudioTracks, "audio tracks"),
      seedCollectionIfEmpty(BlogPost, initialBlogs, "blog posts"),
      seedCollectionIfEmpty(GalleryItem, initialGallery, "gallery items"),
      seedCollectionIfEmpty(VideoItem, initialVideos, "video items"),
      seedCollectionIfEmpty(WorkItem, initialWork, "work items"),
      seedCollectionIfEmpty(Achievement, initialAchievements, "achievements"),
    ])
      .then(() => {
        seededSuccessfully = true;
      })
      .catch((err) => {
        seedPromise = null;
        throw err;
      });
  }

  return seedPromise;
};

module.exports = {
  initialAudioTracks,
  initialBlogs,
  initialGallery,
  initialVideos,
  initialWork,
  initialAchievements,
  seedDatabaseIfEmpty,
};
