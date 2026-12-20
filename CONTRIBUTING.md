# Contributing to Story Builder

Thank you for helping improve **Story Builder**! Whether you are fixing a small UI typo, improving accessibility, or proposing a new feature, contributions from beginners and experienced developers alike are welcome.

## Ways to Contribute

- Report bugs or suggest improvements by opening an issue: https://github.com/sosivwi/Story-Builder/issues
- Pick up a beginner-friendly task labeled [`good first issue`](https://github.com/sosivwi/Story-Builder/issues?q=is%3Aissue+is%3Aopen+label%3A%22good+first+issue%22)
- Submit documentation, responsive layout, or exporter improvements via Pull Request

## Getting Started Locally

1. **Fork the repository** on GitHub by clicking **Fork** at https://github.com/sosivwi/Story-Builder.
2. **Clone your fork** locally:

   ```bash
   git clone https://github.com/<your-username>/Story-Builder.git
   cd Story-Builder
   ```

3. **Run the app locally**:

   ```bash
   cd questionnaire
   npm start
   ```

   Visit `http://127.0.0.1:4173` in your browser. (No `npm install` step is needed because the project uses zero external npm packages.)

4. **Create a branch** for your change:

   ```bash
   git checkout -b fix/short-description
   ```

## Guidelines

- Keep changes focused and easy to review.
- Preserve existing zero-dependency vanilla HTML/CSS/JavaScript architecture inside `questionnaire/public/` unless an issue specifically discusses otherwise.
- Run the static build check from `questionnaire/` before opening a PR:

  ```bash
  npm run build
  ```

- If you change UI markup or styles, verify Light, Dark, and System themes across desktop and mobile viewports with zero horizontal overflow.

## Opening a Pull Request

1. Stage and commit your changes with a clear commit message:

   ```bash
   git add <files>
   git commit -m "Describe what you changed"
   ```

2. Push your branch to your fork:

   ```bash
   git push origin fix/short-description
   ```

3. Open a Pull Request against `sosivwi/Story-Builder` (`main`) explaining what changed, why, and how you tested it (screenshots help for visual changes).

Need help? Reach out via [GitHub Issues](https://github.com/sosivwi/Story-Builder/issues) or email `sosivwi@gmail.com`.
