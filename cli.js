#!/usr/bin/env node
'use strict'
const {readFileSync} = require('node:fs')
const {pseudo, compare} = require('./core')
const read = path => JSON.parse(readFileSync(path === '-' ? 0 : path, 'utf8').replace(/^\uFEFF/, ''))
const [command, first, second, ...rest] = process.argv.slice(2)
const usage = 'localecrash <long|accent|rtl> FILE\nlocalecrash check SOURCE TARGET [--json]\nUse - for stdin once.'

try {
  if (command === '--help' || command === '-h') console.log(usage)
  else if (command === 'check' && first && second && !(first === '-' && second === '-') &&
           (!rest.length || (rest.length === 1 && rest[0] === '--json'))) {
    const issues = compare(read(first), read(second))
    if (rest.length) console.log(JSON.stringify(issues, null, 2))
    else if (!issues.length) console.log('Catalogs match')
    else for (const {code,path,...details} of issues) {
      console.log(code.padEnd(8), JSON.stringify(path), details.expected === undefined ? '' : JSON.stringify(details))
    }
    if (issues.length) process.exitCode = 1
  } else if (first && !second && ['long','rtl','accent'].includes(command)) {
    console.log(JSON.stringify(pseudo(read(first), command), null, 2))
  } else throw Error(usage)
} catch (error) {
  console.error(error.message)
  process.exitCode = 2
}
