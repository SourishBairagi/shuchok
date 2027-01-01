# SHUCHOK (সূচক) app

Bilingual ADHD screening prototype for parents, guardians and teachers.
**Research prototype. It does not diagnose ADHD and is not ready for public use.**

    npm install
    npm start          # scan the QR code with Expo Go on a phone
    npm run web        # try it in a browser
    npm test           # app scores must match scikit-learn
    npm run typecheck

- `src/questions.ts` – the 13 questions, worded exactly as in the survey form
- `src/strings.ts` – all other text, including results and next steps
- `src/model/model.json` – exported Random Forest and the Low/Moderate/High cut-offs
- `src/model/score.ts` – scoring, fully on the phone; answers are never stored or sent
- `src/art/` – the doel mascot, question scenes and result perches
- `tests/expected.json` – contains study answers, so it is not in Git; `npm test` needs it (recreate it with the export step below)

After changing the model, run `python ml/export_model.py`, then `npm test`.
