const mongoose = require("mongoose");
const dotenv = require("dotenv");
const Place = require("./models/Place");

dotenv.config();

async function run() {
  await mongoose.connect(process.env.MONGO_URI);
  console.log("Connected to MongoDB");

  const places = await Place.find({}).lean();
  console.log("Total places in DB:", places.length);

  const checkedFields = [
    "whatIsIt",
    "historicalBackground",
    "primaryPurposeOrSignificance",
    "physicalCharacteristics",
    "dimensionsOrSize",
    "locationContext",
    "visitorInformation",
    "accessOrTransport",
    "bestTimeOrSeason",
    "nearbyOrRelatedFeatures"
  ];

  const results = [];

  places.forEach((p) => {
    checkedFields.forEach((f) => {
      const val = (p[f] || "").trim();
      if (!val) return;
      const lower = val.toLowerCase();
      if (
        lower.includes("not established") ||
        lower.includes("no significant") ||
        lower.includes("not asserted") ||
        lower.includes("none are asserted") ||
        lower.includes("not applicable") ||
        lower.includes("no authoritative") ||
        lower.includes("no documented") ||
        lower.includes("no historical") ||
        lower.includes("no official") ||
        lower.includes("no single") ||
        lower.includes("not known") ||
        lower.includes("unknown") ||
        lower.includes("to be determined") ||
        lower.includes("tbd") ||
        lower.includes("not available") ||
        lower.includes("none established") ||
        lower.includes("no detailed") ||
        lower.startsWith("n/a") ||
        lower === "none"
      ) {
        results.push({
          placeId: p.placeId,
          placeName: p.placeName,
          field: f,
          val: val
        });
      }
    });
  });

  console.log("Found " + results.length + " placeholder/non-informative fields:");
  results.forEach((r) => {
    console.log("[" + r.placeId + "] [" + r.field + "] => " + r.val);
  });

  await mongoose.disconnect();
}

run().catch((err) => {
  console.error("Error:", err);
  process.exit(1);
});
