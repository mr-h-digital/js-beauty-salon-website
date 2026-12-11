const test = require('node:test');
const assert = require('node:assert');
const fs = require('node:fs');
const path = require('node:path');
const { NUMBER, buildMessage, whatsappUrl } = require('../js/booking.js');

const root = path.join(__dirname, '..');
const html = fs.readFileSync(path.join(root, 'index.html'), 'utf8');

test('uses the current WhatsApp number from the flyer', () => {
  assert.strictEqual(NUMBER, '27814919771');
  assert.ok(whatsappUrl().startsWith('https://wa.me/27814919771'));
});

test('the outdated number from the old logo appears nowhere', () => {
  for (const f of ['index.html', 'js/booking.js', 'js/main.js', 'README.md']) {
    const p = path.join(root, f);
    if (!fs.existsSync(p)) continue;
    const s = fs.readFileSync(p, 'utf8').replace(/\s/g, '');
    assert.ok(!s.includes('0813992875') && !s.includes('27813992875'), `${f} has the old number`);
  }
});

test('every wa.me link on the page points at the current number', () => {
  const links = html.match(/wa\.me\/\d+/g) || [];
  assert.ok(links.length >= 2);
  for (const l of links) assert.strictEqual(l, 'wa.me/27814919771');
});

test('message includes the details given', () => {
  const m = buildMessage({ name: ' Thandi ', service: 'Long Hair (R100)', when: 'Thu 10am', friend: true });
  assert.match(m, /Name: Thandi\n/);
  assert.match(m, /Service: Long Hair \(R100\)/);
  assert.match(m, /Preferred day & time: Thu 10am/);
  assert.match(m, /bringing a friend/);
});

test('message falls back sensibly when fields are empty', () => {
  const m = buildMessage({});
  assert.match(m, /Name: Not given/);
  assert.match(m, /Service: Not sure yet/);
  assert.doesNotMatch(m, /Preferred day/);
  assert.doesNotMatch(m, /friend/);
});

test('URL encodes the message so it survives special characters', () => {
  const url = whatsappUrl({ name: 'Ané & Co', service: 'Trim', when: '', friend: false });
  const text = decodeURIComponent(url.split('?text=')[1]);
  assert.match(text, /Name: Ané & Co/);
  assert.ok(!url.includes(' ') && !url.includes('\n'));
});

test('price list matches the flyer', () => {
  const expected = { 'Short Hair': 'R60', 'Medium Hair': 'R70', 'Long Hair': 'R100', 'Extra Long Hair': 'R120',
    'Hair Treatment': 'R100', 'Botox (Medium Hair)': 'R250', 'Botox (Long Hair)': 'R350', 'Trim': 'R30' };
  for (const [name, price] of Object.entries(expected)) {
    const esc = name.replace(/[()]/g, '\\$&');
    const re = new RegExp(`<span>${esc}</span><i></i><b>${price}</b>`);
    assert.match(html, re, `${name} should be ${price}`);
  }
});

test('every image the page uses exists and has alt text', () => {
  const imgs = [...html.matchAll(/<img\b[^>]*>/g)].map((m) => m[0]).filter((t) => !/src=""/.test(t));
  assert.ok(imgs.length >= 5);
  for (const tag of imgs) {
    const src = tag.match(/src="([^"]+)"/)[1];
    assert.ok(fs.existsSync(path.join(root, src)), `${src} is missing`);
    assert.match(tag, /\salt="/, `${src} needs an alt attribute`);
    if (/gallery-|jodine/.test(src)) assert.match(tag, /alt="[^"]+"/, `${src} needs descriptive alt text`);
  }
  for (const m of html.matchAll(/data-full="([^"]+)"/g)) assert.ok(fs.existsSync(path.join(root, m[1])));
});
