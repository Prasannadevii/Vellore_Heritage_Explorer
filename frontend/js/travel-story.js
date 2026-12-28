// ============================================================
// VELLORE DISCOVER — AI TRAVEL STORY & STATUS GENERATOR
// Client-side Controller & Interactive Studio
// ============================================================

const API_BASE_URL = window.location.port === "3000"
    ? "http://localhost:5000/api"
    : `${window.location.origin}/api`;

let globalPublicOrigin = "";

async function initPublicUrl() {
    try {
        const res = await fetch(`${API_BASE_URL}/public-url`);
        const json = await res.json();
        if (json.success && json.publicUrl) {
            globalPublicOrigin = json.publicUrl.replace(/\/$/, "");
        }
    } catch (_) {}
}

// State Management
let allPlaces = [];
let currentSelectedPlace = null;
let selectedStoryImages = []; // Array of { sourceType, url, placeId, originalName, order, caption, altText }
let stagedFilesToUpload = []; // Staged personal files before upload
let currentStoryData = {
    _id: null,
    title: "",
    introduction: "",
    closingMessage: "",
    theme: "heritage",
    transition: "fade",
    slideDuration: 3,
    places: [],
    images: []
};

// Player State
let playerCurrentIndex = 0;
let playerTimer = null;
let playerIsPlaying = false;
let playerProgressInterval = null;

// ============================================================
// INITIALIZATION
// ============================================================

document.addEventListener("DOMContentLoaded", () => {
    initPublicUrl();
    checkUserAuthentication();
    initViewTabs();
    initSourceModeSelector();
    initDragAndDrop();
    initActionButtons();
    loadPlaces();
    loadMyStories();
    checkStoryIdParam();
});

// Check JWT Authentication
function checkUserAuthentication() {
    const token = localStorage.getItem("token");
    if (!token) {
        // Allow browsing the interface, but show prominent notice and redirect on saving/uploading
        const hint = document.getElementById("generateRequirementHint");
        if (hint) {
            hint.innerHTML = `⚠️ <a href="login.html?redirect=travel-story.html" style="color:#0284c7;font-weight:700;">Login</a> is required to save stories and export MP4 videos.`;
        }
    }
}

function getAuthToken() {
    return localStorage.getItem("token");
}

function requireAuth(actionName = "use this feature") {
    const token = getAuthToken();
    if (!token) {
        alert(`Please login first to ${actionName}.`);
        window.location.href = `login.html?redirect=travel-story.html`;
        return false;
    }
    return true;
}

// ============================================================
// TAB NAVIGATION (CREATE vs MY STORIES)
// ============================================================

function initViewTabs() {
    const tabCreate = document.getElementById("tabCreateStory");
    const tabMy = document.getElementById("tabMyStories");
    const viewCreate = document.getElementById("storyBuilderView");
    const viewMy = document.getElementById("myStoriesView");

    if (tabCreate && tabMy) {
        tabCreate.addEventListener("click", () => {
            tabCreate.classList.add("active");
            tabCreate.setAttribute("aria-selected", "true");
            tabMy.classList.remove("active");
            tabMy.setAttribute("aria-selected", "false");
            viewCreate.classList.add("active");
            viewMy.classList.remove("active");
        });

        tabMy.addEventListener("click", () => {
            if (!requireAuth("view your saved stories")) return;
            tabMy.classList.add("active");
            tabMy.setAttribute("aria-selected", "true");
            tabCreate.classList.remove("active");
            tabCreate.setAttribute("aria-selected", "false");
            viewMy.classList.add("active");
            viewCreate.classList.remove("active");
            loadMyStories();
        });
    }

    const btnRefresh = document.getElementById("btnRefreshStories");
    if (btnRefresh) {
        btnRefresh.addEventListener("click", () => {
            loadMyStories();
        });
    }
}

// ============================================================
// SOURCE MODE SELECTOR (GALLERY / UPLOAD / COMBINE)
// ============================================================

function initSourceModeSelector() {
    const modeCards = document.querySelectorAll(".source-mode-card");
    const gallerySection = document.getElementById("gallerySourceSection");
    const uploadSection = document.getElementById("uploadSourceSection");

    modeCards.forEach((card) => {
        card.addEventListener("click", () => {
            modeCards.forEach((c) => c.classList.remove("selected"));
            card.classList.add("selected");
            const radio = card.querySelector('input[type="radio"]');
            if (radio) radio.checked = true;

            const mode = card.dataset.mode;
            if (mode === "gallery") {
                gallerySection.style.display = "block";
                uploadSection.style.display = "none";
            } else if (mode === "upload") {
                gallerySection.style.display = "none";
                uploadSection.style.display = "block";
            } else {
                // combine
                gallerySection.style.display = "block";
                uploadSection.style.display = "block";
            }
        });
    });

    // Default select first
    const firstCard = document.querySelector('.source-mode-card[data-mode="gallery"]');
    if (firstCard) firstCard.classList.add("selected");
}

// ============================================================
// LOAD PLACES DROPDOWN
// ============================================================

async function loadPlaces() {
    const select = document.getElementById("storyPlaceSelect");
    if (!select) return;

    try {
        const res = await fetch(`${API_BASE_URL}/places?limit=100`);
        const result = await res.json();
        if (result.success && Array.isArray(result.data)) {
            allPlaces = result.data;

            // Clear existing except first option and custom
            select.innerHTML = `
                <option value="">-- Choose a Vellore Landmark (e.g. Vellore Fort, Sripuram) --</option>
                <option value="__custom__">✨ Personal Adventure (No specific landmark)</option>
            `;

            allPlaces.forEach((place) => {
                const opt = document.createElement("option");
                opt.value = place.placeId;
                opt.textContent = `${place.placeName} (${place.locality || place.category || "Vellore"})`;
                select.appendChild(opt);
            });

            // If URL has ?placeId=VEL001 or ?id=VEL001, auto-select it
            const params = new URLSearchParams(window.location.search);
            const queryPlaceId = params.get("placeId") || params.get("id");
            if (queryPlaceId) {
                select.value = queryPlaceId;
                handlePlaceChange(queryPlaceId);
            }
        }
    } catch (err) {
        console.error("Failed to load places for story builder:", err);
    }

    select.addEventListener("change", (e) => {
        handlePlaceChange(e.target.value);
    });
}

function handlePlaceChange(placeId) {
    const galleryGrid = document.getElementById("galleryPhotosGrid");
    const countTag = document.getElementById("galleryAvailableCount");
    const customLocationInput = document.getElementById("customStoryLocation");

    if (!placeId || placeId === "__custom__") {
        currentSelectedPlace = null;
        if (countTag) countTag.textContent = placeId === "__custom__" ? "Personal Adventure Mode" : "Select a landmark";
        if (galleryGrid) {
            galleryGrid.innerHTML = `
                <div class="empty-gallery-prompt">
                    <span class="prompt-icon">📸</span>
                    <p>${placeId === "__custom__" ? "In personal mode, upload your photos below." : "Select a landmark above to view official photos."}</p>
                </div>
            `;
        }
        return;
    }

    currentSelectedPlace = allPlaces.find((p) => p.placeId === placeId);
    if (!currentSelectedPlace) return;

    if (customLocationInput && !customLocationInput.value) {
        customLocationInput.value = currentSelectedPlace.locality || currentSelectedPlace.placeName;
    }

    renderOfficialGalleryPhotos(currentSelectedPlace);
}

// ============================================================
// RENDER OFFICIAL GALLERY PHOTOS
// ============================================================

function renderOfficialGalleryPhotos(place) {
    const galleryGrid = document.getElementById("galleryPhotosGrid");
    const countTag = document.getElementById("galleryAvailableCount");
    if (!galleryGrid) return;

    const images = Array.isArray(place.images) ? place.images : [];
    if (countTag) {
        countTag.textContent = `${images.length} official photo(s) available`;
    }

    if (images.length === 0) {
        galleryGrid.innerHTML = `
            <div class="empty-gallery-prompt">
                <span class="prompt-icon">ℹ️</span>
                <p>No official photographs available for this landmark.</p>
            </div>
        `;
        return;
    }

    galleryGrid.innerHTML = "";
    images.forEach((url, idx) => {
        const isSelected = selectedStoryImages.some((item) => item.url === url);

        const card = document.createElement("div");
        card.className = `gallery-photo-thumb ${isSelected ? "selected" : ""}`;
        card.dataset.url = url;
        card.dataset.placeId = place.placeId;
        card.dataset.index = idx;

        card.innerHTML = `
            <img src="${escapeHTML(url)}" alt="${escapeHTML(place.placeName)} photo ${idx + 1}" loading="lazy">
            <span class="check-badge">${isSelected ? "✓" : "+"}</span>
        `;

        card.addEventListener("click", () => {
            toggleGalleryPhotoSelection(place, url, card);
        });

        galleryGrid.appendChild(card);
    });
}

function toggleGalleryPhotoSelection(place, url, cardEl) {
    const existingIndex = selectedStoryImages.findIndex((item) => item.url === url);

    if (existingIndex >= 0) {
        // Deselect
        selectedStoryImages.splice(existingIndex, 1);
        cardEl.classList.remove("selected");
        const badge = cardEl.querySelector(".check-badge");
        if (badge) badge.textContent = "+";
    } else {
        // Select (Check limit: max 10)
        if (selectedStoryImages.length >= 10) {
            alert("Maximum limit reached: You can select up to 10 photos per story.");
            return;
        }

        selectedStoryImages.push({
            sourceType: "official",
            url: url,
            placeId: place.placeId,
            place: place._id,
            originalName: `${place.placeName} photo`,
            order: selectedStoryImages.length,
            caption: "",
            altText: place.placeName
        });

        cardEl.classList.add("selected");
        const badge = cardEl.querySelector(".check-badge");
        if (badge) badge.textContent = "✓";
    }

    updateSelectedTrayUI();
}

// ============================================================
// PERSONAL MULTI-IMAGE UPLOAD & STAGING
// ============================================================

function initDragAndDrop() {
    const dropZone = document.getElementById("storyDropZone");
    const fileInput = document.getElementById("storyFileInput");
    const browseBtn = document.getElementById("browsePhotosBtn");

    if (!dropZone || !fileInput) return;

    if (browseBtn) {
        browseBtn.addEventListener("click", (e) => {
            e.stopPropagation();
            fileInput.click();
        });
    }

    dropZone.addEventListener("click", () => fileInput.click());

    dropZone.addEventListener("dragover", (e) => {
        e.preventDefault();
        dropZone.classList.add("dragover");
    });

    dropZone.addEventListener("dragleave", () => {
        dropZone.classList.remove("dragover");
    });

    dropZone.addEventListener("drop", (e) => {
        e.preventDefault();
        dropZone.classList.remove("dragover");
        if (e.dataTransfer.files && e.dataTransfer.files.length > 0) {
            stageFilesForUpload(Array.from(e.dataTransfer.files));
        }
    });

    fileInput.addEventListener("change", (e) => {
        if (e.target.files && e.target.files.length > 0) {
            stageFilesForUpload(Array.from(e.target.files));
        }
    });

    const startUploadBtn = document.getElementById("startUploadBtn");
    if (startUploadBtn) {
        startUploadBtn.addEventListener("click", uploadStagedFiles);
    }
}

function stageFilesForUpload(files) {
    const remainingSlots = 10 - selectedStoryImages.length;
    if (remainingSlots <= 0) {
        alert("You have already selected the maximum of 10 photos for this story.");
        return;
    }

    const validMimes = ["image/jpeg", "image/png", "image/webp"];
    const maxSizeBytes = 10 * 1024 * 1024; // 10MB

    let addedCount = 0;
    for (const file of files) {
        if (stagedFilesToUpload.length >= remainingSlots) {
            alert(`Capacity limit reached. Only ${remainingSlots} more photo(s) can be added to this story.`);
            break;
        }

        if (!validMimes.includes(file.type.toLowerCase())) {
            alert(`File '${file.name}' is not supported. Please upload JPG, PNG, or WebP images.`);
            continue;
        }

        if (file.size > maxSizeBytes) {
            alert(`File '${file.name}' is too large (${(file.size / (1024 * 1024)).toFixed(1)} MB). Maximum allowed size is 10 MB.`);
            continue;
        }

        stagedFilesToUpload.push(file);
        addedCount++;
    }

    if (addedCount > 0) {
        renderStagedFilesUI();
    }
}

function renderStagedFilesUI() {
    const stagedSection = document.getElementById("stagedUploadsSection");
    const thumbsGrid = document.getElementById("stagedThumbnails");
    const countEl = document.getElementById("stagedCount");

    if (!stagedSection || !thumbsGrid) return;

    if (stagedFilesToUpload.length === 0) {
        stagedSection.style.display = "none";
        return;
    }

    stagedSection.style.display = "block";
    if (countEl) countEl.textContent = stagedFilesToUpload.length;
    thumbsGrid.innerHTML = "";

    stagedFilesToUpload.forEach((file, idx) => {
        const item = document.createElement("div");
        item.className = "staged-thumb-item";

        const previewUrl = URL.createObjectURL(file);
        item.innerHTML = `
            <img src="${previewUrl}" alt="Staged photo">
            <button type="button" class="btn-remove-staged" title="Remove photo" data-index="${idx}">✕</button>
        `;

        const removeBtn = item.querySelector(".btn-remove-staged");
        removeBtn.addEventListener("click", () => {
            URL.revokeObjectURL(previewUrl);
            stagedFilesToUpload.splice(idx, 1);
            renderStagedFilesUI();
        });

        thumbsGrid.appendChild(item);
    });
}

async function uploadStagedFiles() {
    if (!requireAuth("upload personal photos")) return;
    if (stagedFilesToUpload.length === 0) return;

    const startBtn = document.getElementById("startUploadBtn");
    const progressContainer = document.getElementById("uploadProgressBarContainer");
    const progressBar = document.getElementById("uploadProgressBar");
    const progressText = document.getElementById("uploadProgressText");

    const formData = new FormData();
    stagedFilesToUpload.forEach((file) => {
        formData.append("images", file);
    });

    try {
        if (startBtn) startBtn.disabled = true;
        if (progressContainer) progressContainer.style.display = "block";
        if (progressBar) progressBar.style.width = "40%";
        if (progressText) progressText.textContent = `Uploading ${stagedFilesToUpload.length} photo(s)...`;

        const token = getAuthToken();
        const response = await fetch(`${API_BASE_URL}/travel-stories/upload-images`, {
            method: "POST",
            headers: {
                Authorization: `Bearer ${token}`
            },
            body: formData
        });

        if (progressBar) progressBar.style.width = "85%";

        const result = await response.json();
        if (response.status === 401) {
            localStorage.removeItem("token");
            localStorage.removeItem("user");
            alert("Your login session has expired. Please login again to upload photos.");
            window.location.href = "login.html?redirect=travel-story.html";
            return;
        }
        if (!response.ok || !result.success) {
            throw new Error(result.message || "Upload failed");
        }

        if (progressBar) progressBar.style.width = "100%";
        if (progressText) progressText.textContent = "Upload complete!";

        // Add uploaded photos to selectedStoryImages
        (result.data || []).forEach((uploadedImg) => {
            if (selectedStoryImages.length < 10) {
                selectedStoryImages.push({
                    sourceType: "personal",
                    url: uploadedImg.url,
                    originalName: uploadedImg.originalName,
                    order: selectedStoryImages.length,
                    caption: "",
                    altText: uploadedImg.originalName
                });
            }
        });

        // Clear staged
        stagedFilesToUpload = [];
        renderStagedFilesUI();
        updateSelectedTrayUI();

        setTimeout(() => {
            if (progressContainer) progressContainer.style.display = "none";
            if (progressBar) progressBar.style.width = "0%";
            if (startBtn) startBtn.disabled = false;
        }, 1200);

    } catch (err) {
        console.error("Personal upload error:", err);
        alert(`Photo upload failed: ${err.message}`);
        if (progressContainer) progressContainer.style.display = "none";
        if (startBtn) startBtn.disabled = false;
    }
}

// ============================================================
// SELECTED PHOTOS TRAY UI
// ============================================================

function updateSelectedTrayUI() {
    const list = document.getElementById("selectedPhotosList");
    const counter = document.getElementById("selectionCounter");
    const generateBtn = document.getElementById("generateStoryBtn");
    const requirementHint = document.getElementById("generateRequirementHint");

    if (!list) return;

    const count = selectedStoryImages.length;
    if (counter) {
        counter.textContent = `${count} / 10 selected`;
        if (count >= 3 && count <= 10) {
            counter.className = "selection-pill alert-success";
        } else {
            counter.className = "selection-pill alert-warning";
        }
    }

    if (generateBtn) {
        generateBtn.disabled = count < 3 || count > 10;
    }

    if (requirementHint) {
        if (count < 3) {
            requirementHint.textContent = `Select at least ${3 - count} more photo(s) to generate your story.`;
            requirementHint.style.color = "#b45309";
        } else {
            requirementHint.textContent = "Great! Ready to generate your personalized AI story.";
            requirementHint.style.color = "#15803d";
        }
    }

    if (count === 0) {
        list.innerHTML = `
            <div class="empty-tray-notice">
                <span class="tray-empty-icon">🖼️</span>
                <p>No photos selected yet.</p>
                <span>Choose official gallery photos or upload your own to begin.</span>
            </div>
        `;
        return;
    }

    list.innerHTML = "";
    selectedStoryImages.forEach((item, idx) => {
        item.order = idx; // Maintain deterministic sequential order
        const row = document.createElement("div");
        row.className = "tray-item-row";

        row.innerHTML = `
            <span class="tray-item-order">${idx + 1}</span>
            <img src="${escapeHTML(item.url)}" alt="Story photo ${idx + 1}" class="tray-item-img">
            <div class="tray-item-info">
                <span class="tray-item-source-badge ${item.sourceType === "official" ? "badge-official" : "badge-personal"}">
                    ${item.sourceType === "official" ? "🏛️ Official" : "📸 Personal"}
                </span>
                <span class="tray-item-caption-snippet">${escapeHTML(item.originalName || `Photo ${idx + 1}`)}</span>
            </div>
            <div class="tray-item-controls">
                <button type="button" class="tray-order-btn" title="Move Up" data-action="up" ${idx === 0 ? "disabled" : ""}>▲</button>
                <button type="button" class="tray-order-btn" title="Move Down" data-action="down" ${idx === count - 1 ? "disabled" : ""}>▼</button>
                <button type="button" class="tray-remove-btn" title="Remove" data-action="remove">✕</button>
            </div>
        `;

        // Handle up/down/remove
        const btnUp = row.querySelector('[data-action="up"]');
        const btnDown = row.querySelector('[data-action="down"]');
        const btnRemove = row.querySelector('[data-action="remove"]');

        btnUp.addEventListener("click", () => moveSelectedImage(idx, -1));
        btnDown.addEventListener("click", () => moveSelectedImage(idx, 1));
        btnRemove.addEventListener("click", () => removeSelectedImage(idx));

        list.appendChild(row);
    });
}

function moveSelectedImage(index, direction) {
    const targetIndex = index + direction;
    if (targetIndex < 0 || targetIndex >= selectedStoryImages.length) return;

    const temp = selectedStoryImages[index];
    selectedStoryImages[index] = selectedStoryImages[targetIndex];
    selectedStoryImages[targetIndex] = temp;

    updateSelectedTrayUI();
}

function removeSelectedImage(index) {
    const removed = selectedStoryImages.splice(index, 1)[0];

    // If it was an official image, remove the checkmark in the gallery grid
    if (removed && removed.sourceType === "official") {
        const matchingCard = document.querySelector(`.gallery-photo-thumb[data-url="${removed.url}"]`);
        if (matchingCard) {
            matchingCard.classList.remove("selected");
            const badge = matchingCard.querySelector(".check-badge");
            if (badge) badge.textContent = "+";
        }
    }

    updateSelectedTrayUI();
}

// ============================================================
// STAGE 3: AI STORY GENERATION
// ============================================================

function initActionButtons() {
    const generateBtn = document.getElementById("generateStoryBtn");
    if (generateBtn) {
        generateBtn.addEventListener("click", generateAIStory);
    }

    const regenBtn = document.getElementById("regenerateCaptionsBtn");
    if (regenBtn) {
        regenBtn.addEventListener("click", () => {
            generateAIStory(true);
        });
    }

    const saveBtn = document.getElementById("saveStoryBtn");
    if (saveBtn) {
        saveBtn.addEventListener("click", saveStoryToDatabase);
    }

    const exportBtn = document.getElementById("exportVideoBtn");
    if (exportBtn) {
        exportBtn.addEventListener("click", exportStoryVideo);
    }

    // Player Play/Pause/Prev/Next controls
    const btnPlayPause = document.getElementById("btnPlayerPlayPause");
    const btnPrev = document.getElementById("btnPlayerPrev");
    const btnNext = document.getElementById("btnPlayerNext");
    const btnRestart = document.getElementById("btnPlayerRestart");

    if (btnPlayPause) btnPlayPause.addEventListener("click", togglePlayerPlayback);
    if (btnPrev) btnPrev.addEventListener("click", () => navigatePlayer(-1));
    if (btnNext) btnNext.addEventListener("click", () => navigatePlayer(1));
    if (btnRestart) btnRestart.addEventListener("click", restartPlayer);

    // Theme changer listener
    const themeSelect = document.getElementById("storyThemeSelect");
    if (themeSelect) {
        themeSelect.addEventListener("change", (e) => {
            currentStoryData.theme = e.target.value;
            applyThemeToPlayer(e.target.value);
        });
    }

    // Transition changer listener
    const transitionSelect = document.getElementById("storyTransitionSelect");
    if (transitionSelect) {
        transitionSelect.addEventListener("change", (e) => {
            currentStoryData.transition = e.target.value;
        });
    }

    // Duration changer listener
    const durationSelect = document.getElementById("storyDurationSelect");
    if (durationSelect) {
        durationSelect.addEventListener("change", (e) => {
            currentStoryData.slideDuration = Number(e.target.value) || 3;
            if (playerIsPlaying) {
                restartPlayer();
            }
        });
    }
}

async function generateAIStory(isRegeneration = false) {
    if (!requireAuth("generate an AI travel story")) return;

    if (selectedStoryImages.length < 3 || selectedStoryImages.length > 10) {
        alert("Please select between 3 and 10 photos before generating a story.");
        return;
    }

    const generateBtn = document.getElementById("generateStoryBtn");
    const regenBtn = document.getElementById("regenerateCaptionsBtn");
    const customLocation = document.getElementById("customStoryLocation");

    try {
        if (generateBtn) {
            generateBtn.disabled = true;
            generateBtn.innerHTML = `<span>⏳</span> Generating Story...`;
        }
        if (regenBtn) {
            regenBtn.disabled = true;
            regenBtn.textContent = "⏳ Generating...";
        }

        const token = getAuthToken();
        const payload = {
            images: selectedStoryImages,
            placeId: currentSelectedPlace ? currentSelectedPlace.placeId : null,
            userPrompt: customLocation ? customLocation.value : ""
        };

        const response = await fetch(`${API_BASE_URL}/travel-stories/generate`, {
            method: "POST",
            headers: {
                "Content-Type": "application/json",
                Authorization: `Bearer ${token}`
            },
            body: JSON.stringify(payload)
        });

        const result = await response.json();
        if (!response.ok || !result.success) {
            throw new Error(result.message || "Failed to generate story content.");
        }

        const storyOutput = result.data;

        // Apply generated content
        currentStoryData.title = storyOutput.title || "My Vellore Adventure";
        currentStoryData.introduction = storyOutput.introduction || "";
        currentStoryData.closingMessage = storyOutput.closingMessage || "";
        currentStoryData.theme = storyOutput.suggestedTheme || "heritage";
        currentStoryData.images = selectedStoryImages.map((img, idx) => ({
            ...img,
            caption: (storyOutput.captions && storyOutput.captions[idx]) || img.caption || ""
        }));

        // Render editor controls
        populateEditorUI();

        // Reveal Editor & Player Section
        const editorSection = document.getElementById("storyEditorSection");
        if (editorSection) {
            editorSection.style.display = "block";
            editorSection.scrollIntoView({ behavior: "smooth" });
        }

        // Initialize Player with first slide
        setupPlayer(currentStoryData);

    } catch (err) {
        console.error("AI Generation error:", err);
        alert(`Notice: ${err.message}. You can still customize your story manually.`);

        // Fallback default structure
        currentStoryData.title = currentSelectedPlace ? `Exploring ${currentSelectedPlace.placeName}` : "My Vellore Travel Story";
        currentStoryData.introduction = "An unforgettable journey through the heritage and culture of Vellore.";
        currentStoryData.closingMessage = "Memories that stay forever.";
        currentStoryData.images = selectedStoryImages.map((img, idx) => ({
            ...img,
            caption: img.caption || `Highlight from the trip (Photo ${idx + 1})`
        }));

        populateEditorUI();
        const editorSection = document.getElementById("storyEditorSection");
        if (editorSection) {
            editorSection.style.display = "block";
            editorSection.scrollIntoView({ behavior: "smooth" });
        }
        setupPlayer(currentStoryData);

    } finally {
        if (generateBtn) {
            generateBtn.disabled = false;
            generateBtn.innerHTML = `<span class="btn-icon">✨</span><span class="btn-text">Generate AI Story</span>`;
        }
        if (regenBtn) {
            regenBtn.disabled = false;
            regenBtn.textContent = "🔄 Regenerate with AI";
        }
    }
}

// ============================================================
// STAGE 4: STORY EDITOR POPULATION & BINDINGS
// ============================================================

function populateEditorUI() {
    const titleInput = document.getElementById("editStoryTitle");
    const introInput = document.getElementById("editStoryIntro");
    const closingInput = document.getElementById("editStoryClosing");
    const themeSelect = document.getElementById("storyThemeSelect");
    const captionsContainer = document.getElementById("slideCaptionsList");

    if (titleInput) {
        titleInput.value = currentStoryData.title;
        titleInput.oninput = (e) => {
            currentStoryData.title = e.target.value;
            const playerTitle = document.getElementById("playerStoryTitle");
            if (playerTitle) playerTitle.textContent = e.target.value;
        };
    }

    if (introInput) {
        introInput.value = currentStoryData.introduction;
        introInput.oninput = (e) => {
            currentStoryData.introduction = e.target.value;
        };
    }

    if (closingInput) {
        closingInput.value = currentStoryData.closingMessage;
        closingInput.oninput = (e) => {
            currentStoryData.closingMessage = e.target.value;
        };
    }

    if (themeSelect && currentStoryData.theme) {
        themeSelect.value = currentStoryData.theme;
        applyThemeToPlayer(currentStoryData.theme);
    }

    // Populate per-slide captions
    if (captionsContainer) {
        captionsContainer.innerHTML = "";
        currentStoryData.images.forEach((img, idx) => {
            const item = document.createElement("div");
            item.className = "slide-caption-item";

            item.innerHTML = `
                <img src="${escapeHTML(img.url)}" alt="Slide ${idx + 1}" class="slide-caption-thumb">
                <div class="slide-caption-content">
                    <span class="slide-caption-num">Slide ${idx + 1} (${img.sourceType === "official" ? "Official" : "Personal"})</span>
                    <textarea class="caption-input-box" rows="2" placeholder="Write caption for this photo...">${escapeHTML(img.caption || "")}</textarea>
                </div>
            `;

            const txtArea = item.querySelector("textarea");
            txtArea.addEventListener("input", (e) => {
                img.caption = e.target.value;
                if (playerCurrentIndex === idx) {
                    const captionEl = document.getElementById("playerSlideCaption");
                    if (captionEl) captionEl.textContent = e.target.value;
                }
            });

            captionsContainer.appendChild(item);
        });
    }
}

// ============================================================
// STAGE 5: ANIMATED 9:16 VERTICAL PLAYER
// ============================================================

function setupPlayer(story) {
    clearInterval(playerTimer);
    clearInterval(playerProgressInterval);
    playerCurrentIndex = 0;
    playerIsPlaying = false;

    const segmentsContainer = document.getElementById("playerProgressSegments");
    const locationBadge = document.getElementById("playerLocationBadge");

    if (locationBadge) {
        locationBadge.textContent = currentSelectedPlace ? `📍 ${currentSelectedPlace.placeName}` : "📍 Vellore, TN";
    }

    // Create segmented progress bars
    if (segmentsContainer) {
        segmentsContainer.innerHTML = "";
        story.images.forEach((_, idx) => {
            const track = document.createElement("div");
            track.className = "segment-track";
            track.id = `segmentTrack_${idx}`;
            track.innerHTML = `<div class="segment-fill" id="segmentFill_${idx}"></div>`;
            segmentsContainer.appendChild(track);
        });
    }

    applyThemeToPlayer(story.theme || "heritage");
    renderCurrentSlide();
    startPlayerPlayback();
}

function applyThemeToPlayer(themeName) {
    const frame = document.getElementById("storyPlayerFrame");
    if (!frame) return;
    frame.className = `phone-frame theme-${themeName}`;
}

function renderCurrentSlide() {
    const images = currentStoryData.images;
    if (!images || images.length === 0) return;

    if (playerCurrentIndex < 0) playerCurrentIndex = 0;
    if (playerCurrentIndex >= images.length) playerCurrentIndex = images.length - 1;

    const slide = images[playerCurrentIndex];
    const imgEl = document.getElementById("playerSlideImage");
    const titleEl = document.getElementById("playerStoryTitle");
    const captionEl = document.getElementById("playerSlideCaption");
    const counterEl = document.getElementById("playerCounter");

    if (imgEl) {
        imgEl.className = "player-slide-img"; // reset animations
        void imgEl.offsetWidth; // trigger reflow
        const transition = currentStoryData.transition || "fade";
        imgEl.classList.add(`anim-${transition}`);
        imgEl.src = slide.url;
    }

    if (titleEl) titleEl.textContent = currentStoryData.title || "Vellore Story";
    if (captionEl) captionEl.textContent = slide.caption || "Discovering Vellore...";
    if (counterEl) counterEl.textContent = `${playerCurrentIndex + 1} / ${images.length}`;

    // Update progress bars
    updateProgressSegments();
}

function updateProgressSegments() {
    const total = currentStoryData.images.length;
    for (let i = 0; i < total; i++) {
        const fill = document.getElementById(`segmentFill_${i}`);
        const track = document.getElementById(`segmentTrack_${i}`);
        if (!fill) continue;

        if (i < playerCurrentIndex) {
            fill.style.width = "100%";
            if (track) track.classList.add("completed");
        } else if (i === playerCurrentIndex) {
            fill.style.width = "0%";
            if (track) track.classList.remove("completed");
        } else {
            fill.style.width = "0%";
            if (track) track.classList.remove("completed");
        }
    }
}

function startPlayerPlayback() {
    playerIsPlaying = true;
    updatePlayPauseButtonIcon();

    const durationSec = currentStoryData.slideDuration || 3;
    const durationMs = durationSec * 1000;
    const intervalStep = 50;
    let elapsed = 0;

    clearInterval(playerTimer);
    clearInterval(playerProgressInterval);

    playerProgressInterval = setInterval(() => {
        if (!playerIsPlaying) return;
        elapsed += intervalStep;
        const currentFill = document.getElementById(`segmentFill_${playerCurrentIndex}`);
        if (currentFill) {
            const percent = Math.min(100, (elapsed / durationMs) * 100);
            currentFill.style.width = `${percent}%`;
        }

        if (elapsed >= durationMs) {
            elapsed = 0;
            if (playerCurrentIndex < currentStoryData.images.length - 1) {
                playerCurrentIndex++;
                renderCurrentSlide();
            } else {
                // Loop or finish
                playerCurrentIndex = 0;
                renderCurrentSlide();
            }
        }
    }, intervalStep);
}

function pausePlayerPlayback() {
    playerIsPlaying = false;
    clearInterval(playerProgressInterval);
    updatePlayPauseButtonIcon();
}

function togglePlayerPlayback() {
    if (playerIsPlaying) {
        pausePlayerPlayback();
    } else {
        startPlayerPlayback();
    }
}

function navigatePlayer(delta) {
    pausePlayerPlayback();
    playerCurrentIndex += delta;
    if (playerCurrentIndex < 0) playerCurrentIndex = 0;
    if (playerCurrentIndex >= currentStoryData.images.length) playerCurrentIndex = currentStoryData.images.length - 1;
    renderCurrentSlide();
}

function restartPlayer() {
    pausePlayerPlayback();
    playerCurrentIndex = 0;
    renderCurrentSlide();
    startPlayerPlayback();
}

function updatePlayPauseButtonIcon() {
    const btn = document.getElementById("btnPlayerPlayPause");
    if (btn) {
        btn.textContent = playerIsPlaying ? "⏸" : "▶";
    }
}

// ============================================================
// STAGE 6: SAVE STORY TO DATABASE
// ============================================================

async function saveStoryToDatabase() {
    if (!requireAuth("save your travel story")) return;

    const saveBtn = document.getElementById("saveStoryBtn");
    const statusBox = document.getElementById("editorStatusBox");

    try {
        if (saveBtn) {
            saveBtn.disabled = true;
            saveBtn.textContent = "Saving...";
        }

        const token = getAuthToken();
        const payload = {
            title: currentStoryData.title,
            introduction: currentStoryData.introduction,
            closingMessage: currentStoryData.closingMessage,
            theme: currentStoryData.theme,
            transition: currentStoryData.transition,
            slideDuration: currentStoryData.slideDuration,
            places: currentSelectedPlace
                ? [
                      {
                          place: currentSelectedPlace._id,
                          placeId: currentSelectedPlace.placeId,
                          placeName: currentSelectedPlace.placeName
                      }
                  ]
                : [],
            images: currentStoryData.images,
            status: "ready"
        };

        const isUpdate = Boolean(currentStoryData._id);
        const url = isUpdate
            ? `${API_BASE_URL}/travel-stories/${currentStoryData._id}`
            : `${API_BASE_URL}/travel-stories`;
        const method = isUpdate ? "PUT" : "POST";

        const response = await fetch(url, {
            method: method,
            headers: {
                "Content-Type": "application/json",
                Authorization: `Bearer ${token}`
            },
            body: JSON.stringify(payload)
        });

        const result = await response.json();
        if (!response.ok || !result.success) {
            throw new Error(result.message || "Failed to save story.");
        }

        currentStoryData._id = result.data._id;

        if (statusBox) {
            statusBox.style.display = "block";
            statusBox.className = "editor-status-box success";
            statusBox.textContent = "✅ Story saved successfully to your account!";
            setTimeout(() => {
                statusBox.style.display = "none";
            }, 4000);
        }

        // Refresh My Stories
        loadMyStories();

    } catch (err) {
        console.error("Save story error:", err);
        if (statusBox) {
            statusBox.style.display = "block";
            statusBox.className = "editor-status-box error";
            statusBox.textContent = `❌ ${err.message}`;
        } else {
            alert(`Save failed: ${err.message}`);
        }
    } finally {
        if (saveBtn) {
            saveBtn.disabled = false;
            saveBtn.innerHTML = `<span class="btn-icon">💾</span><span class="btn-text">Save Story</span>`;
        }
    }
}

// ============================================================
// STAGE 7: EXPORT TO MP4 VIDEO (SERVER + CLIENT FALLBACK)
// ============================================================

async function exportStoryVideo() {
    if (!requireAuth("export your story as an MP4 video")) return;

    // First ensure story is saved
    if (!currentStoryData._id) {
        await saveStoryToDatabase();
        if (!currentStoryData._id) {
            alert("Please save your story before exporting.");
            return;
        }
    }

    const modal = document.getElementById("exportModal");
    const modalTitle = document.getElementById("modalTitle");
    const modalDesc = document.getElementById("modalDesc");
    const progressBar = document.getElementById("modalProgressBar");
    const actionArea = document.getElementById("modalActionArea");

    if (modal) modal.style.display = "flex";
    if (modalTitle) modalTitle.textContent = "Rendering Vertical MP4 Video...";
    if (modalDesc) modalDesc.textContent = "Encoding 9:16 vertical video with captions & transitions...";
    if (progressBar) progressBar.style.width = "25%";
    if (actionArea) actionArea.innerHTML = "";

    try {
        const token = getAuthToken();

        // Simulate progress bar increment
        let progress = 25;
        const progressTimer = setInterval(() => {
            progress = Math.min(85, progress + 12);
            if (progressBar) progressBar.style.width = `${progress}%`;
        }, 800);

        const response = await fetch(`${API_BASE_URL}/travel-stories/${currentStoryData._id}/export`, {
            method: "POST",
            headers: {
                Authorization: `Bearer ${token}`
            }
        });

        clearInterval(progressTimer);

        const result = await response.json();
        if (!response.ok || !result.success) {
            throw new Error(result.message || "Server-side video encoding failed.");
        }

        if (progressBar) progressBar.style.width = "100%";
        if (modalTitle) modalTitle.textContent = "🎉 Video Rendered Successfully!";
        if (modalDesc) modalDesc.textContent = "Your 9:16 vertical MP4 video is ready to download.";

        const downloadUrl = `${API_BASE_URL}/travel-stories/download/${currentStoryData._id}`;
        const encodedTitle = encodeURIComponent(currentStoryData.title || "Vellore Travel Story");

        if (actionArea) {
            actionArea.innerHTML = `
                <a href="${downloadUrl}" class="btn btn-emerald btn-block" download>
                    📥 Download MP4 Video
                </a>
                <div class="modal-share-quick-bar">
                    <p class="share-quick-heading">✨ Share directly to:</p>
                    <div class="share-quick-buttons">
                        <button type="button" class="quick-share-btn btn-wa" onclick="shareToWhatsApp('${escapeHTML(currentStoryData.title)}', '${downloadUrl}')" title="Share on WhatsApp">
                            🟢 WhatsApp
                        </button>
                        <button type="button" class="quick-share-btn btn-ig" onclick="shareToInstagram('${escapeHTML(currentStoryData.title)}', '${downloadUrl}')" title="Share on Instagram">
                            🟣 Instagram
                        </button>
                        <button type="button" class="quick-share-btn btn-fb" onclick="shareToFacebook('${downloadUrl}')" title="Share on Facebook">
                            🔵 Facebook
                        </button>
                        <button type="button" class="quick-share-btn btn-copy" onclick="copyShareUrl('${downloadUrl}')" title="Copy Video Link">
                            🔗 Copy Link
                        </button>
                    </div>
                </div>
                <div id="instaHelperQuick" class="insta-helper-box" style="display: none; margin-top: 10px;">
                    <h4>📸 Share to Instagram:</h4>
                    <ol>
                        <li>Video is downloaded to your device!</li>
                        <li>Open Instagram app &gt; Tap <strong>+ (Story/Reel)</strong>.</li>
                        <li>Pick this video from your gallery to share!</li>
                    </ol>
                </div>
                <button type="button" class="btn btn-secondary btn-block" style="margin-top:12px;" onclick="closeExportModal()">
                    Done / Close
                </button>
            `;
        }

        // Trigger automatic download
        const a = document.createElement("a");
        a.href = downloadUrl;
        a.download = `${currentStoryData.title || "Vellore_Story"}.mp4`;
        document.body.appendChild(a);
        a.click();
        document.body.removeChild(a);

    } catch (err) {
        console.error("Export video error:", err);

        // Offer Client-side canvas export backup if server failed
        if (modalTitle) modalTitle.textContent = "Server Encoding Busy";
        if (modalDesc) modalDesc.textContent = "Attempting fast browser-side MP4/WebM video export...";

        try {
            await renderVideoClientSide();
        } catch (clientErr) {
            if (modalTitle) modalTitle.textContent = "Export Failed";
            if (modalDesc) modalDesc.textContent = `Error: ${err.message}. Please try again shortly.`;
            if (actionArea) {
                actionArea.innerHTML = `
                    <button type="button" class="btn btn-secondary btn-block" onclick="closeExportModal()">
                        Close
                    </button>
                `;
            }
        }
    }
}

function closeExportModal() {
    const modal = document.getElementById("exportModal");
    if (modal) modal.style.display = "none";
}

// Client-Side Canvas Video Exporter (High Speed Backup)
async function renderVideoClientSide() {
    const canvas = document.getElementById("exportCanvas");
    if (!canvas || !window.MediaRecorder) {
        throw new Error("Client recording not supported in this browser.");
    }

    const ctx = canvas.getContext("2d");
    const stream = canvas.captureStream(30);
    const mimeType = MediaRecorder.isTypeSupported("video/mp4") ? "video/mp4" : "video/webm";
    const recorder = new MediaRecorder(stream, { mimeType });
    const chunks = [];

    recorder.ondataavailable = (e) => {
        if (e.data && e.data.size > 0) chunks.push(e.data);
    };

    recorder.onstop = () => {
        const blob = new Blob(chunks, { type: mimeType });
        const url = URL.createObjectURL(blob);
        const a = document.createElement("a");
        a.href = url;
        a.download = `${currentStoryData.title || "Vellore_Story"}.mp4`;
        document.body.appendChild(a);
        a.click();
        document.body.removeChild(a);

        const modalTitle = document.getElementById("modalTitle");
        const modalDesc = document.getElementById("modalDesc");
        const actionArea = document.getElementById("modalActionArea");

        if (modalTitle) modalTitle.textContent = "🎉 Video Downloaded!";
        if (modalDesc) modalDesc.textContent = "Your video was rendered and saved to your downloads.";
        if (actionArea) {
            actionArea.innerHTML = `
                <button type="button" class="btn btn-emerald btn-block" onclick="closeExportModal()">
                    Done
                </button>
            `;
        }
    };

    recorder.start();

    // Render each slide onto 720x1280 canvas
    const images = currentStoryData.images;
    const slideDurationMs = (currentStoryData.slideDuration || 3) * 1000;

    for (let i = 0; i < images.length; i++) {
        const img = new Image();
        img.crossOrigin = "anonymous";
        img.src = images[i].url;
        await new Promise((resolve) => {
            img.onload = resolve;
            img.onerror = resolve;
        });

        // Background
        ctx.fillStyle = "#0f172a";
        ctx.fillRect(0, 0, 720, 1280);

        // Aspect ratio scaled image
        const scale = Math.min(720 / img.naturalWidth, 1280 / img.naturalHeight);
        const w = img.naturalWidth * scale;
        const h = img.naturalHeight * scale;
        const x = (720 - w) / 2;
        const y = (1280 - h) / 2;
        ctx.drawImage(img, x, y, w, h);

        // Top bar
        ctx.fillStyle = "rgba(0,0,0,0.65)";
        ctx.fillRect(0, 0, 720, 140);
        ctx.fillStyle = "#38bdf8";
        ctx.font = "bold 22px system-ui";
        ctx.fillText(`PHOTO ${i + 1} OF ${images.length}`, 40, 50);
        ctx.fillStyle = "#ffffff";
        ctx.font = "bold 32px system-ui";
        ctx.fillText(currentStoryData.title || "Vellore Discover Story", 40, 95);

        // Bottom caption box
        ctx.fillStyle = "rgba(15, 23, 42, 0.85)";
        ctx.fillRect(30, 1030, 660, 200);
        ctx.fillStyle = "#1e724c";
        ctx.fillRect(30, 1030, 8, 200);

        ctx.fillStyle = "#ffffff";
        ctx.font = "26px system-ui";
        const caption = images[i].caption || "";
        ctx.fillText(caption.slice(0, 45), 60, 1100);
        if (caption.length > 45) {
            ctx.fillText(caption.slice(45, 90), 60, 1145);
        }

        await new Promise((r) => setTimeout(r, slideDurationMs));
    }

    recorder.stop();
}

// ============================================================
// STAGE 8: LOAD & MANAGE SAVED STORIES
// ============================================================

async function loadMyStories() {
    const grid = document.getElementById("myStoriesGrid");
    const countBadge = document.getElementById("myStoriesCountBadge");
    if (!grid) return;

    const token = getAuthToken();
    if (!token) {
        grid.innerHTML = `
            <div class="empty-gallery-prompt">
                <span class="prompt-icon">🔒</span>
                <p><a href="login.html?redirect=travel-story.html" style="color:#0284c7;font-weight:700;">Login</a> to view and manage your saved travel stories.</p>
            </div>
        `;
        if (countBadge) countBadge.textContent = "0";
        return;
    }

    try {
        const response = await fetch(`${API_BASE_URL}/travel-stories/my`, {
            headers: {
                Authorization: `Bearer ${token}`
            }
        });

        const result = await response.json();
        if (!response.ok || !result.success) {
            throw new Error(result.message || "Failed to load stories.");
        }

        const stories = result.data || [];
        if (countBadge) countBadge.textContent = stories.length;

        if (stories.length === 0) {
            grid.innerHTML = `
                <div class="empty-gallery-prompt" style="grid-column: 1 / -1;">
                    <span class="prompt-icon">📖</span>
                    <p>You haven't created any travel stories yet.</p>
                    <button type="button" class="btn btn-emerald btn-sm" style="margin-top:10px;" onclick="switchToCreateTab()">
                        ✨ Create Your First Story
                    </button>
                </div>
            `;
            return;
        }

        grid.innerHTML = "";
        stories.forEach((story) => {
            const firstImage = (story.images && story.images[0] && story.images[0].url) || "";
            const placeName = (story.places && story.places[0] && story.places[0].placeName) || "Personal Story";
            const dateStr = new Date(story.createdAt).toLocaleDateString("en-IN", {
                year: "numeric",
                month: "short",
                day: "numeric"
            });

            const card = document.createElement("div");
            card.className = "saved-story-card";
            card.innerHTML = `
                <div class="saved-story-cover">
                    <img src="${escapeHTML(firstImage)}" alt="${escapeHTML(story.title)}" loading="lazy">
                    <span class="saved-story-badge">${story.images ? story.images.length : 0} photos</span>
                </div>
                <div class="saved-story-body">
                    <h3 class="saved-story-title">${escapeHTML(story.title)}</h3>
                    <div class="saved-story-meta">
                        <span>📍 ${escapeHTML(placeName)}</span> • <span>${dateStr}</span>
                    </div>
                    <div class="saved-story-actions">
                        <button type="button" class="btn btn-primary btn-sm btn-reopen" data-id="${story._id}">
                            ✏️ Edit / View
                        </button>
                        <button type="button" class="btn btn-emerald btn-sm btn-export-saved" data-id="${story._id}">
                            🎬 Export MP4
                        </button>
                        <button type="button" class="btn btn-secondary btn-sm btn-share-saved" data-id="${story._id}" title="Share to WhatsApp, Instagram, Facebook">
                            📤 Share
                        </button>
                        <button type="button" class="btn btn-danger btn-sm btn-delete-saved" data-id="${story._id}" title="Delete story">
                            🗑️
                        </button>
                    </div>
                </div>
            `;

            // Bind actions
            card.querySelector(".btn-reopen").addEventListener("click", () => reopenSavedStory(story));
            card.querySelector(".btn-export-saved").addEventListener("click", () => exportSavedStory(story));
            card.querySelector(".btn-share-saved").addEventListener("click", () => openShareModal(story));
            card.querySelector(".btn-delete-saved").addEventListener("click", () => deleteSavedStory(story._id));

            grid.appendChild(card);
        });

    } catch (err) {
        console.error("Load my stories error:", err);
        grid.innerHTML = `
            <div class="empty-gallery-prompt" style="grid-column: 1 / -1;">
                <span class="prompt-icon">⚠️</span>
                <p>Unable to load saved stories: ${err.message}</p>
            </div>
        `;
    }
}

function switchToCreateTab() {
    const tabCreate = document.getElementById("tabCreateStory");
    if (tabCreate) tabCreate.click();
}

function reopenSavedStory(story) {
    currentStoryData = {
        _id: story._id,
        title: story.title,
        introduction: story.introduction || "",
        closingMessage: story.closingMessage || "",
        theme: story.theme || "heritage",
        transition: story.transition || "fade",
        slideDuration: story.slideDuration || 3,
        places: story.places || [],
        images: story.images || []
    };

    selectedStoryImages = [...currentStoryData.images];

    switchToCreateTab();
    updateSelectedTrayUI();
    populateEditorUI();

    const editorSection = document.getElementById("storyEditorSection");
    if (editorSection) {
        editorSection.style.display = "block";
        editorSection.scrollIntoView({ behavior: "smooth" });
    }

    setupPlayer(currentStoryData);
}

async function exportSavedStory(story) {
    currentStoryData = story;
    await exportStoryVideo();
}

async function deleteSavedStory(storyId) {
    if (!confirm("Are you sure you want to delete this travel story? This action cannot be undone.")) {
        return;
    }

    try {
        const token = getAuthToken();
        const response = await fetch(`${API_BASE_URL}/travel-stories/${storyId}`, {
            method: "DELETE",
            headers: {
                Authorization: `Bearer ${token}`
            }
        });

        const result = await response.json();
        if (!response.ok || !result.success) {
            throw new Error(result.message || "Failed to delete story.");
        }

        alert("Story deleted successfully.");
        loadMyStories();

        if (currentStoryData._id === storyId) {
            currentStoryData._id = null;
        }
    } catch (err) {
        alert(`Delete failed: ${err.message}`);
    }
}

// ============================================================
// HELPERS
// ============================================================

function escapeHTML(str) {
    if (!str) return "";
    return String(str)
        .replace(/&/g, "&amp;")
        .replace(/</g, "&lt;")
        .replace(/>/g, "&gt;")
        .replace(/"/g, "&quot;")
        .replace(/'/g, "&#039;");
}

// ============================================================
// SOCIAL SHARING MODULE (WhatsApp, Instagram, Facebook, Link)
// ============================================================

let activeShareStory = null;

function openShareModal(story) {
    activeShareStory = story;
    const modal = document.getElementById("socialShareModal");
    const titleEl = document.getElementById("shareModalTitle");
    const subtitleEl = document.getElementById("shareModalSubtitle");
    const urlInput = document.getElementById("shareUrlInput");
    const downloadArea = document.getElementById("shareDownloadArea");
    const helperBox = document.getElementById("instaHelperBox");

    if (helperBox) helperBox.style.display = "none";

    const storyTitle = (story && story.title) || currentStoryData.title || "Vellore Travel Story";
    const storyId = (story && story._id) || currentStoryData._id;
    const storyUrl = storyId
        ? `${window.location.origin}/travel-story.html?storyId=${storyId}`
        : window.location.href;

    if (titleEl) titleEl.textContent = `Share "${storyTitle}"`;
    if (subtitleEl) subtitleEl.textContent = "Share your Vellore travel story with friends and followers on WhatsApp, Instagram, and Facebook.";
    if (urlInput) urlInput.value = storyUrl;

    if (downloadArea) {
        if (story && (story.videoUrl || story._id)) {
            const dlUrl = `${API_BASE_URL}/travel-stories/download/${story._id}`;
            downloadArea.innerHTML = `
                <div style="background: rgba(16, 185, 129, 0.08); border: 1.5px solid rgba(16, 185, 129, 0.35); border-radius: 12px; padding: 14px; text-align: center;">
                    <div style="font-weight: 700; color: #065f46; font-size: 0.95rem; margin-bottom: 8px;">
                        🎬 Vertical Short Video Ready!
                    </div>
                    <a href="${dlUrl}" class="btn btn-emerald btn-block" download style="display: flex; align-items: center; justify-content: center; gap: 8px; text-decoration: none; font-size: 1rem; padding: 11px 16px; font-weight: 600; border-radius: 8px;">
                        <span>📥</span> <span>Download MP4 Video (Short)</span>
                    </a>
                    <span style="display: block; margin-top: 8px; font-size: 0.8rem; color: #374151;">
                        💡 <strong>For WhatsApp:</strong> Download this video and drag/attach it into any chat or status so friends see the actual video!
                    </span>
                </div>
            `;
        } else {
            downloadArea.innerHTML = "";
        }
    }

    if (modal) modal.style.display = "flex";
}

function closeShareModal() {
    const modal = document.getElementById("socialShareModal");
    if (modal) modal.style.display = "none";
}

function getShareTextAndUrl(customTitle, customUrl) {
    const title = customTitle || (activeShareStory && activeShareStory.title) || currentStoryData.title || "Vellore Travel Story";
    const storyId = (activeShareStory && activeShareStory._id) || currentStoryData._id;

    let baseOrigin = window.location.origin;
    if ((window.location.hostname === "localhost" || window.location.hostname === "127.0.0.1") && globalPublicOrigin) {
        baseOrigin = globalPublicOrigin;
    }

    const shareUrl = customUrl || (storyId ? `${baseOrigin}/travel-story.html?storyId=${storyId}` : `${baseOrigin}/travel-story.html`);
    const shareText = `🌟 Check out my Vellore Travel Story: "${title}"!\n🎬 Watch / Download:`;
    return { title, shareUrl, shareText };
}

async function shareToWhatsApp(customTitle, customUrl) {
    const { title, shareUrl, shareText } = getShareTextAndUrl(customTitle, customUrl);
    const storyId = (activeShareStory && activeShareStory._id) || currentStoryData._id;
    const downloadUrl = `${API_BASE_URL}/travel-stories/download/${storyId}`;

    // 1. If Web Share API with File sharing is supported (Mobile browsers like Android Chrome, iPhone Safari):
    if (navigator.canShare) {
        try {
            const res = await fetch(downloadUrl);
            if (res.ok) {
                const blob = await res.blob();
                const cleanName = (title || "Vellore_Story").replace(/[^a-zA-Z0-9_-]/g, "_").slice(0, 30);
                const file = new File([blob], `${cleanName}.mp4`, { type: "video/mp4" });
                if (navigator.canShare({ files: [file] })) {
                    await navigator.share({
                        files: [file],
                        title: title,
                        text: `${shareText}`
                    });
                    return; // Native share opened with the actual MP4 video file!
                }
            }
        } catch (shareErr) {
            console.log("Native file share was dismissed or unsupported:", shareErr);
        }
    }

    // 2. On PC / Desktop (WhatsApp Web cannot receive binary files via URL query string):
    // Trigger video download to PC Downloads folder so the user has the MP4 file
    try {
        const a = document.createElement("a");
        a.href = downloadUrl;
        a.download = `${title || "Vellore_Story"}.mp4`;
        document.body.appendChild(a);
        a.click();
        document.body.removeChild(a);
    } catch (_) {}

    // Close the picker and open the guide modal instructing user to send the video into WhatsApp
    closeShareModal();
    openWhatsappGuideModal(title, downloadUrl);
}

function openWhatsappGuideModal(title, downloadUrl) {
    const modal = document.getElementById("whatsappVideoGuideModal");
    const reDownloadBtn = document.getElementById("btnWaReDownload");
    if (reDownloadBtn) {
        reDownloadBtn.href = downloadUrl;
        reDownloadBtn.download = `${title || "Vellore_Story"}.mp4`;
    }
    if (modal) modal.style.display = "flex";
}

function closeWhatsappGuideModal() {
    const modal = document.getElementById("whatsappVideoGuideModal");
    if (modal) modal.style.display = "none";
}

function shareCurrentStory() {
    if (activeShareStory) {
        shareToWhatsApp(activeShareStory.title);
    } else {
        shareToWhatsApp();
    }
}

function shareToFacebook(customUrl) {
    const { shareUrl } = getShareTextAndUrl(null, customUrl);
    const fbUrl = `https://www.facebook.com/sharer/sharer.php?u=${encodeURIComponent(shareUrl)}`;
    window.open(fbUrl, "_blank", "width=620,height=520");
}

function shareToInstagram(customTitle, customUrl) {
    const { title, shareUrl, shareText } = getShareTextAndUrl(customTitle, customUrl);
    const copyText = `${shareText} ${shareUrl}`;

    if (navigator.clipboard && navigator.clipboard.writeText) {
        navigator.clipboard.writeText(copyText).catch(() => {});
    }

    const helper = document.getElementById("instaHelperBox") || document.getElementById("instaHelperQuick");
    if (helper) helper.style.display = "block";

    if (navigator.share) {
        navigator.share({
            title: title,
            text: copyText,
            url: shareUrl
        }).catch(() => {});
    } else {
        alert("📸 Story details copied! Open Instagram to upload your downloaded MP4 as a Story or Reel.");
    }
}

function shareNativeSheet(customTitle, customUrl) {
    const { title, shareUrl, shareText } = getShareTextAndUrl(customTitle, customUrl);
    if (navigator.share) {
        navigator.share({
            title: title,
            text: shareText,
            url: shareUrl
        }).catch(() => {});
    } else {
        copyShareUrl(shareUrl);
    }
}

function copyShareUrl(customUrl) {
    const { shareUrl } = getShareTextAndUrl(null, customUrl);
    const urlToCopy = customUrl || shareUrl;

    if (navigator.clipboard && navigator.clipboard.writeText) {
        navigator.clipboard.writeText(urlToCopy).then(() => {
            const btn = document.getElementById("btnCopyShareUrl");
            if (btn) {
                const orig = btn.innerHTML;
                btn.innerHTML = "✅ Copied!";
                setTimeout(() => { btn.innerHTML = orig; }, 2500);
            } else {
                alert("Link copied to clipboard!\n" + urlToCopy);
            }
        }).catch(() => {
            prompt("Copy this link:", urlToCopy);
        });
    } else {
        prompt("Copy this link:", urlToCopy);
    }
}

// ============================================================
// PUBLIC STORY VIEWER (SHARED LINK HANDLER)
// ============================================================

async function checkStoryIdParam() {
    const params = new URLSearchParams(window.location.search);
    const storyId = params.get("storyId");
    if (!storyId) return;

    try {
        const response = await fetch(`${API_BASE_URL}/travel-stories/public/${storyId}`);
        const result = await response.json();
        if (!response.ok || !result.success) {
            console.warn("Public story load error:", result.message);
            return;
        }

        const story = result.data;
        displayPublicStoryViewer(story);
    } catch (err) {
        console.error("Error loading shared story:", err);
    }
}

function displayPublicStoryViewer(story) {
    activeShareStory = story;

    // Hide builder, tabs, and saved stories views
    const builderView = document.getElementById("storyBuilderView");
    const myStoriesView = document.getElementById("myStoriesView");
    const editorSection = document.getElementById("storyEditorSection");
    const publicView = document.getElementById("publicStoryView");
    const heroSection = document.querySelector(".story-hero");

    if (builderView) builderView.style.display = "none";
    if (myStoriesView) myStoriesView.style.display = "none";
    if (editorSection) editorSection.style.display = "none";
    if (publicView) publicView.style.display = "block";

    // Adjust hero for viewer mode
    if (heroSection) {
        const tabs = heroSection.querySelector(".story-view-tabs");
        if (tabs) tabs.style.display = "none";
    }

    // Populate public elements
    const titleEl = document.getElementById("publicStoryTitle");
    const introEl = document.getElementById("publicStoryIntro");
    const badgeEl = document.getElementById("publicStoryBadge");
    const dateEl = document.getElementById("publicStoryDate");
    const dlBtn = document.getElementById("btnPublicDownload");
    const videoEl = document.getElementById("publicStoryVideoEl");
    const slidePlayerEl = document.getElementById("publicSlidePlayerEl");
    const playerFrame = document.getElementById("publicPlayerFrame");

    const placeName = (story.places && story.places[0] && story.places[0].placeName) || "Vellore Destination";
    if (badgeEl) badgeEl.textContent = `📍 ${placeName}`;
    if (titleEl) titleEl.textContent = story.title;
    if (introEl) introEl.textContent = story.introduction || "Experience this personalized Vellore discovery journey.";

    if (dateEl) {
        const dateStr = new Date(story.createdAt).toLocaleDateString("en-IN", {
            year: "numeric",
            month: "short",
            day: "numeric"
        });
        const authorName = (story.user && story.user.name) || "Explorer";
        dateEl.textContent = `Created by ${authorName} • ${dateStr}`;
    }

    if (dlBtn) {
        dlBtn.href = `${API_BASE_URL}/travel-stories/download/${story._id}`;
        dlBtn.download = `${story.title || "Vellore_Story"}.mp4`;
    }

    if (playerFrame && story.theme) {
        playerFrame.className = `phone-frame theme-${story.theme}`;
    }

    // If MP4 video stream exists (or auto-generates), play native video stream!
    if (story.videoStreamUrl) {
        if (videoEl) {
            videoEl.style.display = "block";
            const fullStreamUrl = story.videoStreamUrl.startsWith("http")
                ? story.videoStreamUrl
                : `${API_BASE_URL}${story.videoStreamUrl}`;
            videoEl.src = fullStreamUrl;
            videoEl.load();
            videoEl.play().catch(() => {});
        }
        if (slidePlayerEl) slidePlayerEl.style.display = "none";
    } else {
        // Fallback to interactive slide player
        if (videoEl) videoEl.style.display = "none";
        if (slidePlayerEl) {
            slidePlayerEl.style.display = "flex";
            initPublicSlideShow(story);
        }
    }

    publicView.scrollIntoView({ behavior: "smooth" });
}

function initPublicSlideShow(story) {
    const images = story.images || [];
    if (images.length === 0) return;
    let idx = 0;
    const imgEl = document.getElementById("publicSlideImage");
    const titleEl = document.getElementById("publicSlideTitle");
    const captionEl = document.getElementById("publicSlideCaption");
    const counterEl = document.getElementById("publicCounter");
    const placeName = (story.places && story.places[0] && story.places[0].placeName) || "Vellore";
    const locBadge = document.getElementById("publicLocationBadge");
    if (locBadge) locBadge.textContent = `📍 ${placeName}`;

    function update() {
        const item = images[idx];
        if (imgEl) imgEl.src = item.url;
        if (titleEl) titleEl.textContent = story.title;
        if (captionEl) captionEl.textContent = item.caption || `Photo ${idx + 1}`;
        if (counterEl) counterEl.textContent = `${idx + 1} / ${images.length}`;
        idx = (idx + 1) % images.length;
    }
    update();
    setInterval(update, (story.slideDuration || 3) * 1000);
}

// Expose globally
window.openShareModal = openShareModal;
window.closeShareModal = closeShareModal;
window.openWhatsappGuideModal = openWhatsappGuideModal;
window.closeWhatsappGuideModal = closeWhatsappGuideModal;
window.shareCurrentStory = shareCurrentStory;
window.shareToWhatsApp = shareToWhatsApp;
window.shareToFacebook = shareToFacebook;
window.shareToInstagram = shareToInstagram;
window.shareNativeSheet = shareNativeSheet;
window.copyShareUrl = copyShareUrl;
window.checkStoryIdParam = checkStoryIdParam;

