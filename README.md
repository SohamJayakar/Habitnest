# Habitnest (React)

A habit tracker with four views: Today, Habits, Year and Insights. Built with React and Vite.

## Run it
Needs a current Node.js LTS release.

```bash
npm install
npm run dev      # development server
npm run build    # production build in dist/
npm run preview  # serve the production build
```

## Structure
```
src/
  main.jsx            entry point and fonts
  App.jsx             app state, navigation, keyboard, toast
  styles.css          colours, layout, animations
  components/         Header, HabitCard, shared UI pieces
  views/              Today, Habits, Year, Insights
  lib/                dates, habit logic, storage, confetti, icons
```

## Notes
- The first run starts with an empty tracker; sample data is optional.
- Changes are saved in the browser (localStorage).
- The layout is a 1280×800 desktop screen scaled to fit the window. It is not a phone layout.
- Fonts: Gabarito, Hanken Grotesk, DM Mono (SIL OFL). Icons: Lucide (ISC).
