# CSS Architecture Documentation

## Overview

The CSS has been refactored from a single monolithic `style.css` file into modular, page-specific CSS files for better maintainability, AI code recognition, and developer experience.

## CSS File Structure

```
static/css/
├── common.css          # Base styles, utilities, and shared components (49KB)
├── sequences.css       # Sequence-specific styles (8.9KB)
├── contacts.css        # Contact-specific styles (3.0KB)
├── campaigns.css       # Campaign-specific styles (2.5KB)
├── products.css        # Product-specific styles (3.0KB)
├── charts.css          # Chart/analytics styles (empty - for future use)
└── style.css           # LEGACY - Keep for backup, not actively used
```

## File Descriptions

### 1. common.css (Base/Shared Styles)
**Loaded by:** `base.html` - Available on ALL pages

**Contains:**
- CSS Variables (`:root`)
  - Color palette (royal blue glassmorphism theme)
  - Gradients
  - Spacing and sizing variables

- Global Resets & Base Styles
  - Universal reset (`*`)
  - HTML/Body configuration
  - Font definitions

- Layout Components
  - `.app-container` - Main application wrapper
  - `.sidebar` - Navigation sidebar
  - `.main-content` - Content area
  - `.navbar` - Top navigation bar
  - `.content-wrapper` - Page content wrapper

- Glassmorphism Effects
  - `.glass-effect` - Core glassmorphism styling with hover effects
  - `.glass-bg` - Glass background variant
  - `.glass-border` - Glass border variant

- Common UI Components
  - **Buttons:** `.btn-primary`, `.btn-secondary`, `.btn-success`, `.btn-warning`, `.btn-danger`, `.btn-info`
  - **Badges:** `.badge`, `.badge.success`, `.badge.danger`, `.badge.warning`
  - **Forms:** Input fields, textareas, select dropdowns
  - **Tables:** `.data-table`, `.table-container`, table headers and cells
  - **Modals:** `.modal`, `.modal-content`, `.modal-header`, `.modal-body`
  - **Pagination:** `.pagination-container`, `.pagination-btn`, `.page-numbers`
  - **Loading States:** `.loading-overlay`, `.spinner`, `.table-loading`
  - **Notifications:** `.notification`, notification variants
  - **Search:** `.search-box`, `.search-input`
  - **Filters:** `.filter-section`, filter controls

- Utility Classes
  - Spacing utilities
  - Text utilities
  - Display utilities
  - Responsive utilities

**Key CSS Variables Available:**
```css
--pink-primary: #1e3a8a         /* Royal navy blue */
--pink-secondary: #3b82f6        /* Sapphire blue */
--purple-primary: #1e40af        /* Deep royal blue */
--bg-dark: #0a0f1f              /* Midnight navy */
--text-primary: #f8fafc         /* Platinum white */
--text-secondary: #94a3b8       /* Moonstone gray */
--glass-bg: rgba(15, 23, 42, 0.75)
```

---

### 2. sequences.css (Sequence-Specific Styles)
**Loaded by:** `sequences.html`, `sequence_detail.html`

**Purpose:** Email sequence management, timeline visualization, and email tracking

**Key Components:**

#### Sequence List Page
- `.sequences-section` - Main sequence container
- `.sequence-card` - Individual sequence card
- `.sequence-header` - Card header with title
- `.sequence-badges` - Status badge container

#### Timeline Components (Sequence Detail)
- `.email-timeline` - Timeline container
- `.timeline-item` - Individual timeline entry
- `.timeline-marker` - Step marker circles
  - `.timeline-marker.sent` - Sent status (green gradient)
  - `.timeline-marker.scheduled` - Scheduled status (blue gradient)
  - `.timeline-marker.failed` - Failed status (red gradient)
  - `.timeline-marker.pending` - Pending status (gray)
- `.timeline-content` - Email content wrapper
- `.step-number` - Step indicator inside marker

#### Email Cards
- `.email-card` - Individual email display card
- `.email-header` - Email subject and status
- `.email-body` - Email content area
- `.email-meta` - Metadata (dates, IDs)
- `.email-actions` - Action buttons container
- `.failure-reason` - Error message display

#### Sequence Controls
- `.sequence-controls` - Control panel container
- `.control-buttons` - Button group for pause/resume/stop

#### Thread View
- `.thread-container` - Email thread wrapper
- `.thread-item` - Individual thread message
- `.message-content` - Message body
- `.message-header` - Sender/date info

**Usage Example:**
```html
<div class="email-timeline">
    <div class="timeline-item">
        <div class="timeline-marker sent">
            <span class="step-number">1</span>
        </div>
        <div class="timeline-content">
            <div class="email-card">
                <div class="email-header">
                    <h4>Initial Outreach</h4>
                    <span class="status-badge sent">Sent</span>
                </div>
                <div class="email-body">...</div>
            </div>
        </div>
    </div>
</div>
```

---

### 3. contacts.css (Contact-Specific Styles)
**Loaded by:** `contacts.html`, `contact_detail.html`

**Purpose:** Contact management, contact cards, and CSV upload functionality

**Key Components:**

#### Contact Display
- `.contact-cell` - Contact cell in tables with avatar
- `.contact-avatar` - Circular avatar with initials
- `.contact-info` - Contact name and email
- `.contact-summary` - Contact summary card (detail page)
- `.avatar-large` - Large avatar for detail pages

#### Contact Forms
- `.contact-form-group` - Form field wrapper
- `.contact-form-label` - Form labels
- `.contact-form-input` - Input fields

#### Upload Area
- `.upload-area` - Drag-and-drop upload zone
- `.upload-area.drag-over` - Styling when dragging files
- `.upload-icon` - Upload icon display
- `.upload-text` - Upload instructions

#### Contact Tables
- Contact-specific table styling
- Status column styling
- Action button layouts

**Usage Example:**
```html
<div class="contact-cell">
    <div class="contact-avatar">HC</div>
    <div class="contact-info">
        <div class="contact-name">Hemanth Chittiprolu</div>
        <div class="contact-email">hemanth@example.com</div>
    </div>
</div>
```

---

### 4. campaigns.css (Campaign-Specific Styles)
**Loaded by:** `campaigns.html`

**Purpose:** Campaign management and tracking

**Key Components:**

#### Campaign Cards
- `.campaign-card` - Campaign display card
- `.campaign-header` - Card header with actions
- `.campaign-title` - Campaign name
- `.campaign-description` - Campaign details

#### Campaign Stats
- `.campaign-stats` - Statistics container
- `.campaign-stat-item` - Individual stat
- `.campaign-stat-label` - Stat label
- `.campaign-stat-value` - Stat value

#### Campaign Forms
- `.campaign-form-group` - Form field wrapper
- `.campaign-form-label` - Form labels
- `.campaign-form-input` - Input fields
- `.campaign-form-textarea` - Text areas

#### Campaign Table
- `.campaigns-table` - Table-specific styling
- Campaign-specific column layouts

**Usage Example:**
```html
<div class="campaign-card">
    <div class="campaign-header">
        <h3 class="campaign-title">Q4 Outreach Campaign</h3>
        <div class="campaign-actions">
            <button class="btn-primary">Edit</button>
        </div>
    </div>
    <p class="campaign-description">...</p>
    <div class="campaign-stats">
        <div class="campaign-stat-item">
            <span class="campaign-stat-label">Contacts</span>
            <span class="campaign-stat-value">150</span>
        </div>
    </div>
</div>
```

---

### 5. products.css (Product-Specific Styles)
**Loaded by:** `products.html`

**Purpose:** Product catalog management

**Key Components:**

#### Product Cards
- `.product-card` - Product display card
- `.product-header` - Card header
- `.product-title` - Product name
- `.product-description` - Product details
- `.product-meta` - Metadata container
- `.product-meta-item` - Individual metadata

#### Product Table
- `.products-table` - Table styling
- `.product-name-cell` - Product name column
- `.product-description-cell` - Description column

#### Product Forms
- `.product-form-group` - Form field wrapper
- `.product-form-label` - Form labels
- `.product-form-input` - Input fields
- `.product-form-textarea` - Text areas

#### Product Grid (Optional)
- `.products-grid` - Grid layout for product cards
- Responsive grid columns

**Usage Example:**
```html
<div class="product-card">
    <div class="product-header">
        <h3 class="product-title">SaaS Platform</h3>
        <div class="product-actions">
            <button class="btn-primary">Edit</button>
        </div>
    </div>
    <p class="product-description">Enterprise software solution</p>
    <div class="product-meta">
        <span class="product-meta-item">
            <i class="fas fa-calendar"></i> Added Jan 2025
        </span>
    </div>
</div>
```

---

## Template Integration

### Base Template (base.html)
```html
<head>
    <!-- Bootstrap CSS -->
    <link href="https://cdn.jsdelivr.net/npm/bootstrap@5.1.3/dist/css/bootstrap.min.css" rel="stylesheet">

    <!-- Common/Base Styles - Loaded on ALL pages -->
    <link rel="stylesheet" href="/static/css/common.css?v=20251116">

    <!-- Font Awesome Icons -->
    <link rel="stylesheet" href="https://cdnjs.cloudflare.com/ajax/libs/font-awesome/6.4.0/css/all.min.css">

    <!-- Page-specific CSS loaded via extra_css block -->
    {% block extra_css %}{% endblock %}
</head>
```

### Page-Specific Templates
Each page template includes its specific CSS file:

**Sequences Pages:**
```html
{% extends "base.html" %}
{% block extra_css %}
<link rel="stylesheet" href="/static/css/sequences.css?v=20251116">
{% endblock %}
```

**Contacts Pages:**
```html
{% extends "base.html" %}
{% block extra_css %}
<link rel="stylesheet" href="/static/css/contacts.css?v=20251116">
{% endblock %}
```

**Campaigns Page:**
```html
{% extends "base.html" %}
{% block extra_css %}
<link rel="stylesheet" href="/static/css/campaigns.css?v=20251116">
{% endblock %}
```

**Products Page:**
```html
{% extends "base.html" %}
{% block extra_css %}
<link rel="stylesheet" href="/static/css/products.css?v=20251116">
{% endblock %}
```

---

## Benefits for AI Coding Tools

### 1. Clear Separation of Concerns
- AI can easily identify which CSS file to modify based on the page being worked on
- No need to search through thousands of lines in a single file

### 2. Predictable Naming Patterns
- Page-specific classes use descriptive prefixes (e.g., `.sequence-*`, `.contact-*`, `.campaign-*`, `.product-*`)
- Common components use generic names (e.g., `.btn-*`, `.modal-*`, `.badge-*`)

### 3. Smaller Context Windows
- Each CSS file is focused and concise (2-9KB)
- AI tools can load entire relevant CSS file into context

### 4. Explicit Dependencies
- Common.css provides all base styles and variables
- Page-specific CSS files inherit from common.css
- No circular dependencies or conflicts

### 5. Easy Navigation
- File names match page names: `sequences.css` ↔ `sequences.html`
- Consistent `extra_css` block in templates

---

## CSS Class Naming Conventions

### Prefixes by Page Type

| Prefix | Page | Example Classes |
|--------|------|----------------|
| `.sequence-*` | Sequences | `.sequence-card`, `.sequence-controls`, `.sequence-badges` |
| `.timeline-*` | Sequences | `.timeline-item`, `.timeline-marker`, `.timeline-content` |
| `.email-*` | Sequences | `.email-card`, `.email-header`, `.email-body` |
| `.contact-*` | Contacts | `.contact-cell`, `.contact-avatar`, `.contact-info` |
| `.upload-*` | Contacts | `.upload-area`, `.upload-icon`, `.upload-text` |
| `.campaign-*` | Campaigns | `.campaign-card`, `.campaign-stats`, `.campaign-title` |
| `.product-*` | Products | `.product-card`, `.product-meta`, `.product-title` |
| `.btn-*` | Common | `.btn-primary`, `.btn-secondary`, `.btn-success` |
| `.badge-*` | Common | `.badge`, `.badge.success`, `.badge.danger` |
| `.modal-*` | Common | `.modal`, `.modal-content`, `.modal-header` |
| `.pagination-*` | Common | `.pagination-container`, `.pagination-btn` |

### State Modifiers
- `.sent` - Email sent successfully
- `.failed` - Email failed to send
- `.scheduled` - Email scheduled
- `.pending` - Email pending
- `.active` - Active state
- `.disabled` - Disabled state
- `.drag-over` - Drag-over state

---

## Migration Notes

### From Old Structure (style.css only)
```html
<!-- OLD: Single CSS file -->
<link rel="stylesheet" href="/static/css/style.css">
```

### To New Structure
```html
<!-- NEW: Modular CSS -->
<link rel="stylesheet" href="/static/css/common.css">      <!-- Always loaded -->
<link rel="stylesheet" href="/static/css/sequences.css">   <!-- Page-specific -->
```

### Backward Compatibility
- `style.css` is preserved as a backup
- All existing classes remain functional
- No breaking changes to existing HTML

---

## Best Practices for AI Coding

### When Adding New Styles

1. **Determine the scope:**
   - Is it used on multiple pages? → Add to `common.css`
   - Is it specific to one page? → Add to page-specific CSS

2. **Follow naming conventions:**
   - Use descriptive prefixes matching the page type
   - Use BEM-like naming: `.block__element--modifier`

3. **Use CSS variables:**
   - Colors: Use existing variables from `:root` in `common.css`
   - Don't hardcode colors, use theme variables

4. **Maintain consistency:**
   - Match existing patterns in the target file
   - Follow the glassmorphism design system

### Example: Adding a New Sequence Feature

**Step 1:** Identify the file
```
Feature: Sequence analytics → Use sequences.css
```

**Step 2:** Create classes with proper naming
```css
/* Add to sequences.css */
.sequence-analytics {
    /* Container for analytics */
}

.sequence-analytics__chart {
    /* Chart display */
}

.sequence-analytics__stat {
    /* Individual stat */
}
```

**Step 3:** Use theme variables
```css
.sequence-analytics {
    background: var(--glass-bg);
    border: 1px solid var(--glass-border);
    color: var(--text-primary);
}
```

---

## Maintenance Guidelines

### Adding New Pages
1. Create new CSS file: `static/css/pagename.css`
2. Add page-specific styles with `.pagename-*` prefix
3. Update template to load the CSS:
   ```html
   {% block extra_css %}
   <link rel="stylesheet" href="/static/css/pagename.css">
   {% endblock %}
   ```

### Updating Common Styles
- Test changes across ALL pages (sequences, contacts, campaigns, products)
- Ensure glassmorphism effects remain consistent
- Verify responsive breakpoints

### Removing Unused Styles
- Use browser DevTools to identify unused CSS
- Check all pages before removing any common classes
- Keep page-specific cleanup isolated to specific files

---

## File Size Reference

| File | Size | Lines | Purpose |
|------|------|-------|---------|
| common.css | 49KB | ~2,353 | Base styles, shared components |
| sequences.css | 8.9KB | ~530 | Sequence/timeline/email styles |
| contacts.css | 3.0KB | ~135 | Contact-specific styles |
| campaigns.css | 2.5KB | ~130 | Campaign-specific styles |
| products.css | 3.0KB | ~150 | Product-specific styles |
| **Total** | **66.4KB** | **~3,298** | All modular CSS |

**Comparison:** Original `style.css` was 72KB with 3,610 lines

**Benefits:**
- 8% reduction in total CSS size
- Better caching (common.css cached across pages)
- Faster page-specific CSS downloads
- Easier maintenance and debugging

---

## Troubleshooting

### Styles Not Loading
1. Check browser console for 404 errors
2. Verify CSS file path in template
3. Clear browser cache (hard refresh: Ctrl+Shift+R)
4. Check file permissions on server

### Style Conflicts
1. Inspect element in DevTools
2. Check which CSS file the conflicting rule comes from
3. Ensure specificity is correct
4. Use `!important` sparingly (prefer specificity)

### Missing Variables
1. Ensure `common.css` is loaded first (in `base.html`)
2. Check that variable name matches `:root` definition
3. Use fallback: `color: var(--text-primary, #f8fafc);`

---

## Version History

- **v20251116** - Initial modular CSS architecture
  - Split style.css into 5 modular files
  - Updated all templates
  - Created this documentation

---

## Contact & Support

For questions about the CSS architecture:
- See codebase memories in `.serena/memories/`
- Check `SECURITY_AND_ISSUES_ANALYSIS.md` for known issues
- Review this file for structure and conventions

**Remember:** Always test changes across multiple pages when modifying `common.css`!
