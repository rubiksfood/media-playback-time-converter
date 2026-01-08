const inputHours = document.getElementById("input-hours");
const inputMinutes = document.getElementById("input-minutes");
const inputSeconds = document.getElementById("input-seconds");
const inputSpeed = document.getElementById("input-speed");

const results = document.getElementById("results");
const copyButton = document.getElementById("copy-results-btn");
const copyFeedback = document.getElementById("copy-feedback");

const form = document.getElementById("calc-form");
const formError = document.getElementById("form-error");


// ---helper functions---
const totalSeconds = (h, m, s) => (h * 3600) + (m * 60) + s;

const toHMS = (totalSecondsValue) => {
  const totalSecs = Math.max(0, Math.floor(totalSecondsValue));

    const hours = Math.floor(totalSecs / 3600);
    const minutes = Math.floor((totalSecs % 3600) / 60);
    const seconds = totalSecs % 60;

    return { hours, minutes, seconds };
};

const formatTime = (h, m, s) => {
    const timeParts = [];
    if (h) timeParts.push(`${h} hour${h === 1 ? "" : "s"}`);
    if (m) timeParts.push(`${m} minute${m === 1 ? "" : "s"}`);
    if (s || timeParts.length === 0)
        timeParts.push(`${s} second${s === 1 ? "" : "s"}`);

    return timeParts.join(" ");
};

const formatFromSeconds = (totalSeconds) => {
    const { hours, minutes, seconds } = toHMS(totalSeconds);
    return formatTime(hours, minutes, seconds);
};

const formatDigitalFromSeconds = (totalSeconds) => {
    const { hours, minutes, seconds } = toHMS(totalSeconds);
    const pad2 = (num) => String(num).padStart(2, "0");

    return `${pad2(hours)}:${pad2(minutes)}:${pad2(seconds)}`;
};

// Accessiblility error helpers
const showError = (message) => {
  formError.textContent = message;
  formError.hidden = false;
  formError.focus();
};

const clearError = () => {
  formError.textContent = "";
  formError.hidden = true;
};

const resetResultsPlaceholder = () => {
    results.innerHTML = `
        <p class="text-muted">
            Results will appear here after you click <strong>Convert</strong>.
        </p>
    `;
};

// Copy results helper
const FORCE_CLIPBOARD_FAIL =
  new URLSearchParams(window.location.search).has("failClipboard");

const copyResultsToClipboard = async () => {
  const textToCopy = results.innerText.trim();
  if (!textToCopy) return;

  try {
    if (FORCE_CLIPBOARD_FAIL) throw new Error("Forced clipboard failure for testing");

    await navigator.clipboard.writeText(textToCopy);

    copyFeedback.textContent = "Results copied to clipboard.";
    copyButton.textContent = "Copied!";
    copyButton.disabled = true;

    setTimeout(() => {
      copyButton.textContent = "Copy results";
      copyButton.disabled = false;
      copyFeedback.textContent = "";
    }, 2000);

    } catch (err) {
    copyFeedback.textContent = "Unable to copy results.";

    copyButton.textContent = "Copy failed...";
    copyButton.disabled = false;

    setTimeout(() => {
      copyButton.textContent = "Copy results";
      copyFeedback.textContent = "";
    }, 2000);
  }
};

copyButton.addEventListener("click", copyResultsToClipboard);

// ---main---
form.addEventListener("submit", (e) => {
    e.preventDefault();
    clearError();

    const h = Number(inputHours.value) || 0;
    const m = Number(inputMinutes.value) || 0;
    const s = Number(inputSeconds.value) || 0;

    if (h < 0 || m < 0 || s < 0) return showError("Please enter a valid length of time.");
    if (h + m + s === 0) return showError("Please enter a valid length of time.");
    if (!inputSpeed.value) return showError("Please select a speed multiplier.");

    const speed = parseFloat(inputSpeed.value);
    if (Number.isNaN(speed) || speed <= 0) return showError("Please enter a valid speed multiplier.");

    const speedLabel = inputSpeed.options[inputSpeed.selectedIndex].text;

    const originalSeconds = totalSeconds(h, m, s);
    const newSeconds = originalSeconds / speed;
    const differenceInSeconds = Math.abs(originalSeconds - newSeconds);

    const percentTotal = Math.round((newSeconds / originalSeconds) * 100);
    const percentDiff = Math.round(Math.abs(100 - percentTotal));

    const isNoChange = Math.abs(speed - 1) < 1e-9;
    const displayDifferenceInSeconds = isNoChange ? 0 : differenceInSeconds;
    const displayPercentDiff = isNoChange ? 0 : percentDiff;

    const diffLabel = isNoChange
      ? "No change"
      : speed > 1
        ? "Time saved" 
        : "Extra time";

    results.innerHTML = `
      <div>
        <h4>New time taken: ${formatFromSeconds(newSeconds)} (${percentTotal}%)</h4>

        <p class="text-muted results-subline">
          Digital time: <strong>${formatDigitalFromSeconds(newSeconds)}</strong>
        </p>

        <dl class="results-list">
          <dt>${diffLabel}:</dt>
          <dd>
            ${formatFromSeconds(displayDifferenceInSeconds)} (${displayPercentDiff}%)
            <br>
            <span class="text-muted results-subline">
              Digital time: <strong>${formatDigitalFromSeconds(displayDifferenceInSeconds)}</strong>
            </span>
          </dd>

          <dt>Original input:</dt>
          <dd>
            ${formatTime(h, m, s)} at ${speedLabel}
            <br>
            <span class="text-muted results-subline">
              Digital time: <strong>${formatDigitalFromSeconds(originalSeconds)}</strong>
            </span>
          </dd>
        </dl>
      </div>
    `;

    copyButton.disabled = false;
});

// Clear errors and restore placeholder when user clicks 'Reset'
form.addEventListener("reset", () => {
    clearError();
    resetResultsPlaceholder();

    copyButton.disabled = true;
    copyButton.textContent = "Copy results";
    copyFeedback.textContent = "";
});