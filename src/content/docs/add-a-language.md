---
title: Add a language
description: How to translate the site into a new language.
tableOfContents: false
---

You need to edit text files only. A partial translation is fine: the site shows the English text where a translation is missing.

## 1. Register the language

Add one line to `languages.mjs`. The key is the language code. For Spanish:

```js
es: { label: 'Español', lang: 'es' },
```

For a language written from right to left, such as Arabic, add `dir: 'rtl'`.

## 2. Translate the phrases

Create `phrases/es.yml` with the same keys as in `phrases/en.yml`. The English phrase and the English example come from `en.yml`, so do not repeat them.

```yaml
groups:
  constraints: Límites que descartan opciones

phrases:
  regardless-of:
    meaning: sin importar
    example: El registro de auditoría debe escribirse sin importar lo que decida el modelo.
    check: Descarta las soluciones que dependen de ese factor.
```

- `meaning` is the translation of the phrase.
- `example` is the translation of the English example.
- `check` says what to do in the question. Add mistakes that are typical for speakers of your language, for example a false friend.

You can also translate the buttons and messages. They are under `ui` in `en.yml`.

## 3. Translate the pages

Copy `index.mdx`, `phrases.mdx`, `topics.mdx`, `exam.md` and this page from `src/content/docs/` to `src/content/docs/es/` and translate the text. In `phrases.mdx` and `topics.mdx`, add one more `../` to the start of the import path.

Then translate the topics in the folders `domain-1`, `domain-2` and so on, one file at a time. Keep the file names. At the top of the file leave only `title` and `description`: the links to phrases and documentation come from the English page. Keep the exam terms in English next to your translation, for example "цикл агента (**agentic loop**)". To translate the names of the domains in the menu, add your language under `translations` in `astro.config.mjs`.

## 4. Check and send

Run `npm install` once, then `npm run build`. The build stops if a key in your file does not exist in `en.yml`. Then open a pull request.

## Rules for the content

- Do not add questions from the real exam, sentences from them or anything else that you remember from it. The content of the exam is confidential, and everyone who takes it agrees to this.
- You may use facts from the official exam guide in your own words. Do not copy or translate its sample questions.
- Do not add questions or sentences from practice tests either. They belong to their authors, and many paid tests forbid copying.
- Write your own examples. Do not copy text from courses or other guides.
- Check each fact in Anthropic's documentation and add the link under `sources` in the English page.
- Your translation is published under the same license as the other texts, [CC BY 4.0](https://creativecommons.org/licenses/by/4.0/).
