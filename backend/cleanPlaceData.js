const mongoose = require("mongoose");
const dotenv = require("dotenv");
const Place = require("./models/Place");

dotenv.config();

const noInfoPatterns = [
  /no\s+significant\s+built\s+historical\s+background/i,
  /no\s+historical\s+background/i,
  /no\s+documented\s+historical/i,
  /no\s+authoritative/i,
  /no\s+official\s+tourist/i,
  /no\s+single\s+official/i,
  /no\s+single\s+authoritative/i,
  /no\s+.*established/i,
  /not\s+established/i,
  /not\s+been\s+established/i,
  /was\s+not\s+established/i,
  /were\s+not\s+established/i,
  /none\s+are\s+asserted/i,
  /not\s+applicable/i,
  /not\s+necessarily\s+a\s+formal\s+tourist/i,
  /exact\s+elevation\s+and\s+area.*require\s+authoritative\s+confirmation/i,
  /waterfall\s+height\s+has\s+not\s+been\s+established/i,
  /height\s+and\s+flow\s+measurements\s+have\s+not\s+been\s+established/i,
  /^not applicable$/i,
  /^n\/a$/i,
  /^none$/i,
  /^unknown$/i,
  /^not available$/i,
  /^tbd$/i
];

function hasMeaningfulContent(val) {
  if (!val || !String(val).trim()) return false;
  const lower = String(val).trim().toLowerCase();
  for (const pattern of noInfoPatterns) {
    if (pattern.test(lower)) return false;
  }
  return true;
}

async function cleanDatabase() {
  try {
    console.log("Connecting to MongoDB...");
    await mongoose.connect(process.env.MONGO_URI);
    console.log("Connected successfully.");

    const places = await Place.find({});
    console.log(`Found ${places.length} places to process.`);

    const fieldsToClean = [
      "historicalBackground",
      "dimensionsOrSize",
      "visitorInformation",
      "whatIsIt",
      "primaryPurposeOrSignificance",
      "physicalCharacteristics",
      "locationContext",
      "accessOrTransport",
      "bestTimeOrSeason",
      "nearbyOrRelatedFeatures"
    ];

    let totalCleanedFields = 0;
    let modifiedPlaces = 0;

    for (const place of places) {
      let isModified = false;

      for (const field of fieldsToClean) {
        const currentVal = place[field];
        if (currentVal && !hasMeaningfulContent(currentVal)) {
          console.log(`[CLEANING] ${place.placeId} (${place.placeName}) -> ${field}: "${currentVal}"`);
          place[field] = "";
          isModified = true;
          totalCleanedFields++;
        }
      }

      if (isModified) {
        await place.save();
        modifiedPlaces++;
      }
    }

    console.log("\n=================================");
    console.log(`CLEANUP COMPLETE:`);
    console.log(`Modified places: ${modifiedPlaces}`);
    console.log(`Total cleaned placeholder fields: ${totalCleanedFields}`);
    console.log("=================================\n");

    await mongoose.disconnect();
    console.log("MongoDB disconnected.");
  } catch (error) {
    console.error("Cleanup error:", error);
    process.exit(1);
  }
}

cleanDatabase();
