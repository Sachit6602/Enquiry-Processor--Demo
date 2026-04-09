'use client'

import { useState, useEffect, useRef } from 'react'
import LineItemsTable from './LineItemsTable'

export default function ResultsPanel({ result }) {
  const [activeTab, setActiveTab] = useState('overview')
  const [copied, setCopied] = useState(false)
  const [replyCopied, setReplyCopied] = useState(false)

  const handleCopy = () => {
    navigator.clipboard.writeText(JSON.stringify(result, null, 2))
    setCopied(true)
    setTimeout(() => setCopied(false), 2000)
  }

  const draftReply = buildDraftReply(result)

  const handleReplyCopy = () => {
    navigator.clipboard.writeText(draftReply)
    setReplyCopied(true)
    setTimeout(() => setReplyCopied(false), 2000)
  }

  const urgencyConfig = {
    standard: { label: 'Standard', bg: 'bg-green-50', text: 'text-green-700', border: 'border-green-200' },
    urgent: { label: 'Urgent', bg: 'bg-red-50', text: 'text-[#E24B4A]', border: 'border-red-200' },
    unclear: { label: 'Unclear', bg: 'bg-amber-50', text: 'text-amber-700', border: 'border-amber-200' },
  }
  const urgency = urgencyConfig[result.urgency] ?? urgencyConfig.unclear

  const tabs = [
    { id: 'overview', label: 'Overview' },
    { id: 'lineitems', label: `Line Items (${result.line_items.length})` },
    { id: 'reply', label: 'Draft Reply' },
    { id: 'json', label: 'JSON / Export' },
  ]

  return (
    <div className="border border-[#e0e0e0] bg-white h-full flex flex-col">
      {/* Tab bar */}
      <div className="border-b border-[#e0e0e0] flex">
        {tabs.map((tab) => (
          <button
            key={tab.id}
            onClick={() => setActiveTab(tab.id)}
            className={`px-5 py-3 text-xs uppercase tracking-widest font-medium transition-colors ${
              activeTab === tab.id
                ? 'text-[#E24B4A] border-b-2 border-[#E24B4A] -mb-px'
                : 'text-[#aaa] hover:text-[#666]'
            }`}
          >
            {tab.label}
          </button>
        ))}
      </div>

      <div className="flex-1 overflow-auto p-5">
        {/* OVERVIEW TAB */}
        {activeTab === 'overview' && (
          <div className="space-y-5">
            <div>
              <label className="text-xs uppercase tracking-widest text-[#aaa] block mb-2">AI Summary</label>
              <div className="bg-[#fafafa] border border-[#e0e0e0] p-4 text-sm text-[#333] leading-relaxed">
                {result.summary}
              </div>
            </div>

            <div className="grid grid-cols-2 gap-3">
              <MetricCard label="Total Cases" value={<CountUp target={result.total_cases} />} accent />
              <MetricCard
                label="Urgency"
                value={
                  <span className={`inline-flex items-center gap-1.5 px-2 py-0.5 text-xs font-semibold uppercase tracking-wide border ${urgency.bg} ${urgency.text} ${urgency.border}`}>
                    {urgency.label === 'Urgent' && <span className="w-1.5 h-1.5 rounded-full bg-[#E24B4A] animate-pulse" />}
                    {urgency.label}
                  </span>
                }
              />
              <MetricCard
                label="Customer"
                value={
                  <div>
                    <div className="font-semibold text-[#111]">{result.customer.name}</div>
                    <div className="text-xs text-[#999] mt-0.5">{result.customer.email}</div>
                    {result.customer.company && (
                      <div className="text-xs text-[#bbb] mt-0.5">{result.customer.company}</div>
                    )}
                  </div>
                }
              />
              <MetricCard
                label="Colour"
                value={
                  <span className="flex items-center gap-2">
                    <span
                      className="w-4 h-4 border border-[#e0e0e0] shrink-0"
                      style={{ backgroundColor: colourToHex(result.colour) }}
                    />
                    <span className="text-[#333]">{result.colour}</span>
                  </span>
                }
              />
            </div>

            {result.cnc_logo && (
              <div>
                <label className="text-xs uppercase tracking-widest text-[#aaa] block mb-2">CNC Logo</label>
                <div className="bg-[#fafafa] border border-[#e0e0e0] p-3 text-sm text-[#E24B4A] font-medium">
                  {result.cnc_logo}
                </div>
              </div>
            )}

            {result.has_attachment && (
              <div>
                <label className="text-xs uppercase tracking-widest text-[#aaa] block mb-2">Attachment</label>
                <div className="bg-[#fafafa] border border-[#e0e0e0] p-3 text-sm text-[#333] flex items-start gap-2">
                  <PaperclipIcon />
                  <span>{result.attachment_description ?? 'Attachment noted'}</span>
                </div>
              </div>
            )}

            <div>
              <label className="text-xs uppercase tracking-widest text-[#aaa] block mb-2">Quoting Notes</label>
              <ul className="space-y-2">
                {result.quoting_notes.map((note, i) => (
                  <li key={i} className="flex items-start gap-3 bg-[#fafafa] border border-[#e0e0e0] p-3">
                    <span className="text-[#E24B4A] font-bold text-sm shrink-0 mt-0.5">→</span>
                    <span className="text-sm text-[#333]">{note}</span>
                  </li>
                ))}
              </ul>
            </div>

            <div className="text-xs text-[#ccc] text-right">
              Processed at {new Date(result.processed_at).toLocaleString('en-GB')}
            </div>
          </div>
        )}

        {activeTab === 'lineitems' && (
          <LineItemsTable items={result.line_items} />
        )}

        {activeTab === 'reply' && (
          <div className="space-y-3">
            <div className="flex items-center justify-between">
              <div>
                <span className="text-xs uppercase tracking-widest text-[#aaa]">Auto-generated acknowledgement</span>
                <p className="text-xs text-[#bbb] mt-0.5">Review before sending</p>
              </div>
              <button
                onClick={handleReplyCopy}
                className={`text-xs px-3 py-1.5 border transition-colors flex items-center gap-2 ${
                  replyCopied
                    ? 'border-green-300 text-green-700 bg-green-50'
                    : 'border-[#E24B4A]/40 text-[#E24B4A] hover:border-[#E24B4A] hover:bg-red-50'
                }`}
              >
                {replyCopied ? '✓ Copied!' : 'Copy to clipboard'}
              </button>
            </div>

            <div className="bg-[#fafafa] border border-[#e0e0e0] px-4 py-3 space-y-1">
              <div className="flex gap-3 text-xs">
                <span className="text-[#bbb] w-8 shrink-0">To:</span>
                <span className="text-[#777]">{result.customer.email}</span>
              </div>
              <div className="flex gap-3 text-xs">
                <span className="text-[#bbb] w-8 shrink-0">Re:</span>
                <span className="text-[#777]">Your flight case enquiry — {result.total_cases} case{result.total_cases !== 1 ? 's' : ''}</span>
              </div>
            </div>

            <pre className="bg-[#fafafa] border border-[#e0e0e0] p-5 text-sm text-[#333] whitespace-pre-wrap leading-relaxed font-sans">
              {draftReply}
            </pre>
          </div>
        )}

        {activeTab === 'json' && (
          <div className="space-y-3">
            <div className="flex items-center justify-between">
              <span className="text-xs uppercase tracking-widest text-[#aaa]">Raw Output</span>
              <button
                onClick={handleCopy}
                className={`text-xs px-3 py-1.5 border transition-colors ${
                  copied
                    ? 'border-green-300 text-green-700 bg-green-50'
                    : 'border-[#e0e0e0] text-[#888] hover:border-[#aaa] hover:text-[#444]'
                }`}
              >
                {copied ? 'Copied!' : 'Copy JSON'}
              </button>
            </div>
            <pre className="bg-[#fafafa] border border-[#e0e0e0] p-4 text-xs font-mono text-green-700 overflow-auto leading-relaxed max-h-[600px]">
              {JSON.stringify(result, null, 2)}
            </pre>
          </div>
        )}
      </div>
    </div>
  )
}

function CountUp({ target }) {
  const [count, setCount] = useState(0)
  const raf = useRef(null)

  useEffect(() => {
    const duration = 800
    const start = performance.now()
    const tick = (now) => {
      const progress = Math.min((now - start) / duration, 1)
      const eased = 1 - Math.pow(1 - progress, 3)
      setCount(Math.round(eased * target))
      if (progress < 1) raf.current = requestAnimationFrame(tick)
    }
    raf.current = requestAnimationFrame(tick)
    return () => cancelAnimationFrame(raf.current)
  }, [target])

  return <span>{count}</span>
}

function MetricCard({ label, value, accent }) {
  return (
    <div className="bg-[#fafafa] border border-[#e0e0e0] p-4">
      <div className="text-xs uppercase tracking-widest text-[#aaa] mb-2">{label}</div>
      <div className={`text-sm ${accent ? 'text-3xl font-bold text-[#E24B4A]' : 'text-[#333]'}`}>
        {value}
      </div>
    </div>
  )
}

function PaperclipIcon() {
  return (
    <svg className="w-4 h-4 text-[#E24B4A] shrink-0 mt-0.5" fill="none" viewBox="0 0 24 24" strokeWidth={2} stroke="currentColor">
      <path strokeLinecap="square" strokeLinejoin="miter" d="M15.172 7l-6.586 6.586a2 2 0 102.828 2.828l6.414-6.586a4 4 0 00-5.656-5.656l-6.415 6.585a6 6 0 108.486 8.486L20.5 13" />
    </svg>
  )
}

function colourToHex(colour) {
  const map = {
    red: '#dc2626', black: '#1a1a1a', white: '#f5f5f5', blue: '#2563eb',
    green: '#16a34a', yellow: '#ca8a04', orange: '#ea580c', purple: '#9333ea',
    grey: '#6b7280', gray: '#6b7280', silver: '#9ca3af', brown: '#92400e',
    navy: '#1e3a5f', pink: '#ec4899',
  }
  return map[colour?.toLowerCase().trim()] ?? '#aaaaaa'
}

function buildDraftReply(result) {
  const firstName = result.customer.name?.split(' ')[0] ?? 'there'
  const itemLines = result.line_items.map(item => {
    const logo = item.cnc_logo ? ` with CNC ${item.cnc_logo} logo` : ''
    return `  • ${item.qty}x ${item.configuration} flight case in ${item.colour}${logo} — ${item.equipment}`
  }).join('\n')
  const attachmentLine = result.has_attachment
    ? `\nWe have also received your logo file and will ensure it is applied as specified.\n` : ''
  const urgencyLine = result.urgency === 'urgent'
    ? `\nWe understand this is a time-sensitive requirement and will prioritise your quote accordingly.\n` : ''

  return `Hi ${firstName},

Thank you for reaching out to NSP Cases. We have received your enquiry and are pleased to confirm we have noted the following requirements:

${itemLines}

Total: ${result.total_cases} flight case${result.total_cases !== 1 ? 's' : ''}
${attachmentLine}${urgencyLine}
Our sales team will review the details and come back to you with a full quotation shortly. If you have any dimensions, foam layout requirements, or additional specifications to share in the meantime, please do not hesitate to send them over.

Kind regards,
NSP Cases Sales Team
enquiries@nspcases.co.uk`
}
