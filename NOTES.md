# Media Playback Time Converter – Development Notes

## Project Overview
Single-page web application that calculates how long a video or podcast will take to watch/listen to at different playback speeds.

The project began as a small real-world utility and was intentionally evolved to explore how **design and refactoring decisions affect testability, reliability, and defect discovery**.

**System Behaviour**  
The application accepts any non-negative integer values for hours, minutes, and seconds. Input values are not constrained to conventional clock limits; instead, all time input is internally normalised by converting it into total seconds. Calculations are performed exclusively using total seconds and the selected playback speed, after which results are converted back into a canonical hours–minutes–seconds format (as well as a digital format) for display. Negative values, missing required input, and zero-duration input are rejected with accessible inline error messages.

---

## Key Technical Decisions

### 1. Time Calculations in Total Seconds
**Initial approach**
- Performed calculations directly on hours/minutes/seconds
- Required manual “borrow/carry” logic for overflow (e.g. >60 seconds)
- Introduced unnecessary complexity and bugs

**Improved approach**
- Convert all input to total seconds
- Perform all calculations in seconds
- Convert back to `h m s` for results display (as well as digital format: `hh:mm:ss`)

**Benefits**
- Simpler logic
- Fewer edge cases
- Easier to test and refactor

This approach also made boundary value analysis and defect reproduction significantly simpler during manual testing.  

---

### 2. Refactoring to Remove Duplication
Repeated formatting logic for time output was extracted into shared helper functions:

- `totalSeconds(h, m, s)`
- `formatFromSeconds(totalSeconds)`
- `formatTime(h, m, s)`

**Why**
- Avoids duplicated logic
- Centralises pluralisation and formatting rules
- Improves maintainability and testability

---

## Bug Fixes & Edge Cases

### Bug: Speed multipliers below 1.0x
- **Issue:** Selecting speeds like 0.5x produced incorrect results
- **Cause:** Incorrect subtraction logic
- **Fix:** Switched to absolute difference between total seconds

---

### Bug: Time overflow errors
- **Issue:** Inputs such as 93 minutes produced invalid “Time saved” values
- **Cause:** Minutes/seconds overflow not handled
- **Fix:** Eliminated overflow logic by using total seconds for all calculations

---

## Accessibility Improvements

Accessibility was treated as a first-class concern, not an afterthought.

### Implemented Features
- Semantic HTML (`main`, `fieldset`, `legend`)
- Skip-to-content link for keyboard users
- Inline error messages using `role="alert"` and `aria-live`
- Focus management for error feedback (`tabindex="-1"`)
- Results announced via live region (`role="status"`)
- Disabled states for non-available actions (e.g. copy button)

**Result**
- App is usable via keyboard
- Screen readers receive meaningful feedback
- Errors are announced without relying on `alert()`

---

## UX Enhancements

### Copy Results Feature
Added a “Copy results” button to improve usability.

**Behaviour**
- Disabled until results exist
- Uses the native Clipboard API
- Provides screen-reader-friendly feedback on success
- Resets correctly when the form is reset

**Why**
- Small but practical real-world feature
- Demonstrates UX thinking beyond core requirements

---

### Digital Time Display
Added a digital (HH:MM:SS) time display in addition to the human-readable display.

**Why**  
This adds value for:
- Non-native English speakers
- Those who prefer a digital format
- Those using the "copy results" feature

---

## Input Validation & Constraints
- Prevents negative values
- Requires at least one non-zero time field
- Playback speed must be selected
- Minutes and seconds accept any non-negative integer values and are normalised internally
- Inline error messages replace blocking alerts

---

## Testing Approach

### Manual Testing
Manual functional testing was performed, including:

- Boundary values (0, 59, large durations)
- Invalid input (empty, negative, missing speed)
- Fractional speeds (<1.0x and >1.0x)
- Reset and copy-to-clipboard behaviour

Testing findings directly informed refactoring and bug fixes.

📄 Full testing details are documented in [`TESTING.md`](./TESTING.md)

---

## Future Improvements
- Add unit tests for pure functions (`totalSeconds`, `formatTime`, etc.)
- Add warnings for extremely large durations
- Extract logic into a separate module
- Improve visual contrast for accessibility
- Add localisation support for different languages

---

## Key Learnings
- Simplifying logic early prevents bugs later
- Accessibility can be added without significant complexity
- Small UX improvements can greatly improve perceived quality
- Writing clean helper functions makes testing and refactoring easier
