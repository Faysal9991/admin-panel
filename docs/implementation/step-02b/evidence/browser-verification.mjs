import { chromium } from 'playwright'
import { randomBytes } from 'node:crypto'
import { mkdir, writeFile } from 'node:fs/promises'
const root = 'http://127.0.0.1:5174'
const out = '/tmp/biho-step02b-browser'
await mkdir(out, { recursive: true })
const browser = await chromium.launch({ headless: true })
const context = await browser.newContext({ colorScheme: 'light', reducedMotion: 'reduce' })
const page = await context.newPage()
const secret = randomBytes(18).toString('base64url')
const accountId = 'a'.repeat(32)
const identity = { account_id: accountId, display_name: 'Test account', contact_email: '', avatar_url: '', username: 'fixture_user', phone: '', phone_verified: false }
let active = null
let installation = null
let loginExpires = 900
let mode = 'valid'
let loginGate = null
let identityGate = null
let refreshSeen = null
let leaks = false
const tokens = []
const requests = []
const unexpected = []
const checks = {}
let expectedNetworkErrors = 0
const check = (condition, message) => { if (!condition) throw new Error(message) }
page.on('pageerror', () => unexpected.push('application page error'))
page.on('console', (message) => {
  const text = message.text()
  if (text.includes(secret) || tokens.some((token) => text.includes(token))) leaks = true
  if (message.type() === 'error') {
    if (/Failed to load resource|net::ERR_FAILED/.test(text)) expectedNetworkErrors++
    else unexpected.push('unexpected console error')
  }
})
await context.route('**/api/v1/**', async (route) => {
  const req = route.request()
  const path = new URL(req.url()).pathname
  requests.push({ method: req.method(), path })
  const requestId = req.headers()['x-request-id']
  check(/^[A-Za-z0-9_-]{1,64}$/.test(requestId ?? ''), 'Missing request correlation')
  const reply = (code, data, status = 200) => route.fulfill({ status, headers: { 'Content-Type': 'application/json', 'X-Request-ID': requestId, 'Cache-Control': 'no-store' }, body: JSON.stringify(status < 300 ? { success: true, code, data, request_id: requestId } : { success: false, code, message: data, request_id: requestId }) })
  const bound = () => active && req.headers().authorization === `Bearer ${active.access_token}` && req.headers()['x-installation-id'] === installation
  const issue = () => {
    active = { access_token: randomBytes(32).toString('base64url'), refresh_token: randomBytes(32).toString('base64url'), account_id: accountId, expires_in: loginExpires }
    tokens.push(active.access_token, active.refresh_token)
  }
  if (path === '/api/v1/auth/password/login' && req.method() === 'POST') {
    const body = req.postDataJSON()
    check(Object.keys(body).sort().join(',') === 'identifier,installation_id,password', 'Unexpected login DTO')
    check(/^[0-9a-f]{32}$/.test(body.installation_id), 'Invalid installation format')
    check(body.identifier === 'fixture_user' && body.password === secret, 'Unexpected isolated login inputs')
    check(!installation || installation === body.installation_id, 'Installation unexpectedly rotated')
    installation = body.installation_id
    if (mode === 'invalid') return reply('UNAUTHENTICATED', 'Authentication required', 401)
    if (loginGate) await loginGate
    issue()
    return reply('AUTHENTICATED', active)
  }
  if (path === '/api/v1/identity/me' && req.method() === 'GET') {
    if (!bound()) return reply('UNAUTHENTICATED', 'Authentication required', 401)
    if (identityGate) await identityGate
    return reply('IDENTITY_FETCHED', identity)
  }
  if (path === '/api/v1/auth/refresh' && req.method() === 'POST') {
    const body = req.postDataJSON()
    check(active && body.refresh_token === active.refresh_token && body.installation_id === installation, 'Refresh consumed an unexpected pair')
    issue()
    active.expires_in = 900
    if (mode === 'refresh-fail') { refreshSeen?.(); return route.abort('failed') }
    await reply('SESSION_REFRESHED', active)
    refreshSeen?.()
    return
  }
  if (['/api/v1/auth/logout','/api/v1/auth/logout-all'].includes(path) && req.method() === 'POST') {
    check(bound(), 'Logout did not use current installation-bound access')
    check(JSON.stringify(req.postDataJSON()) === '{}', 'Logout body must be empty')
    if (mode === 'logout-fail') return reply('SERVICE_UNAVAILABLE', 'Service temporarily unavailable', 503)
    active = null
    return reply('LOGGED_OUT', { logged_out: true })
  }
  unexpected.push('unsupported API request')
  return route.abort('blockedbyclient')
})
const password = () => page.getByLabel('Password', { exact: true })
async function fillAndSubmit() {
  await page.getByLabel('Username or phone number', { exact: true }).fill('fixture_user')
  await password().fill(secret)
  await password().press('Enter')
}
async function login() {
  mode = 'valid'; loginGate = null; identityGate = null
  await fillAndSubmit()
  await page.getByText('Identity verified', { exact: true }).waitFor()
}
try {
  await page.goto(root, { waitUntil: 'networkidle' })
  await page.getByRole('heading', { name: 'Welcome back' }).waitFor()
  check((await page.title()) === 'Biho Live Admin Console', 'Incorrect title')
  check(page.url().includes('/sign-in'), 'Anonymous route did not deny access')
  check(requests.length === 0, 'Unexpected startup API requests')
  for (const theme of ['light','dark']) {
    await page.emulateMedia({ colorScheme: theme, reducedMotion: 'reduce' })
    await page.waitForFunction((expected) => document.documentElement.classList.contains(expected), theme)
    await page.waitForTimeout(200) // Allow inherited color transitions to finish before visual capture.
    for (const [size,width,height] of [['desktop',1440,1000],['mobile',390,844]]) {
      await page.setViewportSize({ width, height })
      check(!await page.evaluate(() => document.documentElement.scrollWidth > innerWidth), 'Horizontal overflow')
      await page.screenshot({ path: `${out}/${theme}-${size}.png`, fullPage: true })
    }
  }
  checks.layouts = 'desktop/mobile light/dark; no overflow'
  await page.getByLabel('Username or phone number', { exact: true }).focus()
  await page.keyboard.press('Tab')
  check(await password().evaluate((element) => element === document.activeElement), 'Password is not keyboard reachable')
  await page.keyboard.press('Tab')
  check(await page.getByRole('button', { name: 'Show password', exact: true }).evaluate((element) => element === document.activeElement), 'Visibility toggle is not keyboard reachable')
  await page.setViewportSize({ width: 1440, height: 1000 })
  await page.getByRole('button', { name: 'Toggle theme' }).click()
  await page.getByRole('menuitem', { name: 'Light', exact: true }).click()
  await page.getByRole('button', { name: 'Sign in', exact: true }).click()
  await page.getByText('Enter your password (at most 128 UTF-8 bytes).', { exact: true }).waitFor()
  check(requests.length === 0, 'Invalid form sent a request')
  await page.getByLabel('Username or phone number', { exact: true }).fill('fixture_user')
  await password().fill(secret)
  await page.getByRole('button', { name: 'Show password', exact: true }).click()
  check(await password().getAttribute('type') === 'text', 'Visibility toggle failed')
  await page.getByRole('button', { name: 'Hide password', exact: true }).click()
  check(await password().getAttribute('type') === 'password', 'Password was not hidden again')
  mode = 'invalid'
  await password().press('Enter')
  await page.getByText('The username or phone number and password could not be verified.', { exact: true }).waitFor()
  await password().waitFor({ state: 'visible' })
  await page.waitForFunction(() => document.querySelector('input[name=password]')?.value === '')
  await page.getByLabel('Username or phone number', { exact: true }).fill('')
  await page.screenshot({ path: `${out}/safe-error-desktop.png`, fullPage: true })
  checks.validationAndErrors = 'required fields; invalid credentials; password cleared; no raw exception'
  mode = 'valid'; loginExpires = 5
  let releaseLogin, releaseIdentity
  loginGate = new Promise((resolve) => { releaseLogin = resolve })
  identityGate = new Promise((resolve) => { releaseIdentity = resolve })
  await fillAndSubmit()
  await page.getByRole('button', { name: 'Signing in…', exact: true }).waitFor()
  check(await page.getByRole('button', { name: 'Signing in…', exact: true }).isDisabled(), 'Login did not disable submission')
  releaseLogin()
  await page.getByRole('button', { name: 'Verifying identity…', exact: true }).waitFor()
  check(await page.locator('[data-sidebar=sidebar]').count() === 0, 'Administrative shell exposed')
  releaseIdentity(); loginGate = null; identityGate = null
  await page.getByText('Identity verified', { exact: true }).waitFor()
  await page.screenshot({ path: `${out}/holding-desktop.png`, fullPage: true })
  checks.keyboardAndLoading = 'keyboard submit; disabled loading; identity pending before holding'
  const markup = await page.content()
  check(!markup.includes(secret) && !tokens.some((token) => page.url().includes(token) || markup.includes(token)), 'Secret exposed in page or URL')
  const renewed = new Promise((resolve) => { refreshSeen = resolve })
  await renewed
  await page.getByText('Identity verified', { exact: true }).waitFor()
  checks.refreshRotation = 'automatic expiry; one rotating refresh; fresh identity read'
  await page.getByRole('button', { name: 'Sign out', exact: true }).click()
  await page.getByText('This server session was revoked. You are signed out.', { exact: true }).waitFor()
  checks.currentLogout = 'confirmed acknowledgement'
  loginExpires = 900
  await login()
  await page.evaluate(() => { history.pushState(null, '', '/admin/users'); dispatchEvent(new PopStateEvent('popstate')) })
  await page.getByText('Oops! Page Not Found!', { exact: true }).waitFor()
  check(await page.locator('[data-sidebar=sidebar]').count() === 0, 'Administrative content exposed')
  await page.evaluate(() => { history.pushState(null, '', '/'); dispatchEvent(new PopStateEvent('popstate')) })
  await page.getByText('Identity verified', { exact: true }).waitFor()
  checks.ordinaryAccount = 'own holding only; /admin/users unavailable while authenticated'
  const allBefore = requests.filter((r) => r.path.endsWith('/logout-all')).length
  await page.getByRole('button', { name: 'Sign out all sessions', exact: true }).click()
  await page.getByRole('button', { name: 'Cancel', exact: true }).click()
  check(requests.filter((r) => r.path.endsWith('/logout-all')).length === allBefore, 'Logout-all ran before confirmation')
  await page.getByRole('button', { name: 'Sign out all sessions', exact: true }).click()
  await page.getByRole('alertdialog').getByRole('button', { name: 'Sign out all sessions', exact: true }).click()
  await page.getByText('All account sessions were revoked. You are signed out.', { exact: true }).waitFor()
  checks.logoutAll = 'cancel sends nothing; explicit confirmation required; acknowledgement distinct'
  await login()
  const storage = await page.evaluate(() => ({ localKeys: Object.keys(localStorage), sessionKeys: Object.keys(sessionStorage), installationValid: /^[0-9a-f]{32}$/.test(localStorage.getItem('biho.installation-id') ?? '') }))
  check(storage.localKeys.every((key) => key === 'biho.installation-id') && storage.sessionKeys.length === 0 && storage.installationValid, 'Unexpected authentication persistence')
  check(!tokens.some((token) => page.url().includes(token) || false), 'Token in URL')
  await page.reload({ waitUntil: 'networkidle' })
  await page.getByRole('heading', { name: 'Welcome back' }).waitFor()
  checks.reload = 'requires authentication; non-secret installation remains stable'
  mode = 'valid'; loginExpires = 2
  await fillAndSubmit()
  await page.getByText('Identity verified', { exact: true }).waitFor()
  mode = 'refresh-fail'
  const failedRefresh = new Promise((resolve) => { refreshSeen = resolve })
  await failedRefresh
  await page.getByText('Session renewal could not be confirmed. Please sign in again.', { exact: true }).waitFor()
  checks.ambiguousRefresh = 'lost response ends local access; no refresh replay'
  loginExpires = 900
  await login()
  mode = 'logout-fail'
  await page.getByRole('button', { name: 'Sign out', exact: true }).click()
  await page.getByText('Local access was cleared. Server session revocation could not be confirmed.', { exact: true }).waitFor()
  checks.unconfirmedLogout = 'local cleanup distinguished from server revocation'
  check(!leaks && unexpected.length === 0, 'Unexpected application error or secret logging')
  const counts = Object.fromEntries([...new Set(requests.map((r) => r.path))].map((path) => [path, requests.filter((r) => r.path === path).length]))
  check(counts['/api/v1/auth/refresh'] === 2, 'Unexpected refresh replay')
  process.stdout.write(JSON.stringify({ verification: 'ISOLATED_BROWSER_FIXTURES_ONLY', connectedBackend: 'NOT TESTED', url: root, checks, counts, storage, unexpectedErrors: unexpected, secretLeaks: leaks, expectedNetworkErrors, screenshots: ['light-desktop','dark-desktop','light-mobile','dark-mobile','safe-error-desktop','holding-desktop'].map((name) => name+'.png') }, null, 2))
} finally { await browser.close() }
