#!/usr/bin/env node
'use strict';
const { inspect } = require('./src/isbn');

const HELP = `isbn-validator — validate ISBN-10 / ISBN-13, compute check digits, convert 10 -> 13

Usage:
  node index.js [--json] <isbn> [more-isbns...]
  node index.js --help

Examples:
  node index.js 978-3-16-148410-0
  node index.js 0-306-40615-2 0-8044-2957-X
  node index.js 978316148410        # 12-digit prefix -> check digit
  node index.js --json 0306406152

Exit codes: 0 = every value valid (or a prefix completed), 1 = at least one invalid, 2 = usage error.`;

function format(r) {
  if (r.type.endsWith('prefix')) {
    return `${r.input}  ${r.type}: check digit ${r.checkDigit} -> ${r.completed}`;
  }
  if (r.valid) {
    return `${r.input}  ${r.type}: VALID` + (r.isbn13 ? `  (ISBN-13: ${r.isbn13})` : '');
  }
  const why = r.error || `expected check digit ${r.expectedCheckDigit}`;
  return `${r.input}  ${r.type}: INVALID (${why})`;
}

function main(argv) {
  const args = argv.slice(2);
  if (args.includes('--help') || args.includes('-h')) { console.log(HELP); return 0; }
  const json = args.includes('--json');
  const values = args.filter(a => a !== '--json');
  const unknown = values.filter(a => a.startsWith('-'));
  if (!values.length || unknown.length) {
    console.error(unknown.length ? `Unknown option: ${unknown[0]}\n` : 'No ISBN given.\n');
    console.error(HELP);
    return 2;
  }
  const reports = values.map(inspect);
  if (json) console.log(JSON.stringify(reports, null, 2));
  else reports.forEach(r => console.log(format(r)));
  return reports.every(r => r.valid !== false) ? 0 : 1;
}

if (require.main === module) process.exitCode = main(process.argv);
module.exports = { main, format };
