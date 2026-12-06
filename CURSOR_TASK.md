# Redesign Personal Website — Mahfuzur Rahman

Act as a senior frontend engineer, UI/UX designer, and technical content strategist.

I want you to redesign my personal website:

**Website:** https://mahfuzsust.github.io/

The repository is already open. First inspect the existing codebase, framework, theme, content structure, and deployment configuration. Understand how the current website works before making changes.

Do not blindly replace the existing implementation. Preserve valuable existing content, URLs, functionality, and GitHub Pages deployment compatibility.

## 1. Overall vision

Transform the website into a modern, minimal, editorial-style personal engineering website.

The positioning should be:

**A personal engineering journal, not a résumé website.**

The website should communicate that I am a software engineer who enjoys building backend systems, exploring distributed architectures, solving engineering problems, and documenting technical knowledge.

It should combine three things:
- Personal engineering blog.
- Professional engineering portfolio.
- Personal projects showcase.

Avoid the appearance of a generic developer portfolio template.

## 2. Personal profile and positioning

Use the following information as the foundation for the website.

Name: Mahfuzur Rahman

Professional title: Senior Backend Engineer

Professional interests:
- Backend engineering
- Distributed systems
- Software architecture
- Data engineering
- Cloud infrastructure
- Performance and scalability
- Algorithms and problem solving

Technologies I work with or explore:
- Go
- Java
- AWS
- Apache Kafka
- DynamoDB
- Aurora / MySQL
- Terraform
- Docker
- Kubernetes
- PostgreSQL

Write the introduction in a natural, confident, understated tone.

Avoid marketing language such as:
- Passionate rockstar developer
- Ninja programmer
- Building the future
- Turning coffee into code

Do not invent professional achievements, employment dates, certifications, statistics, or project metrics.

## 3. Homepage design

Create a clean editorial-style homepage.

Suggested structure:

### Header
- Name or simple text-based logo: Mahfuzur Rahman
- Navigation: Home, Writing, Projects, About
- GitHub and LinkedIn links (inspect existing configuration for URLs; don't invent them).
- Responsive mobile navigation.

### Introduction / Hero

Display:

Mahfuzur Rahman

Senior Backend Engineer

"I build backend systems, explore distributed architectures, and enjoy understanding how things work under the hood."

Below that, include a short paragraph about interests in distributed systems, data engineering, cloud infrastructure, and software architecture.

Keep this section relatively compact. No oversized hero illustrations, animated gradients, or unnecessary graphics.

### Featured writing

Display 3–4 selected articles.

Use actual articles from the existing repository. Do not invent article titles or URLs.

Each article should show:
- Title
- Short description
- Publication date
- Relevant category or tags
- Reading time, if available or calculable

### Projects

Show selected personal projects as editorial project entries.

Potential projects to include, only if their repositories or source files are actually available:

1. todone-cli
   - Local-first command-line task manager.
   - Written in Go.
   - Uses SQLite for local persistence.

2. Taskwarrior to Obsidian
   - Synchronization utility between Taskwarrior and Obsidian.

3. Java CI Runner
   - Local Docker-based CI-like execution framework.

Do not fabricate project functionality or GitHub URLs. Inspect available repositories and configuration first. If a project cannot be verified, leave it out or mark the content as requiring input.

### Latest writing

Display the latest articles in reverse chronological order.

Include a link to browse all writing.

### Footer

Keep the footer minimal:
- Name
- GitHub
- LinkedIn
- RSS, if available
- Current copyright year

## 4. Writing / Blog section

Preserve the existing blog and all existing article URLs.

Organize articles using these broad categories:

1. Distributed Systems & Architecture
   - Event-driven architecture
   - Scheduling
   - Messaging
   - Scalability
   - System design

2. Engineering & Implementation
   - Go
   - Java
   - AWS
   - Database engineering
   - Performance optimization
   - Infrastructure

3. Algorithms & Problem Solving
   - Data structures
   - Algorithms
   - LeetCode
   - Complexity analysis

Use existing article metadata where possible. Do not arbitrarily recategorize content without inspecting it.

### Article reading experience

This is particularly important.

Make technical articles comfortable to read:
- Maximum content width approximately 740px.
- Excellent typography and line height.
- Clear heading hierarchy.
- Readable code blocks with syntax highlighting.
- Code copy functionality.
- Inline code styling.
- Properly formatted tables.
- Good spacing between paragraphs and sections.
- Table of contents for longer articles.
- Publication date and updated date, when applicable.
- Estimated reading time.
- Previous / next article navigation.
- Related articles where relevant.

Do not modify technical content unnecessarily.

Review existing code examples for obvious errors. If you find an issue, document it or fix it only when the correct solution is clear.

## 5. Projects section

Create a dedicated Projects page.

Each project should have:
- Project name
- One-line description
- Problem it solves
- Technical stack
- Interesting implementation decisions
- GitHub repository link
- Project status, if known

Use a minimal editorial layout rather than large colorful cards.

The Projects page should demonstrate engineering thinking, not simply list technologies.

## 6. About page

Create a concise About page.

Suggested content:

"I'm a backend engineer interested in building reliable, scalable systems and understanding the engineering decisions behind them.

I enjoy working with distributed systems, cloud infrastructure, databases, and programming languages. Outside of day-to-day engineering, I build small tools, explore software architecture, and document things I learn."

Keep the tone personal and authentic.

Do not invent personal history, education, employer details, or accomplishments.

## 7. Visual design direction

Use a modern editorial design inspired by high-quality independent engineering blogs.

Design characteristics:
- Minimalist
- Typography-focused
- Clean whitespace
- Subtle borders
- Restrained color palette
- Excellent readability
- Consistent spacing
- Thoughtful responsive layout

### Colors

Prefer a neutral palette:
- Warm white or off-white background.
- Near-black primary text.
- Muted gray secondary text.
- One subtle accent color for links and interactions.

Support both light and dark themes.

Dark mode should be carefully designed rather than simply inverting colors.

### Typography

Use a combination of:
- Inter, Geist, or system sans-serif for UI and body.
- A good monospace font for code.

Use typography and spacing to establish hierarchy rather than oversized headings.

### Avoid

- Excessive gradients.
- Glassmorphism.
- Unnecessary animations.
- Floating decorative shapes.
- Skill progress bars.
- Fake terminal animations.
- Generic developer illustrations.
- Excessive cards.
- Huge profile photos.
- Overly rounded UI elements.

The site should feel like a thoughtfully designed technical publication.

## 8. Responsive experience

Ensure the website works exceptionally well on:
- Desktop
- Laptop
- Tablet
- Mobile

Pay special attention to:
- Article readability on mobile.
- Code block horizontal scrolling.
- Navigation.
- Tables.
- Images.
- Spacing and typography.

## 9. Technical and SEO improvements

Inspect the existing technology stack before choosing implementation changes.

Prefer keeping the existing framework and theme if they can support the redesign cleanly.

If the site uses Hexo, retain Hexo unless there is a compelling technical reason to migrate.

Implement or improve:
- Page titles and meta descriptions.
- Open Graph metadata.
- Canonical URLs.
- Sitemap.
- RSS feed.
- robots.txt.
- Semantic HTML.
- Accessibility.
- Image optimization.
- Lazy loading.
- Proper heading hierarchy.
- Favicon.
- Social sharing metadata.

Ensure GitHub Pages deployment continues to work.

Do not introduce unnecessary JavaScript dependencies or heavy frameworks.

## 10. Content quality and migration

This is a redesign, not a content deletion exercise.

Important:
- Preserve all existing articles.
- Preserve existing permalink structures.
- Preserve existing images and assets.
- Avoid breaking inbound links.
- Keep existing code snippets intact unless correcting verified errors.
- Preserve useful SEO metadata.
- Do not generate placeholder articles.
- Do not create fake testimonials or achievements.

Review older articles and identify content that could benefit from an update.

The existing writing should remain an important part of the website's identity.

## 11. Implementation workflow

Work in the following order:

1. Inspect the entire repository.
2. Identify the framework, theme, content structure, dependencies, and deployment workflow.
3. Understand existing routes, article URLs, and assets.
4. Propose the new information architecture.
5. Implement the redesign.
6. Migrate and preserve existing content.
7. Implement responsive layouts and dark mode.
8. Improve technical SEO and accessibility.
9. Run the production build.
10. Fix all build errors and warnings that are reasonably addressable.
11. Verify internal links, routes, and GitHub Pages compatibility.

Do not stop after providing a design proposal. Actually implement the changes.

If there are multiple design possibilities, make sensible design decisions independently and prioritize consistency.

Before finishing, provide:
- Summary of changes.
- Important design decisions.
- Files and components created or modified.
- Any content that requires my review.
- Any remaining issues.
- Build and deployment verification results.

## Final design principle

The finished website should feel like the personal website of an experienced backend engineer who writes thoughtful technical articles and builds useful software.

It should be professional without being corporate, minimal without being empty, and technical without being intimidating.

Prioritize readability, content quality, simplicity, and longevity over visual trends.