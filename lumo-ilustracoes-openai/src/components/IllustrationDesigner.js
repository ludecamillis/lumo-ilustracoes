'use client'
import { useUser, SignIn } from '@clerk/nextjs'
import { useState } from 'react'

const s = {
  page: { minHeight: '100vh', background: '#070707', color: '#e8e0d0', fontFamily: 'Georgia, serif' },
  header: { borderBottom: '1px solid #111', padding: '18px 40px', display: 'flex', alignItems: 'center', gap: '14px' },
  logo: { height: '42px', width: '42px', objectFit: 'contain' },
  brand: { fontSize: '9px', letterSpacing: '3px', color: '#c9a96e', textTransform: 'uppercase', display: 'block' },
  appTitle: { fontSize: '12px', letterSpacing: '1.5px', color: '#e8e0d0', textTransform: 'uppercase', display: 'block' },
  main: { maxWidth: '760px', margin: '0 auto', padding: '56px 40px' },
  label: { fontSize: '9px', letterSpacing: '3px', color: '#c9a96e', textTransform: 'uppercase', marginBottom: '10px', display: 'block' },
  h1: { fontSize: '30px', fontWeight: 'normal', color: '#f0ebe0', marginBottom: '8px', marginTop: 0 },
  desc: { fontSize: '13px', color: '#484848', lineHeight: '1.7', marginBottom: '28px' },
  textarea: { width: '100%', background: '#080808', border: '1px solid #161616', color: '#e8e0d0', padding: '16px', fontSize: '14px', fontFamily: 'Georgia, serif', resize: 'vertical', outline: 'none', boxSizing: 'border-box', lineHeight: '1.7', borderRadius: 0 },
  btnPrimary: { background: '#c9a96e', border: 'none', color: '#070707', padding: '13px 28px', fontSize: '9px', letterSpacing: '2px', textTransform: 'uppercase', cursor: 'pointer', fontWeight: 'bold', fontFamily: 'Georgia, serif' },
  btnSecondary: { background: 'transparent', border: '1px solid #1c1c1c', color: '#444', padding: '13px 24px', fontSize: '9px', letterSpacing: '2px', textTransform: 'uppercase', cursor: 'pointer', fontFamily: 'Georgia, serif' },
  row: { display: 'flex', gap: '10px', alignItems: 'center', marginTop: '16px' },
  styleGrid: { display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '8px', margin: '16px 0 24px' },
  styleCard: (sel) => ({ border: sel ? '1px solid #c9a96e' : '1px solid #141414', background: sel ? 'rgba(201,169,110,0.05)' : '#080808', padding: '16px 18px', cursor: 'pointer', transition: 'all 0.15s' }),
  styleName: (sel) => ({ fontSize: '12px', letterSpacing: '1px', textTransform: 'uppercase', color: sel ? '#c9a96e' : '#bbb', marginBottom: '4px', fontFamily: 'Georgia, serif' }),
  styleDesc: { fontSize: '11px', color: '#3a3a3a', lineHeight: '1.5', fontFamily: 'Georgia, serif' },
  promptBlock: { border: '1px solid #141414', background: '#080808', padding: '24px 26px', marginBottom: '10px' },
  promptTag: { fontSize: '9px', letterSpacing: '2.5px', color: '#c9a96e', textTransform: 'uppercase', display: 'block', marginBottom: '12px' },
  promptEn: { fontSize: '13px', color: '#ccc', lineHeight: '1.9', fontFamily: 'monospace' },
  promptPt: { fontSize: '12px', color: '#484848', lineHeight: '1.7', marginTop: '14px', paddingTop: '14px', borderTop: '1px solid #111', fontFamily: 'Georgia, serif' },
  ptLabel: { color: '#555', fontWeight: 'normal', letterSpacing: '1px', fontSize: '10px', textTransform: 'uppercase' },
  copyBtn: { float: 'right', background: 'transparent', border: '1px solid #1c1c1c', color: '#444', padding: '5px 12px', fontSize: '9px', letterSpacing: '1.5px', textTransform: 'uppercase', cursor: 'pointer', fontFamily: 'Georgia, serif', marginTop: '12px' },
  loading: { textAlign: 'center', padding: '64px 0', fontSize: '11px', letterSpacing: '3px', color: '#2a2a2a', textTransform: 'uppercase' },
  backLink: { fontSize: '11px', color: '#3a3a3a', cursor: 'pointer', marginBottom: '28px', display: 'inline-block', letterSpacing: '1px' },
  divider: { height: '1px', background: '#0f0f0f', margin: '32px 0' },
  loginWrap: { minHeight: '100vh', background: '#070707', display: 'flex', flexDirection: 'column', alignItems: 'center', justifyContent: 'center', gap: '28px' },
  loginLogo: { height: '70px', objectFit: 'contain' },
  ideaNote: { fontSize: '12px', color: '#555', fontStyle: 'italic', marginBottom: '4px' },
  hint: { fontSize: '11px', color: '#2a2a2a', marginTop: '10px' },
}

export default function IllustrationDesigner() {
  const { isLoaded, isSignedIn } = useUser()
  const [screen, setScreen] = useState('input')
  const [idea, setIdea] = useState('')
  const [styles, setStyles] = useState([])
  const [selectedStyle, setSelectedStyle] = useState(null)
  const [prompts, setPrompts] = useState([])
  const [loading, setLoading] = useState(false)
  const [loadingMsg, setLoadingMsg] = useState('')
  const [copied, setCopied] = useState(null)
  const [error, setError] = useState(null)

  if (!isLoaded) return <div style={s.loginWrap}><span style={s.brand}>Carregando...</span></div>
  if (!isSignedIn) return (
    <div style={s.loginWrap}>
      <img src="/logo.png" alt="Lumo" style={s.loginLogo} />
      <SignIn routing="hash" />
    </div>
  )

  const callAPI = async (action) => {
    const res = await fetch('/api/generate', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ action, idea, style: selectedStyle }),
    })
    const data = await res.json()
    if (data.error) throw new Error(data.error)
    return data.result
  }

  const handleSuggest = async () => {
    if (!idea.trim()) return
    setError(null)
    setLoading(true)
    setLoadingMsg('Analisando sua ideia...')
    try {
      const result = await callAPI('suggest')
      setStyles(result)
      setSelectedStyle(null)
      setScreen('styles')
    } catch (e) {
      setError('Erro ao conectar. Verifique sua chave da OpenAI no Vercel.')
    } finally {
      setLoading(false)
    }
  }

  const handleGenerate = async () => {
    if (!selectedStyle) { setError('Selecione um estilo primeiro.'); return }
    setError(null)
    setLoading(true)
    setLoadingMsg('Gerando seus prompts...')
    try {
      const result = await callAPI('generate')
      setPrompts(result)
      setScreen('result')
    } catch (e) {
      setError('Erro ao gerar prompts. Tente novamente.')
    } finally {
      setLoading(false)
    }
  }

  const copy = (text, idx) => {
    navigator.clipboard.writeText(text)
    setCopied(idx)
    setTimeout(() => setCopied(null), 2000)
  }

  const reset = () => {
    setScreen('input'); setIdea(''); setStyles([])
    setSelectedStyle(null); setPrompts([]); setError(null)
  }

  return (
    <div style={s.page}>

      <header style={s.header}>
        <img src="/logo.png" alt="Lumo" style={s.logo} />
        <div>
          <span style={s.brand}>Lumo Estúdio</span>
          <span style={s.appTitle}>AI Illustration Prompt Designer</span>
        </div>
      </header>

      <main style={s.main}>

        {/* LOADING */}
        {loading && (
          <div style={s.loading}>{loadingMsg}</div>
        )}

        {/* INPUT */}
        {!loading && screen === 'input' && (
          <>
            <span style={s.label}>Nova ilustração</span>
            <h1 style={s.h1}>Descreva sua ideia</h1>
            <p style={s.desc}>Conte o que você quer ilustrar — personagem, cena, objeto, emoção. A IA sugere 5 estilos adequados e gera 3 variações de prompt prontas para usar.</p>
            <textarea
              style={s.textarea}
              rows={4}
              value={idea}
              onChange={e => setIdea(e.target.value)}
              placeholder="ex: uma garota com asas de borboleta numa floresta encantada, estilo colorido e detalhado"
              onKeyDown={e => e.key === 'Enter' && e.ctrlKey && handleSuggest()}
            />
            {error && <p style={{ color: '#a05050', fontSize: '12px', marginTop: '10px' }}>{error}</p>}
            <div style={s.row}>
              <button style={s.btnPrimary} onClick={handleSuggest}>Sugerir estilos →</button>
              <span style={s.hint}>ou Ctrl+Enter</span>
            </div>
          </>
        )}

        {/* STYLES */}
        {!loading && screen === 'styles' && (
          <>
            <span style={s.backLink} onClick={() => setScreen('input')}>← voltar</span>
            <span style={s.label}>Escolha o estilo</span>
            <h1 style={s.h1}>Qual estilo combina?</h1>
            <p style={s.ideaNote}>"{idea}"</p>
            <div style={s.styleGrid}>
              {styles.map((st, i) => (
                <div key={i} style={s.styleCard(selectedStyle === st.name)} onClick={() => setSelectedStyle(st.name)}>
                  <div style={s.styleName(selectedStyle === st.name)}>{st.name}</div>
                  <div style={s.styleDesc}>{st.desc}</div>
                </div>
              ))}
            </div>
            {error && <p style={{ color: '#a05050', fontSize: '12px', marginBottom: '12px' }}>{error}</p>}
            <div style={s.row}>
              <button style={s.btnPrimary} onClick={handleGenerate}>Gerar prompts →</button>
            </div>
          </>
        )}

        {/* RESULT */}
        {!loading && screen === 'result' && (
          <>
            <span style={s.backLink} onClick={() => setScreen('styles')}>← escolher outro estilo</span>
            <span style={s.label}>Prompts gerados</span>
            <h1 style={s.h1}>3 variações prontas</h1>
            <p style={s.desc}>Cole diretamente no Midjourney, Leonardo AI, Adobe Firefly ou Stable Diffusion.</p>

            {prompts.map((p, i) => (
              <div key={i} style={s.promptBlock}>
                <span style={s.promptTag}>Prompt {i + 1} — {p.tag || selectedStyle}</span>
                <div style={s.promptEn}>{p.en}</div>
                <div style={s.promptPt}>
                  <span style={s.ptLabel}>Tradução</span><br />
                  {p.pt}
                </div>
                <button style={s.copyBtn} onClick={() => copy(p.en, i)}>
                  {copied === i ? '✓ copiado' : 'copiar'}
                </button>
                <div style={{ clear: 'both' }} />
              </div>
            ))}

            <div style={s.divider} />
            <div style={s.row}>
              <button style={s.btnPrimary} onClick={reset}>Nova ideia →</button>
              <button style={s.btnSecondary} onClick={() => setScreen('styles')}>← mudar estilo</button>
            </div>
          </>
        )}

      </main>
    </div>
  )
}
