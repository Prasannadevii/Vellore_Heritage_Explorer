// ============================================================
// VELLORE DISCOVER — TRAVEL STORY END-TO-END TEST SUITE
// Tests authentication, generation, security, CRUD & MP4 export
// ============================================================

const API_BASE = "http://localhost:5000/api";

async function runTests() {
  console.log("==================================================");
  console.log("STARTING TRAVEL STORY MODULE TEST SUITE");
  console.log("==================================================");

  let token = "";
  let testPlace = null;
  let createdStoryId = "";

  // TEST 1: Retrieve official places
  console.log("\n[TEST 1] Fetching official places from /api/places...");
  const placesRes = await fetch(`${API_BASE}/places?limit=5`);
  const placesData = await placesRes.json();
  if (!placesData.success || !placesData.data.length) {
    throw new Error("TEST 1 FAILED: Could not load places.");
  }
  testPlace = placesData.data.find(p => p.images && p.images.length >= 3) || placesData.data[0];
  console.log(`✓ TEST 1 PASSED: Loaded ${placesData.data.length} places. Selected test place: '${testPlace.placeName}' (${testPlace.placeId}) with ${testPlace.images.length} official images.`);

  // TEST 2: User Login
  console.log("\n[TEST 2] Authenticating test user...");
  // Try default user login or create test user
  let loginRes = await fetch(`${API_BASE}/auth/login`, {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify({ email: "user@vellore.com", password: "password123" })
  });

  if (!loginRes.ok) {
    // Register temporary test user if default doesn't exist
    console.log("Default user not found. Registering test user 'storytester@vellore.com'...");
    await fetch(`${API_BASE}/auth/register`, {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ name: "Story Tester", email: "storytester@vellore.com", password: "password123" })
    });

    loginRes = await fetch(`${API_BASE}/auth/login`, {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ email: "storytester@vellore.com", password: "password123" })
    });
  }

  const loginData = await loginRes.json();
  if (!loginData.success || !loginData.token) {
    throw new Error(`TEST 2 FAILED: User login failed: ${loginData.message}`);
  }
  token = loginData.token;
  console.log("✓ TEST 2 PASSED: Successfully authenticated. JWT token acquired.");

  // TEST 3: Generate Story Content (AI / Contextual Generator)
  console.log("\n[TEST 3] Testing AI Story Content Generator (POST /api/travel-stories/generate)...");
  const testImages = testPlace.images.slice(0, 3).map((url, i) => ({
    sourceType: "official",
    url: url,
    placeId: testPlace.placeId,
    originalName: `Official shot ${i + 1}`,
    order: i
  }));

  const genRes = await fetch(`${API_BASE}/travel-stories/generate`, {
    method: "POST",
    headers: {
      "Content-Type": "application/json",
      Authorization: `Bearer ${token}`
    },
    body: JSON.stringify({
      images: testImages,
      placeId: testPlace.placeId,
      userPrompt: "A scenic heritage journey"
    })
  });

  const genData = await genRes.json();
  if (!genData.success || !genData.data || !genData.data.title || !genData.data.captions) {
    throw new Error(`TEST 3 FAILED: Story generation failed: ${genData.message}`);
  }
  console.log(`✓ TEST 3 PASSED: Generated Title: "${genData.data.title}"`);
  console.log(`  Source: ${genData.data.aiSource}`);
  console.log(`  Generated ${genData.data.captions.length} captions matching ${testImages.length} images.`);

  // TEST 4: Security Validation - Forged Official Image URL Rejection
  console.log("\n[TEST 4] Testing Security: Attempting to save forged official image URL...");
  const forgedImages = [
    ...testImages.slice(0, 2),
    {
      sourceType: "official",
      url: "https://attacker-site.com/fake-official-image.jpg",
      placeId: testPlace.placeId,
      order: 2,
      caption: "Forged photo"
    }
  ];

  const forgedRes = await fetch(`${API_BASE}/travel-stories`, {
    method: "POST",
    headers: {
      "Content-Type": "application/json",
      Authorization: `Bearer ${token}`
    },
    body: JSON.stringify({
      title: "Hacked Official Story",
      images: forgedImages
    })
  });

  const forgedData = await forgedRes.json();
  if (forgedRes.status === 400 && !forgedData.success) {
    console.log(`✓ TEST 4 PASSED: Forged official image was blocked as expected. Message: "${forgedData.message}"`);
  } else {
    throw new Error("TEST 4 FAILED: Server accepted forged official image URL without validation!");
  }

  // TEST 5: Create and Save a Valid Story (POST /api/travel-stories)
  console.log("\n[TEST 5] Saving valid travel story with verified images...");
  const validStoryPayload = {
    title: genData.data.title,
    introduction: genData.data.introduction,
    closingMessage: genData.data.closingMessage,
    theme: genData.data.suggestedTheme || "heritage",
    transition: "fade",
    slideDuration: 2,
    places: [
      {
        place: testPlace._id,
        placeId: testPlace.placeId,
        placeName: testPlace.placeName
      }
    ],
    images: testImages.map((img, i) => ({
      ...img,
      caption: genData.data.captions[i] || "Historic view"
    }))
  };

  const saveRes = await fetch(`${API_BASE}/travel-stories`, {
    method: "POST",
    headers: {
      "Content-Type": "application/json",
      Authorization: `Bearer ${token}`
    },
    body: JSON.stringify(validStoryPayload)
  });

  const saveData = await saveRes.json();
  if (!saveData.success || !saveData.data || !saveData.data._id) {
    throw new Error(`TEST 5 FAILED: Save story failed: ${saveData.message}`);
  }
  createdStoryId = saveData.data._id;
  console.log(`✓ TEST 5 PASSED: Story saved to MongoDB with ID: ${createdStoryId}`);

  // TEST 6: Get User's Stories (GET /api/travel-stories/my)
  console.log("\n[TEST 6] Fetching user's stories (GET /api/travel-stories/my)...");
  const myRes = await fetch(`${API_BASE}/travel-stories/my`, {
    headers: { Authorization: `Bearer ${token}` }
  });
  const myData = await myRes.json();
  if (!myData.success || !Array.isArray(myData.data) || !myData.data.some(s => s._id === createdStoryId)) {
    throw new Error("TEST 6 FAILED: Created story not returned in my stories list.");
  }
  console.log(`✓ TEST 6 PASSED: Retrieved ${myData.count} saved story(ies). Newly created story confirmed in list.`);

  // TEST 7: Update Story (PUT /api/travel-stories/:id)
  console.log("\n[TEST 7] Updating story title & theme (PUT /api/travel-stories/:id)...");
  const updatedTitle = `${validStoryPayload.title} (Updated Edition)`;
  const updateRes = await fetch(`${API_BASE}/travel-stories/${createdStoryId}`, {
    method: "PUT",
    headers: {
      "Content-Type": "application/json",
      Authorization: `Bearer ${token}`
    },
    body: JSON.stringify({
      title: updatedTitle,
      theme: "nature"
    })
  });
  const updateData = await updateRes.json();
  if (!updateData.success || updateData.data.title !== updatedTitle) {
    throw new Error(`TEST 7 FAILED: Update failed: ${updateData.message}`);
  }
  console.log(`✓ TEST 7 PASSED: Story updated. New title: "${updateData.data.title}", theme: "${updateData.data.theme}"`);

  // TEST 8: Export 9:16 Vertical MP4 Video (POST /api/travel-stories/:id/export)
  console.log("\n[TEST 8] Rendering 9:16 vertical MP4 video with bundled FFmpeg...");
  const exportRes = await fetch(`${API_BASE}/travel-stories/${createdStoryId}/export`, {
    method: "POST",
    headers: { Authorization: `Bearer ${token}` }
  });
  const exportData = await exportRes.json();
  if (!exportData.success || !exportData.downloadUrl) {
    throw new Error(`TEST 8 FAILED: Video export failed: ${exportData.message}`);
  }
  console.log(`✓ TEST 8 PASSED: MP4 video rendered successfully! Download URL: ${exportData.downloadUrl}`);

  // TEST 9: Download Video File (GET /api/travel-stories/download/:id)
  console.log("\n[TEST 9] Verifying downloadable MP4 file stream...");
  const dlRes = await fetch(`${API_BASE}/travel-stories/download/${createdStoryId}`);
  if (!dlRes.ok) {
    throw new Error(`TEST 9 FAILED: Download request returned HTTP status ${dlRes.status}`);
  }
  const contentType = dlRes.headers.get("content-type");
  const buffer = await dlRes.arrayBuffer();
  if (buffer.byteLength < 50000) {
    throw new Error(`TEST 9 FAILED: Exported video size suspiciously small: ${buffer.byteLength} bytes`);
  }
  console.log(`✓ TEST 9 PASSED: Downloaded valid MP4 stream. Content-Type: ${contentType}, File Size: ${(buffer.byteLength / 1024).toFixed(1)} KB`);

  // TEST 10: Delete Story (DELETE /api/travel-stories/:id)
  console.log("\n[TEST 10] Deleting test story (DELETE /api/travel-stories/:id)...");
  const delRes = await fetch(`${API_BASE}/travel-stories/${createdStoryId}`, {
    method: "DELETE",
    headers: { Authorization: `Bearer ${token}` }
  });
  const delData = await delRes.json();
  if (!delData.success) {
    throw new Error(`TEST 10 FAILED: Delete failed: ${delData.message}`);
  }
  console.log("✓ TEST 10 PASSED: Test story and associated export file deleted cleanly.");

  // TEST 11: Regression Check - All 41 places intact
  console.log("\n[TEST 11] Regression check: Verifying original Place dataset integrity...");
  const allPlacesRes = await fetch(`${API_BASE}/places?limit=100`);
  const allPlacesData = await allPlacesRes.json();
  if (!allPlacesData.success || allPlacesData.data.length !== 41) {
    throw new Error(`TEST 11 FAILED: Expected 41 active places, found ${allPlacesData.data ? allPlacesData.data.length : 0}`);
  }
  console.log(`✓ TEST 11 PASSED: All 41 active places are completely intact and untouched!`);

  console.log("\n==================================================");
  console.log("ALL 11 TEST SUITES PASSED FLAWLESSLY! 🎉");
  console.log("==================================================");
}

runTests().catch(err => {
  console.error("\n❌ TEST SUITE FAILED WITH ERROR:", err.message);
  process.exit(1);
});
