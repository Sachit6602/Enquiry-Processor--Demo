'use client'

import { useState, useEffect } from 'react'
import EmailInput from '@/components/EmailInput'
import ResultsPanel from '@/components/ResultsPanel'

const PROCESSING_STEPS = [
  'Reading email content...',
  'Identifying customer details...',
  'Extracting line items...',
  'Assessing urgency...',
  'Generating quoting notes...',
  'Structuring output...',
]

export default function Home() {
  const [emailText, setEmailText] = useState('')
  const [attachmentFile, setAttachmentFile] = useState(null)
  const [result, setResult] = useState(null)
  const [isLoading, setIsLoading] = useState(false)
  const [loadingStep, setLoadingStep] = useState(0)
  const [error, setError] = useState(null)

  const handleProcess = async () => {
    if (!emailText.trim()) return

    setIsLoading(true)
    setLoadingStep(0)
    setError(null)
    setResult(null)

    try {
      let attachmentBase64
      let attachmentName

      if (attachmentFile) {
        attachmentBase64 = await fileToBase64(attachmentFile)
        attachmentName = attachmentFile.name
      }

      const response = await fetch('/api/process-enquiry', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ emailText, attachmentBase64, attachmentName }),
      })

      const data = await response.json()

      if (!response.ok) {
        throw new Error(data.details ?? data.error ?? 'Failed to process enquiry')
      }

      setResult(data)
    } catch (err) {
      setError(err instanceof Error ? err.message : 'An unexpected error occurred')
    } finally {
      setIsLoading(false)
    }
  }

  return (
    <div className="space-y-6">
      {/* Page header */}
      <div className="flex items-center justify-between border-b border-[#ebebeb] pb-5">
        <div>
          <h1 className="text-xl font-bold text-[#111] tracking-tight">Enquiry Processor</h1>
          <p className="text-sm text-[#999] mt-1">Paste an inbound customer enquiry email to extract and structure the order details.</p>
        </div>
        {result && (
          <button
            onClick={() => { setResult(null); setError(null) }}
            className="text-xs text-[#999] hover:text-[#444] transition-colors border border-[#e0e0e0] px-3 py-1.5 hover:border-[#aaa]"
          >
            ← New Enquiry
          </button>
        )}
      </div>

      {/* Two-column layout */}
      <div className={`grid gap-6 ${result ? 'lg:grid-cols-2' : 'max-w-2xl'}`}>
        <div>
          <EmailInput
            emailText={emailText}
            setEmailText={setEmailText}
            attachmentFile={attachmentFile}
            setAttachmentFile={setAttachmentFile}
            onProcess={handleProcess}
            isLoading={isLoading}
          />
        </div>

        {(result || isLoading || error) && (
          <div>
            {isLoading && <ProcessingPanel step={loadingStep} setStep={setLoadingStep} />}

            {error && !isLoading && (
              <div className="border border-red-200 bg-red-50 p-6">
                <div className="flex items-start gap-3">
                  <span className="text-[#E24B4A] text-lg font-bold shrink-0">!</span>
                  <div>
                    <p className="text-sm text-[#E24B4A] font-semibold">Processing Failed</p>
                    <p className="text-xs text-[#777] mt-1">{error}</p>
                    <button onClick={handleProcess} className="mt-3 text-xs text-[#E24B4A] hover:underline">
                      Try again →
                    </button>
                  </div>
                </div>
              </div>
            )}

            {result && !isLoading && <ResultsPanel result={result} />}
          </div>
        )}
      </div>

      {!result && !isLoading && !error && (
        <div className="text-xs text-[#ccc] text-center pt-4">
          Results will appear here after processing
        </div>
      )}
    </div>
  )
}

function ProcessingPanel({ step, setStep }) {
  useEffect(() => {
    if (step >= PROCESSING_STEPS.length - 1) return
    const timer = setTimeout(() => setStep(s => s + 1), 900)
    return () => clearTimeout(timer)
  }, [step, setStep])

  return (
    <div className="border border-[#e0e0e0] bg-[#fafafa] p-6 flex flex-col gap-5">
      <div className="flex items-center gap-3">
        <div className="flex gap-1">
          {[0, 1, 2].map((i) => (
            <div
              key={i}
              className="w-1.5 h-5 bg-[#E24B4A]"
              style={{ animation: `bar 1s ease-in-out ${i * 0.15}s infinite` }}
            />
          ))}
        </div>
        <span className="text-sm font-semibold text-[#111]">Processing enquiry</span>
      </div>

      <div className="space-y-2">
        {PROCESSING_STEPS.map((label, i) => {
          const done = i < step
          const active = i === step
          return (
            <div key={i} className={`flex items-center gap-3 text-xs transition-all duration-300 ${
              done ? 'text-[#bbb]' : active ? 'text-[#111]' : 'text-[#ddd]'
            }`}>
              <span className="w-4 shrink-0 text-center">
                {done ? (
                  <span className="text-green-600">✓</span>
                ) : active ? (
                  <span className="text-[#E24B4A] animate-pulse">▶</span>
                ) : (
                  <span className="text-[#ddd]">○</span>
                )}
              </span>
              <span className={active ? 'font-medium' : ''}>{label}</span>
            </div>
          )
        })}
      </div>

      <style jsx>{`
        @keyframes bar {
          0%, 100% { transform: scaleY(0.4); opacity: 0.4; }
          50% { transform: scaleY(1); opacity: 1; }
        }
      `}</style>
    </div>
  )
}

async function fileToBase64(file) {
  return new Promise((resolve, reject) => {
    const reader = new FileReader()
    reader.onload = () => {
      const result = reader.result
      resolve(result.split(',')[1])
    }
    reader.onerror = reject
    reader.readAsDataURL(file)
  })
}
