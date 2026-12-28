# Hangman (React + Vite)

Run locally: `npm install` then `npm run dev`

Deploy: push to the `main` branch of a GitHub repo, then set Settings > Pages > Source to "GitHub Actions".

Score: a loss scores up to 50 for the share of the word revealed. A win scores 100, minus 7 per wrong guess,
plus 5 per hidden letter if you solve it with a whole-word guess.
