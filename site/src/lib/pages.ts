import { site } from './site';
export const pages: Record<string, { name: string; h1: string; title: string; description: string }> = {
  about: { name: 'About', h1: 'About PowerApps Ninja', title: 'About PowerApps Ninja: Free Tools for Power Apps Makers', description: 'PowerApps Ninja builds free, private, browser-based tools for Power Apps makers and web developers. Learn who we are and how the tools work.' },
  contact: { name: 'Contact', h1: 'Contact Us', title: 'Contact PowerApps Ninja: Feedback and Tool Requests', description: 'Send feedback, report a bug or request a new Power Apps or developer tool using the contact form.' },
  'privacy-policy': { name: 'Privacy Policy', h1: 'Privacy Policy', title: 'Privacy Policy | PowerApps Ninja', description: 'How PowerApps Ninja handles data: tools run in your browser, what the contact form collects, cookies and third-party services.' },
  terms: { name: 'Terms & Conditions', h1: 'Terms and Conditions', title: 'Terms and Conditions and Disclaimer | PowerApps Ninja', description: 'Terms, conditions and disclaimer for PowerApps Ninja: acceptable use, accuracy of content, advertising, trademarks and limits of liability.' },
  'cookie-policy': { name: 'Cookie Policy', h1: 'Cookie Policy', title: 'Cookie Policy | PowerApps Ninja', description: 'How PowerApps Ninja uses cookies for ads and analytics, how the Google consent message works, and how to change your choice.' },
  ...(site.blogUrl ? { blog: { name: 'Blog', h1: 'Blog', title: 'Blog: Power Apps, Power Automate and Power Fx Guides | PowerApps Ninja', description: 'Guides and tutorials for Power Apps, Power Automate and Power Fx. Search all posts and open them on the blog.' } } : {}),
};
