import assert from 'node:assert/strict';
import test from 'node:test';
import { isMonitoredCommercialPath, REQUIRED_ROBOTS_DISALLOWS } from '../lib/seo/amursk-commercial-audit-paths';

test('SEO audit includes commercial categories of all three Amursk stores', () => {
  for (const path of ['/amper/kabel-i-provod/', '/ventil/truby/', '/metiz-market/metizy/']) {
    assert.equal(isMonitoredCommercialPath(path), true, path);
  }
});
test('retains regional routes, but excludes other sites, Miska and private pages', () => {
  for (const path of ['/stores/amursk/', '/stores/amursk/amper/']) {
    assert.equal(isMonitoredCommercialPath(path), true, path);
  }
  for (const path of [
    '/stores/', '/miska/korm/', '/amper/', '/ventil/', '/metiz-market/',
    '/catalog/amper/', '/api/debug/', '/amper/kabel-i-provod/other/', '/amper/foo?x=1',
    'https://amurskmarket.ru/amper/kabel-i-provod/', '/stores/amursk/other/deeper/',
  ]) {
    assert.equal(isMonitoredCommercialPath(path), false, path);
  }
});

test("robots policy does not disallow essential Next.js CSS/JS", () => {
  assert.deepEqual([...REQUIRED_ROBOTS_DISALLOWS], ["/api/", "/admin/", "/preview/", "/directus/"]);
});
