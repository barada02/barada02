export const theme = {
  bg: '#141321',
  title: '#fe428e',
  text: '#a9fef7',
  accent: '#f8d847',
  barBg: '#2b2b40',
  barFill: '#fe428e',
};

// Contribution graph palette (ocean): teal heatmap and area, amber line.
// Used only by activity.mjs and monthly-line.mjs; other cards keep `theme`.
export const graphTheme = {
  title: '#2aa9bd',
  text: '#ffd166',
};

// GitHub-style contribution intensity shades, tinted to match the graph theme.
export const heatLevels = ['#0d2b33', '#14505e', '#1d7a8c', '#2aa9bd', '#4fd8e8'];
