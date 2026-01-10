# TESTING.md – Media Playback Time Converter

## 1. Test Overview

### Project
Media Playback Time Converter – single-page web application for calculating how long a video or podcast will take to watch/listen to at different playback speeds.

### Test Objective
To verify that the application:
- Correctly calculates adjusted playback duration
- Correctly normalises time input values
- Handles invalid input safely
- Provides clear and accessible user feedback
- Behaves consistently across edge and boundary conditions

Testing was conducted in line with **ISTQB Foundation Level principles**, with a focus on functional, boundary, and negative testing.

---

## 2. Test Scope

### In Scope
- Manual functional testing of:
  - Time calculation logic
  - Input normalisation behaviour
  - Playback speed handling
  - Error handling and validation
  - Accessibility-related behaviour
  - Copy-to-clipboard feature
- Boundary Value Analysis (BVA)
- Negative testing
- Exploratory testing

### Out of Scope
- Automated testing
- Cross-browser testing
- Performance and load testing
- Security testing

---

## 3. System Behaviour Under Test

The application accepts any non-negative integer values for hours, minutes, and seconds. Input values are not constrained to conventional clock limits; instead, all time input is internally normalised by converting it into total seconds. Calculations are performed exclusively using total seconds and the selected playback speed, after which results are converted back into a canonical hours–minutes–seconds format (as well as a digital format) for display. Negative values, missing required input, and zero-duration input are rejected with accessible inline error messages.

Example:
- Input: `0h 93m 0s`
- Normalised as: `1h 33m 0s`

This is an intentional design choice to preserve user input while normalising calculated values.
It also allows for meaningful **boundary testing at rollover points** (e.g. 59 → 60).

---

## 4. Test Approach (ISTQB-Aligned)

The following ISTQB techniques and principles were applied:

- **Equivalence Partitioning**
  - Valid non-negative integer input
  - Invalid negative input
  - Missing required input
- **Boundary Value Analysis**
  - Rollover points (e.g. 59 → 60)
  - Smallest valid non-zero duration
  - Large duration values
- **Negative Testing**
  - Empty input
  - Missing playback speed
  - Negative values
- **Error Guessing**
  - Fractional speed values
  - Very large time values
- **Exploratory Testing**
  - Manual UI interaction to identify unexpected behaviour

Testing focused on **risk-prone logic**, particularly time conversion and arithmetic operations.

---

## 5. Test Environment

- Browser: Firefox 146.x (Desktop, Gecko-based)
- OS: Windows 11 (Desktop environment)
- Input method: Keyboard and mouse
- Accessibility checks performed using:
  - Keyboard-only navigation
  - Screen reader announcements

---

## 6. Test Cases

### Functional Test Cases

| Test ID | Description                                      | Precondition / Input                           | Expected Result               | Status |
|---------|--------------------------------------------------|------------------------------------------------|-------------------------------|--------|
| TC-01   | Valid input at >1.0x speed                       | 1h 30m @ 1.5x                                  | New time correctly reduced    | Pass   |
| TC-02   | Valid input at <1.0x speed                       | 10m @ 0.5x                                     | New time correctly increased  | Pass   |
| TC-03   | 1.00x speed selected                             | 45m @ 1.0x                                     | New time equals original      | Pass   |
| TC-04   | Copy results                                     | Valid calculation                              | Results copied to clipboard   | Pass   |
| TC-05   | Reset form                                       | After calculation                              | Inputs cleared, results reset | Pass   |
| TC-06   | Copy results fail; clipboard blocked/unavailable | URL includes `?failClipboard` + Valid calculation | Copy button text changes to "Copy failed..." + Error message is announced via screen-reader live region (sr-only); app does not crash | Pass   |

---

### Boundary Value Analysis (Normalisation-Based)

| Test ID | Description              | Input    | Expected Result        | Status |
|---------|--------------------------|----------|------------------------|--------|
| TC-07   | Minimum valid duration   | 0h 0m 1s | Accepted               | Pass   |
| TC-08   | Seconds boundary (below) | 59s      | No rollover            | Pass   |
| TC-09   | Seconds boundary (at)    | 60s      | Normalised to 1m 0s    | Pass   |
| TC-10   | Seconds boundary (above) | 61s      | Normalised to 1m 1s    | Pass   |
| TC-11   | Minutes boundary (below) | 59m      | No rollover            | Pass   |
| TC-12   | Minutes boundary (at)    | 60m      | Normalised to 1h 0m    | Pass   |
| TC-13   | Minutes boundary (above) | 61m      | Normalised to 1h 1m    | Pass   |
| TC-14   | Hour boundary            | 3599s    | Normalised to 59m 59s  | Pass   |
| TC-15   | Hour rollover            | 3600s    | Normalised to 1h 0m 0s | Pass   |

---

### Negative Test Cases

| Test ID | Description       | Input         | Expected Result         | Status |
|---------|-------------------|---------------|-------------------------|--------|
| TC-16   | Negative input    | -5 minutes    | Error message displayed | Pass   |
| TC-17   | All zero input    | 0h 0m 0s      | Error message displayed | Pass   |
| TC-18   | Missing speed     | 10m, no speed | Error message displayed | Pass   |
| TC-19   | Non-numeric input | Letters       | Blocked by input type   | Pass   |

---

### New functional tests (Results formatting)

| Test ID | Description                    | Input      | Expected Result                                                        | Status |
|---------|--------------------------------|------------|------------------------------------------------------------------------|--------|
| TC-20   | Results label for speed > 1    | 10m @ 1.5x | Label shows "Time saved"                                               | Pass   |
| TC-21   | Results label for speed < 1    | 10m @ 0.5x | Label shows "Extra time"                                               | Pass   |
| TC-22   | Results label for speed = 1    | 10m @ 1.0x | Label shows "No change"; difference = 0                                | Pass   |
| TC-23   | No change handling (tolerance) | 10m @ 1.0x | Label shows "No change"; difference = 0; digital difference = 00:00:00 | Pass   |

---

### New formatting tests (Digital time)

| Test ID | Description                                    | Input             | Expected Result                                           | Status |
|---------|------------------------------------------------|-------------------|-----------------------------------------------------------|--------|
| TC-24   | Digital time format is HH:MM:SS                | 1h 2m 3s @ 1.0x   | Digital time = 01:02:03                                   | Pass   |
| TC-25   | Digital time difference matches human-readable | 10m @ 2.0x        | Human-readable difference = 5 minutes; digital = 00:05:00 | Pass   |
| TC-26   | Digital time supports large durations          | 100h 0m 0s @ 1.0x | Digital time = 100:00:00                                  | Pass   |

---

## 7. Documented Defects

### DEF-01: Incorrect results for speeds < 1.0x
- **Description:** Selecting playback speeds below 1.0x produced incorrect results.
- **Root Cause:** Arithmetic logic did not correctly account for results longer than the original duration.
- **Fix:** Refactored calculations to use total seconds and absolute differences.
- **Status:** Fixed

---

### DEF-02: Time overflow calculation errors
- **Description:** Inputs over 59 (such as 93 minutes) resulted in incorrect time difference values.
- **Root Cause:** Manual borrow/carry logic between hours, minutes, and seconds.
- **Fix:** Removed overflow logic by normalising all input via total seconds.
- **Status:** Fixed

---

### DEF-03: Inaccessible error handling
- **Description:** Error feedback relied on browser alert dialogs.
- **Impact:** Poor accessibility and disruptive UX.
- **Fix:** Replaced alerts with inline error messaging using `role="alert"` and focus management.
- **Status:** Fixed

---

## 8. Accessibility Testing

Manual accessibility checks included:

- Keyboard-only navigation
- Focus movement on validation errors
- Screen reader announcements for:
  - Error messages
  - Results updates
  - Copy confirmation
- Visual feedback (error states, disabled controls) was verified manually.
- Basic colour contrast was reviewed visually.

### Results
- Errors announced immediately via live regions
- Focus correctly moved to error messages
- Results announced 'politely' without interrupting user flow
- Copy feedback announced via screen-reader-only feedback

---

## 9. Test Exit Criteria

Testing was concluded when:
- All planned test cases passed
- All known defects were fixed and re-tested
- No critical or high-severity defects remained
- Application behaviour matched defined requirements

---

## 10. Testing Limitations & Future Improvements

- Add automated unit tests for:
  - `totalSeconds`
  - `formatTime`
  - `formatFromSeconds`
- Add warnings for extremely large durations
- Perform cross-browser testing
- Validate accessibility using automated tools (e.g. axe)

---

## 11. Conclusion

Manual testing confirmed that the application behaves consistently with its defined system behaviour and handles boundary, edge, and negative cases reliably.

Testing activities focused on **risk-prone logic** (time normalisation and arithmetic), **user-visible behaviour**, and **accessibility outcomes**, rather than implementation details.

This project demonstrates the practical application of **ISTQB Foundation Level testing principles** in a real-world context, including test design, defect identification, root cause analysis, and re-testing.

---

**Test Status:** ✅ Complete  
**Overall Quality Assessment:** ✅ Fit for purpose