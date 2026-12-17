# Exam English for CCAR-F

**Open the site: [English](https://alangarprime.github.io/ccar-f-exam-notes-for-non-native/) · [Русский](https://alangarprime.github.io/ccar-f-exam-notes-for-non-native/ru/)**

A small website for people who take the Claude Certified Architect – Foundations exam in English and speak another language. It explains the phrases that decide the answer in a question: *unless*, *must hold*, *up to*, *rather than* and others.

Each phrase has a plain meaning, an example and advice on what to check in the question.

The site also has short notes on all 30 exam topics with links to Anthropic's documentation.

You can mark phrases and topics as finished and write notes. All of this stays in your browser, and you can save it to a file.

Languages: English (base), Russian.

This is an unofficial project. It is not connected with Anthropic. It does not contain questions from the real exam or from practice tests.

Technical facts were checked against Anthropic's documentation. The list of topics and the exam terms follow the official exam guide, version 1.2, which Anthropic links on its [page with all certifications](https://anthropic-partners.skilljar.com/page/partner-certifications). The explanations, examples and traps are ours. We do not copy the guide or its sample questions.

The notes began with two free courses on the same topics, [AI Cert Guides](https://aicertguides.com/learn) and [CertSafari](https://www.certsafari.com/anthropic/claude-certified-architect-foundations/learn). They are independent projects and are not connected with this one.

## Add your language

Follow [Add a language](src/content/docs/add-a-language.md). You edit text files only, and a partial translation is fine.

## Run it on your computer

You need Node.js 22 or newer.

```sh
npm install
npm run dev
```

On Windows, keep the project in a folder with a short path. `npm run build` fails if the full path to a file in `node_modules` is longer than 260 characters.

## Publish it

1. Push the project to a GitHub repository. The main branch must be called `main`.
2. In the repository, open Settings → Pages and set Source to "GitHub Actions".
3. Open the Actions tab and run "Publish the site", or push a new commit.

The address of the site follows the name of the repository, so there is nothing to configure.

## Where things are

| Path | What it is |
| --- | --- |
| `phrases/en.yml` | The phrases, examples and English explanations |
| `phrases/ru.yml` | The Russian translation, one file per language |
| `src/content/docs/` | The pages, one folder per language |
| `src/content/docs/domain-1/` and so on | The topics. `domain-1/4-required-order.md` is topic 1.4 |
| `languages.mjs` | The list of languages |
| `src/components/PhraseList.astro` | The page with phrases: search, filters, marks, notes |

## License

- **Texts** (everything in `phrases/` and `src/content/`): [CC BY 4.0](LICENSE-CONTENT.txt). You may copy, translate and change them, also for commercial use. Name the source, link to the license and say what you changed. For example: "Based on Exam English for CCAR-F, CC BY 4.0, translated into Spanish", with a link to this repository.
- **Code** (everything else): [MIT](LICENSE).

The site uses the fonts Onest and Literata under the SIL Open Font License 1.1.
