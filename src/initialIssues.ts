import { Issue } from "./types";

export const initialIssues: Issue[] = [
  {
    id: "CF-8031",
    reporterName: "Sarah Jenkins",
    timestamp: "2026-06-23T08:15:00.000Z",
    description: "Deep pothole right near the main entrance where elementary school children cross. Cars are swerving onto the sidewalk to avoid it, which is incredibly dangerous.",
    location: "210 Oakridge Dr, in front of Oakridge Elementary Crossing",
    beforeImage: "https://images.unsplash.com/photo-1515162305285-0293e4767cc2?auto=format&fit=crop&q=80&w=800",
    status: "Reported",
    criticality: "Critical",
    category: "Road Damage",
    reasoning: "Assessed as Critical by Gemini AI due to its proximity to an active school pedestrian crossing zone, representing an immediate threat to student safety and swerving vehicles."
  },
  {
    id: "CF-7944",
    reporterName: "Michael Chen",
    timestamp: "2026-06-22T14:20:00.000Z",
    description: "Water is gushing out of a cracked joint on the sidewalk fire hydrant line. It is starting to flood the intersection and making the road extremely slick.",
    location: "Corner of Broadway & 42nd St",
    beforeImage: "https://images.unsplash.com/photo-1542013936693-8848e5744a70?auto=format&fit=crop&q=80&w=800",
    status: "In Progress",
    criticality: "High",
    category: "Water Leakage",
    reasoning: "Assessed as High criticality by Gemini AI due to the substantial volume of active water loss, partial roadway flooding, and potential risk to vehicle traction."
  },
  {
    id: "CF-7910",
    reporterName: "Carlos Rodriguez",
    timestamp: "2026-06-21T11:05:00.000Z",
    description: "Illegal commercial waste dump consisting of discarded plastic chairs, packaging pallets, and garbage bags completely blocking the community bike lane.",
    location: "145 Pinecrest Blvd (next to the community garden)",
    beforeImage: "https://images.unsplash.com/photo-1611284446314-60a58ac0deb9?auto=format&fit=crop&q=80&w=800",
    status: "Reported",
    criticality: "Medium",
    category: "Garbage",
    reasoning: "Assessed as Medium criticality by Gemini AI. While not a direct threat to life, it blocks designated green transport corridors, forcing cyclists to merge into heavy traffic."
  },
  {
    id: "CF-7512",
    reporterName: "Emily Davis",
    timestamp: "2026-06-20T21:40:00.000Z",
    description: "Streetlight is completely out at the end of the residential cul-de-sac. The area is extremely dark at night, causing residents to feel unsafe walking home.",
    location: "Cul-de-sac intersection of Maple Ave and 12th St",
    beforeImage: "https://images.unsplash.com/photo-1517059224940-d4af9eec41b7?auto=format&fit=crop&q=80&w=800",
    status: "Resolved",
    criticality: "Low",
    category: "Street Light",
    reasoning: "Assessed as Low criticality by Gemini AI because it is a single residential cul-de-sac streetlight. Although reducing pedestrian visibility, it does not involve high-speed traffic or severe immediate hazards.",
    afterImage: "https://images.unsplash.com/photo-1509024640554-6cadab110330?auto=format&fit=crop&q=80&w=800",
    resolutionNote: "Municipal utility team dispatched and replaced the blown sodium-vapor lamp with a brand-new, energy-efficient 150W LED fixture. Active status testing confirms 100% illumination coverage.",
    resolvedAt: "2026-06-21T15:30:00.000Z"
  },
  {
    id: "CF-7429",
    reporterName: "Marcus Vance",
    timestamp: "2026-06-19T09:10:00.000Z",
    description: "A huge, heavy oak tree limb broke during last night's storm and is dangling precariously from power lines directly above the park entrance walking trail.",
    location: "Central Public Park, South pedestrian path gate",
    beforeImage: "https://images.unsplash.com/photo-1599940824399-b87987ceb72a?auto=format&fit=crop&q=80&w=800",
    status: "Resolved",
    criticality: "High",
    category: "Public Safety",
    reasoning: "Assessed as High criticality by Gemini AI due to the immediate risk of a heavy dangling overhead hazard above a highly trafficked recreational path.",
    afterImage: "https://images.unsplash.com/photo-1473163928189-364b2c4e1135?auto=format&fit=crop&q=80&w=800",
    resolutionNote: "Emergency forestry crew arrived, safely de-energized the adjacent lines in coordination with utilities, pruned the damaged crown, and fully chipped and cleared the pathway.",
    resolvedAt: "2026-06-19T16:45:00.000Z"
  }
];
