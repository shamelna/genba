# Genba Ikigai — Deployment & Testing Guide

**Deployed site:** https://genba-d778a.web.app  
**Project:** `genba-d778a`  
**Build output:** `dist/`  
**Deploy command used:** `firebase deploy --only hosting`

---

## 1. What changed in this release

| Area | Change |
|------|--------|
| **Case Study Modal** | Added a **“Save & Return to Module”** header button. It persists reflection answers and returns the user to the module screen. |
| **Left Navigation** | Clicking the **current module** in the left panel now routes to `/module/:moduleId` and closes the open case-study modal. |
| **Module Page** | Case-study modal state is now managed by `ModulePage`, so navigation can close it. |
| **Case Study Section** | Loads saved/partial reflections and shows **“Continue Case Study”** + **“In Progress”** status when answers exist. |
| **Assessment App** | Rebuilt and staged at `dist/assessment/` for the `/assessment/**` rewrite. |

---

## 2. Pre-test setup

1. Open a clean browser profile (or clear cache / do a hard refresh).
2. Use the production URL: `https://genba-d778a.web.app`.
3. Sign in with a test user that has at least one module available.
4. Open **DevTools** → **Console** and **Network** tabs to catch runtime or 404 errors.

---

## 3. Smoke tests (must pass)

### 3.1 Home / Dashboard loads

| Step | Expected |
|------|----------|
| Navigate to `/` or `/home` | Dashboard renders; no console errors. |
| Left navigation shows modules | Module list is visible. |

### 3.2 Module main screen

| Step | Expected |
|------|----------|
| Click any module from the left nav or dashboard | URL becomes `/module/:moduleId`. |
| Practice, Case Study, and Summary sections are visible | Three section cards render. |

### 3.3 Case study navigation (main fix)

#### A. Back-to-module button

| Step | Expected |
|------|----------|
| On a module screen, click **“Start Case Study”** or **“Continue Case Study”** | Case-study modal opens. |
| In the modal header, click **“← Save & Return to Module”** | Modal closes, you are back on the module screen. If you typed answers, they should be saved. |
| Type a reflection answer, then click the button | “Saving...” appears briefly, then the modal closes. On reopen, the answer is still present. |

#### B. Left panel click

| Step | Expected |
|------|----------|
| Open a case study so the modal is visible | Modal is open. |
| Click the **same module** in the left navigation panel | Modal closes and you are returned to the module main screen. URL becomes `/module/:moduleId`. |
| Open the case study again | Your previous answers are still present. |

#### C. Partial progress

| Step | Expected |
|------|----------|
| Open a not-yet-completed case study | Button in section says **“Start Case Study”**. |
| Type some reflection answers and click **“Save & Return to Module”** | Return to module. |
| Reopen the same case study | Button now says **“Continue Case Study”** and the section status says **“In Progress”** (teal). |

### 3.4 Complete the case study

| Step | Expected |
|------|----------|
| Continue through all acts to the reflection questions | Reflection panel opens. |
| Answer all questions and click **“Complete & Save”** | Module marks case study as complete; status changes to **“Complete”**; journal entry is created. |

---

## 4. Route / rewrite tests

| URL to test | Expected behavior |
|-------------|-------------------|
| `https://genba-d778a.web.app/home` | Loads React app; `/home` route renders. |
| `https://genba-d778a.web.app/module/leading-self` | Module screen loads. |
| `https://genba-d778a.web.app/case-study/leading-self` | `ModulePage` loads (same handler), modal starts closed. |
| `https://genba-d778a.web.app/course` | Serves `dist/course/index.html`. |
| `https://genba-d778a.web.app/course/about` | Serves `dist/course/About/index.html`. |
| `https://genba-d778a.web.app/course/feedback` | Serves `dist/course/feedback/index.html`. |
| `https://genba-d778a.web.app/course/thankyou` | Serves `dist/course/thankyou/index.html`. |
| `https://genba-d778a.web.app/assessment` | Serves the rebuilt assessment app; no 404. |

---

## 5. Regression checks

Run these to ensure no unrelated features broke:

1. **Practice section**: open, type, save. Status updates.
2. **Summary section**: read through, complete. Status updates.
3. **Next module button**: complete all sections; “Next Module” button appears and works.
4. **Journal**: navigate to `/journal`; case-study reflection appears after completion.
5. **Final Exam**: complete all modules; final-exam route opens.
6. **Assessment app**: visit `/assessment`; complete a test run; PDF/email features work.

---

## 6. Mobile / responsive checks

| Step | Expected |
|------|----------|
| Open case study on a 375px-wide viewport | Modal is usable; “Save & Return” button does not overlap title. |
| Open/close mobile menu | No console errors. |
| Rotate device while case study is open | Layout remains usable. |

---

## 7. Known issues to watch for

- If the left navigation panel is not clickable while the case-study modal is open, the modal `z-index` (`z-[9999]`) is intentionally above the sidebar. Use the **“Save & Return to Module”** button in that case.
- The main build still has pre-existing lint warnings in `ModulePage.jsx` and other files, but they are not part of this release and did not prevent the production build.

---

## 8. Sign-off checklist

| # | Check | Status |
|---|-------|--------|
| 1 | “Save & Return to Module” works and persists answers | ☐ |
| 2 | Left panel current-module click closes the modal and returns to module | ☐ |
| 3 | Partial case-study progress shows “Continue” and “In Progress” | ☐ |
| 4 | Case study can be fully completed and marked complete | ☐ |
| 5 | `/course`, `/course/about`, `/course/feedback`, `/course/thankyou` work | ☐ |
| 6 | `/assessment` loads | ☐ |
| 7 | No new console errors on major routes | ☐ |
| 8 | Mobile layout is acceptable | ☐ |

Mark each **PASS** or **FAIL** with a note. If any item fails, capture the browser URL, console output, and steps to reproduce before the next fix.
