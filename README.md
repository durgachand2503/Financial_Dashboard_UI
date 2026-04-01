# Financial Activity Dashboard

A polished frontend-only finance dashboard built for the Financial Activity Dashboard assignment. The project is designed to look submission-ready, feel like a real product, and clearly demonstrate frontend skills in UI design, state management, responsiveness, data visualization, and role-aware interaction design.

## Author

GORANTLA DURGA CHAND

## What This Website Is

This website is a single-page financial activity workspace that helps users:

- review overall balance, income, expenses, and savings
- search, filter, sort, and manage transactions
- understand financial trends through charts and computed insights
- inspect budget pacing and savings goals
- switch between Viewer and Admin roles to demonstrate role-based UI behavior
- experience the app in both light and dark themes

The application is intentionally frontend-only. It uses mock data, browser persistence, and shared React state to simulate a realistic financial product without requiring a backend.

## Project Goals

This project was built with three goals in mind:

1. Create a website that is functional and easy to evaluate.
2. Make the interface visually attractive, animated, modern, and responsive.
3. Keep the codebase clean, understandable, and practical for an assignment setting.

## Overview Of The Approach

The app was built as a state-driven React dashboard rather than a group of disconnected static pages.

### Product approach

- Treat the assignment like a real financial product instead of a simple CRUD table.
- Use a strong visual system across every page so the website feels cohesive.
- Make important information immediately visible through hero sections, KPI cards, charts, and insight panels.
- Include micro-interactions, motion, and responsive behaviors to improve perceived quality.

### Engineering approach

- Keep all shared app state in one place with React Context and `useReducer`.
- Derive charts, summaries, insights, and computed values from the transaction dataset instead of hardcoding them.
- Use reusable components for cards, charts, filters, tables, empty states, and navigation.
- Persist state in `localStorage` so edits survive refreshes during evaluation.
- Use lazy-loaded views with a loading state for a cleaner application shell.

### Frontend philosophy used here

- Beautiful but usable
- Animated but not distracting
- Rich enough to impress evaluators
- Simple enough to explain and maintain

## Main Features

### 1. Dashboard

The Dashboard is the landing experience of the website and presents the most important financial information first.

Features included:

- summary cards for total balance, income, expenses, and savings
- count-up animation for financial numbers
- trend indicators and previous-period comparison
- a hero overview section with live financial context
- an `Income vs Expenses` grouped bar chart
- quick time-range switching with `1M`, `3M`, `6M`, and `1Y`
- a `Spending Breakdown` donut chart
- category highlighting on hover
- a recent transactions preview table
- empty states when chart or table data is unavailable

### 2. Transactions

The Transactions page is the most functional part of the application and demonstrates table interaction, filtering, and role-based actions.

Features included:

- debounced search across:
  - description
  - category
  - type
  - status
  - note
- filters for:
  - category
  - status
  - type
- quick sort options
- column sort cycling for:
  - date
  - amount
  - name
  - category
  - status
- active filter summary chips
- responsive transactions table
- mobile-friendly stacked transaction cards on smaller screens
- no horizontal scrollbar for the transactions table
- CSV export of the visible transaction list

#### Admin actions on Transactions

When the role is `Admin`, the user can:

- add a new transaction
- edit an existing transaction
- delete a transaction
- export filtered transactions as CSV
- open and close the inline transaction editor

#### Viewer behavior on Transactions

When the role is `Viewer`, the user can:

- inspect the full ledger
- use search, filters, and sorting
- remain blocked from create, edit, and delete actions

### 3. Analytics

The Analytics page is focused on data storytelling and time-based financial interpretation.

Features included:

- balance trend chart using Recharts
- smooth area chart with gradient fill
- zero reference line for balance interpretation
- `6M` and `12M` trend toggles
- spending ranking chart in horizontal bar format
- latest-month category ranking
- analytics insight cards with computed commentary

Computed analytics include:

- highest spending category
- savings rate
- month-over-month net comparison

### 4. Insights

The Insights page combines budget visibility and goal tracking.

Features included:

- computed insight cards based on transaction data
- budget progress cards for tracked categories
- live budget pacing bars
- safe / warning / danger visual states
- adjustable budget values for Admin users
- savings goal cards with progress display
- highlighted at-risk budget categories
- strongest savings goal progress summary

### 5. Settings

The Settings page is designed to help evaluators quickly understand and control the demo.

Features included:

- role simulation controls
- light and dark theme switching
- persistence explanation
- JSON export of the current app state
- reset demo data action
- recent data snapshot for quick verification

This page is especially useful during evaluation because it makes theme, role, and reset workflows easy to test without touching code.

## Shared UX Features Across The Website

These features are present across the full application:

- premium animated visual design
- cohesive light and dark themes
- consistent card-based layout
- decorative hero sections on major pages
- custom scrollbars
- hover and motion polish
- responsive layout for desktop, tablet, and mobile
- bottom mobile navigation on smaller screens
- loading state while lazy-loaded views are being prepared
- empty states for no data and no results
- visual status pills, chips, badges, and progress bars
- accessible focus states and reduced-motion support

## Role-Based Access Model

This project includes frontend RBAC simulation.

### Viewer

- can inspect all dashboard sections
- can use filters, search, and sorting
- cannot create, edit, or delete transactions

### Admin

- has all Viewer abilities
- can create, update, and delete transactions
- can export transaction CSV
- can adjust budget values

The role can be switched from the UI so evaluators can verify both experiences.

## Theme System

The website supports both `dark` and `light` modes.

Theme behavior includes:

- dedicated token-based colors for each theme
- themed surfaces, borders, shadows, and gradients
- theme persistence through reloads
- automatic application through `data-theme` on the document root

## Data And State Management

The app uses React Context with `useReducer` for shared state.

State includes:

- active view
- selected role
- selected theme
- transaction list
- filters and sort order
- budget goals
- savings goals

### Why this approach was chosen

- It keeps the app simple and frontend-focused.
- It avoids unnecessary complexity for an assignment.
- It makes updates predictable and easy to trace.
- It allows every page to react instantly to shared data changes.

### Persistence

State is stored in `localStorage` using the key:

```text
financial-activity-dashboard-state
```

That means:

- theme selection persists
- role selection persists
- transaction CRUD changes persist
- filter choices persist
- budget edits persist

## Derived Data Strategy

A major part of the app is not hardcoded. Many values are computed from transaction data through utility functions in `src/utils/finance.js`.

Derived calculations include:

- monthly income / expense / net series
- running balance trend
- summary card values and month-to-month change
- category spending breakdown
- budget utilization percentage
- savings goal completion percentage
- insight card content
- recent transactions list
- search, filter, and sort results
- CSV and JSON export payloads

This makes the app feel more realistic because changing the dataset automatically updates the rest of the interface.

## Sample Data Included

The project ships with mock financial data in `src/data/mockData.js`.

Included data:

- 30 seeded transactions
- multiple transaction categories such as Salary, Food, Travel, Utilities, and Health
- budget goals for expense categories
- savings goals with due dates

The transaction dataset spans multiple months so charts and trends are meaningful immediately after first launch.

## Tech Stack

- React 19
- Vite
- Recharts
- Lucide React
- Custom CSS
- React Context + `useReducer`
- Browser `localStorage`

## Project Structure

```text
src/
  components/
    ChartCard.jsx              Reusable chart container
    DropdownSelect.jsx         Custom select/dropdown component
    EmptyState.jsx             Reusable empty-state UI
    FilterBar.jsx              Search, filters, and sort controls
    HeaderBar.jsx              Top application header
    InlineTransactionForm.jsx  Add/edit transaction form
    MobileNav.jsx              Bottom navigation for smaller screens
    Sidebar.jsx                Main desktop sidebar
    SummaryCard.jsx            Dashboard KPI card
    TransactionsTable.jsx      Ledger table / mobile transaction list
  context/
    FinanceContext.jsx         Provider wiring for global state
    financeStore.js            Reducer, persistence, and initial state
    useFinance.js              Convenience hook for consuming context
  data/
    mockData.js                Seed transactions, budgets, and savings goals
  hooks/
    useCountUp.js              Count-up number animation
    useDebouncedValue.js       Debounced input handling
  utils/
    finance.js                 Formatting, derived data, filters, sorting, exports
  views/
    AnalyticsView.jsx          Analytics screen
    DashboardView.jsx          Dashboard screen
    InsightsView.jsx           Insights and budget screen
    SettingsView.jsx           Settings and reset screen
    TransactionsView.jsx       Transactions management screen
  App.jsx                      App shell and active-view switching
  App.css                      Shared application styles
  index.css                    Global tokens, theme variables, and base styles
  main.jsx                     App bootstrap
```

## Setup Instructions

### Prerequisites

Make sure you have the following installed:

- Node.js LTS version
- npm

No backend, database, or environment variables are required.

### Installation

```bash
npm install
```

### Run The Development Server

```bash
npm run dev
```

After starting the server, open the local Vite URL shown in the terminal.

### Create A Production Build

```bash
npm run build
```

The production-ready output will be generated inside:

```text
dist/
```

### Preview The Production Build Locally

```bash
npm run preview
```

### Run Linting

```bash
npm run lint
```

## How The Website Works Internally

### App shell

- `App.jsx` defines the navigation items and active view map.
- Views are lazy-loaded.
- A loading state is shown while a section is being prepared.
- The current view is switched through shared app state instead of route-based navigation.

### Global provider

- `FinanceProvider` loads the initial state.
- The provider persists state whenever it changes.
- The provider also updates the theme attribute on the root HTML element.

### Utilities layer

The utilities layer is responsible for:

- formatting currency, dates, and percentages
- building chart datasets
- computing summary and insight values
- filtering and sorting transactions
- generating export files

This keeps UI components smaller and easier to maintain.

## Design Decisions

Important design choices made in this project:

- Build a visually strong interface so the project looks more like a deployable product than a classroom exercise.
- Use a premium card-and-hero layout to create stronger first impressions for users and evaluators.
- Keep charts readable and informative instead of decorative-only.
- Use subtle motion, hover treatment, and staged transitions to improve polish.
- Use a warm light theme and atmospheric dark theme for stronger visual identity.
- Make the transactions page highly functional because it demonstrates the most frontend capability.
- Keep the settings page practical so reviewers can quickly test theme, role, export, and reset behavior.

## Responsiveness

The website is built to work across screen sizes.

Responsive behavior includes:

- desktop sidebar navigation
- mobile bottom navigation
- stacked layouts on smaller screens
- chart sections collapsing into single-column layouts
- transaction rows converting into card-style mobile blocks
- controls resizing to remain usable on narrow screens

## Export Support

The website supports:

- CSV export for transaction data
- JSON export for the current app state

Exports are generated on the frontend without a backend service.

## Quality Highlights

This project demonstrates:

- clean component-based architecture
- reusable UI patterns
- state-driven rendering
- responsive design
- data visualization
- role-aware UI
- persistent frontend state
- polished presentation and micro-interactions

## Limitations

This project is intentionally frontend-only.

That means:

- all data is mock data
- there is no authentication backend
- RBAC is simulated on the frontend
- data persistence is browser-local, not server-side

These are acceptable tradeoffs for the assignment because the focus is on frontend implementation quality.

## Suitable Evaluation Points

If this project is being reviewed for frontend evaluation, the strongest areas to inspect are:

- visual design quality
- responsive behavior
- transaction filtering and CRUD flow
- chart readability and data derivation
- state management clarity
- theme switching
- role-aware interaction handling
- documentation quality

## Final Summary

This website is a complete frontend finance dashboard that combines:

- attractive design
- meaningful functionality
- real interaction flows
- responsive behavior
- clear architecture
- practical documentation

It is meant to be visually impressive for deployment, easy to evaluate during review, and clean enough to explain confidently in an interview, presentation, or assignment submission.
