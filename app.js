(() => {
  "use strict";

  const API_BASE_URL = "https://www.themealdb.com/api/json/v1/1/search.php?s=";

  // DOM Elements
  const searchForm = document.getElementById("meal-search-form");
  const searchInput = document.getElementById("search-input");
  const resultLimitInput = document.getElementById("result-limit");
  const searchBtn = document.getElementById("search-btn");
  const quickSearchButtons = document.querySelectorAll(".quick-search-btn");

  const alertBox = document.getElementById("alert-box");
  const statusBanner = document.getElementById("status-banner");
  const resultsHeading = document.getElementById("results-heading");
  const resultsSubtitle = document.getElementById("results-subtitle");
  const resultsCountBadge = document.getElementById("results-count-badge");
  const loadingSpinner = document.getElementById("loading-spinner");
  const initialState = document.getElementById("initial-state");
  const resultsGrid = document.getElementById("results-grid");
  const showAllWrapper = document.getElementById("show-all-wrapper");
  const showAllBtn = document.getElementById("show-all-btn");
  const remainingCountText = document.getElementById("remaining-count-text");
  const footerYear = document.getElementById("footer-year");

  // Application State
  let allMeals = [];
  let currentQuery = "";
  let currentLimit = 6;
  let activeController = null;

  if (footerYear) {
    footerYear.textContent = String(new Date().getFullYear());
  }

  /**
   * Display an alert message in the results section.
   * @param {string} message
   * @param {"warning" | "danger" | "info" | "success"} type
   */
  function showAlert(message, type = "warning") {
    alertBox.className = `alert alert-${type} rounded-3 shadow-sm mb-4`;
    alertBox.textContent = message;
  }

  function hideAlert() {
    alertBox.className = "alert d-none rounded-3 shadow-sm mb-4";
    alertBox.textContent = "";
  }

  function setLoading(isLoading) {
    loadingSpinner.classList.toggle("d-none", !isLoading);
    searchBtn.disabled = isLoading;
    if (isLoading) {
      searchBtn.innerHTML =
        '<span class="spinner-border spinner-border-sm me-1" role="status" aria-hidden="true"></span> Searching...';
    } else {
      searchBtn.innerHTML = '<i class="bi bi-search me-1"></i> Search';
    }
  }

  /**
   * Erase all previous search results and reset UI containers.
   */
  function clearPreviousResults() {
    resultsGrid.innerHTML = "";
    resultsGrid.scrollTop = 0;
    statusBanner.classList.add("d-none");
    showAllWrapper.classList.add("d-none");
    initialState.classList.add("d-none");
    hideAlert();
    allMeals = [];
  }

  /**
   * Update the summary banner above the meal cards.
   * @param {number} shownCount
   * @param {number} totalCount
   * @param {string} query
   */
  function updateStatusBanner(shownCount, totalCount, query) {
    resultsHeading.textContent = `Search Results for "${query}"`;
    resultsSubtitle.textContent =
      shownCount < totalCount
        ? `Showing top ${shownCount} of ${totalCount} meals discovered. Click SHOW ALL to view the rest.`
        : `Showing all ${totalCount} of ${totalCount} meals discovered.`;
    resultsCountBadge.textContent = `${shownCount} / ${totalCount} Meals`;
    statusBanner.classList.remove("d-none");
  }

  /**
   * Validate YouTube URL before rendering an external link.
   * @param {string | null | undefined} url
   * @returns {string | null}
   */
  function getSafeHttpUrl(url) {
    if (!url || typeof url !== "string") return null;
    try {
      const parsed = new URL(url.trim());
      if (parsed.protocol === "https:" || parsed.protocol === "http:") {
        return parsed.toString();
      }
      return null;
    } catch {
      return null;
    }
  }

  /**
   * Build a Bootstrap card column element for a single meal.
   * Displays Meal ID, Meal Name, Meal Image, Meal Title, and Cooking Instructions.
   * @param {Record<string, string | null>} meal
   * @returns {HTMLDivElement}
   */
  function createMealCard(meal) {
    const col = document.createElement("div");
    col.className = "col";

    const mealId = meal.idMeal || "N/A";
    const mealName = meal.strMeal || "Untitled Meal";
    const mealImage = meal.strMealThumb || "";
    const mealCategory = meal.strCategory || "Uncategorized";
    const mealArea = meal.strArea || "International";
    const mealTitle = `${mealName} — ${mealArea} ${mealCategory}`;
    const instructions =
      (meal.strInstructions && meal.strInstructions.trim()) ||
      "No cooking instructions provided for this meal.";
    const youtubeUrl = getSafeHttpUrl(meal.strYoutube);

    const card = document.createElement("article");
    card.className = "card h-100 meal-card shadow-sm";

    // Image Wrapper
    const thumbWrapper = document.createElement("div");
    thumbWrapper.className = "meal-thumb-wrapper";

    const img = document.createElement("img");
    img.src = mealImage;
    img.alt = mealName;
    img.className = "meal-thumb";
    img.loading = "lazy";

    const idBadge = document.createElement("span");
    idBadge.className = "meal-id-badge";
    idBadge.textContent = `Meal ID: #${mealId}`;

    thumbWrapper.appendChild(img);
    thumbWrapper.appendChild(idBadge);

    // Card Body
    const cardBody = document.createElement("div");
    cardBody.className = "card-body d-flex flex-column gap-3 p-4";

    // Title & Badges
    const titleGroup = document.createElement("div");

    const badgesRow = document.createElement("div");
    badgesRow.className = "d-flex flex-wrap gap-2 mb-2";

    const categoryBadge = document.createElement("span");
    categoryBadge.className = "badge rounded-pill text-bg-warning-subtle text-warning-emphasis";
    categoryBadge.textContent = mealCategory;

    const areaBadge = document.createElement("span");
    areaBadge.className = "badge rounded-pill text-bg-secondary-subtle text-secondary-emphasis";
    areaBadge.textContent = mealArea;

    badgesRow.appendChild(categoryBadge);
    badgesRow.appendChild(areaBadge);

    const heading = document.createElement("h3");
    heading.className = "meal-title fw-bold mb-0";
    heading.textContent = mealName;

    titleGroup.appendChild(badgesRow);
    titleGroup.appendChild(heading);

    // Explicit Metadata Block (Meal ID, Meal Name, Meal Title)
    const metaList = document.createElement("div");
    metaList.className = "meal-meta-list d-flex flex-column gap-1";

    const metaItems = [
      { label: "Meal ID", value: mealId },
      { label: "Meal Name", value: mealName },
      { label: "Meal Title", value: mealTitle },
    ];

    metaItems.forEach(({ label, value }) => {
      const row = document.createElement("div");
      row.className = "d-flex gap-2";

      const keySpan = document.createElement("span");
      keySpan.className = "fw-semibold text-dark flex-shrink-0";
      keySpan.textContent = `${label}:`;

      const valSpan = document.createElement("span");
      valSpan.className = "text-secondary text-break";
      valSpan.textContent = value;

      row.appendChild(keySpan);
      row.appendChild(valSpan);
      metaList.appendChild(row);
    });

    // Cooking Instructions
    const instructionsSection = document.createElement("div");
    instructionsSection.className = "mt-auto";

    const instructionsLabel = document.createElement("div");
    instructionsLabel.className = "small fw-bold text-uppercase text-accent mb-1";
    instructionsLabel.innerHTML = '<i class="bi bi-book me-1"></i> Cooking Instructions';

    const instructionsBox = document.createElement("div");
    instructionsBox.className = "meal-instructions-box";
    instructionsBox.textContent = instructions;

    instructionsSection.appendChild(instructionsLabel);
    instructionsSection.appendChild(instructionsBox);

    cardBody.appendChild(titleGroup);
    cardBody.appendChild(metaList);
    cardBody.appendChild(instructionsSection);

    if (youtubeUrl) {
      const footerActions = document.createElement("div");
      footerActions.className = "pt-2 border-top d-flex justify-content-end";

      const ytLink = document.createElement("a");
      ytLink.href = youtubeUrl;
      ytLink.target = "_blank";
      ytLink.rel = "noopener noreferrer";
      ytLink.className = "btn btn-sm btn-outline-danger rounded-pill fw-medium";
      ytLink.innerHTML = '<i class="bi bi-youtube me-1"></i> Watch Tutorial';

      footerActions.appendChild(ytLink);
      cardBody.appendChild(footerActions);
    }

    card.appendChild(thumbWrapper);
    card.appendChild(cardBody);
    col.appendChild(card);

    return col;
  }

  /**
   * Render a slice of meals into the grid.
   * @param {Array<Record<string, string | null>>} meals
   * @param {boolean} append
   */
  function renderMeals(meals, append = false) {
    if (!append) {
      resultsGrid.innerHTML = "";
    }

    const fragment = document.createDocumentFragment();
    meals.forEach((meal) => {
      fragment.appendChild(createMealCard(meal));
    });

    resultsGrid.appendChild(fragment);
  }

  /**
   * Perform MealDB search with current input values.
   */
  async function handleSearch() {
    const typedText = searchInput.value.trim();
    const parsedLimit = Number.parseInt(resultLimitInput.value, 10);

    if (!typedText) {
      clearPreviousResults();
      initialState.classList.remove("d-none");
      showAlert("Please enter a meal name or keyword to search.", "warning");
      searchInput.focus();
      return;
    }

    if (Number.isNaN(parsedLimit) || parsedLimit < 1) {
      showAlert("Please enter a valid number of results (1 or more).", "warning");
      resultLimitInput.focus();
      return;
    }

    // Cancel any previous pending request
    if (activeController) {
      activeController.abort();
    }
    activeController = new AbortController();

    currentQuery = typedText;
    currentLimit = parsedLimit;

    // Requirement 6: erase previous results and ensure new results start from the top
    clearPreviousResults();
    window.scrollTo({ top: 0, behavior: "smooth" });
    setLoading(true);

    try {
      const apiUrl = `${API_BASE_URL}${encodeURIComponent(typedText)}`;
      const response = await fetch(apiUrl, { signal: activeController.signal });

      if (!response.ok) {
        throw new Error(`API returned status ${response.status}`);
      }

      const data = await response.json();
      const meals = Array.isArray(data.meals) ? data.meals : [];

      if (meals.length === 0) {
        showAlert(
          `No meals found matching "${typedText}". Try another keyword like "Chicken", "Arrabiata", or "Pasta".`,
          "info"
        );
        return;
      }

      allMeals = meals;
      const limitedMeals = allMeals.slice(0, currentLimit);

      renderMeals(limitedMeals, false);
      updateStatusBanner(limitedMeals.length, allMeals.length, currentQuery);

      // Requirement 5: show SHOW ALL button if more meals exist beyond user's limit
      if (allMeals.length > currentLimit) {
        const remaining = allMeals.length - currentLimit;
        showAllWrapper.classList.remove("d-none");
        remainingCountText.textContent = `${remaining} more meal${remaining === 1 ? "" : "s"} available from TheMealDB API`;
      } else {
        showAllWrapper.classList.add("d-none");
      }
    } catch (error) {
      if (error.name === "AbortError") {
        return;
      }
      showAlert(
        "Unable to fetch meals from TheMealDB right now. Please check your internet connection and try again.",
        "danger"
      );
    } finally {
      setLoading(false);
    }
  }

  /**
   * Display the rest of the meals when SHOW ALL is clicked.
   */
  function handleShowAll() {
    if (allMeals.length <= currentLimit) {
      showAllWrapper.classList.add("d-none");
      return;
    }

    const remainingMeals = allMeals.slice(currentLimit);
    renderMeals(remainingMeals, true);
    updateStatusBanner(allMeals.length, allMeals.length, currentQuery);
    showAllWrapper.classList.add("d-none");
  }

  // Event Listeners
  searchForm.addEventListener("submit", (event) => {
    event.preventDefault();
    handleSearch();
  });

  showAllBtn.addEventListener("click", handleShowAll);

  quickSearchButtons.forEach((button) => {
    button.addEventListener("click", () => {
      const query = button.getAttribute("data-query") || "";
      searchInput.value = query;
      handleSearch();
    });
  });
})();
