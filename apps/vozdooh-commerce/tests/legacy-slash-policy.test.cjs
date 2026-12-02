/* eslint-disable @typescript-eslint/no-require-imports -- Dependency-free routing configuration regression. */
const { test } = require('node:test')
const assert = require('node:assert/strict')
const fs = require('node:fs')
const vm = require('node:vm')
const path = require('node:path')

test('slash normalization exempts exactly the thirteen legacy paths and preserves other routes', () => {
  const proxy = fs.readFileSync(path.join(__dirname, '../proxy.ts'), 'utf8')
  const config = fs.readFileSync(path.join(__dirname, '../next.config.ts'), 'utf8')
  const legacyPaths = [...proxy.matchAll(/^  \['([^']+)', '[^']+'\],$/gm)].map(match => match[1])
  assert.equal(legacyPaths.length, 13)
  const sourceLiteral = config.match(/source: ('[^']*kontakty[^']*')/)[1]
  const source = vm.runInNewContext(sourceLiteral)
  const slashRule = new RegExp(`^${source.replace('/:path(', '/(')}$`)
  for (const legacy of legacyPaths) {
    assert.equal(slashRule.test(`${legacy}/`), false, legacy)
    for (const negative of [`${legacy}/child/`, `${legacy}-other/`, `${legacy.toUpperCase()}/`, `${legacy.replace('.html', 'Xhtml')}/`].filter(value => value !== `${legacy}/`)) {
      assert.equal(slashRule.test(negative), true, negative)
    }
  }
  for (const route of ['/catalog/', '/checkout/', '/cart/', '/api/payments/ozon/notification/', '/delivery/', '/contacts/']) {
    assert.equal(slashRule.test(route), true, route)
  }
  assert.match(config, /skipTrailingSlashRedirect: true/)
  assert.match(config, /destination: '\/:path',\s+permanent: true/)
})
