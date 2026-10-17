# CSS Geometric Icon System for Genba Ikigai

## Theme-Aligned CSS Icons

### App Color Palette
- **Primary Gold**: `#F59E0B` (gi-gold)
- **Deep Navy**: `#1E293B` (gi-deep) 
- **Slate Gray**: `#475569` (gi-slate)
- **Mist Gray**: `#94A3B8` (gi-mist)
- **Horizon**: `#64748B` (gi-horizon)
- **White**: `#FFFFFF` (gi-white)

### Icon Categories & CSS Implementations

#### 1. Navigation Icons

```css
/* Home Icon - Diamond shape */
.icon-home {
  width: 24px;
  height: 24px;
  background: linear-gradient(135deg, #F59E0B 0%, #FCD34D 100%);
  transform: rotate(45deg);
  position: relative;
  margin: 8px;
}

.icon-home::before {
  content: '';
  position: absolute;
  width: 8px;
  height: 8px;
  background: #1E293B;
  top: 50%;
  left: 50%;
  transform: translate(-50%, -50%);
  border-radius: 2px;
}

/* Arrow Right - Triangle */
.icon-arrow-right {
  width: 0;
  height: 0;
  border-left: 12px solid #F59E0B;
  border-top: 8px solid transparent;
  border-bottom: 8px solid transparent;
  margin-left: 4px;
}

/* Arrow Left - Triangle */
.icon-arrow-left {
  width: 0;
  height: 0;
  border-right: 12px solid #F59E0B;
  border-top: 8px solid transparent;
  border-bottom: 8px solid transparent;
  margin-right: 4px;
}

/* Menu - Three horizontal bars */
.icon-menu {
  width: 24px;
  height: 18px;
  display: flex;
  flex-direction: column;
  justify-content: space-between;
}

.icon-menu span {
  width: 100%;
  height: 3px;
  background: #F59E0B;
  border-radius: 2px;
}
```

#### 2. Action Icons

```css
/* Checkmark - Rotated square */
.icon-check {
  width: 20px;
  height: 20px;
  position: relative;
}

.icon-check::after {
  content: '';
  position: absolute;
  width: 8px;
  height: 16px;
  background: #F59E0B;
  transform: rotate(45deg);
  top: -2px;
  left: 6px;
  clip-path: polygon(0 100%, 0 40%, 60% 40%, 60% 0, 100% 0, 100% 100%);
}

/* Close - X shape */
.icon-close {
  width: 24px;
  height: 24px;
  position: relative;
}

.icon-close::before,
.icon-close::after {
  content: '';
  position: absolute;
  width: 20px;
  height: 3px;
  background: #94A3B8;
  top: 50%;
  left: 50%;
  transform: translate(-50%, -50%) rotate(45deg);
}

.icon-close::after {
  transform: translate(-50%, -50%) rotate(-45deg);
}

/* Edit - Pencil shape */
.icon-edit {
  width: 20px;
  height: 20px;
  background: linear-gradient(135deg, #F59E0B 0%, #FCD34D 100%);
  transform: rotate(45deg);
  position: relative;
  border-radius: 2px;
}

.icon-edit::before {
  content: '';
  position: absolute;
  width: 6px;
  height: 6px;
  background: #1E293B;
  top: -3px;
  left: 50%;
  transform: translateX(-50%);
  border-radius: 1px;
}

/* Plus - Cross shape */
.icon-plus {
  width: 24px;
  height: 24px;
  position: relative;
}

.icon-plus::before,
.icon-plus::after {
  content: '';
  position: absolute;
  background: #F59E0B;
  top: 50%;
  left: 50%;
  transform: translate(-50%, -50%);
}

.icon-plus::before {
  width: 20px;
  height: 4px;
}

.icon-plus::after {
  width: 4px;
  height: 20px;
}
```

#### 3. Status Icons

```css
/* Complete - Circle with check */
.icon-complete {
  width: 24px;
  height: 24px;
  border: 3px solid #10B981;
  border-radius: 50%;
  position: relative;
  background: rgba(16, 185, 129, 0.1);
}

.icon-complete::after {
  content: '';
  position: absolute;
  width: 8px;
  height: 14px;
  background: #10B981;
  transform: rotate(45deg);
  top: 2px;
  left: 7px;
  clip-path: polygon(0 100%, 0 40%, 40% 40%, 40% 0, 100% 0, 100% 100%);
}

/* In Progress - Half circle */
.icon-progress {
  width: 24px;
  height: 24px;
  border: 3px solid #F59E0B;
  border-radius: 50%;
  position: relative;
  background: conic-gradient(#F59E0B 0deg 180deg, transparent 180deg);
}

.icon-progress::before {
  content: '';
  position: absolute;
  width: 16px;
  height: 16px;
  background: #1E293B;
  top: 50%;
  left: 50%;
  transform: translate(-50%, -50%);
  border-radius: 50%;
}

/* Lock - Rectangle with circle */
.icon-lock {
  width: 24px;
  height: 20px;
  position: relative;
}

.icon-lock::before {
  content: '';
  position: absolute;
  width: 16px;
  height: 12px;
  background: #475569;
  bottom: 0;
  left: 50%;
  transform: translateX(-50%);
  border-radius: 2px;
}

.icon-lock::after {
  content: '';
  position: absolute;
  width: 12px;
  height: 8px;
  border: 2px solid #475569;
  border-bottom: none;
  top: 0;
  left: 50%;
  transform: translateX(-50%);
  border-radius: 6px 6px 0 0;
}
```

#### 4. Content Icons

```css
/* Book - Rectangle with triangle */
.icon-book {
  width: 20px;
  height: 24px;
  background: linear-gradient(135deg, #F59E0B 0%, #FCD34D 100%);
  position: relative;
  border-radius: 2px;
}

.icon-book::before {
  content: '';
  position: absolute;
  width: 0;
  height: 0;
  border-left: 8px solid #1E293B;
  border-top: 6px solid transparent;
  border-bottom: 6px solid transparent;
  top: 50%;
  left: 50%;
  transform: translate(-50%, -50%);
}

/* Journal - Lines */
.icon-journal {
  width: 20px;
  height: 24px;
  background: #475569;
  position: relative;
  border-radius: 2px;
}

.icon-journal::before,
.icon-journal::after {
  content: '';
  position: absolute;
  width: 12px;
  height: 2px;
  background: #F59E0B;
  left: 4px;
}

.icon-journal::before {
  top: 6px;
}

.icon-journal::after {
  top: 12px;
}

/* Question - Circle with dot */
.icon-question {
  width: 20px;
  height: 20px;
  border: 2px solid #F59E0B;
  border-radius: 50%;
  position: relative;
}

.icon-question::before {
  content: '';
  position: absolute;
  width: 6px;
  height: 6px;
  background: #F59E0B;
  border-radius: 50%;
  bottom: 4px;
  left: 50%;
  transform: translateX(-50%);
}

.icon-question::after {
  content: '';
  position: absolute;
  width: 8px;
  height: 8px;
  border: 2px solid #F59E0B;
  border-radius: 50%;
  top: 4px;
  left: 50%;
  transform: translateX(-50%);
}
```

#### 5. Interactive States

```css
/* Hover effects */
.icon-hover:hover {
  transform: scale(1.1);
  transition: transform 0.2s ease;
}

.icon-hover:hover::before,
.icon-hover:hover::after {
  filter: brightness(1.2);
}

/* Active states */
.icon-active {
  background: #F59E0B;
  color: #1E293B;
}

.icon-disabled {
  opacity: 0.3;
  cursor: not-allowed;
}
```

### Usage Examples

```jsx
// Navigation buttons
<button className="icon-hover">
  <span className="icon-arrow-right"></span>
</button>

// Status indicators
<div className="icon-complete"></div>
<div className="icon-progress"></div>

// Action buttons
<button className="icon-hover">
  <span className="icon-edit"></span>
</button>
```

## Gemini Prompts for Icon Generation

### Basic Icon Prompts

```
Create a CSS-only geometric icon for a "home" button using only CSS shapes. Use:
- Diamond shape (rotated square) with gold gradient
- Small inner square representing door
- Must be 24x24px
- Colors: #F59E0B (gold), #1E293B (dark navy)
- Include hover state with scale transform
```

```
Design a CSS geometric "checkmark" icon for completion status:
- Use rotated square with clip-path for check shape
- Green color scheme (#10B981)
- Circular background with subtle opacity
- 24x24px size
- Include animation on appearance
```

```
Create a CSS "book" icon using geometric shapes:
- Rectangle base with gold gradient
- Triangle bookmark in center
- 20x24px dimensions
- Use app color palette
- Add subtle shadow effect
```

### Advanced Icon Prompts

```
Generate a complex CSS "progress" icon showing 50% completion:
- Circular border with gold color
- Conic-gradient background showing half fill
- Inner dark circle for contrast
- Include subtle animation for loading effect
- 24x24px size
```

```
Design a CSS "lock" icon for restricted content:
- Rectangle base with rounded corners
- Semi-circle top (shackle)
- Slate gray color scheme
- Include unlock state transformation
- Hover effects with color transitions
```

### System Icon Prompts

```
Create a cohesive icon system for navigation menu:
- Home: Diamond with inner square
- Dashboard: Grid of 4 small squares
- Profile: Circle with inner semi-circle
- Settings: Gear shape using rotating circles
- All icons must use consistent sizing and color palette
- Include unified hover states
```

```
Design status icons for course progress:
- Complete: Circle with checkmark (green)
- In Progress: Half-filled circle (gold)
- Not Started: Empty circle outline (gray)
- Locked: Lock icon (slate)
- Consistent 24x24px sizing
- Smooth transitions between states
```

### Implementation Guidelines

```
Create CSS icon library following these rules:
1. Use only CSS shapes (no images or fonts)
2. Maintain consistent 24x24px base size
3. Use app color palette exclusively
4. Include hover and active states
5. Ensure accessibility with proper contrast
6. Provide light/dark theme variants
7. Include micro-interactions
8. Optimize for performance (no animations on low-end devices)
```

### Animation Prompts

```
Add subtle animations to CSS icons:
- Checkmark: Draw-in animation using clip-path
- Progress: Rotating conic-gradient
- Loading: Pulsing opacity effect
- Success: Scale bounce animation
- All animations should be < 300ms duration
- Use ease-out timing function
- Respect prefers-reduced-motion media query
```

This system provides a complete, theme-consistent icon library using only CSS geometric shapes that align perfectly with the Genba Ikigai app's design language.
