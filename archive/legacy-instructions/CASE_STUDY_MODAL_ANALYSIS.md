# Case Study Modal - File Analysis

## Files Involved in Case Study Modal Functionality

### 1. Main Component Files

#### **src/pages/ModulePage.jsx**
- **Purpose**: Main module page containing all three sections (Practice, Case Study, Summary)
- **Key Components**:
  - `CaseStudySection` - Renders case study card and manages modal state
  - `CaseStudyModal` - Full modal component with scene navigation and reflection questions
  - `SectionStatus` - Status badge component

#### **src/data/caseStudies.js**
- **Purpose**: Contains case study content for all modules
- **Structure**: 
  - `caseStudies` object with module IDs as keys
  - Each module contains: title, subtitle, scenes array, reflectionQuestions array
  - Introduction module: "The Diagnosis" with Sarah & Kenji story

#### **src/services/firestoreService.js**
- **Purpose**: Database operations for case study reflections
- **Key Functions**:
  - `saveCaseStudyReflection` - Saves reflection answers to Firestore
  - `getCaseStudyReflection` - Retrieves saved reflections
  - `markSectionCompleted` - Marks case study section as complete

### 2. Modal Flow Architecture

#### **CaseStudySection Component** (Lines 214-270)
```javascript
function CaseStudySection({ study, moduleId, progress, onComplete, onRetake }) {
  const [showModal, setShowModal] = useState(false);
  const isCompleted = progress?.caseStudyCompleted;
  
  // Renders case study card with "Start Case Study" button
  // When clicked, sets showModal(true)
  // Conditionally renders CaseStudyModal component
}
```

#### **CaseStudyModal Component** (Lines 273-435)
```javascript
function CaseStudyModal({ study, moduleId, onClose, onComplete, isCompleted }) {
  const { currentUser } = useAuth();
  const [currentScene, setCurrentScene] = useState(0);
  const [answers, setAnswers] = useState({});
  const [savedReflection, setSavedReflection] = useState(null);
  const [showReflection, setShowReflection] = useState(false);
  const [completed, setCompleted] = useState(isCompleted);
  
  const scenes = study?.scenes || [];
  const questions = study?.reflectionQuestions || [];
  
  // Renders full-screen modal with:
  // - Scene navigation (Previous/Next buttons)
  // - Scene content display
  // - Reflection questions interface
  // - Save functionality
}
```

### 3. Data Flow

#### **Case Study Data Loading**
1. `ModulePage` loads case study data from `caseStudies.js`
2. `CaseStudySection` receives `study` prop with module data
3. `CaseStudyModal` renders scenes from `study.scenes` array
4. User navigates through scenes using `currentScene` state
5. Reflection questions from `study.reflectionQuestions` are displayed after final scene

#### **State Management**
- `showModal` (CaseStudySection): Controls modal visibility
- `currentScene` (CaseStudyModal): Current scene index
- `answers` (CaseStudyModal): User's reflection answers
- `showReflection` (CaseStudyModal): Shows reflection questions screen
- `completed` (CaseStudyModal): Track completion status

### 4. Key Interactions

#### **Modal Opening**
- Trigger: "Start Case Study" button click
- State: `setShowModal(true)`
- Condition: `{showModal && study && <CaseStudyModal />}`

#### **Scene Navigation**
- Previous button: `setCurrentScene(Math.max(0, currentScene - 1))`
- Next button: `setCurrentScene(currentScene + 1)`
- Progress bar: Visual indicator of completion percentage

#### **Reflection Flow**
- Trigger: After final scene, "Answer Questions" button
- State: `setShowReflection(true)`
- Save: `saveCaseStudyReflection()` with answers array
- Complete: Calls `onComplete()` and `setCompleted(true)`

### 5. Dependencies

#### **External Dependencies**
- React hooks: `useState`, `useEffect`, `useAuth`
- Firestore: Database operations via `firestoreService.js`
- Routing: `useParams` for moduleId
- Navigation: `useNavigate` for routing

### 6. Styling & UI Components

#### **Modal Structure**
- Full-screen overlay: `fixed inset-0 z-50 bg-gi-deep/95`
- Header: Module title and scene counter
- Progress bar: Visual completion indicator
- Navigation: Previous/Next buttons with dots indicator
- Reflection interface: Textareas for each question

#### **CSS Classes Used**
- `gi-card`: Main card container
- `gi-slate`: Secondary button/background color
- `gi-gold`: Primary action color
- `gi-deep`: Dark background
- `gi-white`: Primary text color

### 7. Error Handling & Edge Cases

#### **Current Issues**
- Modal not showing for introduction module
- Debug logging added to identify root cause
- JSX syntax errors recently fixed with React Fragment wrapper

#### **Potential Failure Points**
1. **Study data not loading**: Case study data might not be properly passed
2. **Modal state not updating**: `showModal` state might not be triggering render
3. **Scene data missing**: `study.scenes` array might be empty
4. **User authentication**: Current user might not be available
5. **CSS conflicts**: Modal z-index or positioning issues

### 8. Testing Checklist

#### **To Verify Case Study Modal**
- [ ] Check browser console for JavaScript errors
- [ ] Verify case study data is loaded for introduction module
- [ ] Confirm modal button click updates `showModal` state
- [ ] Test scene navigation (Previous/Next buttons)
- [ ] Verify reflection questions display
- [ ] Test save functionality
- [ ] Check Firestore integration

### 9. Recent Changes

#### **JSX Syntax Fix Applied**
- Wrapped `CaseStudySection` return in React Fragment (`<>...</>`)
- Fixed multiple sibling elements issue
- Added debug logging for troubleshooting

#### **Debug Logging Added**
```javascript
console.log('ModulePage render - moduleId:', moduleId, 'currentUser:', !!currentUser);
console.log('CaseStudySection render:', { study, moduleId, hasStudy: !!study, scenesLength: study?.scenes?.length || 0 });
console.log('handleSectionComplete called:', { section, moduleId });
```

This analysis covers all files and components involved in the case study modal functionality, providing a comprehensive overview of the architecture, data flow, and potential issues.
