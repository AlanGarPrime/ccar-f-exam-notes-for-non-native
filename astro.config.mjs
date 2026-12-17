// @ts-check
import { defineConfig } from 'astro/config';
import starlight from '@astrojs/starlight';
import { languages } from './languages.mjs';

// GitHub Actions sets GITHUB_REPOSITORY to "owner/repo", so the address of the
// published site follows the repository name. Locally the site runs at "/".
const [owner, repo] = (process.env.GITHUB_REPOSITORY ?? '').split('/');
const site = owner ? `https://${owner.toLowerCase()}.github.io` : undefined;
const isUserSite = repo?.toLowerCase() === `${owner.toLowerCase()}.github.io`;
const base = repo && !isUserSite ? `/${repo}` : '/';
const repoUrl = repo ? `https://github.com/${owner}/${repo}` : undefined;

// Names of the domains in the menu. Add your language under "translations".
const domains = [
	{ label: 'Domain 1: Agents', translations: { ru: 'Домен 1: агенты' } },
	{ label: 'Domain 2: Tools and MCP', translations: { ru: 'Домен 2: инструменты и MCP' } },
	{ label: 'Domain 3: Claude Code', translations: { ru: 'Домен 3: Claude Code' } },
	{ label: 'Domain 4: Prompts and data', translations: { ru: 'Домен 4: промпты и данные' } },
	{ label: 'Domain 5: Reliability', translations: { ru: 'Домен 5: надёжность' } },
];

export default defineConfig({
	site,
	base,
	integrations: [
		starlight({
			title: 'Exam English: CCAR-F',
			locales: languages,
			defaultLocale: 'root',
			customCss: [
				'@fontsource-variable/onest',
				'@fontsource-variable/literata',
				'./src/styles/site.css',
			],
			components: { MarkdownContent: './src/components/PageContent.astro' },
			sidebar: [
				'index',
				'phrases',
				'topics',
				'exam',
				// The domain with the open page is expanded, the others are collapsed.
				...domains.map((names, i) => ({
					...names,
					collapsed: true,
					items: [{ autogenerate: { directory: `domain-${i + 1}` } }],
				})),
				'add-a-language',
			],
			social: repoUrl ? [{ icon: 'github', label: 'GitHub', href: repoUrl }] : [],
			editLink: repoUrl ? { baseUrl: `${repoUrl}/edit/main/` } : {},
		}),
	],
});
