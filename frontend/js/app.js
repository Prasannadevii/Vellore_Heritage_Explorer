// =========================================================
// VELLORE DISCOVER
// Frontend Application
// =========================================================

const API_URL = `${(window.location.port === "3000" ? "http://localhost:5000" : window.location.origin)}/api/places`;

// Cache all places returned by MongoDB.
// Category/location/sort filters use this cache so they do not
// depend on a separate category API request.
let allPlacesCache = [];
let currentSearchResults = null;


// =========================================================
// CATEGORY MAPPING
// =========================================================

const CATEGORY_MAP = {
    "Forts & Palaces": ["Forts & Palaces"],
    "Temples": ["Temples"],
    "Waterfalls": ["Waterfalls"],
    "Hills": ["Hills"],
    "Dams & Lakes": ["Dams", "Lakes"],
    "Parks & Nature": ["Parks"]
};


// =========================================================
// LOAD PLACES
// =========================================================

async function loadPlaces() {

    const placesGrid =
        document.getElementById("placesGrid");

    try {

        const response =
            await fetch(API_URL);

        if (!response.ok) {
            throw new Error("Failed to fetch places");
        }

        const result =
            await response.json();

        if (!result.success) {
            throw new Error(
                "API returned an unsuccessful response"
            );
        }


        // Store all MongoDB places locally.
        allPlacesCache =
            Array.isArray(result.data)
                ? result.data
                : [];

        currentSearchResults = null;


        // Populate advanced filters.
        populateAdvancedFilters(
            allPlacesCache
        );


        displayPlaces(
            allPlacesCache,
            true
        );


        resetCategoryFilter();


        updateResultsHeading(
            "Featured Places",
            "Explore some of the remarkable places waiting for you in Vellore."
        );

    } catch (error) {

        console.error(
            "Error loading places:",
            error
        );

        if (placesGrid) {

            placesGrid.innerHTML = `
                <div class="loading">
                    Unable to load places.
                    <br>
                    Make sure the backend server is running.
                </div>
            `;
        }
    }
}


// =========================================================
// DISPLAY PLACES
// =========================================================

function displayPlaces(
    places,
    isHomePage = false
) {

    const placesGrid =
        document.getElementById("placesGrid");

    if (!placesGrid) {
        return;
    }

    placesGrid.innerHTML = "";


    if (!places || places.length === 0) {

        placesGrid.innerHTML = `
            <div class="loading">
                No places found.
                <br>
                Try another search or category.
            </div>
        `;

        return;
    }


    const placesToDisplay =
        isHomePage
            ? places.slice(0, 6)
            : places;


    placesToDisplay.forEach((place) => {

        const card =
            document.createElement("article");

        card.className = "place-card";


        const image =
            place.images &&
            place.images.length > 0
                ? place.images[0]
                : "https://via.placeholder.com/800x500?text=Vellore+Discover";


        card.innerHTML = `

            <div class="place-image-wrapper">

                <img
                    src="${escapeHTML(image)}"
                    alt="${escapeHTML(place.placeName)}"
                    class="place-image"
                    loading="lazy"
                >

                <span class="place-category">
                    ${escapeHTML(
                        place.category || "Place"
                    )}
                </span>

            </div>


            <div class="place-card-content">

                <h3>
                    ${escapeHTML(
                        place.placeName
                    )}
                </h3>


                <p class="place-location">

                    📍 ${escapeHTML(
                        place.locality || "Vellore"
                    )}

                </p>


                <p class="place-description">

                    ${escapeHTML(
                        shortenText(
                            place.description || "",
                            120
                        )
                    )}

                </p>


                <!-- COMMUNITY RATING & LIKE SUMMARY -->

                <div class="place-community-summary">

                    <div class="place-rating-summary">

                        <span class="place-rating-stars">

                            ${createRatingStars(
                                place.communityAverageRating
                            )}

                        </span>

                        <span class="place-rating-value">

                            ${formatCommunityRating(
                                place
                            )}

                        </span>

                    </div>


                    <div class="place-like-summary">

                        <span class="place-like-heart">
                            ♡
                        </span>

                        <span class="place-like-count">

                            ${Number(
                                place.likeCount
                            ) || 0}

                        </span>

                    </div>

                </div>


                <button
                    class="view-place-btn"
                    onclick="viewPlace('${escapeHTML(place.placeId)}')"
                >
                    Explore Place →
                </button>

            </div>

        `;


        placesGrid.appendChild(card);

    });
}


// =========================================================
// COMMUNITY RATING / LIKE HELPERS
// =========================================================

function createRatingStars(
    rating
) {

    const numericRating =
        Number(rating) || 0;


    const roundedRating =
        Math.round(
            numericRating
        );


    const filledStars =
        Math.max(
            0,
            Math.min(
                5,
                roundedRating
            )
        );


    return (
        "★".repeat(
            filledStars
        ) +
        "☆".repeat(
            5 - filledStars
        )
    );
}


function formatCommunityRating(
    place
) {

    const ratingCount =
        Number(
            place.communityRatingCount
        ) || 0;


    const averageRating =
        Number(
            place.communityAverageRating
        ) || 0;


    if (
        ratingCount === 0
    ) {

        return "0.0 / 5";

    }


    return (
        `${averageRating.toFixed(1)} / 5`
    );
}


// =========================================================
// VIEW PLACE
// =========================================================

function viewPlace(
    placeId
) {

    window.location.href =
        `place.html?id=${encodeURIComponent(placeId)}`;

}


// =========================================================
// SEARCH
// =========================================================

async function searchPlaces() {

    const searchInput =
        document.getElementById(
            "searchInput"
        );


    if (!searchInput) {
        return;
    }


    const query =
        searchInput.value.trim();


    if (!query) {

        resetAdvancedFilterControls(
            true
        );

        currentSearchResults =
            null;

        await loadPlaces();


        const exploreSection =
            document.getElementById(
                "explore"
            );

        if (exploreSection) {

            exploreSection.scrollIntoView({
                behavior: "smooth"
            });

        }

        return;
    }


    try {

        const response =
            await fetch(
                `${API_URL}?q=${encodeURIComponent(query)}`
            );


        if (!response.ok) {

            throw new Error(
                "Search request failed"
            );

        }


        const result =
            await response.json();


        if (!result.success) {

            throw new Error(
                "Search failed"
            );

        }


        currentSearchResults =
            Array.isArray(
                result.data
            )
                ? result.data
                : [];


        displayPlaces(
            currentSearchResults,
            false
        );


        populateAdvancedFilters(
            allPlacesCache
        );


        resetCategoryFilter();


        resetAdvancedFilterControls(
            false
        );


        updateResultsHeading(
            "Search Results",
            `Showing places matching "${query}".`
        );


        const exploreSection =
            document.getElementById(
                "explore"
            );


        if (exploreSection) {

            exploreSection.scrollIntoView({
                behavior: "smooth"
            });

        }


    } catch (error) {

        console.error(
            "Search error:",
            error
        );


        const placesGrid =
            document.getElementById(
                "placesGrid"
            );


        if (placesGrid) {

            placesGrid.innerHTML = `
                <div class="loading">
                    Search failed.
                    <br>
                    Please make sure the backend server is running.
                </div>
            `;

        }
    }
}


// =========================================================
// CATEGORY FILTER
// =========================================================

async function filterByCategory(
    category
) {

    if (!category) {
        return;
    }


    const placesGrid =
        document.getElementById(
            "placesGrid"
        );


    if (!placesGrid) {
        return;
    }


    placesGrid.innerHTML = `
        <div class="loading">
            Loading ${escapeHTML(category)}...
        </div>
    `;


    try {

        // =================================================
        // USE THE ALREADY LOADED DATA
        // =================================================

        if (
            !Array.isArray(
                allPlacesCache
            ) ||
            allPlacesCache.length === 0
        ) {

            const response =
                await fetch(API_URL);


            if (!response.ok) {

                throw new Error(
                    "Failed to load places"
                );

            }


            const result =
                await response.json();


            if (!result.success) {

                throw new Error(
                    "API returned an unsuccessful response"
                );

            }


            allPlacesCache =
                Array.isArray(
                    result.data
                )
                    ? result.data
                    : [];


            populateAdvancedFilters(
                allPlacesCache
            );
        }


        const categories =
            CATEGORY_MAP[category] ||
            [category];


        // =================================================
        // FILTER LOCALLY
        // =================================================

        const filteredPlaces =
            allPlacesCache.filter(
                (place) => {

                    const placeCategory =
                        String(
                            place.category || ""
                        )
                        .trim()
                        .toLowerCase();


                    return categories.some(
                        (databaseCategory) => {

                            return (
                                placeCategory ===
                                String(
                                    databaseCategory
                                )
                                .trim()
                                .toLowerCase()
                            );

                        }
                    );

                }
            );


        // =================================================
        // DISPLAY RESULTS
        // =================================================

        displayPlaces(
            filteredPlaces,
            false
        );


        currentSearchResults =
            filteredPlaces;


        // =================================================
        // SYNCHRONIZE CATEGORY DROPDOWN
        // =================================================

        const categorySelect =
            document.getElementById(
                "advancedCategoryFilter"
            );


        if (categorySelect) {

            categorySelect.value =
                category;

        }


        // =================================================
        // UPDATE LOCATION DROPDOWN
        //
        // ONLY LOCATIONS FROM THIS CATEGORY
        // =================================================

        updateLocationFilter(
            allPlacesCache,
            category
        );


        showCategoryFilter(
            category
        );


        updateResultsHeading(
            category,
            filteredPlaces.length > 0
                ? `Explore ${category.toLowerCase()} in Vellore.`
                : `No ${category.toLowerCase()} places found.`
        );


        const exploreSection =
            document.getElementById(
                "explore"
            );


        if (exploreSection) {

            exploreSection.scrollIntoView({
                behavior: "smooth"
            });

        }


    } catch (error) {

        console.error(
            "Category filter error:",
            error
        );


        placesGrid.innerHTML = `
            <div class="loading">
                Unable to load this category.
                <br>
                Please make sure the places data is available.
            </div>
        `;

    }
}


// =========================================================
// ADVANCED FILTERS
// =========================================================

function getFilterBasePlaces() {

    if (
        Array.isArray(
            currentSearchResults
        )
    ) {

        return currentSearchResults;

    }


    return Array.isArray(
        allPlacesCache
    )
        ? allPlacesCache
        : [];
}


// =========================================================
// POPULATE ADVANCED FILTERS
// =========================================================

function populateAdvancedFilters(
    places
) {

    const categorySelect =
        document.getElementById(
            "advancedCategoryFilter"
        );


    const localitySelect =
        document.getElementById(
            "localityFilter"
        );


    if (!Array.isArray(places)) {
        return;
    }


    // =================================================
    // CATEGORY OPTIONS
    // =================================================

    if (categorySelect) {

        const selectedValue =
            categorySelect.value;


        const categories =
            Object.keys(
                CATEGORY_MAP
            );


        categorySelect.innerHTML = `
            <option value="">
                All Categories
            </option>
        `;


        categories.forEach(
            (category) => {

                const option =
                    document.createElement(
                        "option"
                    );


                option.value =
                    category;


                option.textContent =
                    category;


                categorySelect.appendChild(
                    option
                );

            }
        );


        if (
            categories.includes(
                selectedValue
            )
        ) {

            categorySelect.value =
                selectedValue;

        }

    }


    // =================================================
    // LOCATION OPTIONS
    // =================================================
    //
    // IMPORTANT:
    // Location options are based on the currently
    // selected category.
    //

    updateLocationFilter(
        places,
        categorySelect
            ? categorySelect.value
            : ""
    );
}


// =========================================================
// UPDATE LOCATION FILTER
// =========================================================
//
// This is the new dependent/cascading filter.
//
// Example:
//
// Category = Dams & Lakes
//       ↓
// Location dropdown shows only locations that contain
// Dams or Lakes.
//
// Category = Forts & Palaces
//       ↓
// Location dropdown shows only Fort/Palace locations.
//
// Category = All Categories
//       ↓
// Location dropdown shows all available locations.
// =========================================================

function updateLocationFilter(
    places,
    selectedCategory = ""
) {

    const localitySelect =
        document.getElementById(
            "localityFilter"
        );


    if (
        !localitySelect ||
        !Array.isArray(places)
    ) {

        return;

    }


    const previousValue =
        localitySelect.value;


    let locationPlaces =
        places;


    // =================================================
    // FILTER LOCATIONS BY CATEGORY
    // =================================================

    if (selectedCategory) {

        const allowedCategories =
            CATEGORY_MAP[
                selectedCategory
            ] || [
                selectedCategory
            ];


        locationPlaces =
            places.filter(
                (place) => {

                    const placeCategory =
                        String(
                            place.category || ""
                        )
                        .trim()
                        .toLowerCase();


                    return allowedCategories.some(
                        (allowedCategory) => {

                            return (
                                placeCategory ===
                                String(
                                    allowedCategory
                                )
                                .trim()
                                .toLowerCase()
                            );

                        }
                    );

                }
            );

    }


    // =================================================
    // GET UNIQUE LOCATIONS
    // =================================================

    const localities =
        Array.from(
            new Set(
                locationPlaces
                    .map(
                        (place) =>
                            String(
                                place.locality || ""
                            ).trim()
                    )
                    .filter(Boolean)
            )
        )
        .sort(
            (a, b) =>
                a.localeCompare(b)
        );


    // =================================================
    // REBUILD LOCATION DROPDOWN
    // =================================================

    localitySelect.innerHTML = `
        <option value="">
            ${
                selectedCategory
                    ? "All Locations in " +
                      selectedCategory
                    : "All Locations"
            }
        </option>
    `;


    localities.forEach(
        (locality) => {

            const option =
                document.createElement(
                    "option"
                );


            option.value =
                locality;


            option.textContent =
                locality;


            localitySelect.appendChild(
                option
            );

        }
    );


    // =================================================
    // KEEP PREVIOUS LOCATION ONLY IF VALID
    // =================================================

    if (
        localities.includes(
            previousValue
        )
    ) {

        localitySelect.value =
            previousValue;

    } else {

        localitySelect.value =
            "";

    }
}


// =========================================================
// APPLY ADVANCED FILTERS
// =========================================================

function applyAdvancedFilters() {

    const categorySelect =
        document.getElementById(
            "advancedCategoryFilter"
        );


    const localitySelect =
        document.getElementById(
            "localityFilter"
        );


    const sortSelect =
        document.getElementById(
            "sortFilter"
        );


    const selectedCategory =
        categorySelect
            ? categorySelect.value.trim()
            : "";


    const selectedLocality =
        localitySelect
            ? localitySelect.value.trim()
            : "";


    const selectedSort =
        sortSelect
            ? sortSelect.value
            : "default";


    let places =
        getFilterBasePlaces().slice();


    // =================================================
    // CATEGORY
    // =================================================

    if (selectedCategory) {

        const allowedCategories =
            CATEGORY_MAP[
                selectedCategory
            ] || [
                selectedCategory
            ];


        places =
            places.filter(
                (place) => {

                    const placeCategory =
                        String(
                            place.category || ""
                        )
                        .trim()
                        .toLowerCase();


                    return allowedCategories.some(
                        (allowedCategory) => {

                            return (
                                placeCategory ===
                                String(
                                    allowedCategory
                                )
                                .trim()
                                .toLowerCase()
                            );

                        }
                    );

                }
            );

    }


    // =================================================
    // LOCATION
    // =================================================

    if (selectedLocality) {

        places =
            places.filter(
                (place) => {

                    return (
                        String(
                            place.locality || ""
                        ).trim() ===
                        selectedLocality
                    );

                }
            );

    }


    // =================================================
    // SORT
    // =================================================

    if (
        selectedSort === "rating"
    ) {

        places.sort(
            (a, b) => {

                return (
                    (
                        Number(
                            b.communityAverageRating
                        ) || 0
                    ) -
                    (
                        Number(
                            a.communityAverageRating
                        ) || 0
                    )
                );

            }
        );


    } else if (
        selectedSort === "likes"
    ) {

        places.sort(
            (a, b) => {

                return (
                    (
                        Number(
                            b.likeCount
                        ) || 0
                    ) -
                    (
                        Number(
                            a.likeCount
                        ) || 0
                    )
                );

            }
        );


    } else if (
        selectedSort === "az"
    ) {

        places.sort(
            (a, b) => {

                return String(
                    a.placeName || ""
                ).localeCompare(
                    String(
                        b.placeName || ""
                    )
                );

            }
        );


    } else if (
        selectedSort === "za"
    ) {

        places.sort(
            (a, b) => {

                return String(
                    b.placeName || ""
                ).localeCompare(
                    String(
                        a.placeName || ""
                    )
                );

            }
        );


    } else if (
        selectedSort === "newest"
    ) {

        places.sort(
            (a, b) => {

                const dateA =
                    new Date(
                        a.createdAt || 0
                    ).getTime();


                const dateB =
                    new Date(
                        b.createdAt || 0
                    ).getTime();


                return (
                    dateB - dateA
                );

            }
        );

    }


    // =================================================
    // DISPLAY
    // =================================================

    displayPlaces(
        places,
        false
    );


    const headingTitle =
        selectedCategory ||
        selectedLocality ||
        "Explore Places";


    const headingDescription =
        places.length > 0
            ? `${places.length} place${places.length === 1 ? "" : "s"} found.`
            : "No places match the selected filters.";


    updateResultsHeading(
        headingTitle,
        headingDescription
    );


    if (
        selectedCategory ||
        selectedLocality
    ) {

        showCategoryFilter(
            selectedCategory ||
            selectedLocality
        );

    } else {

        resetCategoryFilter();

    }


    const exploreSection =
        document.getElementById(
            "explore"
        );


    if (exploreSection) {

        exploreSection.scrollIntoView({
            behavior: "smooth"
        });

    }
}


// =========================================================
// RESET ADVANCED FILTER CONTROLS
// =========================================================

function resetAdvancedFilterControls(
    clearSearch = true
) {

    const categorySelect =
        document.getElementById(
            "advancedCategoryFilter"
        );


    const localitySelect =
        document.getElementById(
            "localityFilter"
        );


    const sortSelect =
        document.getElementById(
            "sortFilter"
        );


    if (categorySelect) {

        categorySelect.value =
            "";

    }


    if (localitySelect) {

        localitySelect.value =
            "";

    }


    if (sortSelect) {

        sortSelect.value =
            "default";

    }


    if (clearSearch) {

        const searchInput =
            document.getElementById(
                "searchInput"
            );


        if (searchInput) {

            searchInput.value =
                "";

        }

    }
}


// =========================================================
// INITIALIZE ADVANCED FILTERS
// =========================================================

function initializeAdvancedFilters() {

    const categorySelect =
        document.getElementById(
            "advancedCategoryFilter"
        );


    const localitySelect =
        document.getElementById(
            "localityFilter"
        );


    const sortSelect =
        document.getElementById(
            "sortFilter"
        );


    const clearButton =
        document.getElementById(
            "clearAdvancedFilters"
        );


    // =================================================
    // CATEGORY DROPDOWN
    // =================================================

    if (categorySelect) {

        categorySelect.addEventListener(
            "change",
            function () {

                // When category changes, rebuild the
                // location dropdown using ONLY places
                // from that category.

                updateLocationFilter(
                    allPlacesCache,
                    this.value
                );


                // Changing category invalidates any
                // previously selected location.

                if (localitySelect) {

                    localitySelect.value =
                        "";

                }


                // Apply the new category.

                applyAdvancedFilters();

            }
        );

    }


    // =================================================
    // LOCATION DROPDOWN
    // =================================================

    if (localitySelect) {

        localitySelect.addEventListener(
            "change",
            function () {

                applyAdvancedFilters();

            }
        );

    }


    // =================================================
    // SORT DROPDOWN
    // =================================================

    if (sortSelect) {

        sortSelect.addEventListener(
            "change",
            function () {

                applyAdvancedFilters();

            }
        );

    }


    // =================================================
    // CLEAR ADVANCED FILTERS
    // =================================================

    if (clearButton) {

        clearButton.addEventListener(
            "click",
            async function () {

                resetAdvancedFilterControls(
                    true
                );


                currentSearchResults =
                    null;


                resetCategoryFilter();


                await loadPlaces();


                const exploreSection =
                    document.getElementById(
                        "explore"
                    );


                if (exploreSection) {

                    exploreSection.scrollIntoView({
                        behavior: "smooth"
                    });

                }

            }
        );

    }
}


// =========================================================
// START ADVANCED FILTER SYSTEM
// =========================================================

initializeAdvancedFilters();


// =========================================================
// CATEGORY CARD CLICK EVENTS
// =========================================================

document
    .querySelectorAll(
        ".category-card"
    )
    .forEach(
        (card) => {

            card.addEventListener(
                "click",
                function () {

                    const category =
                        this.dataset.category;


                    filterByCategory(
                        category
                    );

                }
            );

        }
    );


// =========================================================
// SHOW CATEGORY FILTER
// =========================================================

function showCategoryFilter(
    category
) {

    const filterBar =
        document.getElementById(
            "categoryFilterBar"
        );


    const activeCategory =
        document.getElementById(
            "activeCategory"
        );


    if (
        !filterBar ||
        !activeCategory
    ) {

        return;

    }


    activeCategory.textContent =
        category;


    filterBar.style.display =
        "flex";
}


// =========================================================
// RESET CATEGORY FILTER
// =========================================================

function resetCategoryFilter() {

    const filterBar =
        document.getElementById(
            "categoryFilterBar"
        );


    const activeCategory =
        document.getElementById(
            "activeCategory"
        );


    if (
        !filterBar ||
        !activeCategory
    ) {

        return;

    }


    activeCategory.textContent =
        "";


    filterBar.style.display =
        "none";
}


// =========================================================
// CLEAR CATEGORY BUTTON
// =========================================================

const clearCategoryButton =
    document.getElementById(
        "clearCategoryButton"
    );


if (clearCategoryButton) {

    clearCategoryButton.addEventListener(
        "click",
        async function () {

            resetAdvancedFilterControls(
                true
            );


            currentSearchResults =
                null;


            await loadPlaces();


            const exploreSection =
                document.getElementById(
                    "explore"
                );


            if (exploreSection) {

                exploreSection.scrollIntoView({
                    behavior: "smooth"
                });

            }

        }
    );

}


// =========================================================
// UPDATE RESULTS HEADING
// =========================================================

function updateResultsHeading(
    title,
    description
) {

    const resultsTitle =
        document.getElementById(
            "resultsTitle"
        );


    const resultsDescription =
        document.getElementById(
            "resultsDescription"
        );


    if (resultsTitle) {

        resultsTitle.textContent =
            title;

    }


    if (resultsDescription) {

        resultsDescription.textContent =
            description;

    }

}


// =========================================================
// SEARCH BUTTON
// =========================================================

const searchButton =
    document.getElementById(
        "searchButton"
    );


if (searchButton) {

    searchButton.addEventListener(
        "click",
        searchPlaces
    );

}


// =========================================================
// ENTER KEY SEARCH
// =========================================================

const searchInput =
    document.getElementById(
        "searchInput"
    );


if (searchInput) {

    searchInput.addEventListener(
        "keydown",
        function (event) {

            if (
                event.key === "Enter"
            ) {

                searchPlaces();

            }

        }
    );

}


// =========================================================
// VOICE SEARCH (SPEECH-TO-TEXT)
// =========================================================

let voiceRecognition = null;
let isVoiceListening = false;
let isSearchSpeaking = false;
let searchUtterance = null;

// =========================================================
// VOICE FEEDBACK SOUNDS (WEB AUDIO API)
// =========================================================

function playVoiceTone(toneType = "start") {
    try {
        const AudioCtx = window.AudioContext || window.webkitAudioContext;
        if (!AudioCtx) return;
        const ctx = new AudioCtx();
        const osc = ctx.createOscillator();
        const gain = ctx.createGain();
        osc.connect(gain);
        gain.connect(ctx.destination);

        const now = ctx.currentTime;
        if (toneType === "start") {
            osc.frequency.setValueAtTime(440, now);
            osc.frequency.exponentialRampToValueAtTime(880, now + 0.12);
            gain.gain.setValueAtTime(0.12, now);
            gain.gain.exponentialRampToValueAtTime(0.001, now + 0.18);
            osc.start(now);
            osc.stop(now + 0.18);
        } else if (toneType === "success") {
            osc.frequency.setValueAtTime(660, now);
            osc.frequency.exponentialRampToValueAtTime(1100, now + 0.14);
            gain.gain.setValueAtTime(0.12, now);
            gain.gain.exponentialRampToValueAtTime(0.001, now + 0.22);
            osc.start(now);
            osc.stop(now + 0.22);
        } else if (toneType === "stop") {
            osc.frequency.setValueAtTime(440, now);
            osc.frequency.exponentialRampToValueAtTime(300, now + 0.12);
            gain.gain.setValueAtTime(0.1, now);
            gain.gain.exponentialRampToValueAtTime(0.001, now + 0.16);
            osc.start(now);
            osc.stop(now + 0.16);
        }
    } catch (_) {
        // Audio tone fallback
    }
}

function showVoiceStatus(message, type = "normal", duration = 4000) {
    const statusEl = document.getElementById("voiceSearchStatus");
    if (!statusEl) return;

    statusEl.textContent = message;
    statusEl.className = `voice-search-status ${type}`.trim();

    if (type !== "active") {
        setTimeout(() => {
            if (statusEl.textContent === message) {
                statusEl.textContent = "";
                statusEl.className = "voice-search-status";
            }
        }, duration);
    }
}

// =========================================================
// FEATURE: VOICE SEARCH (MICROPHONE)
// =========================================================

function initVoiceSearch() {
    const voiceBtn = document.getElementById("voiceSearchButton");
    const searchInputField = document.getElementById("searchInput");

    if (!voiceBtn || !searchInputField) return;

    const SpeechRecognition =
        window.SpeechRecognition ||
        window.webkitSpeechRecognition ||
        null;

    if (!SpeechRecognition) {
        voiceBtn.title = "Voice search (Microphone not supported in this browser)";
        voiceBtn.addEventListener("click", function () {
            if (window.location.protocol === "file:") {
                showVoiceStatus(
                    "⚠️ Browsers block microphone on file:// URLs. Please open via http://localhost:3000 to use voice search.",
                    "error",
                    6000
                );
            } else {
                showVoiceStatus(
                    "Voice search is supported in Google Chrome & Microsoft Edge. You can also click the 🔊 Speaker button to listen!",
                    "error",
                    6000
                );
            }
        });
        return;
    }

    try {
        voiceRecognition = new SpeechRecognition();
        voiceRecognition.lang = "en-IN";
        voiceRecognition.interimResults = false;
        voiceRecognition.maxAlternatives = 1;
        voiceRecognition.continuous = false;

        voiceRecognition.onstart = function () {
            isVoiceListening = true;
            voiceBtn.classList.add("listening");
            voiceBtn.setAttribute("aria-label", "Stop voice search");
            voiceBtn.title = "Listening… Click to stop";
            playVoiceTone("start");
            showVoiceStatus("🎙️ Listening… Speak clearly (e.g. 'Vellore Fort')", "active");
        };

        voiceRecognition.onresult = function (event) {
            isVoiceListening = false;
            voiceBtn.classList.remove("listening");
            voiceBtn.setAttribute("aria-label", "Start voice search");
            voiceBtn.title = "Search by voice (Microphone)";
            playVoiceTone("success");

            if (
                event.results &&
                event.results[0] &&
                event.results[0][0]
            ) {
                const transcript = event.results[0][0].transcript.trim();
                searchInputField.value = transcript;
                showVoiceStatus(`Searching for: "${transcript}"`, "success");

                searchPlaces();

                const exploreSection = document.getElementById("explore");
                if (exploreSection) {
                    exploreSection.scrollIntoView({ behavior: "smooth" });
                }
            }
        };

        voiceRecognition.onerror = function (event) {
            isVoiceListening = false;
            voiceBtn.classList.remove("listening");
            voiceBtn.setAttribute("aria-label", "Start voice search");
            voiceBtn.title = "Search by voice (Microphone)";

            if (
                event.error === "not-allowed" ||
                event.error === "permission-denied"
            ) {
                showVoiceStatus(
                    "Microphone access blocked. Click the lock/camera icon in your address bar and allow microphone permissions.",
                    "error",
                    6000
                );
            } else if (event.error === "no-speech") {
                showVoiceStatus(
                    "No speech detected. Please click the mic and speak clearly.",
                    "error"
                );
            } else if (event.error === "network") {
                showVoiceStatus(
                    "Network error during voice recognition. Please check internet connection or type.",
                    "error"
                );
            } else {
                showVoiceStatus(
                    `Voice search notice: ${event.error}. You can also type to search.`,
                    "error"
                );
            }
        };

        voiceRecognition.onend = function () {
            isVoiceListening = false;
            voiceBtn.classList.remove("listening");
            voiceBtn.setAttribute("aria-label", "Start voice search");
            voiceBtn.title = "Search by voice (Microphone)";
        };

        voiceBtn.addEventListener("click", function () {
            if (isSearchSpeaking) {
                stopSearchSpeaker();
            }

            if (isVoiceListening) {
                try {
                    voiceRecognition.stop();
                } catch (_) {}
                playVoiceTone("stop");
                showVoiceStatus("Voice search stopped.", "normal");
            } else {
                try {
                    voiceBtn.classList.add("listening");
                    showVoiceStatus("Starting microphone… Please speak when ready", "active");
                    voiceRecognition.start();
                } catch (err) {
                    voiceBtn.classList.remove("listening");
                    console.warn("Could not start voice recognition:", err);
                    if (window.location.protocol === "file:") {
                        showVoiceStatus(
                            "⚠️ Microphone access is blocked on file:// URLs. Please run via http://localhost:3000",
                            "error",
                            6000
                        );
                    } else {
                        showVoiceStatus(
                            "Unable to start microphone. Please check browser permissions.",
                            "error"
                        );
                    }
                }
            }
        });
    } catch (err) {
        console.warn("Error initializing voice search:", err);
    }
}

// =========================================================
// FEATURE: SPEAKER (TEXT-TO-SPEECH FOR SEARCH RESULTS)
// =========================================================

function initSearchSpeaker() {
    const speakerBtn = document.getElementById("searchSpeakerButton");
    const searchInputField = document.getElementById("searchInput");

    if (!speakerBtn) return;

    if (!("speechSynthesis" in window)) {
        speakerBtn.title = "Text-to-speech speaker not supported in this browser";
        speakerBtn.addEventListener("click", function () {
            showVoiceStatus("Speech audio is not supported in this browser.", "error");
        });
        return;
    }

    speakerBtn.addEventListener("click", function () {
        if (isVoiceListening && voiceRecognition) {
            try { voiceRecognition.stop(); } catch (_) {}
        }

        if (isSearchSpeaking) {
            stopSearchSpeaker();
            showVoiceStatus("Speaker stopped.", "normal");
            return;
        }

        const query = searchInputField ? searchInputField.value.trim() : "";
        const places = currentSearchResults || allPlacesCache || [];

        let narrationText = "";
        if (query) {
            if (places.length === 0) {
                narrationText = `No places found matching "${query}". Try searching for temples, forts, waterfalls, hills, or parks in Vellore.`;
            } else if (places.length === 1) {
                const p = places[0];
                narrationText = `Found 1 place matching "${query}": ${p.placeName}, located in ${p.locality || "Vellore"}. ${p.description || ""}`;
            } else {
                const names = places.slice(0, 5).map(p => p.placeName).join(", ");
                narrationText = `Found ${places.length} places matching "${query}". Top places include: ${names}. Click any place to explore detailed photos, visitor info, and voice narration.`;
            }
        } else {
            if (places.length > 0) {
                const samplePlaces = places.slice(0, 5).map(p => p.placeName).join(", ");
                narrationText = `Welcome to Vellore Discover! Currently showcasing ${places.length} destinations across Vellore, including ${samplePlaces}. You can speak your search using the microphone button or type in the search box.`;
            } else {
                narrationText = "Welcome to Vellore Discover. Explore destinations across Vellore, Tamil Nadu.";
            }
        }

        startSearchSpeaker(narrationText);
    });
}

function startSearchSpeaker(text) {
    stopSearchSpeaker();

    if ("speechSynthesis" in window && window.speechSynthesis.paused) {
        window.speechSynthesis.resume();
    }

    const speakerBtn = document.getElementById("searchSpeakerButton");
    searchUtterance = new SpeechSynthesisUtterance(text);
    searchUtterance.rate = 1.0;

    const voices = window.speechSynthesis.getVoices();
    const inVoice = voices.find(v => v.lang === "en-IN" || v.lang === "en_IN" || (v.lang.startsWith("en") && v.name.toLowerCase().includes("india")));
    const enVoice = inVoice || voices.find(v => v.lang.startsWith("en"));
    if (enVoice) searchUtterance.voice = enVoice;

    searchUtterance.onstart = function () {
        isSearchSpeaking = true;
        if (speakerBtn) {
            speakerBtn.classList.add("speaking");
            speakerBtn.title = "Speaking results… Click to stop";
            speakerBtn.setAttribute("aria-label", "Stop speaker");
        }
        showVoiceStatus("🔊 Reading search results aloud… (Click speaker to stop)", "active");
    };

    searchUtterance.onend = function () {
        stopSearchSpeaker();
        showVoiceStatus("Finished reading results.", "success");
    };

    searchUtterance.onerror = function (e) {
        if (e.error !== "canceled" && e.error !== "interrupted") {
            console.warn("Search speaker error:", e.error);
        }
        stopSearchSpeaker();
    };

    window.speechSynthesis.speak(searchUtterance);
}

function stopSearchSpeaker() {
    isSearchSpeaking = false;
    if ("speechSynthesis" in window) {
        window.speechSynthesis.cancel();
    }
    const speakerBtn = document.getElementById("searchSpeakerButton");
    if (speakerBtn) {
        speakerBtn.classList.remove("speaking");
        speakerBtn.title = "Read search results aloud (Speaker)";
        speakerBtn.setAttribute("aria-label", "Read search results aloud");
    }
}

initVoiceSearch();
initSearchSpeaker();


// =========================================================
// HELPER — SHORTEN TEXT
// =========================================================

function shortenText(
    text,
    maxLength
) {

    text =
        String(
            text || ""
        );


    if (
        text.length <= maxLength
    ) {

        return text;

    }


    return (
        text.substring(
            0,
            maxLength
        ) +
        "..."
    );
}


// =========================================================
// HELPER — HTML ESCAPE
// =========================================================

function escapeHTML(
    value
) {

    return String(
        value
    )

        .replace(
            /&/g,
            "&amp;"
        )

        .replace(
            /</g,
            "&lt;"
        )

        .replace(
            />/g,
            "&gt;"
        )

        .replace(
            /"/g,
            "&quot;"
        )

        .replace(
            /'/g,
            "&#039;"
        );
}


// =========================================================
// START APPLICATION
// =========================================================

loadPlaces();