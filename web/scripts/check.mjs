// Run the actual production bundle in a simulated DOM, without a dev server.
import { readFileSync } from 'node:fs'
import assert from 'node:assert/strict'
import { JSDOM, VirtualConsole } from 'jsdom'
import { setTimeout as wait } from 'node:timers/promises'

const source = readFileSync('portfolio-preview.html', 'utf8')
const errors = []
const vc = new VirtualConsole()
vc.on('jsdomError', (e) => errors.push(e.message)).on('error', (e) => errors.push(String(e)))
const dom = new JSDOM(source, {
  virtualConsole: vc,
  runScripts: 'outside-only',
  pretendToBeVisual: true,
})
const { window: w } = dom,
  { document: d } = w
w.matchMedia = () => ({ matches: true, addEventListener() {}, removeEventListener() {} })
// Supply observer events and check the projected particles without a GPU.
let dots = 0
const coords = []
w.ResizeObserver = class {
  constructor(onSize) {
    this.onSize = onSize
  }
  observe(el) {
    Object.defineProperties(el, {
      offsetWidth: { value: 1280, configurable: true },
      offsetHeight: { value: 600, configurable: true },
    })
    this.onSize()
  }
  disconnect() {}
}
w.IntersectionObserver = class {
  constructor(onVisibility) {
    this.onVisibility = onVisibility
  }
  observe() {
    this.onVisibility([{ isIntersecting: true }])
  }
  disconnect() {}
}
w.HTMLCanvasElement.prototype.getContext = () => ({
  setTransform() {},
  clearRect() {},
  fillRect() {},
  beginPath() {},
  fill() {},
  createRadialGradient: () => ({ addColorStop() {} }),
  arc(x, y, r) {
    assert.ok(Number.isFinite(x + y + r) && r > 0)
    if (!dots) coords.push(x)
    dots++
  },
})
w.HTMLDialogElement.prototype.showModal = function () {
  this.open = true
}
w.HTMLDialogElement.prototype.close = function () {
  this.open = false
}
let prints = 0
w.print = () => prints++
const q = (s) => {
  const e = d.querySelector(s)
  assert.ok(e, 'Missing ' + s)
  return e
}
const click = async (s) => {
  q(s).click()
  await wait(22)
}
const button = (name) => 'button[aria-label="' + name + '"]'
const close = async () => {
  await click(button('Close'))
  assert.equal(d.querySelector('dialog'), null)
}
try {
  for (const script of d.scripts) w.eval(script.textContent)
  for (let i = 0; i < 100 && !d.documentElement.dataset.motion; i++) await wait(20)
  assert.match(q('h1').textContent, /Somnath A/)
  assert.equal(d.documentElement.dataset.motion, 'off')
  assert.ok(q('.portrait img').src.startsWith('data:image/webp'))
  assert.equal(d.querySelectorAll('.skills li img[src^="data:image/svg+xml"]').length, 6)
  for (const link of d.querySelectorAll('a[href^="#"]')) q(link.hash)
  assert.deepEqual(
    Array.from(d.querySelectorAll('footer .social a'), (a) => a.href),
    [
      'mailto:somnathchandran2k02@gmail.com',
      'https://www.linkedin.com/in/somnath2k02/',
      'https://github.com/SomnathChandran',
    ],
  )
  assert.ok(dots > 0)
  await click(button('Enable animation'))
  assert.equal(d.documentElement.dataset.motion, 'on')
  w.dispatchEvent(new w.MouseEvent('pointermove', { clientX: 1150, clientY: 80 }))
  dots = 0
  for (let i = 0; i < 50 && !dots; i++) await wait(10)
  assert.ok(dots > 0 && coords[0] !== coords[1])
  await click(button('Pause animation'))
  await click(button('Switch to light theme'))
  assert.equal(d.documentElement.dataset.theme, 'light')
  await click(button('Switch to dark theme'))
  assert.equal(d.documentElement.dataset.theme, 'dark')
  await click(button('Open menu'))
  assert.equal(d.activeElement, q('nav.open a'))
  d.dispatchEvent(new w.KeyboardEvent('keydown', { key: 'Escape', bubbles: true }))
  await wait(25)
  q(button('Open menu'))
  await click('.actions button')
  q('dialog[open] .resume')
  assert.match(q('.resume').textContent, /Avinya Infotech/)
  await click('.resume button')
  assert.equal(prints, 1)
  await close()
  await click('button[aria-label*="Cutoffer"]')
  const changeName = async (value) => {
    const input = q('#offer')
    Object.getOwnPropertyDescriptor(w.HTMLInputElement.prototype, 'value').set.call(input, value)
    input.dispatchEvent(new w.Event('input', { bubbles: true }))
    await wait(20)
  }
  await changeName(' ')
  q('#name-error')
  assert.equal(q('.demo button').disabled, true)
  await changeName('Winter sale')
  await click('.checkbox input')
  assert.match(q('.demo-result').textContent, /Winter sale.*Draft/)
  await click('.demo button')
  assert.match(q('.demo button').textContent, /Saved/)
  await close()
  await click('button[aria-label*="School Board API"]')
  for (const [index, expected] of [
    [0, 'Lakeview School'],
    [1, '6A'],
    [2, '404 Not Found'],
  ]) {
    const route = q('select')
    route.value = String(index)
    route.dispatchEvent(new w.Event('change', { bubbles: true }))
    await wait(20)
    await click('.demo button')
    assert.ok(q('.response').textContent.includes(expected))
  }
  await close()
  assert.deepEqual(errors, [])
  console.log(
    'PASS — embedded assets, navigation targets, all contact URLs, motion, theme, menu, résumé, print action, form validation and save, three API scenarios, dialog close.',
  )
} finally {
  w.close()
}
