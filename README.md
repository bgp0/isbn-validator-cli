# 📚 ISBN Validator CLI

A zero-dependency Node.js CLI for checking book identifiers: validate ISBN-10 and ISBN-13, compute check digits from a prefix, and convert ISBN-10 → ISBN-13 — for one book or a whole batch at once.

## Features

- **Validates ISBN-10 and ISBN-13**, with or without hyphens/spaces, including the `X` check digit (`0-8044-2957-X`)
- **Converts** a valid ISBN-10 to ISBN-13 using the `978` prefix, shown alongside the result
- **Computes check digits**: give a 9-digit prefix (ISBN-10) or 12-digit prefix (ISBN-13) and get the missing digit plus the completed ISBN
- **Batch mode**: pass as many values as you like in one run
- **`--json`** output for scripting, with type, normalized form, validity and expected check digit
- **Meaningful exit codes**: `0` = everything valid (or a prefix completed), `1` = at least one invalid, `2` = usage error — handy in shell pipelines and CI checks

## How the check digits work

- **ISBN-10**: multiply the first 9 digits by weights 10…2, sum, and pick the check digit (0–9 or `X` for 10) that makes the total divisible by 11.
- **ISBN-13**: multiply the first 12 digits by alternating weights 1 and 3, sum, and pick the digit that makes the total divisible by 10.

## Tech & design decisions

- Plain Node.js (≥ 18) with zero dependencies; tests use the built-in `node:test` runner
- All logic lives in `src/isbn.js` as small pure functions (`normalize`, `isbn10CheckDigit`, `isbn13CheckDigit`, `isValidIsbn10/13`, `isbn10ToIsbn13`, `inspect`); `index.js` is a thin CLI shell over `inspect()`, so the library can be reused without the CLI
- `inspect()` returns one plain report object per input, which is exactly what `--json` prints — no separate serialization layer to drift out of sync
- Invalid input never throws at the CLI level: it is reported per-item with the expected check digit, and reflected in the exit code

## Project structure

```
isbn-validator-cli/
├── index.js          # CLI entry point (--help, --json, exit codes)
├── src/isbn.js       # validation / check-digit / conversion logic
├── test/isbn.test.js # node:test suite (10 tests)
├── package.json
└── LICENSE
```

## Getting started

Requires Node.js 18+. No dependencies to install.

```bash
node index.js --help
npm test
```

## Usage examples (real output)

Batch validation, conversion and prefix completion in one run:

```console
$ node index.js 978-3-16-148410-0 0-306-40615-2 0-8044-2957-X 978316148410 030640615
978-3-16-148410-0  ISBN-13: VALID
0-306-40615-2  ISBN-10: VALID  (ISBN-13: 9780306406157)
0-8044-2957-X  ISBN-10: VALID  (ISBN-13: 9780804429573)
978316148410  ISBN-13 prefix: check digit 0 -> 9783161484100
030640615  ISBN-10 prefix: check digit 2 -> 0306406152
```

An invalid check digit (exit code 1):

```console
$ node index.js 978-3-16-148410-1
978-3-16-148410-1  ISBN-13: INVALID (expected check digit 0)
```

JSON output:

```console
$ node index.js --json 0306406152
[
  {
    "input": "0306406152",
    "normalized": "0306406152",
    "type": "ISBN-10",
    "valid": true,
    "expectedCheckDigit": "2",
    "isbn13": "9780306406157"
  }
]
```

## Tests

```bash
npm test
# ℹ tests 10
# ℹ pass 10
# ℹ fail 0
```

The suite covers normalization, valid/invalid ISBN-10 and ISBN-13, the `X` check digit, prefix check digits, wrong-length rejection, 10 → 13 conversion, and the `inspect()` report shape.

## Roadmap

- [ ] ISBN-13 → ISBN-10 conversion for `978`-prefixed values
- [ ] Read ISBNs from a file or stdin, one per line
- [ ] Hyphenation into registration groups (requires the ISBN range table)

## Disclaimer

Demo project. Validation checks the arithmetic of the identifier only — a "valid" ISBN is well-formed, but this tool does not look up whether a book with that ISBN actually exists. Example ISBNs above are standard textbook examples.

## License

MIT — see [LICENSE](LICENSE).
