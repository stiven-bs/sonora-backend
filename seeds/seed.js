require("dotenv").config();
const dns = require("node:dns");
dns.setServers(["1.1.1.1", "1.0.0.1"]);
const mongoose = require("mongoose");
const bcrypt = require("bcryptjs");
const connectDB = require("../config/db");
const User = require("../models/User");
const Song = require("../models/Song");
const Playlist = require("../models/Playlist");

const demoUsers = [
  { email: "alex@sonora.demo", username: "alex", displayName: "Alex Morgan" },
  { email: "sara@sonora.demo", username: "sara", displayName: "Sara Miller" },
  { email: "mike@sonora.demo", username: "mike", displayName: "Mike Davis" },
  { email: "luna@sonora.demo", username: "luna", displayName: "Luna Rose" },
  { email: "noah@sonora.demo", username: "noah", displayName: "Noah Wilson" }
];

const names = [
  ["Midnight City", "M83", "Hurry Up, We're Dreaming", "Synthwave"],
  ["A Moment Apart", "ODESZA", "A Moment Apart", "Electronic"],
  ["Sunset Lover", "Petit Biscuit", "Presence", "Chill"],
  ["Intro", "The xx", "xx", "Indie"],
  ["Nightcall", "Kavinsky", "OutRun", "Synthwave"],
  ["Innerbloom", "RÜFÜS DU SOL", "Bloom", "Electronic"],
  ["Awake", "Tycho", "Awake", "Ambient"],
  ["Weightless", "Marconi Union", "Weightless", "Ambient"],
  ["Kerala", "Bonobo", "Migration", "Electronic"],
  ["Open Eye Signal", "Jon Hopkins", "Immunity", "Electronic"],
  ["Tadow", "Masego", "Lady Lady", "R&B"],
  ["Get Lucky", "Daft Punk", "Random Access Memories", "Funk"],
  ["Electric Feel", "MGMT", "Oracular Spectacular", "Indie"],
  ["The Less I Know the Better", "Tame Impala", "Currents", "Indie"],
  ["Feels Like We Only Go Backwards", "Tame Impala", "Lonerism", "Indie"],
  ["A Walk", "Tycho", "Dive", "Ambient"],
  ["Cirrus", "Bonobo", "The North Borders", "Electronic"],
  ["Days To Come", "Bonobo", "Days To Come", "Downtempo"],
  ["You & Me", "Disclosure", "Settle", "House"],
  ["Latch", "Disclosure", "Settle", "House"],
  ["Midnight", "Lane 8", "Rise", "Deep House"],
  ["Atlas", "Lane 8", "Little by Little", "Deep House"],
  ["Glue", "Bicep", "Bicep", "House"],
  ["Apricots", "Bicep", "Isles", "Electronic"],
  ["Inner Light", "Elderbrook", "Inner Light", "Electronic"],
  ["Cola", "CamelPhat", "Dark Matter", "House"],
  ["Losing It", "Fisher", "Losing It", "House"],
  ["Opus", "Eric Prydz", "Opus", "Progressive House"],
  ["Strobe", "deadmau5", "For Lack of a Better Name", "Progressive House"],
  ["I Remember", "deadmau5", "Random Album Title", "Electronic"],
  ["Back to Black", "Amy Winehouse", "Back to Black", "Soul", 241],
  ["Pretty When You Cry", "Lana Del Rey", "Ultraviolence", "Dream Pop", 234],
  ["White Mustang", "Lana Del Rey", "Lust for Life", "Dream Pop", 165],
  ["Reflections", "The Neighbourhood", "The Neighbourhood", "Alternative", 244],
  ["back to friends", "sombr", "I Barely Know Her", "Indie Pop", 199]
];

const coverIds = [
  "photo-1470225620780-dba8ba36b745", "photo-1519608487953-e999c86e7455",
  "photo-1514525253161-7a46d19cd819", "photo-1478737270239-2f02b77fc618",
  "photo-1493225457124-a3eb161ffa5f", "photo-1506157786151-b8491531f063"
];

async function seed() {
  await connectDB();

  // Idempotent song seed: existing seeded titles are updated, not duplicated.
  for (let i = 0; i < names.length; i++) {
    const [title, artist, album, genre] = names[i];
    await Song.updateOne(
      { title, artist },
      { $set: {
        title, artist, album, genre,
        popular: i < 8,
        duration: names[i][4] || (150 + ((i * 17) % 180)),
        cover: ({
          "Back to Black|Amy Winehouse": "https://coverartarchive.org/release/680ec7fa-1f54-4ec4-8d5b-435de33f0f15/front-500",
          "Pretty When You Cry|Lana Del Rey": "https://coverartarchive.org/release/0916be5f-81f4-4b82-9d97-ada87f96159e/front-500",
          "White Mustang|Lana Del Rey": "https://coverartarchive.org/release/5be9d139-fd66-4c59-89eb-0079dd89f927/front-500",
          "Reflections|The Neighbourhood": "https://coverartarchive.org/release/6d9848b2-0bce-4108-abe2-fb1418bd587e/front-500",
          "back to friends|sombr": "https://coverartarchive.org/release/e077e535-43a9-4264-964f-a96d1dca8357/front-500"
        })[`${title}|${artist}`] || `https://images.unsplash.com/${coverIds[i % coverIds.length]}?auto=format&fit=crop&w=700&q=80`,
        // Demo audio sources; replace with licensed audio URLs for production.
        audioUrl: `https://www.soundhelix.com/examples/mp3/SoundHelix-Song-${(i % 16) + 1}.mp3`
      }},
      { upsert: true }
    );
  }

  const password = await bcrypt.hash("Sonora123!", 12);
  for (const data of demoUsers) {
    let user = await User.findOne({ email: data.email });
    if (!user) {
      user = await User.create({ ...data, password, displayName: data.displayName });
    }
    await Playlist.updateOne(
      { userId: user._id, isDefault: true },
      { $setOnInsert: { userId: user._id, title: "My Playlist", description: "Your personal playlist", isDefault: true } },
      { upsert: true }
    );
  }

  console.log(`Seed complete: ${await Song.countDocuments()} songs and ${demoUsers.length} demo users.`);
  console.log("Added requested tracks: Back to Black, Pretty When You Cry, White Mustang, Reflections, back to friends.");
  console.log("Demo password for all users: Sonora123!");
  await mongoose.disconnect();
}

seed().catch(async (err) => {
  console.error(err);
  await mongoose.disconnect();
  process.exit(1);
});
