// Lets TypeScript accept plain stylesheet imports such as `import "./globals.css"`.
// Newer TypeScript versions (like the one bundled with VS Code) report them as
// errors otherwise; Next.js itself handles the CSS.
declare module "*.css";
