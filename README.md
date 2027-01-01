# SHUCHOK (সূচক)

A Bengali and English questionnaire app for early ADHD screening of children in Bangladesh. The score is calculated on the phone, and answers are never stored or sent.

> **Research prototype. It does not diagnose ADHD and is not ready for public use.** It is based on only 110 children, including just 4 girls with ADHD, and has not been clinically validated.

- [`app/`](app) – the Expo (React Native) app
- [`ml/`](ml) – Python code that trains, checks and exports the model, with summary results
- [`ml/shuchok_colab.ipynb`](ml/shuchok_colab.ipynb) – the full analysis in one notebook for Google Colab (needs the private dataset)

## Run the app

    cd app
    npm install
    npm start

Scan the QR code with Expo Go, or use `npm run web` for a browser.

## Results in brief

In repeated cross-validation, the 13-question model reached an AUC of 0.92. A plain sum of the 13 answers did equally well (0.93), and gender and age alone reached 0.89, so neither is used in the score. See `ml/results/`.

## Data

The survey answers are private and are not in this repository. The scripts in `ml/` and `npm test` in `app/` need them, so they will not run from a fresh copy.

`app/LICENSE` comes from the Expo starter template. No licence has been chosen yet for the rest of the project.
