# Contribute a localization case

A useful contribution starts with a specific failure. Examples include a German compound that clips a checkout action, a mixed Arabic and Latin order ID that renders in the wrong order, or a formatter token that gets changed.

1. Reproduce it in demo.html or with a tiny pair of JSON files. Use invented data and original text.
2. Include the language, expected behavior, actual behavior and reproduction steps in your issue or pull request. For a visual case, include browser and button width.
3. For a parser fix, add a regression test in test.js and run `node --test`. Keep the browser and CLI on the same core.js implementation.
4. For a language example, include the matching source and explain what a reviewer should look for. A native speaker's explanation helps.

Please keep changes focused. Avoid production catalogs, personal information and generated lists of translations.
