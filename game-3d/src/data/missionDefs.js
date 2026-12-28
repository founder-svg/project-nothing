// Playable Gandhidham Metro Storyline & Activity Mission Definitions (unified meter coords).
import { TILE_M } from "../core/config.js";

function pt(c, r, label, radius = 14) {
  return { x: c * TILE_M, z: r * TILE_M, c, r, label, radius };
}

export const MISSION_DEFS = [
  {
    id: "m_welcome_oslo",
    title: "Welcome to Oslo Circle",
    category: "story",
    reward: 5000,
    timeLimit: 0,
    desc: "Get oriented in Gandhidham: cruise Oslo Circle, visit your safehouse, and stop by Ammu-Nation.",
    steps: [
      { ...pt(144, 68, "Drive around Oslo Circle", 28), hint: "Follow Tagore Road east" },
      { ...pt(138, 62, "Check in at Oslo Safehouse", 16), hint: "Green H beacon north of Tagore Rd" },
      { ...pt(154, 66, "Visit Ammu-Nation (Gandhidham)", 16), hint: "Red W beacon east of Oslo Circle" }
    ]
  },
  {
    id: "m_tagore_sprint",
    title: "Tagore Midnight Sprint",
    category: "race",
    reward: 12000,
    timeLimit: 95,
    setHour: 21.5,
    desc: "High-speed street sprint from Adipur straight down Tagore Road to Oslo Circle!",
    steps: [
      { ...pt(104, 68, "Checkpoint 1: Adipur Start Gate", 18), hint: "Launch east along Tagore Road" },
      { ...pt(115, 68, "Checkpoint 2: Gandhi Samadhi", 18), hint: "Stay on the golden arterial" },
      { ...pt(134, 68, "Checkpoint 3: Main Market Arch", 18), hint: "Push past the clock arch" },
      { ...pt(147, 68, "Finish: East of Oslo Circle", 18), hint: "Cross the finish line!" }
    ]
  },
  {
    id: "m_shinay_circuit",
    title: "Shinay Dam Dirt Circuit",
    category: "race",
    reward: 15000,
    timeLimit: 110,
    desc: "4×4 lakeside time trial around restored Shinay Lake & Dam.",
    steps: [
      { ...pt(73, 94, "Checkpoint 1: Shinay Lake Cabin", 18), hint: "Start along the east shore" },
      { ...pt(73, 104, "Checkpoint 2: Shinay Village", 18), hint: "Head south along the lake road" },
      { ...pt(64, 110, "Checkpoint 3: Coastal Pier Turn", 20), hint: "Swing south of the lake" },
      { ...pt(73, 98, "Finish: Shinay Dam Pump House", 18), hint: "Return to the dam!" }
    ]
  },
  {
    id: "m_gidc_freight",
    title: "GIDC Freight Drop",
    category: "job",
    reward: 18000,
    timeLimit: 140,
    desc: "Run urgent industrial cargo from Anjar GIDC down to Kandla Port gate.",
    steps: [
      { ...pt(78, 27, "Pickup: GIDC Industrial Estate", 20), hint: "Collect manifest between factories" },
      { ...pt(138, 46, "Checkpoint: Gandhidham Railway Stn", 20), hint: "Transit north Gandhidham" },
      { ...pt(158, 91, "Dropoff: Kandla Port Gate", 20), hint: "Deliver cargo to DPA apron" }
    ]
  },
  {
    id: "m_ixy_raid",
    title: "IXY Airfield Raid",
    category: "heist",
    reward: 25000,
    timeLimit: 160,
    desc: "Breach Kandla Airport (IXY) runway, seize the flight manifest, and escape to Gandhi Samadhi.",
    steps: [
      { ...pt(132, 37, "Reach IXY Airport Terminal", 20), hint: "Restricted 2-star airfield zone" },
      { ...pt(145, 31, "Grab Manifest at Parked Aircraft", 20), hint: "Cross the runway apron fast!" },
      { ...pt(108, 68, "Escape to Gandhi Samadhi", 20), hint: "Lose the police & reach Adipur" }
    ]
  },
  {
    id: "m_kandla_heist",
    title: "Kandla Container Heist",
    category: "heist",
    reward: 50000,
    timeLimit: 190,
    desc: "Breach high-security Deendayal Port docks, secure smuggled cargo, and deliver to Anjar safehouse!",
    steps: [
      { ...pt(164, 92, "Infiltrate Kandla Cargo Berth 1", 22), hint: "Expect heavy 3-star port security" },
      { ...pt(178, 68, "Break out via NH-41 Flyover", 22), hint: "Speed north out of the docks" },
      { ...pt(42, 42, "Deliver Loot to Anjar Safehouse", 22), hint: "Final drop in Old Anjar" }
    ]
  }
];
