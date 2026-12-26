'use client';

import { useEffect, useRef, useState, type CSSProperties, type FormEvent } from 'react';
import { ArrowUpRight, LoaderCircle, X } from 'lucide-react';
import { application } from '@/content/home';
import { entryHeaders, trackLead } from '@/lib/search-entry';
import { Tick } from './Desk';

type Field = typeof application.fields[number];
type FieldKey = Field['key'];
type Errors = Partial<Record<FieldKey, string>>;
const messages = {
  email: 'Enter a valid email address.',
  url: 'Enter a link such as yourpractice.com/coaching.',
};

function FieldControl({ field, error, busy, onEdit }: {
  field: Field; error?: string; busy: boolean; onEdit: () => void;
}) {
  const [ghost, setGhost] = useState('');
  const { key, label, hint, max } = field;
  const id = 'apply-' + key;
  const control = {
    id, name: key, maxLength: max, required: true, readOnly: busy, onInput: () => { setGhost(''); onEdit(); }, placeholder: ' ',
    'aria-invalid': !!error,
    'aria-describedby': [hint && id + '-hint', error && id + '-error'].filter(Boolean).join(' ') || undefined,
  };

  function clear() {
    const input = document.getElementById(id) as HTMLInputElement;
    if (!window.matchMedia('(prefers-reduced-motion: reduce)').matches) setGhost(input.value);
    input.value = '';
    onEdit();
    input.focus({ preventScroll: true });
  }

  return <div className={'field field-' + key}>
    <label htmlFor={id}>{label}</label>
    {hint && <p id={id + '-hint'}>{hint}</p>}
    <div className="field-control">
      <input {...control} type={key === 'email' ? 'email' : 'text'}
        inputMode={key === 'url' ? 'url' : undefined} autoComplete={key} />
      {ghost && <span className="dissolve" aria-hidden="true" onAnimationEnd={event => { if (event.target === event.currentTarget) setGhost(''); }}>
        {ghost.split(/(\s+)/).map((word, i) => i % 2 ? word :
          <span key={i} style={{ animationDelay: Math.min(i * 10, 130) + 'ms' }}>{word}</span>)}
      </span>}
      <button className="clear-field" type="button" disabled={busy} aria-label={'Clear ' + label}
        onMouseDown={event => event.preventDefault()} onClick={clear}><X size={15} /></button>
    </div>
    {error && <p className="field-error" id={id + '-error'}>{error}</p>}
  </div>;
}

function Receipt({ showFullPanel }: { showFullPanel: boolean }) {
  const heading = useRef<HTMLHeadingElement>(null);
  useEffect(() => {
    const title = heading.current;
    if (!title) return;
    title.focus({ preventScroll: showFullPanel });
    if (showFullPanel) title.parentElement?.scrollIntoView({ block: 'start' });
  }, [showFullPanel]);
  return <div id="application" className="application-panel receipt" role="status">
    <div className="saved" aria-hidden="true">
      <Tick />
      {Array.from({length: 24}, (_, i) => {
        const angle = i * Math.PI / 12;
        const radius = 66 + (i * 47) % 84;
        const vars = {
          '--x': Math.round(Math.cos(angle) * radius) + 'px',
          '--y': Math.round(Math.sin(angle) * radius * .7 - 45) + 'px',
          '--r': i * 83 + 'deg',
          animationDelay: (i * 37) % 120 + 'ms',
        } as CSSProperties;
        return <i key={i} style={vars} />;
      })}
    </div>
    <h3 tabIndex={-1} ref={heading}>{application.confirmation}</h3>
    <p>{application.next}</p>
  </div>;
}

export function ApplicationForm({ variant = 'home' }: { variant?: 'home' | 'vsl' }) {
  const isVsl = variant === 'vsl';
  const [state, setState] = useState<'idle' | 'sending' | 'saved' | 'failed'>('idle');
  const [errors, setErrors] = useState<Errors>({});
  const started = useRef(false);
  const busy = state === 'sending';

  function showErrors(next: Errors) {
    setErrors(next);
    const input = document.getElementById('apply-' + Object.keys(next)[0]);
    input?.focus();
    if (!window.matchMedia('(prefers-reduced-motion: reduce)').matches) {
      input?.parentElement?.animate([0, -5, 4, -3, 2, -1, 0].map(x => ({ transform: 'translateX(' + x + 'px)' })), 310);
    }
    setState('idle');
  }

  async function submit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    if (busy) return;
    const data = new FormData(event.currentTarget);
    const next: Errors = {};
    for (const { key } of application.fields) {
      const text = String(data.get(key) || '').trim();
      if (!text || (key === 'email' && !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(text))) next[key] = messages[key];
      data.set(key, text);
    }
    if (Object.keys(next).length) return showErrors(next);
    setErrors({});
    setState('sending');
    try {
      const response = await fetch(event.currentTarget.action, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json', ...entryHeaders() },
        body: JSON.stringify({ ...Object.fromEntries(data), source: 'case-study' }),
      });
      const result = await response.json();
      if (response.status === 400 && application.fields.some(({ key }) => key === result.field)) {
        return showErrors({ [result.field]: result.error });
      }
      if (response.status !== 201 || result.success !== true) throw new Error('Unable to save');
    } catch {
      setState('failed');
      return;
    }
    setState('saved');
    trackLead('generate_lead', 'case_study');
  }

  if (state === 'saved') return <Receipt showFullPanel={isVsl} />;
  return <form id="application" aria-labelledby="apply-title" method="post" action={isVsl ? '/api/leads?form=application' : '/api/leads'} className="application-panel" data-clarity-mask="true" noValidate
    onInput={() => {
      if (!started.current) { started.current = true; trackLead('application_start', 'case_study'); }
    }}
    onSubmit={submit} aria-busy={busy}>
    {isVsl && <h2 id="apply-title">Apply for the case study</h2>}
    <div className="fields">
      {application.fields.map(field => <FieldControl key={field.key} field={field} busy={busy} error={errors[field.key]}
        onEdit={() => { if (errors[field.key]) setErrors(prev => ({ ...prev, [field.key]: undefined })); }} />)}
    </div>
    {state === 'failed' && <p className="field-error" role="alert">We couldn’t confirm your application. Try again or <a href="mailto:aymen@getcompel.co">email Compel</a>.</p>}
    <button type="submit" className="studio-button" disabled={busy}>
      <span key={state} aria-live="polite">{busy ? 'Sending application…' : state === 'failed' ? 'Try again' : application.action}</span>
      {busy ? <LoaderCircle className="review-spinner" size={18} aria-hidden="true" /> : <ArrowUpRight size={19} aria-hidden="true" />}
    </button>
    <p className="fine">{application.note}</p>
  </form>;
}
