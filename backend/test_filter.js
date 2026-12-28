const mongoose = require("mongoose");
const dotenv = require("dotenv");
const Place = require("./models/Place");

dotenv.config();

function hasMeaningfulContent(value) {
  if (!value) return false;
  const str = String(value).trim();
  if (!str) return false;

  const lower = str.toLowerCase();

  const patterns = [
    /no\s+significant\s+built\s+historical\s+background/i,
    /no\s+historical\s+background/i,
    /no\s+documented\s+historical/i,
    /no\s+authoritative/i,
    /no\s+official\s+tourist/i,
    /no\s+single\s+official/i,
    /no\s+single\s+authoritative/i,
    /not\s+established/i,
    /not\s+been\s+established/i,
    /was\s+not\s+established/i,
    /were\s+not\s+established/i,
    /none\s+are\s+asserted/i,
    /not\s+applicable/i,
    /not\s+necessarily\s+a\s+formal\s+tourist/i,
    /exact\s+elevation\s+and\s+area.*require\s+authoritative\s+confirmation/i,
    /^not applicable$/i,
    /^n\/a$/i,
    /^none$/i,
    /^unknown$/i,
    /^not available$/i,
    /^tbd$/i
  ];

  for (const p of patterns) {
    if (p.test(lower)) return false;
  }
  return true;
}

async function run() {
  await mongoose.connect(process.env.MONGO_URI);
  const places = await Place.find({}).lean();

  const fields = [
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

  let removedCount = 0;
  let keptCount = 0;

  places.forEach((p) => {
    fields.forEach((f) => {
      const val = p[f];
      if (!val || !val.trim()) return;
      const isMeaningful = hasMeaningfulContent(val);
      if (!isMeaningful) {
        removedCount++;
        console.log(`[FILTERED TOPIC] ${p.placeId} | ${f} => "${val}"`);
      } else {
        keptCount++;
      }
    });
  });

  console.log(`\nTotal Kept Fields: ${keptCount}`);
  console.log(`Total Removed Fields: ${removedCount}`);

  await mongoose.disconnect();
}

run().catch((err) => {
  console.error("Error:", err);
  process.exit(1);
});
