// Makes @testing-library/jest-dom matchers (toBeInTheDocument, toHaveAttribute, ...) available to
// TypeScript in every test file. The matchers are registered at runtime in `jest.setup.js`; that
// file is a `.js` outside the tsc program (tsconfig includes only `**/*.ts(x)`), so its import does
// not reach the type checker. This ambient import, being a `.ts` file inside the program, pulls in
// the global matcher augmentation so tests do not each import '@testing-library/jest-dom'.
import '@testing-library/jest-dom';
