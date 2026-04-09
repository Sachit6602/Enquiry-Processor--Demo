'use client'

import { useState, useEffect } from 'react'

export default function N8nImportModal({ onImport, onClose }) {
  const [emails, setEmails] = useState([])
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState(null)
  const [loadingId, setLoadingId] = useState(null)

  useEffect(() => {
    fetch('/api/n8n-emails')
      .then(r => r.json())
      .then(data => {
        if (data.error) throw new Error(data.error)
        setEmails(data.emails ?? [])
      })
      .catch(err => setError(err.message))
      .finally(() => setLoading(false))
  }, [])

  const handleSelect = (email) => {
    setLoadingId(email.id)
    const composed = [
      email.from && `From: ${email.from}`,
      email.subject && `Subject: ${email.subject}`,
      email.date && `Date: ${email.date}`,
      '',
      email.body || email.snippet,
    ].filter(l => l !== undefined).join('\n')
    onImport(composed.trim())
  }

  return (
    <div
      className="fixed inset-0 z-50 flex items-center justify-center p-4"
      style={{ backgroundColor: 'rgba(0,0,0,0.4)' }}
      onClick={(e) => { if (e.target === e.currentTarget) onClose() }}
    >
      <div className="w-full max-w-lg bg-white border border-[#e0e0e0] shadow-xl p-5">
        {/* Header */}
        <div className="flex items-center justify-between mb-4">
          <div className="flex items-center gap-2">
            <GmailIcon />
            <span className="text-sm font-semibold text-[#111]">Select an email</span>
            <span className="text-xs text-[#bbb]">via n8n</span>
          </div>
          <button
            onClick={onClose}
            className="text-[#bbb] hover:text-[#555] text-xl leading-none transition-colors"
          >
            ×
          </button>
        </div>

        {loading && (
          <div className="flex flex-col items-center gap-3 py-12 text-[#aaa]">
            <Spinner />
            <span className="text-xs">Fetching from n8n...</span>
          </div>
        )}

        {error && (
          <div className="border border-red-200 bg-red-50 p-4 text-xs text-[#E24B4A] space-y-1">
            <p className="font-semibold">Could not connect to n8n</p>
            <p className="text-[#888]">{error}</p>
            <p className="text-[#aaa] mt-2">
              Make sure <code className="text-[#555]">N8N_WEBHOOK_URL</code> is set in <code className="text-[#555]">.env</code> and your n8n workflow is active.
            </p>
          </div>
        )}

        {!loading && !error && emails.length === 0 && (
          <div className="text-center py-12 text-xs text-[#aaa]">No emails returned from n8n.</div>
        )}

        {!loading && emails.length > 0 && (
          <div className="space-y-1 max-h-[420px] overflow-y-auto -mx-1 px-1">
            {emails.map((email) => (
              <button
                key={email.id}
                onClick={() => handleSelect(email)}
                disabled={!!loadingId}
                className="w-full text-left px-3 py-3 border border-transparent hover:border-[#e0e0e0] hover:bg-[#fafafa] transition-colors group disabled:opacity-50"
              >
                <div className="flex items-start justify-between gap-3">
                  <div className="min-w-0 flex-1">
                    <div className="flex items-center gap-2">
                      <span className="text-xs font-semibold text-[#111] truncate">
                        {parseSenderName(email.from)}
                      </span>
                      <span className="text-[10px] text-[#bbb] shrink-0">{formatDate(email.date)}</span>
                    </div>
                    <div className="text-xs text-[#777] truncate mt-0.5">{email.subject}</div>
                    <div className="text-xs text-[#bbb] truncate mt-0.5">{email.snippet}</div>
                  </div>
                  <span className="text-[#ccc] group-hover:text-[#E24B4A] transition-colors shrink-0 mt-1">
                    {loadingId === email.id ? <Spinner small /> : '→'}
                  </span>
                </div>
              </button>
            ))}
          </div>
        )}

        <div className="mt-4 pt-3 border-t border-[#ebebeb] text-xs text-[#bbb]">
          {emails.length > 0 ? `${emails.length} messages` : ''}
        </div>
      </div>
    </div>
  )
}

function parseSenderName(from) {
  if (!from) return 'Unknown'
  const match = from.match(/^([^<]+)</)
  return match ? match[1].trim() : from
}

function formatDate(dateStr) {
  if (!dateStr) return ''
  try {
    const d = new Date(dateStr)
    const now = new Date()
    const diffDays = Math.floor((now - d) / 86400000)
    if (diffDays === 0) return d.toLocaleTimeString('en-GB', { hour: '2-digit', minute: '2-digit' })
    if (diffDays < 7) return d.toLocaleDateString('en-GB', { weekday: 'short' })
    return d.toLocaleDateString('en-GB', { day: 'numeric', month: 'short' })
  } catch {
    return ''
  }
}

function GmailIcon() {
  return (
    <svg className="w-4 h-4 shrink-0" viewBox="0 0 24 24" fill="none">
      <path d="M22 6c0-1.1-.9-2-2-2H4c-1.1 0-2 .9-2 2v12c0 1.1.9 2 2 2h16c1.1 0 2-.9 2-2V6z" fill="#f5f5f5" stroke="#ddd" strokeWidth="1"/>
      <path d="M22 6L12 13 2 6" stroke="#E24B4A" strokeWidth="1.5" strokeLinecap="square"/>
    </svg>
  )
}

function Spinner({ small }) {
  return (
    <svg className={`${small ? 'w-3 h-3' : 'w-5 h-5'} animate-spin text-[#E24B4A]`} fill="none" viewBox="0 0 24 24">
      <circle className="opacity-25" cx="12" cy="12" r="10" stroke="currentColor" strokeWidth="4" />
      <path className="opacity-75" fill="currentColor" d="M4 12a8 8 0 018-8V0C5.373 0 0 5.373 0 12h4z" />
    </svg>
  )
}
