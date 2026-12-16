# thiruna.com

Portfolio of Thirunavukkarasu E, senior full stack developer. Built with Astro, React islands and Tailwind CSS.

## Run it

```sh
npm install
cp .env.example .env   # only needed for blog comments, claps and view counts
npm run dev            # http://localhost:4321
npm run build          # output in dist/
```

## Where things are

```text
src/
├── pages/             One file per URL
├── layouts/           The page shell
├── components/
│   ├── layout/        Head tags, header, nav, footer
│   ├── home/          Home page sections
│   ├── project/       Project card, architecture diagram and player
│   ├── resume/        Resume, shared by the web page and the PDF
│   └── blog/          Views, claps and comments
├── data/portfolio/    All facts about me: profile, skills, projects, experience
├── content/blogs/     Blog posts in Markdown
└── styles/            Colours, fonts and shared styles
public/                Files served as they are, including the resume PDF
workers/               Cloudflare Worker behind the blog views and claps
docs/                  Plans and archive
.claude/skills/        Design guide and feedback log for AI agents
```

Import across folders with `@/`, for example `@/data/portfolio`.

## Common changes

- **Update facts** (job, skills, projects): edit `src/data/portfolio/`. The site and the resume page both update.
- **Update the resume PDF:** with the dev server running, `npm run resume:pdf`. The script points to Chrome on macOS; on Linux, replace that path with your Chrome or Chromium command.
- **Write a post:** add a Markdown file to `src/content/blogs/`, using an existing post as the template.
- **Change the design:** read [the design guide](.claude/skills/portfolio-ui/SKILL.md) first.
