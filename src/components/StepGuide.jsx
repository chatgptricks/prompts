import { ArrowLeft, Check, Copy, Star } from 'lucide-react'
import { useEffect, useRef, useState } from 'react'

export default function StepGuide({ library, prompt, isFavorite, onToggleFavorite, onCopy }) {
  const [copyStatus, setCopyStatus] = useState({ key: null, status: 'idle' })
  const resetTimer = useRef(null)
  const steps = prompt.steps ?? []
  const bonus = prompt.bonus ?? []
  const cover = library.cover
  const directEntry = library.entryPromptId === prompt.id

  useEffect(() => () => window.clearTimeout(resetTimer.current), [])

  const copyText = async (key, body) => {
    let copied = false
    try {
      copied = await onCopy(library, prompt, body)
    } catch {
      copied = false
    }
    window.clearTimeout(resetTimer.current)
    setCopyStatus({ key, status: copied ? 'copied' : 'failed' })
    resetTimer.current = window.setTimeout(() => setCopyStatus({ key: null, status: 'idle' }), 1800)
  }

  const wasCopied = (key) => copyStatus.key === key && copyStatus.status === 'copied'

  const copyButton = (key, body, label, accessibleLabel = label) => (
    <button type="button" className="secondary-button" onClick={() => copyText(key, body)} aria-label={wasCopied(key) ? 'Copied' : accessibleLabel}>
      {wasCopied(key) ? <Check aria-hidden="true" size={16} /> : <Copy aria-hidden="true" size={16} />}
      <span aria-live="polite">{wasCopied(key) ? 'Copied' : label}</span>
    </button>
  )

  return (
    <div className={`page prompt-page step-guide accent-${library.accent}`}>
      <a className="back-link" href={directEntry ? '#/hub' : `#/library/${library.id}`}>
        <ArrowLeft aria-hidden="true" size={17} />
        {directEntry ? 'All collections' : library.shortTitle}
      </a>

      <header className={`step-guide-header${cover ? ' with-cover' : ''}`}>
        <div>
          <p className="eyebrow">{library.shortTitle} / {steps.length}-step guide</p>
          <h1>{prompt.title}</h1>
          {prompt.note ? <p className="step-guide-intro">{prompt.note}</p> : null}
          <div className="step-guide-actions">
            {prompt.body ? (
              <button type="button" className="primary-button" onClick={() => copyText('all', prompt.body)}>
                {wasCopied('all') ? <Check aria-hidden="true" size={17} /> : <Copy aria-hidden="true" size={17} />}
                <span aria-live="polite">{wasCopied('all') ? 'Copied' : 'Copy whole guide'}</span>
              </button>
            ) : null}
            <button
              type="button"
              className={`secondary-button ${isFavorite ? 'active' : ''}`}
              aria-pressed={isFavorite}
              onClick={() => onToggleFavorite(prompt.key)}
            >
              <Star aria-hidden="true" size={17} />
              {isFavorite ? 'Saved guide' : 'Save guide'}
            </button>
          </div>
          {prompt.resources?.length ? (
            <ul className="step-guide-resources">
              {prompt.resources.map(({ label, url }) => <li key={url}><a href={url}>{label}</a></li>)}
            </ul>
          ) : null}
        </div>
        {cover ? <img className="step-guide-cover" src={cover.src} alt={cover.alt} width={cover.width} height={cover.height} /> : null}
      </header>

      {prompt.requirements?.length ? (
        <section className="step-guide-step step-guide-requirements" aria-labelledby="step-guide-requirements-title">
          <h2 id="step-guide-requirements-title">What you need</h2>
          <ul>
            {prompt.requirements.map((requirement) => <li key={requirement}>{requirement}</li>)}
          </ul>
        </section>
      ) : null}

      {copyStatus.status === 'failed' ? <p className="action-error" role="status">Clipboard access failed in this browser.</p> : null}

      <ol className="step-guide-steps" aria-label="Guide steps">
        {steps.map((step, index) => (
          <li key={`${index}-${step.title}`} className="step-guide-step">
            <div className="step-guide-step-heading">
              <div>
                <p className="eyebrow">Step {index + 1} of {steps.length}</p>
                <h2>{step.title}</h2>
              </div>
              {step.commands?.length ? null : copyButton(index, step.body, 'Copy prompt', `Copy prompt for step ${index + 1}`)}
            </div>
            {step.instructions ? (
              <p className="step-guide-instructions">{Array.isArray(step.instructions) ? step.instructions.join('\n') : step.instructions}</p>
            ) : null}
            {step.commands?.length ? step.commands.map((command, commandIndex) => (
              <div key={command.body} className="step-guide-command">
                <div className="step-guide-step-heading">
                  <p className="step-guide-instructions">{command.instructions}</p>
                  {copyButton(`${index}-command-${commandIndex}`, command.body, 'Copy command', `Copy command ${commandIndex + 1}`)}
                </div>
                <pre className="step-guide-prompt"><code>{command.body}</code></pre>
              </div>
            )) : <pre className="step-guide-prompt">{step.body}</pre>}
            {step.after ? <p className="step-guide-instructions">{step.after}</p> : null}
            {step.tip ? <p className="step-guide-tip"><strong>Tip</strong> {step.tip}</p> : null}
          </li>
        ))}
      </ol>

      {prompt.bonusPrompt ? (
        <section className="step-guide-step" aria-labelledby="step-guide-bonus-prompt-title">
          <div className="step-guide-step-heading">
            <h2 id="step-guide-bonus-prompt-title">{prompt.bonusPrompt.title}</h2>
            {copyButton('bonus', prompt.bonusPrompt.body, 'Copy prompt', 'Copy bonus prompt')}
          </div>
          <pre className="step-guide-prompt">{prompt.bonusPrompt.body}</pre>
          {prompt.bonusPrompt.tip ? <p className="step-guide-tip"><strong>Tip</strong> {prompt.bonusPrompt.tip}</p> : null}
        </section>
      ) : null}

      {bonus.length ? (
        <section className="step-guide-bonus" aria-labelledby="step-guide-bonus-title">
          <h2 id="step-guide-bonus-title">Bonus: keep it clean</h2>
          <div className="step-guide-bonus-grid">
            {bonus.map((tip) => (
              <article key={tip.title} className="step-guide-bonus-card">
                <h3>{tip.title}</h3>
                <p>{tip.body}</p>
              </article>
            ))}
          </div>
        </section>
      ) : null}
    </div>
  )
}
