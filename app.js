
(() => {
  "use strict";

  // TheMealDB API URL
  const API_BASE_URL =
    "https://www.themealdb.com/api/json/v1/1/search.php?s=";

  // Select all required HTML elements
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

  // Store search results and current search information
  let allMeals = [];
  let currentQuery = "";
  let currentLimit = 6;
  let activeController = null;

  // Automatically update the footer year
  if (footerYear) {
    footerYear.textContent = String(new Date().getFullYear());
  }

  // Display alert messages
  function showAlert(message, type = "warning") {
    alertBox.className = `alert alert-${type} rounded-3 shadow-sm mb-4`;
    alertBox.textContent = message;
  }

  // Hide alert messages
  function hideAlert() {
    alertBox.className = "alert d-none rounded-3 shadow-sm mb-4";
    alertBox.textContent = "";
  }

  // Show or hide the loading spinner
  function setLoading(isLoading) {
    loadingSpinner.classList.toggle("d-none", !isLoading);
    searchBtn.disabled = isLoading;

    if (isLoading) {
      searchBtn.innerHTML =
        '<span class="spinner-border spinner-border-sm me-1" role="status"></span> Searching...';
    } else {
      searchBtn.innerHTML = '<i class="bi bi-search me-1"></i> Search';
    }
  }

  // Clear old search results and reset the interface
  function clearPreviousResults() {
    resultsGrid.innerHTML = "";
    resultsGrid.scrollTop = 0;
    statusBanner.classList.add("d-none");
    showAllWrapper.classList.add("d-none");
    initialState.classList.add("d-none");
    hideAlert();
    allMeals = [];
  }

  // Update the search result heading and meal count
  function updateStatusBanner(shownCount, totalCount, query) {
    resultsHeading.textContent = `Search Results for "${query}"`;

    resultsSubtitle.textContent =
      shownCount < totalCount
        ? `Showing top ${shownCount} of ${totalCount} meals discovered. Click SHOW ALL to view the rest.`
        : `Showing all ${totalCount} of ${totalCount} meals discovered.`;

    resultsCountBadge.textContent = `${shownCount} / ${totalCount} Meals`;
    statusBanner.classList.remove("d-none");
  }

  // Validate YouTube URL before creating an external link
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

  // PART 2 will contain meal card creation and rendering.
  // PART 3 will contain API search and event listeners.

})();
