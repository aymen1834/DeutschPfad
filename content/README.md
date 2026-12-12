# Writing a lesson

1. Copy a finished lesson of the same section and rename it: `content/a1/grammar-02.json`
   (`<level>/<section>-<NN>.json`, section = grammar, listening or conversation, NN = 01 to 10).
2. Replace its content. The lesson title comes from `levels/level.js`, so you do not repeat it here.
3. Run `node build.js`. It checks the file, tells you exactly what is wrong if something is,
   and writes `lessons/<level>-<section>-<n>.html`. Lessons without a file get a “coming soon” page.

Every text is a pair: English first, Arabic second. `[[ ... ]]` means a list of such items.

## grammar
- `explanation`: `[English, Arabic]` paragraphs. Add `"note"` as a third value for a highlighted paragraph.
- `examples`: `[German word, English meaning, Arabic meaning, example sentence]`
- `multipleChoice`: `[[question EN, question AR], [options...], index of the correct option (from 0)]`
- `reorder`: `[[words in the right order], hint EN, hint AR]`

## listening
- `voices` (optional): who speaks with a man’s or a woman’s voice, e.g. `{ "Anna": "f", "Tom": "m" }`
- `vocab`: `[German, English, Arabic]`
- `dialogue`: `[speaker, German, English, Arabic]`
- `dictation`: `[sentence that is spoken, answer expected]`
- `multipleChoice`: same as grammar

## conversation
- `voices`, `dialogue`, `multipleChoice`, `reorder`: same as above
- `phrases`: `[German, English, Arabic]`
- `say`: `[phrase to say, answer expected]`

Look at `content/a1/*-01.json` for a complete example of each.
