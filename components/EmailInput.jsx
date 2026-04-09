'use client'

import { useRef, useState } from 'react'
import N8nImportModal from './N8nImportModal'

const SAMPLE_EMAIL = `From: Joe Bloggs
Email: Joe.bloggs@hello.com

Hi all,

We would like to quote a large order. We are in need of:

6 x 4 way flight case in Red with CNC AVC Logo : Chauvet Pro Maverick Force 2 BeamWash
6 x 4 way flight case in Red with CNC AVC Logo : Chauvet Pro Maverick Force X Spot
4 x 10 way flight case in Red with CNC AVC Logo : Chauvet Pro Colorado Batten Q15 In

Total 16 flight cases.

Attached is our logo to be applied to the cases.

Kind Regards,
Joe Bloggs`

export default function EmailInput({
  emailText,
  setEmailText,
  attachmentFile,
  setAttachmentFile,
  onProcess,
  isLoading,
}) {
  const fileInputRef = useRef(null)
  const [isDragging, setIsDragging] = useState(false)
  const [showImport, setShowImport] = useState(false)

  const handleFileChange = (file) => {
    if (!file) return
    if (file.type !== 'application/pdf') {
      alert('Only PDF files are accepted.')
      return
    }
    setAttachmentFile(file)
  }

  const handleDrop = (e) => {
    e.preventDefault()
    setIsDragging(false)
    handleFileChange(e.dataTransfer.files[0] ?? null)
  }

  const handleDragOver = (e) => {
    e.preventDefault()
    setIsDragging(true)
  }

  const handleDragLeave = () => setIsDragging(false)

  return (
    <div className="flex flex-col gap-4">
      <div>
        <label className="text-xs uppercase tracking-widest text-[#999] block mb-2">
          Customer Enquiry Email
        </label>
        <textarea
          value={emailText}
          onChange={(e) => setEmailText(e.target.value)}
          placeholder="Paste customer enquiry email here..."
          className="w-full h-80 bg-white border border-[#e0e0e0] text-[#222] text-sm p-4 resize-none placeholder-[#ccc] font-mono leading-relaxed focus:border-[#E24B4A] transition-colors"
          spellCheck={false}
        />
        <div className="flex items-center justify-between mt-2">
          <button
            type="button"
            onClick={() => setShowImport(true)}
            className="flex items-center gap-2 text-xs border border-[#e0e0e0] px-3 py-1.5 text-[#888] hover:text-[#444] hover:border-[#aaa] transition-colors"
          >
            <GmailIcon />
            Import from Gmail
          </button>
          {showImport && (
            <N8nImportModal
              onImport={(text) => { setEmailText(text); setShowImport(false) }}
              onClose={() => setShowImport(false)}
            />
          )}
          <button
            type="button"
            onClick={() => setEmailText(SAMPLE_EMAIL)}
            className="text-xs text-[#bbb] hover:text-[#666] transition-colors"
          >
            Load sample email
          </button>
        </div>
      </div>

      {/* Dropzone */}
      <div>
        <label className="text-xs uppercase tracking-widest text-[#999] block mb-2">
          PDF Attachment (optional)
        </label>
        {attachmentFile ? (
          <div className="flex items-center gap-3 bg-[#fafafa] border border-[#e0e0e0] px-4 py-3">
            <PdfIcon />
            <span className="text-sm text-[#333] flex-1 truncate">{attachmentFile.name}</span>
            <span className="text-xs text-[#aaa]">{formatBytes(attachmentFile.size)}</span>
            <button
              type="button"
              onClick={() => setAttachmentFile(null)}
              className="text-[#bbb] hover:text-[#E24B4A] transition-colors ml-2 text-lg leading-none"
              aria-label="Remove attachment"
            >
              ×
            </button>
          </div>
        ) : (
          <div
            onDrop={handleDrop}
            onDragOver={handleDragOver}
            onDragLeave={handleDragLeave}
            onClick={() => fileInputRef.current?.click()}
            className={`border-2 border-dashed p-6 text-center cursor-pointer transition-colors ${
              isDragging
                ? 'border-[#E24B4A] bg-red-50'
                : 'border-[#e0e0e0] hover:border-[#bbb] bg-[#fafafa]'
            }`}
          >
            <UploadIcon />
            <p className="text-sm text-[#aaa] mt-2">
              Drop PDF here or{' '}
              <span className="text-[#E24B4A] hover:underline">browse</span>
            </p>
            <p className="text-xs text-[#ccc] mt-1">PDF only</p>
          </div>
        )}
        <input
          ref={fileInputRef}
          type="file"
          accept="application/pdf"
          className="hidden"
          onChange={(e) => handleFileChange(e.target.files?.[0] ?? null)}
        />
      </div>

      {/* Process button */}
      <button
        onClick={onProcess}
        disabled={isLoading || !emailText.trim()}
        className="w-full py-3.5 bg-[#E24B4A] text-white text-sm font-semibold uppercase tracking-widest hover:bg-[#C73C3B] disabled:opacity-40 disabled:cursor-not-allowed transition-colors flex items-center justify-center gap-3"
      >
        {isLoading ? (
          <>
            <Spinner />
            Processing...
          </>
        ) : (
          'Process Enquiry'
        )}
      </button>
    </div>
  )
}

function GmailIcon() {
  return (
    <svg className="w-4 h-4 shrink-0" viewBox="0 0 24 24" fill="none">
      <path d="M22 6c0-1.1-.9-2-2-2H4c-1.1 0-2 .9-2 2v12c0 1.1.9 2 2 2h16c1.1 0 2-.9 2-2V6z" fill="#f5f5f5" stroke="#ddd" strokeWidth="1"/>
      <path d="M22 6L12 13 2 6" stroke="#E24B4A" strokeWidth="1.5" strokeLinecap="square"/>
    </svg>
  )
}

function PdfIcon() {
  return (
    <svg className="w-5 h-5 text-[#E24B4A] shrink-0" fill="none" viewBox="0 0 24 24" strokeWidth={1.5} stroke="currentColor">
      <path strokeLinecap="square" d="M19.5 14.25v-2.625a3.375 3.375 0 00-3.375-3.375h-1.5A1.125 1.125 0 0113.5 7.125v-1.5a3.375 3.375 0 00-3.375-3.375H8.25m0 12.75h7.5m-7.5 3H12M10.5 2.25H5.625c-.621 0-1.125.504-1.125 1.125v17.25c0 .621.504 1.125 1.125 1.125h12.75c.621 0 1.125-.504 1.125-1.125V11.25a9 9 0 00-9-9z" />
    </svg>
  )
}

function UploadIcon() {
  return (
    <svg className="w-8 h-8 text-[#ccc] mx-auto" fill="none" viewBox="0 0 24 24" strokeWidth={1.5} stroke="currentColor">
      <path strokeLinecap="square" d="M3 16.5v2.25A2.25 2.25 0 005.25 21h13.5A2.25 2.25 0 0021 18.75V16.5m-13.5-9L12 3m0 0l4.5 4.5M12 3v13.5" />
    </svg>
  )
}

function Spinner() {
  return (
    <svg className="w-4 h-4 animate-spin" fill="none" viewBox="0 0 24 24">
      <circle className="opacity-25" cx="12" cy="12" r="10" stroke="currentColor" strokeWidth="4" />
      <path className="opacity-75" fill="currentColor" d="M4 12a8 8 0 018-8V0C5.373 0 0 5.373 0 12h4z" />
    </svg>
  )
}

function formatBytes(bytes) {
  if (bytes < 1024) return `${bytes} B`
  if (bytes < 1024 * 1024) return `${(bytes / 1024).toFixed(1)} KB`
  return `${(bytes / (1024 * 1024)).toFixed(1)} MB`
}
