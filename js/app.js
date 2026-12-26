import { supabase } from './supabase.js'
const $ = s => document.querySelector(s)
const page = document.body.dataset.page
const links = [['Home','/#home'],['Features','/#features'],['How It Works','/#how'],['Pricing','/#pricing'],['FAQ','/#faq']]
const a = ([t, h]) => `<a href="${h}">${t}</a>`
let user = null, leaving = false

$('#nav').innerHTML = `<header class="glass"><a class="logo" href="/"><img src="/mvp-logo.png" alt="MVP WebView Builder logo">WebView Builder</a>
<nav class="desk">${links.map(a).join('')}<span class="acct"></span></nav>
<button id="open" aria-label="Open menu" aria-expanded="false">☰</button></header>
<div id="overlay"></div><aside id="drawer" aria-label="Menu" inert>
<button id="close" aria-label="Close menu">✕</button><div class="user"></div>${links.map(a).join('')}<div class="acct"></div></aside>`

function menu(open) {
  document.body.classList.toggle('open', open)
  $('#drawer').inert = !open
  $('#open').setAttribute('aria-expanded', open)
  ;(open ? $('#close') : $('#open')).focus({ preventScroll: true })
}
$('#open').onclick = () => menu(true)
$('#close').onclick = $('#overlay').onclick = () => menu(false)
$('#drawer').addEventListener('click', e => e.target.closest('a') && menu(false))
addEventListener('keydown', e => e.key === 'Escape' && document.body.classList.contains('open') && menu(false))
if ($('#year')) $('#year').textContent = new Date().getFullYear()

const say = (text, type = '') => { const m = $('#msg'); if (m) { m.textContent = text; m.className = type } }

function showUser() {
  document.querySelectorAll('.acct').forEach(el => {
    el.innerHTML = (user ? [['Dashboard','/dashboard'],['My Apps','/dashboard#apps']] : [['Sign In','/login'],['Sign Up','/signup']]).map(a).join('')
    if (!user) return
    const b = document.createElement('button')
    b.textContent = 'Logout'
    b.onclick = async () => {
      leaving = true
      const { error } = await supabase.auth.signOut()
      if (error) { leaving = false; alert(error.message) } else location.assign('/')
    }
    el.append(b)
  })
  document.querySelectorAll('.user').forEach(el => {
    el.replaceChildren()
    if (!user) return
    const url = user.user_metadata?.avatar_url
    const pic = document.createElement(url ? 'img' : 'i')
    if (url) { pic.src = url; pic.alt = ''; pic.referrerPolicy = 'no-referrer' }
    else pic.textContent = (user.email || '?')[0].toUpperCase()
    const email = document.createElement('span')
    email.textContent = user.email
    el.append(pic, email)
  })
}

async function loadApps() {
  const { data, error } = await supabase.from('apps').select('*').order('created_at', { ascending: false })
  if (error) return say(error.message, 'error')
  const items = data.map(app => {
    const li = document.createElement('li'); li.className = 'glass'
    for (const [tag, text] of [['h3', app.app_name], ['p', app.website_url], ['small', app.status]]) {
      const el = document.createElement(tag); el.textContent = text; li.append(el)
    }
    return li
  })
  if (!items.length) { const li = document.createElement('li'); li.textContent = 'No apps yet. Create your first one above.'; items.push(li) }
  $('#list').replaceChildren(...items)
}

function authPage() {
  const redirectTo = 'https://webview-maker-two.vercel.app/'
  const oauthError = new URLSearchParams(location.search).get('error_description')
  if (oauthError) say(oauthError, 'error')
  const run = async (task) => {
    const buttons = document.querySelectorAll('main button')
    buttons.forEach(b => b.disabled = true); say('Please wait…')
    try {
      const { error, data } = await task()
      if (error) throw error
      if (data.url) return // Google redirect in progress
      if (data.session) { say('Success. Opening your dashboard…', 'ok'); location.assign('https://webview-maker-two.vercel.app/') }
      else say('Check your email to confirm your account. If you already have one, sign in.', 'ok')
    } catch (e) { say(e.message, 'error') }
    buttons.forEach(b => b.disabled = false)
  }
  $('#auth').onsubmit = e => {
    e.preventDefault()
    const c = Object.fromEntries(new FormData(e.target))
    run(() => page === 'signup'
      ? supabase.auth.signUp({ ...c, options: { emailRedirectTo: redirectTo } })
      : supabase.auth.signInWithPassword(c))
  }
  $('#google').onclick = () => run(() => supabase.auth.signInWithOAuth({ provider: 'google', options: { redirectTo } }))
}

function dashboard() {
  say(''); $('#private').hidden = false; loadApps()
  $('#create').onsubmit = async e => {
    e.preventDefault()
    const form = e.target, button = form.querySelector('button')
    const app_name = form.app_name.value.trim(), website_url = form.website_url.value.trim()
    if (!app_name || !/^https?:\/\//i.test(website_url)) return say('Enter a name and a URL starting with http:// or https://', 'error')
    button.disabled = true; say('Saving…')
    const { error } = await supabase.from('apps').insert({ app_name, website_url, user_id: user.id })
    button.disabled = false
    if (error) return say(error.message, 'error')
    form.reset(); say('App saved as a draft.', 'ok'); loadApps()
  }
}

async function init() {
  showUser()
  if (!supabase) {
    say('Supabase is not configured. Add the two VITE_ variables and restart.', 'error')
    document.querySelectorAll('main button').forEach(b => b.disabled = true)
    return
  }
  const { data: { session } } = await supabase.auth.getSession()
  user = session?.user ?? null
  if (page === 'dashboard' && !user) return location.replace('/login')
  if ((page === 'login' || page === 'signup') && user) return location.replace('https://webview-maker-two.vercel.app/')
  showUser()
  supabase.auth.onAuthStateChange((event, s) => {
    user = s?.user ?? null
    showUser()
    if (event === 'SIGNED_OUT' && page === 'dashboard' && !leaving) location.replace('/login')
  })
  if (page === 'login' || page === 'signup') authPage()
  if (page === 'dashboard') dashboard()
}
init()
