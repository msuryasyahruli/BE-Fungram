require("dotenv").config();
const bcrypt = require("bcryptjs");
const Pool = require("./src/config/db");

const DUMMY_PASSWORD = "password123";

const DUMMY_USERS = [
  {
    id: "11111111-1111-4111-8111-111111111101",
    username: "alex_photo",
    email: "alex@mail.com",
    display_name: "Alex Pratama",
    bio: "Street & coffee photography",
    avatar_url: "https://picsum.photos/seed/fungram-alex/300/300",
    is_verified_badge: true,
  },
  {
    id: "11111111-1111-4111-8111-111111111102",
    username: "maya_studio",
    email: "maya@mail.com",
    display_name: "Maya Putri",
    bio: "Minimalist architecture & UI notes",
    avatar_url: "https://picsum.photos/seed/fungram-maya/300/300",
    is_verified_badge: false,
  },
  {
    id: "11111111-1111-4111-8111-111111111103",
    username: "rizky_dev",
    email: "rizky@mail.com",
    display_name: "Rizky Ramadhan",
    bio: "Building things for the web",
    avatar_url: "https://picsum.photos/seed/fungram-rizky/300/300",
    is_verified_badge: true,
  },
  {
    id: "11111111-1111-4111-8111-111111111104",
    username: "nadia_art",
    email: "nadia@mail.com",
    display_name: "Nadia Kusuma",
    bio: "Digital illustration & travel sketch",
    avatar_url: "https://picsum.photos/seed/fungram-nadia/300/300",
    is_verified_badge: false,
  },
  {
    id: "11111111-1111-4111-8111-111111111105",
    username: "bima_travel",
    email: "bima@mail.com",
    display_name: "Bima Wijaya",
    bio: "Chasing golden hours",
    avatar_url: "https://picsum.photos/seed/fungram-bima/300/300",
    is_verified_badge: false,
  },
  {
    id: "11111111-1111-4111-8111-111111111106",
    username: "sara_reads",
    email: "sara@mail.com",
    display_name: "Sara Nabila",
    bio: "Bookstores, tea & quiet mornings",
    avatar_url: "https://picsum.photos/seed/fungram-sara/300/300",
    is_verified_badge: false,
  },
  {
    id: "11111111-1111-4111-8111-111111111107",
    username: "dimas_film",
    email: "dimas@mail.com",
    display_name: "Dimas Prakoso",
    bio: "35mm film grain & neon nights",
    avatar_url: "https://picsum.photos/seed/fungram-dimas/300/300",
    is_verified_badge: true,
  },
  {
    id: "11111111-1111-4111-8111-111111111108",
    username: "clara_cook",
    email: "clara@mail.com",
    display_name: "Clara Wijaya",
    bio: "Home recipes & sourdough experiments",
    avatar_url: "https://picsum.photos/seed/fungram-clara/300/300",
    is_verified_badge: false,
  },
  {
    id: "11111111-1111-4111-8111-111111111109",
    username: "farhan_run",
    email: "farhan@mail.com",
    display_name: "Farhan Hakim",
    bio: "Morning 10K & mountain trails",
    avatar_url: "https://picsum.photos/seed/fungram-farhan/300/300",
    is_verified_badge: false,
  },
  {
    id: "11111111-1111-4111-8111-111111111110",
    username: "lina_design",
    email: "lina@mail.com",
    display_name: "Lina Kartika",
    bio: "Type systems, posters & print",
    avatar_url: "https://picsum.photos/seed/fungram-lina/300/300",
    is_verified_badge: true,
  },
  {
    id: "11111111-1111-4111-8111-111111111111",
    username: "yoga_music",
    email: "yoga@mail.com",
    display_name: "Yoga Santoso",
    bio: "Synths, vinyl records & late jams",
    avatar_url: "https://picsum.photos/seed/fungram-yoga/300/300",
    is_verified_badge: false,
  },
  {
    id: "11111111-1111-4111-8111-111111111112",
    username: "tari_garden",
    email: "tari@mail.com",
    display_name: "Tari Permata",
    bio: "Balcony plants & botanical sketches",
    avatar_url: "https://picsum.photos/seed/fungram-tari/300/300",
    is_verified_badge: false,
  },
];

const EXISTING = {
  jane: "106bd273-37f6-4bc3-bab3-70b91a2881a6",
  jhon: "ed9da26f-5b16-4a2e-b475-42223863cc3c",
  adad: "76d8836e-730c-46d8-999b-d1695ddb3323",
};

const DUMMY_POSTS = [
  {
    id: "22222222-2222-4222-8222-222222222201",
    user_id: DUMMY_USERS[0].id,
    caption: "Morning light and pour-over before the city wakes up.",
    hoursAgo: 2,
    images: [
      "https://picsum.photos/seed/fungram-post-1a/800/800",
      "https://picsum.photos/seed/fungram-post-1b/800/800",
    ],
  },
  {
    id: "22222222-2222-4222-8222-222222222202",
    user_id: DUMMY_USERS[1].id,
    caption: "Clean lines and concrete shadows.",
    hoursAgo: 4,
    images: ["https://picsum.photos/seed/fungram-post-2a/800/800"],
  },
  {
    id: "22222222-2222-4222-8222-222222222203",
    user_id: DUMMY_USERS[3].id,
    caption: "Quick weekend color study.",
    hoursAgo: 6,
    images: ["https://picsum.photos/seed/fungram-post-3a/800/800"],
  },
  {
    id: "22222222-2222-4222-8222-222222222204",
    user_id: DUMMY_USERS[2].id,
    caption: "Late-night desk setup and fresh mechanical switches.",
    hoursAgo: 8,
    images: [
      "https://picsum.photos/seed/fungram-post-4a/800/800",
      "https://picsum.photos/seed/fungram-post-4b/800/800",
    ],
  },
  {
    id: "22222222-2222-4222-8222-222222222205",
    user_id: DUMMY_USERS[4].id,
    caption: "Fog rolling over the ridge right at sunrise.",
    hoursAgo: 10,
    images: [
      "https://picsum.photos/seed/fungram-post-5a/800/800",
      "https://picsum.photos/seed/fungram-post-5b/800/800",
      "https://picsum.photos/seed/fungram-post-5c/800/800",
    ],
  },
  {
    id: "22222222-2222-4222-8222-222222222206",
    user_id: DUMMY_USERS[5].id,
    caption: "Found two out-of-print paperbacks in a corner shop.",
    hoursAgo: 14,
    images: ["https://picsum.photos/seed/fungram-post-6a/800/800"],
  },
  {
    id: "22222222-2222-4222-8222-222222222207",
    user_id: DUMMY_USERS[6].id,
    caption: "Portra 400 after the rain stopped.",
    hoursAgo: 18,
    images: [
      "https://picsum.photos/seed/fungram-post-7a/800/800",
      "https://picsum.photos/seed/fungram-post-7b/800/800",
    ],
  },
  {
    id: "22222222-2222-4222-8222-222222222208",
    user_id: DUMMY_USERS[7].id,
    caption: "Country loaf fresh out of the Dutch oven.",
    hoursAgo: 22,
    images: ["https://picsum.photos/seed/fungram-post-8a/800/800"],
  },
  {
    id: "22222222-2222-4222-8222-222222222209",
    user_id: DUMMY_USERS[8].id,
    caption: "12km trail loop done before 7 AM.",
    hoursAgo: 26,
    images: ["https://picsum.photos/seed/fungram-post-9a/800/800"],
  },
  {
    id: "22222222-2222-4222-8222-222222222210",
    user_id: DUMMY_USERS[9].id,
    caption: "Testing grid ratios for a new exhibition poster.",
    hoursAgo: 30,
    images: [
      "https://picsum.photos/seed/fungram-post-10a/800/800",
      "https://picsum.photos/seed/fungram-post-10b/800/800",
    ],
  },
  {
    id: "22222222-2222-4222-8222-222222222211",
    user_id: DUMMY_USERS[10].id,
    caption: "Weekend crate digging paid off.",
    hoursAgo: 36,
    images: ["https://picsum.photos/seed/fungram-post-11a/800/800"],
  },
  {
    id: "22222222-2222-4222-8222-222222222212",
    user_id: DUMMY_USERS[11].id,
    caption: "New monstera leaf finally unfurled today.",
    hoursAgo: 42,
    images: ["https://picsum.photos/seed/fungram-post-12a/800/800"],
  },
  {
    id: "22222222-2222-4222-8222-222222222213",
    user_id: DUMMY_USERS[0].id,
    caption: "Crosswalk reflections at dusk.",
    hoursAgo: 48,
    images: ["https://picsum.photos/seed/fungram-post-13a/800/800"],
  },
  {
    id: "22222222-2222-4222-8222-222222222214",
    user_id: DUMMY_USERS[6].id,
    caption: "Midnight train platform in monochrome.",
    hoursAgo: 54,
    images: ["https://picsum.photos/seed/fungram-post-14a/800/800"],
  },
  {
    id: "22222222-2222-4222-8222-222222222215",
    user_id: DUMMY_USERS[9].id,
    caption: "Fresh studio print proofs ready for framing.",
    hoursAgo: 60,
    images: [
      "https://picsum.photos/seed/fungram-post-15a/800/800",
      "https://picsum.photos/seed/fungram-post-15b/800/800",
    ],
  },
];

async function seed() {
  const passwordHash = bcrypt.hashSync(DUMMY_PASSWORD, 10);

  // 1. Insert dummy users
  for (const u of DUMMY_USERS) {
    await Pool.query(
      `INSERT INTO users(id, username, email, password_hash, display_name, bio, avatar_url, verify, is_verified_badge)
       VALUES($1, $2, $3, $4, $5, $6, $7, TRUE, $8)
       ON CONFLICT (id) DO NOTHING`,
      [
        u.id,
        u.username,
        u.email,
        passwordHash,
        u.display_name,
        u.bio,
        u.avatar_url,
        u.is_verified_badge,
      ],
    );
  }

  // 2. Insert dummy posts + post_media
  for (const p of DUMMY_POSTS) {
    await Pool.query(
      `INSERT INTO posts(id, user_id, post_image, caption, created_at, updated_at)
       VALUES($1, $2, $3, $4, CURRENT_TIMESTAMP - ($5 || ' hours')::INTERVAL, CURRENT_TIMESTAMP - ($5 || ' hours')::INTERVAL)
       ON CONFLICT (id) DO NOTHING`,
      [p.id, p.user_id, p.images[0], p.caption, String(p.hoursAgo)],
    );

    for (let idx = 0; idx < p.images.length; idx++) {
      const mediaId = `33333333-3333-4333-8333-${p.id.slice(-10)}${String(idx).padStart(2, "0")}`;
      await Pool.query(
        `INSERT INTO post_media(id, post_id, media_url, media_type, width, height, position)
         VALUES($1, $2, $3, 'image/jpeg', 800, 800, $4)
         ON CONFLICT (id) DO NOTHING`,
        [mediaId, p.id, p.images[idx], idx],
      );
    }
  }

  // 3. Follows between dummy users & existing users
  const followPairs = [
    [DUMMY_USERS[0].id, EXISTING.jane],
    [DUMMY_USERS[1].id, EXISTING.jane],
    [DUMMY_USERS[2].id, EXISTING.jane],
    [DUMMY_USERS[3].id, EXISTING.jane],
    [DUMMY_USERS[4].id, EXISTING.jane],
    [DUMMY_USERS[5].id, EXISTING.jane],
    [DUMMY_USERS[6].id, EXISTING.jane],
    [DUMMY_USERS[9].id, EXISTING.jane],
    [DUMMY_USERS[0].id, EXISTING.jhon],
    [DUMMY_USERS[1].id, EXISTING.jhon],
    [DUMMY_USERS[2].id, EXISTING.jhon],
    [DUMMY_USERS[3].id, EXISTING.jhon],
    [DUMMY_USERS[6].id, EXISTING.jhon],
    [DUMMY_USERS[7].id, EXISTING.jhon],
    [DUMMY_USERS[0].id, EXISTING.adad],
    [DUMMY_USERS[2].id, EXISTING.adad],
    [DUMMY_USERS[8].id, EXISTING.adad],
    // Existing users follow dummy accounts
    [EXISTING.jane, DUMMY_USERS[0].id],
    [EXISTING.jane, DUMMY_USERS[1].id],
    [EXISTING.jane, DUMMY_USERS[2].id],
    [EXISTING.jane, DUMMY_USERS[6].id],
    [EXISTING.jane, DUMMY_USERS[9].id],
    [EXISTING.jhon, DUMMY_USERS[0].id],
    [EXISTING.jhon, DUMMY_USERS[3].id],
    [EXISTING.jhon, DUMMY_USERS[4].id],
    [EXISTING.jhon, DUMMY_USERS[7].id],
    // Cross-follows among dummy users
    [DUMMY_USERS[0].id, DUMMY_USERS[1].id],
    [DUMMY_USERS[1].id, DUMMY_USERS[0].id],
    [DUMMY_USERS[2].id, DUMMY_USERS[0].id],
    [DUMMY_USERS[3].id, DUMMY_USERS[4].id],
    [DUMMY_USERS[5].id, DUMMY_USERS[9].id],
    [DUMMY_USERS[6].id, DUMMY_USERS[0].id],
    [DUMMY_USERS[7].id, DUMMY_USERS[11].id],
    [DUMMY_USERS[8].id, DUMMY_USERS[4].id],
    [DUMMY_USERS[9].id, DUMMY_USERS[1].id],
    [DUMMY_USERS[10].id, DUMMY_USERS[6].id],
    [DUMMY_USERS[11].id, DUMMY_USERS[5].id],
  ];

  for (const [followerId, followingId] of followPairs) {
    const res = await Pool.query(
      `INSERT INTO follows(follower_id, following_id)
       VALUES($1, $2)
       ON CONFLICT DO NOTHING`,
      [followerId, followingId],
    );
    if (res.rowCount > 0 && (followingId === EXISTING.jane || followingId === EXISTING.jhon)) {
      await Pool.query(
        `INSERT INTO notifications(id, recipient_id, actor_id, kind)
         VALUES($1, $2, $3, 'follow')
         ON CONFLICT (id) DO NOTHING`,
        [`44444444-4444-4444-8444-${followerId.slice(-6)}${followingId.slice(-6)}`, followingId, followerId],
      );
    }
  }

  // 4. Likes on existing posts + dummy posts
  const { rows: existingPosts } = await Pool.query(
    "SELECT id, user_id FROM posts WHERE deleted_at IS NULL",
  );
  const existingPostMap = Object.fromEntries(existingPosts.map((p) => [p.id, p.user_id]));

  const likePairs = [
    ["hdh4RmNy", DUMMY_USERS[0].id],
    ["hdh4RmNy", DUMMY_USERS[1].id],
    ["hdh4RmNy", DUMMY_USERS[2].id],
    ["hdh4RmNy", DUMMY_USERS[3].id],
    ["4Ch1R7UL", DUMMY_USERS[0].id],
    ["4Ch1R7UL", DUMMY_USERS[1].id],
    ["4Ch1R7UL", DUMMY_USERS[4].id],
    ["Cj2T919f", DUMMY_USERS[0].id],
    ["Cj2T919f", DUMMY_USERS[2].id],
    ["Cj2T919f", DUMMY_USERS[3].id],
    ["oAK6ggPn", DUMMY_USERS[1].id],
    ["oAK6ggPn", DUMMY_USERS[3].id],
    ["oAK6ggPn", DUMMY_USERS[4].id],
    [DUMMY_POSTS[0].id, EXISTING.jane],
    [DUMMY_POSTS[0].id, DUMMY_USERS[1].id],
    [DUMMY_POSTS[0].id, DUMMY_USERS[2].id],
    [DUMMY_POSTS[1].id, DUMMY_USERS[0].id],
    [DUMMY_POSTS[2].id, EXISTING.jhon],
    // Additional likes on existing & new posts
    ["hdh4RmNy", DUMMY_USERS[6].id],
    ["hdh4RmNy", DUMMY_USERS[9].id],
    ["4Ch1R7UL", DUMMY_USERS[6].id],
    ["oAK6ggPn", DUMMY_USERS[7].id],
    [DUMMY_POSTS[3].id, DUMMY_USERS[0].id],
    [DUMMY_POSTS[3].id, EXISTING.jane],
    [DUMMY_POSTS[4].id, DUMMY_USERS[8].id],
    [DUMMY_POSTS[4].id, DUMMY_USERS[6].id],
    [DUMMY_POSTS[5].id, DUMMY_USERS[11].id],
    [DUMMY_POSTS[6].id, DUMMY_USERS[0].id],
    [DUMMY_POSTS[6].id, EXISTING.jane],
    [DUMMY_POSTS[7].id, DUMMY_USERS[5].id],
    [DUMMY_POSTS[8].id, DUMMY_USERS[4].id],
    [DUMMY_POSTS[9].id, DUMMY_USERS[1].id],
    [DUMMY_POSTS[9].id, EXISTING.jane],
    [DUMMY_POSTS[10].id, DUMMY_USERS[6].id],
    [DUMMY_POSTS[11].id, DUMMY_USERS[7].id],
    [DUMMY_POSTS[12].id, DUMMY_USERS[9].id],
    [DUMMY_POSTS[13].id, DUMMY_USERS[0].id],
    [DUMMY_POSTS[14].id, DUMMY_USERS[3].id],
  ];

  let notifSeq = 1;
  for (const [postId, userId] of likePairs) {
    const seq = notifSeq++;
    if (!existingPostMap[postId]) continue;
    const res = await Pool.query(
      `INSERT INTO likes(user_id, post_id)
       VALUES($1, $2)
       ON CONFLICT DO NOTHING`,
      [userId, postId],
    );
    const ownerId = existingPostMap[postId];
    if (res.rowCount > 0 && ownerId !== userId) {
      await Pool.query(
        `INSERT INTO notifications(id, recipient_id, actor_id, kind, target_id)
         VALUES($1, $2, $3, 'like', $4)
         ON CONFLICT (id) DO NOTHING`,
        [`55555555-5555-4555-8555-${String(seq).padStart(12, "0")}`, ownerId, userId, postId],
      );
    }
  }

  // 5. Saved posts
  const savePairs = [
    ["hdh4RmNy", DUMMY_USERS[0].id],
    ["hdh4RmNy", DUMMY_USERS[1].id],
    ["4Ch1R7UL", DUMMY_USERS[2].id],
    ["oAK6ggPn", DUMMY_USERS[3].id],
    [DUMMY_POSTS[0].id, EXISTING.jane],
    [DUMMY_POSTS[6].id, EXISTING.jane],
    [DUMMY_POSTS[9].id, EXISTING.jane],
    [DUMMY_POSTS[7].id, DUMMY_USERS[5].id],
    [DUMMY_POSTS[4].id, DUMMY_USERS[8].id],
  ];
  for (const [postId, userId] of savePairs) {
    if (!existingPostMap[postId]) continue;
    await Pool.query(
      `INSERT INTO saved_posts(post_id, user_id)
       VALUES($1, $2)
       ON CONFLICT DO NOTHING`,
      [postId, userId],
    );
  }

  // 6. Comments on existing posts + dummy posts
  const commentsSeed = [
    {
      id: "66666666-6666-4666-8666-666666666601",
      post_id: "hdh4RmNy",
      actor: DUMMY_USERS[0],
      body: "Clean wallpaper! Love the colors.",
    },
    {
      id: "66666666-6666-4666-8666-666666666602",
      post_id: "hdh4RmNy",
      actor: DUMMY_USERS[1],
      body: "Super crisp composition.",
    },
    {
      id: "66666666-6666-4666-8666-666666666603",
      post_id: "hdh4RmNy",
      actor: DUMMY_USERS[2],
      body: "Need this for my desktop setup!",
    },
    {
      id: "66666666-6666-4666-8666-666666666604",
      post_id: "4Ch1R7UL",
      actor: DUMMY_USERS[0],
      body: "Great shot, love the framing!",
    },
    {
      id: "66666666-6666-4666-8666-666666666605",
      post_id: "4Ch1R7UL",
      actor: DUMMY_USERS[3],
      body: "Really nice vibe on this one.",
    },
    {
      id: "66666666-6666-4666-8666-666666666606",
      post_id: "Cj2T919f",
      actor: DUMMY_USERS[1],
      body: "Awesome tones!",
    },
    {
      id: "66666666-6666-4666-8666-666666666607",
      post_id: "Cj2T919f",
      actor: DUMMY_USERS[4],
      body: "Where was this taken?",
    },
    {
      id: "66666666-6666-4666-8666-666666666608",
      post_id: "oAK6ggPn",
      actor: DUMMY_USERS[2],
      body: "Looks amazing!",
    },
    {
      id: "66666666-6666-4666-8666-666666666609",
      post_id: DUMMY_POSTS[0].id,
      actor: DUMMY_USERS[1],
      body: "That morning espresso looks so good.",
    },
    {
      id: "66666666-6666-4666-8666-666666666610",
      post_id: DUMMY_POSTS[3].id,
      actor: DUMMY_USERS[0],
      body: "What switch profile is that?",
    },
    {
      id: "66666666-6666-4666-8666-666666666611",
      post_id: DUMMY_POSTS[4].id,
      actor: DUMMY_USERS[8],
      body: "Worth waking up at 4 AM for this view!",
    },
    {
      id: "66666666-6666-4666-8666-666666666612",
      post_id: DUMMY_POSTS[6].id,
      actor: DUMMY_USERS[9],
      body: "Those film colors never miss.",
    },
    {
      id: "66666666-6666-4666-8666-666666666613",
      post_id: DUMMY_POSTS[7].id,
      actor: DUMMY_USERS[5],
      body: "Save a slice for tea time!",
    },
    {
      id: "66666666-6666-4666-8666-666666666614",
      post_id: DUMMY_POSTS[9].id,
      actor: DUMMY_USERS[1],
      body: "Love the Swiss grid spacing here.",
    },
    {
      id: "66666666-6666-4666-8666-666666666615",
      post_id: "hdh4RmNy",
      actor: DUMMY_USERS[6],
      body: "Super clean light balance.",
    },
  ];

  for (const c of commentsSeed) {
    if (!existingPostMap[c.post_id]) continue;
    const res = await Pool.query(
      `INSERT INTO comments(id, post_id, user_id, user_nickname, body)
       VALUES($1, $2, $3, $4, $5)
       ON CONFLICT (id) DO NOTHING`,
      [c.id, c.post_id, c.actor.id, c.actor.username, c.body],
    );
    const ownerId = existingPostMap[c.post_id];
    if (res.rowCount > 0 && ownerId !== c.actor.id) {
      await Pool.query(
        `INSERT INTO notifications(id, recipient_id, actor_id, kind, target_id)
         VALUES($1, $2, $3, 'comment', $4)
         ON CONFLICT (id) DO NOTHING`,
        [`77777777-7777-4777-8777-${c.id.slice(-12)}`, ownerId, c.actor.id, c.post_id],
      );
    }
  }

  // 7. Active 24h stories for dummy users
  const storiesSeed = [
    {
      story_id: "88888888-8888-4888-8888-888888888801",
      user_id: DUMMY_USERS[0].id,
      story_image: "https://picsum.photos/seed/fungram-story-1/600/1000",
      story_caption: "Morning coffee walk",
    },
    {
      story_id: "88888888-8888-4888-8888-888888888802",
      user_id: DUMMY_USERS[1].id,
      story_image: "https://picsum.photos/seed/fungram-story-2/600/1000",
      story_caption: "Studio desk view",
    },
    {
      story_id: "88888888-8888-4888-8888-888888888803",
      user_id: DUMMY_USERS[2].id,
      story_image: "https://picsum.photos/seed/fungram-story-3/600/1000",
      story_caption: "Shipping updates today",
    },
    {
      story_id: "88888888-8888-4888-8888-888888888804",
      user_id: DUMMY_USERS[3].id,
      story_image: "https://picsum.photos/seed/fungram-story-4/600/1000",
      story_caption: "New sketch in progress",
    },
    {
      story_id: "88888888-8888-4888-8888-888888888805",
      user_id: DUMMY_USERS[6].id,
      story_image: "https://picsum.photos/seed/fungram-story-5/600/1000",
      story_caption: "Darkroom scan batch ready",
    },
    {
      story_id: "88888888-8888-4888-8888-888888888806",
      user_id: DUMMY_USERS[9].id,
      story_image: "https://picsum.photos/seed/fungram-story-6/600/1000",
      story_caption: "Typography poster proof",
    },
    {
      story_id: "88888888-8888-4888-8888-888888888807",
      user_id: DUMMY_USERS[7].id,
      story_image: "https://picsum.photos/seed/fungram-story-7/600/1000",
      story_caption: "Fresh bake just came out",
    },
  ];
  for (const s of storiesSeed) {
    await Pool.query(
      `INSERT INTO stories(story_id, user_id, story_image, story_caption, expires_at)
       VALUES($1, $2, $3, $4, CURRENT_TIMESTAMP + INTERVAL '24 hours')
       ON CONFLICT (story_id) DO NOTHING`,
      [s.story_id, s.user_id, s.story_image, s.story_caption],
    );
  }

  // 8. Sample conversations & messages with jane and jhon
  const dmSeed = [
    {
      convId: "99999999-9999-4999-8999-999999999901",
      peerA: DUMMY_USERS[0].id,
      peerB: EXISTING.jane,
      messages: [
        {
          id: "aaaaaaaa-aaaa-4aaa-8aaa-aaaaaaaaaa01",
          senderId: DUMMY_USERS[0].id,
          body: "Hey Jane! Saw your wallpaper post, looks super clean.",
        },
        {
          id: "aaaaaaaa-aaaa-4aaa-8aaa-aaaaaaaaaa02",
          senderId: DUMMY_USERS[0].id,
          body: "Let me know if you want to collab on a photo series!",
        },
      ],
    },
    {
      convId: "99999999-9999-4999-8999-999999999902",
      peerA: DUMMY_USERS[1].id,
      peerB: EXISTING.jhon,
      messages: [
        {
          id: "aaaaaaaa-aaaa-4aaa-8aaa-aaaaaaaaaa03",
          senderId: DUMMY_USERS[1].id,
          body: "Hi Jhon! Really liked your recent uploads.",
        },
      ],
    },
    {
      convId: "99999999-9999-4999-8999-999999999903",
      peerA: DUMMY_USERS[9].id,
      peerB: EXISTING.jane,
      messages: [
        {
          id: "aaaaaaaa-aaaa-4aaa-8aaa-aaaaaaaaaa04",
          senderId: DUMMY_USERS[9].id,
          body: "Hi Jane, we are doing a print showcase next week if you want to join!",
        },
      ],
    },
  ];

  for (const dm of dmSeed) {
    await Pool.query(
      `INSERT INTO conversations(id) VALUES($1) ON CONFLICT (id) DO NOTHING`,
      [dm.convId],
    );
    await Pool.query(
      `INSERT INTO conversation_participants(conversation_id, user_id)
       VALUES($1, $2), ($1, $3)
       ON CONFLICT DO NOTHING`,
      [dm.convId, dm.peerA, dm.peerB],
    );
    for (const msg of dm.messages) {
      const res = await Pool.query(
        `INSERT INTO messages(id, conversation_id, sender_id, body)
         VALUES($1, $2, $3, $4)
         ON CONFLICT (id) DO NOTHING`,
        [msg.id, dm.convId, msg.senderId, msg.body],
      );
      if (res.rowCount > 0) {
        await Pool.query(
          `INSERT INTO notifications(id, recipient_id, actor_id, kind, target_id)
           VALUES($1, $2, $3, 'dm', $4)
           ON CONFLICT (id) DO NOTHING`,
          [`bbbbbbbb-bbbb-4bbb-8bbb-${msg.id.slice(-12)}`, dm.peerB, msg.senderId, dm.convId],
        );
      }
    }
  }

  console.log("Seed completed successfully.");
}

seed()
  .catch((err) => {
    console.error("Seed failed:", err);
    process.exit(1);
  })
  .finally(() => Pool.end());
