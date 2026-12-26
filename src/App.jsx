import React, { useEffect, useMemo, useState } from 'react'
import { categories, prompts } from './data.js'

const pages = ['About Us', 'Contact Us', 'Privacy Policy', 'Terms of Use']
const basePath = import.meta.env.BASE_URL.replace(/\/$/, '')
const currentPage = () => {
  const pathname = window.location.pathname
  const route = basePath && pathname.startsWith(basePath) ? pathname.slice(basePath.length) : pathname
  return `/${route.replace(/^\/+/, '')}`
}

function Icon({ name, size = 18, ...props }) {
  const paths = {
    search: <><circle cx="11" cy="11" r="7" /><path d="m20 20-4-4" /></>,
    sun: <><circle cx="12" cy="12" r="4" /><path d="M12 2v2m0 16v2M4.93 4.93l1.42 1.42m11.3 11.3 1.42 1.42M2 12h2m16 0h2M4.93 19.07l1.42-1.42m11.3-11.3 1.42-1.42" /></>,
    moon: <path d="M20.9 13A9 9 0 0 1 11 3.1 9 9 0 1 0 20.9 13Z" />,
    copy: <><rect x="8" y="8" width="12" height="12" rx="2" /><path d="M16 8V5a2 2 0 0 0-2-2H5a2 2 0 0 0-2 2v9a2 2 0 0 0 2 2h3" /></>,
    check: <path d="m5 12 4 4L19 6" />,
    arrow: <><path d="M7 17 17 7M7 7h10v10" /></>,
    wand: <><path d="m15 4 5 5M4 20 17 7M8 5l.7 2.3L11 8l-2.3.7L8 11l-.7-2.3L5 8l2.3-.7L8 5Zm9 8 .9 2.1L20 16l-2.1.9L17 19l-.9-2.1L14 16l2.1-.9L17 13Z" /></>,
  }
  return <svg aria-hidden="true" width={size} height={size} viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.7" strokeLinecap="round" strokeLinejoin="round" {...props}>{paths[name]}</svg>
}

function App() {
  const [dark, setDark] = useState(() => localStorage.getItem('promptvault-theme') === 'dark')
  const [page, setPage] = useState(currentPage)
  const [category, setCategory] = useState('All prompts')
  const [query, setQuery] = useState('')
  const [toast, setToast] = useState('')

  useEffect(() => {
    document.documentElement.dataset.theme = dark ? 'dark' : 'light'
    localStorage.setItem('promptvault-theme', dark ? 'dark' : 'light')
  }, [dark])

  useEffect(() => {
    const handlePop = () => setPage(currentPage())
    window.addEventListener('popstate', handlePop)
    return () => window.removeEventListener('popstate', handlePop)
  }, [])

  useEffect(() => {
    if (!toast) return undefined
    const timeout = window.setTimeout(() => setToast(''), 2600)
    return () => window.clearTimeout(timeout)
  }, [toast])

  const navigate = (path) => {
    const [route, hash = ''] = path.split('#')
    window.history.pushState({}, '', `${basePath}${route}${hash ? `#${hash}` : ''}`)
    setPage(path)
    window.scrollTo({ top: 0, behavior: 'smooth' })
  }

  const visiblePrompts = useMemo(() => prompts.filter((prompt) => {
    const matchesCategory = category === 'All prompts' || prompt.category === category
    const needle = query.trim().toLowerCase()
    const matchesSearch = !needle || `${prompt.title} ${prompt.category} ${prompt.model} ${prompt.description} ${prompt.text}`.toLowerCase().includes(needle)
    return matchesCategory && matchesSearch
  }), [category, query])

  const copyText = async (text, label = 'Copied to clipboard') => {
    try {
      await navigator.clipboard.writeText(text)
      setToast(label)
    } catch {
      setToast('Clipboard access unavailable — please copy manually')
    }
  }

  const isTools = page === '/tools'
  const activeLegal = pages.find((item) => `/${item.toLowerCase().replaceAll(' ', '-')}` === page)

  return (
    <div className="app-shell">
      <header className="topbar">
        <a className="brand" href="/" onClick={(event) => { event.preventDefault(); navigate('/') }}>
          <span className="brand-mark"><span /></span>
          <span>prompt<span className="brand-accent">vault</span></span>
        </a>
        <nav className="main-nav" aria-label="Main navigation">
          <a className={!isTools && !activeLegal ? 'nav-link active' : 'nav-link'} href="/" onClick={(event) => { event.preventDefault(); navigate('/') }}>Explore</a>
          <a className={isTools ? 'nav-link active' : 'nav-link'} href="/tools" onClick={(event) => { event.preventDefault(); navigate('/tools') }}>Creator tools <span className="new-pill">NEW</span></a>
          <a className="nav-link about-link" href="/#about" onClick={(event) => { event.preventDefault(); navigate('/#about'); document.getElementById('about')?.scrollIntoView({ behavior: 'smooth' }) }}>About</a>
        </nav>
        <button className="theme-toggle" onClick={() => setDark(!dark)} aria-label={`Switch to ${dark ? 'light' : 'dark'} theme`}>
          <Icon name={dark ? 'sun' : 'moon'} size={17} /><span className="theme-label">{dark ? 'Light mode' : 'Dark mode'}</span>
        </button>
      </header>

      <main>
        {isTools ? <ToolsPage copyText={copyText} /> : activeLegal ? <LegalPage page={activeLegal} /> : (
          <>
            <section className="hero">
              <div className="hero-content">
                <div className="eyebrow"><span className="eyebrow-spark">✳</span> YOUR CREATIVE EDGE, IN ONE PLACE</div>
                <h1>Good ideas deserve<br /> <span>a better prompt.</span></h1>
                <p className="hero-copy">Thoughtfully crafted prompts and handy tools to help you<br className="desktop-break" /> make more of every conversation with AI.</p>
                <div className="hero-actions">
                  <button className="button-primary" onClick={() => document.getElementById('directory')?.scrollIntoView({ behavior: 'smooth' })}>Explore prompts <Icon name="arrow" size={16} /></button>
                  <button className="button-quiet" onClick={() => navigate('/tools')}>Try creator tools <span>→</span></button>
                </div>
                <div className="hero-proof"><span className="proof-avatars"><i>✦</i><i>✳</i><i>✧</i></span><span>Made for curious minds &amp; makers</span><span className="proof-separator">·</span><span><b>Free</b> to explore</span></div>
              </div>
              <div className="hero-art" aria-hidden="true">
                <div className="orbit orbit-one" /><div className="orbit orbit-two" />
                <div className="float-card float-card-top"><span className="float-card-icon purple">✳</span><span><b>Think bigger</b><small>Start with the right question</small></span><span className="float-check">✓</span></div>
                <div className="prompt-window">
                  <div className="window-header"><span className="window-dot" /><span className="window-dot" /><span className="window-dot" /><span className="window-title">a little inspiration</span><span className="window-menu">···</span></div>
                  <div className="window-content"><span className="window-kicker">YOUR NEXT BIG IDEA</span><h3>What if you<br />started with…</h3><div className="typing-line"><span>“How might we</span><i>?</i><b /></div><div className="window-divider" /><div className="window-bottom"><span className="mini-orb">✦</span><span>Made to spark something good</span><span className="window-arrow">↗</span></div></div>
                </div>
                <div className="float-card float-card-bottom"><span className="tiny-wand"><Icon name="wand" size={17} /></span><span><b>Less blank-page energy</b><small>More making things happen</small></span></div>
                <span className="art-star star-one">✦</span><span className="art-star star-two">✳</span>
              </div>
            </section>

            <section className="directory-section" id="directory">
              <div className="section-heading">
                <div><div className="section-kicker">THE PROMPT LIBRARY</div><h2>A little help with <span>your next big thing.</span></h2><p>Pick a prompt, make it yours, and see where it takes you.</p></div>
                <div className="prompt-count"><b>{visiblePrompts.length.toString().padStart(2, '0')}</b><span>prompts<br />to explore</span></div>
              </div>
              <div className="directory-controls">
                <div className="category-scroller" role="tablist" aria-label="Filter by category">
                  {categories.map((item) => <button key={item} role="tab" aria-selected={category === item} className={`category-chip ${category === item ? 'selected' : ''}`} onClick={() => setCategory(item)}>{item}</button>)}
                </div>
                <label className="search-box"><Icon name="search" size={17} /><input value={query} onChange={(event) => setQuery(event.target.value)} placeholder="Find a prompt..." aria-label="Search prompts" />{query && <button className="clear-search" onClick={() => setQuery('')} aria-label="Clear search">×</button>}</label>
              </div>
              {visiblePrompts.length ? <div className="prompt-grid">{visiblePrompts.map((prompt, index) => <PromptCard key={prompt.id} prompt={prompt} index={index} onCopy={copyText} />)}</div> : <div className="empty-state"><span>⌕</span><h3>No prompts found just yet</h3><p>Try another search or category. Your next great idea is still out there.</p><button className="button-secondary" onClick={() => { setQuery(''); setCategory('All prompts') }}>Clear filters</button></div>}
            </section>

            <section className="tool-banner"><div className="banner-icon"><Icon name="wand" size={22} /></div><div><span className="banner-label">A LITTLE SOMETHING EXTRA</span><h2>Made something? Make it <span>shine.</span></h2><p>Polish your video tags or put together a proposal that gets noticed.</p></div><button className="button-primary" onClick={() => navigate('/tools')}>Meet your creator tools <Icon name="arrow" size={16} /></button><div className="banner-decoration">✳</div></section>

            <section className="creator-section" id="about">
              <div className="creator-intro"><div className="section-kicker">THE PERSON BEHIND THE PROMPTS</div><h2>Built with curiosity.<br /><span>Made for creators.</span></h2><p>I’m Nabi Bakhsh Shahani—a BS IT graduate, web app developer, and content creator. PromptVault brings together my love of building useful web experiences and making creative work a little easier.</p><button className="creator-link" onClick={() => navigate('/tools')}>Explore creator tools <Icon name="arrow" size={14} /></button></div>
              <div className="creator-card"><div className="creator-avatar"><img src={`${import.meta.env.BASE_URL}nabi-bakhsh-shahani.png`} alt="Nabi Bakhsh Shahani" /></div><div className="creator-details"><span className="creator-tag">A LITTLE ABOUT ME</span><h3>Nabi Bakhsh Shahani</h3><p>BS IT graduate, web app developer, and content creator. I enjoy turning useful ideas into thoughtful digital experiences.</p><div className="creator-skills"><span>BS IT Graduate</span><span>Web App Developer</span><span>Content Creator</span></div></div><span className="creator-card-mark">PROMPTVAULT<span>.</span></span></div>
            </section>
          </>
        )}
      </main>

      <footer className="footer">
        <div className="footer-top"><a className="brand footer-brand" href="/" onClick={(event) => { event.preventDefault(); navigate('/') }}><span className="brand-mark"><span /></span><span>prompt<span className="brand-accent">vault</span></span></a><p>Make room for better ideas.</p><div className="footer-nav">{pages.map((item) => <a key={item} href={`/${item.toLowerCase().replaceAll(' ', '-')}`} onClick={(event) => { event.preventDefault(); navigate(`/${item.toLowerCase().replaceAll(' ', '-')}`) }}>{item}</a>)}</div></div>
        <div className="footer-bottom"><span>© {new Date().getFullYear()} PromptVault. Made with curiosity.</span><span>Thoughtfully made by <b>Nabi Bakhsh Shahani</b></span><span className="footer-note">AI is a tool. Your ideas are the magic.</span></div>
      </footer>
      {toast && <div className="toast" role="status"><span className="toast-check"><Icon name="check" size={14} /></span>{toast}</div>}
    </div>
  )
}

function PromptCard({ prompt, index, onCopy }) {
  return <article className={`prompt-card card-${index % 4}`}>
    <div className="card-top"><span className={`category-icon ${prompt.color}`}>{prompt.icon}</span><span className={`model-tag ${prompt.model.toLowerCase()}`}>{prompt.model}</span></div>
    <div className="card-category">{prompt.category}</div><h3>{prompt.title}</h3><p className="card-description">{prompt.description}</p>
    <div className="prompt-preview">{prompt.text}</div>
    <div className="card-bottom"><span className="prompt-length"><span className="length-dot" /> Ready to use</span><button className="copy-button" onClick={() => onCopy(prompt.text, 'Prompt copied!')}><Icon name="copy" size={15} /> Copy prompt</button></div>
  </article>
}

function ToolsPage({ copyText }) {
  const [topic, setTopic] = useState('')
  const [niche, setNiche] = useState('')
  const [skill, setSkill] = useState('')
  const [pastResult, setPastResult] = useState('')
  const [result, setResult] = useState('')
  const [tool, setTool] = useState('youtube')
  const formattedTopic = topic.trim().replace(/\s+/g, ' ').replace(/[.!?]+$/, '').toLowerCase().replace(/\b[a-z]/g, (letter) => letter.toUpperCase())
  const tags = formattedTopic ? [...new Set([formattedTopic, ...formattedTopic.split(' ').filter((word) => word.length > 2), 'How To', 'Tips', 'Tutorial'])].join(', ') : ''

  const buildProposal = (event) => {
    event.preventDefault()
    if (!niche.trim() || !skill.trim() || !pastResult.trim()) return
    setResult(`Hi there,\n\nI read your project details and understand you’re looking for support with ${niche.trim()}. My focus is ${skill.trim}, with an emphasis on thoughtful, reliable work and clear communication.\n\nIn a recent project, I ${pastResult.trim()}. I’d bring the same care and focus to helping you reach your goals.\n\nWould you be open to a quick chat about what success looks like for this project?\n\nBest,\nNabi`)
  }

  return <section className="tools-page">
    <div className="tools-heading"><div className="eyebrow"><span className="eyebrow-spark">✳</span> THE CREATOR TOOLKIT</div><h1>Small tools.<br /><span>Big momentum.</span></h1><p>Less fiddling with formatting. More time for the work you love.</p></div>
    <div className="tool-tabs"><button className={tool === 'youtube' ? 'tool-tab selected' : 'tool-tab'} onClick={() => { setTool('youtube'); setResult('') }}><span>▶</span> YouTube formatter</button><button className={tool === 'upwork' ? 'tool-tab selected' : 'tool-tab'} onClick={() => { setTool('upwork'); setResult('') }}><span>↗</span> Proposal builder</button></div>
    {tool === 'youtube' ? <div className="tool-workspace"><div className="tool-form-panel"><span className="tool-step">01 — VIDEO DETAILS</span><h2>Let’s get those tags ready.</h2><p>Give us a topic and we’ll turn it into tidy, copy-ready tags.</p><label className="field-label" htmlFor="video-topic">What’s your video about?</label><input id="video-topic" className="text-field" value={topic} onChange={(event) => setTopic(event.target.value)} placeholder="e.g. Easy homemade sourdough bread" /><div className="field-hint">We’ll clean up spacing, capitalize, and format your tags.</div><button className="button-primary full-button" disabled={!formattedTopic} onClick={() => setResult(tags)}>Format my tags <Icon name="arrow" size={16} /></button></div><div className="tool-output-panel"><div className="output-top"><span className="output-label">YOUR COPY-READY TAGS</span><span className="output-status"><i /> {result ? 'READY' : 'WAITING FOR TOPIC'}</span></div><div className={`output-content ${!result ? 'muted-output' : ''}`}>{result || 'Your polished video tags will appear here. Add a topic to get started.'}</div><div className="output-footer"><span>{result ? `${result.split(',').length} tags · Comma-separated` : 'Nothing generated yet'}</span>{result && <button className="copy-button" onClick={() => copyText(result, 'Tags copied!')}><Icon name="copy" size={15} /> Copy tags</button>}</div></div></div> : <div className="tool-workspace proposal-workspace"><form className="tool-form-panel" onSubmit={buildProposal}><span className="tool-step">01 — YOUR PROJECT</span><h2>Start with the good stuff.</h2><p>A few details make this proposal feel like it’s actually yours.</p><label className="field-label" htmlFor="client-niche">What does the client need help with?</label><input id="client-niche" className="text-field" value={niche} onChange={(event) => setNiche(event.target.value)} placeholder="e.g. A small business website redesign" required /><label className="field-label spaced-label" htmlFor="your-skill">Your relevant skill</label><input id="your-skill" className="text-field" value={skill} onChange={(event) => setSkill(event.target.value)} placeholder="e.g. React development" required /><label className="field-label spaced-label" htmlFor="past-result">A result you’ve achieved</label><input id="past-result" className="text-field" value={pastResult} onChange={(event) => setPastResult(event.target.value)} placeholder="e.g. helped a local shop increase online sales" required /><div className="field-hint">Use a real, specific result. Keep it honest and personal.</div><button className="button-primary full-button" type="submit">Build my structure <Icon name="arrow" size={16} /></button></form><div className="tool-output-panel proposal-output"><div className="output-top"><span className="output-label">YOUR PROPOSAL STARTER</span><span className="output-status"><i /> {result ? 'READY TO PERSONALIZE' : 'YOUR DRAFT WILL SHOW HERE'}</span></div><textarea className={`proposal-result ${!result ? 'muted-output' : ''}`} value={result || 'Your proposal structure will appear here. Tell us about the project, your skill, and a real result to get started.'} onChange={(event) => setResult(event.target.value)} readOnly={!result} aria-label="Proposal draft" /><div className="output-footer"><span>{result ? 'Make it yours before you send it' : 'A starting point, never a copy-paste'}</span>{result && <button className="copy-button" onClick={() => copyText(result, 'Proposal copied!')}><Icon name="copy" size={15} /> Copy proposal</button>}</div></div></div>}
    <div className="tool-tip"><span>✦</span><p><b>A quick note:</b> These tools are a starting point. Give everything a personal touch before you hit publish or send.</p></div>
  </section>
}

function LegalPage({ page }) {
  const copy = {
    'About Us': ['A space for better ideas.', 'PromptVault is a small, independent resource for people who want to get more from AI. We collect practical prompts and make lightweight creator tools to help you move from a blank page to a useful first draft.', 'Built with curiosity by Nabi Bakhsh Shahani, a BS IT graduate, web app developer, and content creator. Our goal is simple: give creators a thoughtful place to start, then leave the good ideas to you.'],
    'Contact Us': ['We’d love to hear from you.', 'Questions, suggestions, or a prompt you think belongs here? Reach out and tell us what you’re making.', 'Email: hello@promptvault.example\n\nPlease replace this example address with your preferred contact email before publishing.'],
    'Privacy Policy': ['Your privacy matters.', 'PromptVault is a static, browser-based experience. Search terms and the text you enter into creator tools are processed in your browser and are not sent to a PromptVault server by this demo.', 'This demo does not include analytics, user accounts, or advertising integrations. If you add analytics, advertising (including Google AdSense), or server-side features later, update this policy to describe the data collected, cookies used, and choices available to visitors.'],
    'Terms of Use': ['A few things to keep in mind.', 'PromptVault is provided as a helpful resource, as is. Prompts and generated templates are starting points, not professional, legal, financial, or other expert advice. Review and adapt anything you use.', 'You are responsible for checking AI-generated output for accuracy, originality, rights, and suitability before you publish or send it. Do not use the site to create or distribute unlawful, deceptive, or harmful content.'],
  }
  return <section className="legal-page"><div className="eyebrow"><span className="eyebrow-spark">✳</span> PROMPTVAULT</div><h1>{page}</h1><div className="legal-copy"><h2>{copy[page][0]}</h2><p>{copy[page][1]}</p><p>{copy[page][2]}</p><span className="legal-updated">Last updated: December 2026</span></div></section>
}

export default App
