export const site = {
  name: 'PowerApps Ninja',
  // Shown on the About page. Set VITE_AUTHOR_NAME and VITE_AUTHOR_CERTS when you build; empty values are left out.
  author: { name: (import.meta.env.VITE_AUTHOR_NAME as string) || '', certifications: (import.meta.env.VITE_AUTHOR_CERTS as string) || '' },
  url: ((import.meta.env.VITE_SITE_URL as string) || 'http://localhost:5173').replace(/\/$/, ''),
  adsense: (import.meta.env.VITE_ADSENSE_CLIENT_ID as string) || '',
  blogUrl: ((import.meta.env.VITE_BLOG_URL as string) || '').replace(/\/$/, ''),
  adSlot: (import.meta.env.VITE_ADSENSE_SLOT as string) || '',
  ga: (import.meta.env.VITE_GA_MEASUREMENT_ID as string) || 'G-JWNQFGFT26',
};
export type Category = { name: string; title: string; description: string; intro: string[] };
export const categories: Record<string, Category> = {
  'power-fx': { name: 'Power Fx Tools', title: 'Power Fx Tools: Function Reference and Formula Checker', description: 'Look up Power Fx functions with examples and check your Power Apps formulas for syntax mistakes. Free and in your browser.',
    intro: ['Power Fx is the formula language behind Power Apps canvas apps. Small mistakes such as a missing bracket, a curly quote or a wrongly cased function name can be hard to spot in a long formula.', 'Use the cheat sheet to look up syntax and copy examples, and the formula checker to catch common mistakes before you paste a formula into Power Apps Studio.'] },
  color: { name: 'Color Tools', title: 'Color Tools: Color Picker, HEX to RGB and RGB to HEX', description: 'Pick colors, copy HEX, RGB, HSL and OKLCH codes, build palettes and convert between HEX and RGB. Free and in your browser.',
    intro: ['Colors are written in several formats: HEX for CSS, RGB for screens, HSL for easy adjustments, and RGBA() in Power Apps. These tools convert between them instantly.', 'Use the color picker to explore shades, tints and harmonies and to check text contrast, or the converters for a quick HEX and RGB lookup.'] },
  json: { name: 'JSON Tools', title: 'Online JSON Tools: Format, Validate and Minify', description: 'Free browser-based JSON tools to format, validate and minify JSON. Your data stays on your device.',
    intro: ['JSON is the most common format for APIs, configuration files and app data. These tools help you read it, check it and shrink it without installing anything.', 'Use the formatter for readable output, the validator to check syntax, and the minifier for the smallest payload.'] },
  encoding: { name: 'Encoding Tools', title: 'Online Encoding Tools: Base64 and URL Encode/Decode', description: 'Encode and decode Base64 and URL strings in your browser. Fast, free and private.',
    intro: ['Encoding turns data into a form that is safe to send in URLs, headers and text-only systems. Base64 and percent-encoding are the two you meet most often.', 'Each tool here converts in one direction, so you always know what the result is.'] },
  security: { name: 'Security Tools', title: 'Online Security Tools: JWT Decoder and Hash Generator', description: 'Inspect JWTs and generate SHA-256 hashes locally in your browser without uploading anything.',
    intro: ['Tokens and hashes often contain sensitive material, so these tools run entirely in your browser and never send your input anywhere.', 'They help you inspect and debug. They do not replace server-side verification.'] },
  'dynamics-365': { name: 'Dynamics 365 Tools', title: 'Dynamics 365 Tools: Schema Names, Record IDs and Form Helpers', description: 'Free Dynamics 365 and Dataverse helpers that work without a browser extension: see logical names, record IDs, columns and choice values.',
    intro: ['Many companies block Chrome extensions, which rules out popular helpers for Dynamics 365 and model-driven apps. The tools here run as bookmarklets instead: a bookmark that runs a small script on the page you are on.', 'They use your own Dynamics 365 sign-in and permissions and send nothing to PowerApps Ninja.'] },
  'web-development': { name: 'Web Development Tools', title: 'Web Development Tools: UUID, Regex and Timestamp', description: 'Generate UUIDs, test regular expressions and convert Unix timestamps online for free.',
    intro: ['Small tasks like generating an ID, checking a pattern or converting a timestamp come up every day. These tools do them in one tab.', 'All of them work offline once the page has loaded.'] },
};
