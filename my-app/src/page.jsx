"use client"

import { useState, useRef } from "react"

export default function PDFSummarizer() {
  const [file, setFile] = useState(null)
  const [isLoading, setIsLoading] = useState(false)
  const [summary, setSummary] = useState("")
  const [isDragOver, setIsDragOver] = useState(false)
  const fileInputRef = useRef(null)

  const handleDragOver = (e) => {
    e.preventDefault()
    setIsDragOver(true)
  }

  const handleDragLeave = (e) => {
    e.preventDefault()
    setIsDragOver(false)
  }

  const handleDrop = (e) => {
    e.preventDefault()
    setIsDragOver(false)
    const droppedFile = e.dataTransfer.files[0]
    if (droppedFile && droppedFile.type === "application/pdf") {
      setFile(droppedFile)
    }
  }

  const handleFileSelect = (e) => {
    const selectedFile = e.target.files[0]
    if (selectedFile && selectedFile.type === "application/pdf") {
      setFile(selectedFile)
    }
  }

  const handleSummarize = async () => {
    if (!file) return

    setIsLoading(true)
    // Simulate API call
    setTimeout(() => {
      setSummary(
        `This is a comprehensive summary of the PDF document "${file.name}". The document contains key insights about modern technology trends, business strategies, and innovative solutions. Key points include: advanced AI implementations, sustainable business practices, and future market predictions. The analysis reveals significant opportunities for growth and development in the coming years.`,
      )
      setIsLoading(false)
    }, 3000)
  }

  const resetUpload = () => {
    setFile(null)
    setSummary("")
    setIsLoading(false)
    if (fileInputRef.current) {
      fileInputRef.current.value = ""
    }
  }

  return (
    <div className="min-h-screen bg-background text-foreground">
      {/* Header */}
      <header className="glassmorphism border-b border-border/50 sticky top-0 z-50">
        <div className="max-w-6xl mx-auto px-6 py-4">
          <div className="flex items-center justify-between">
            <h1 className="text-2xl md:text-3xl font-bold bg-gradient-to-r from-primary via-secondary to-accent bg-clip-text text-transparent neon-glow">
              PDF Nexus
            </h1>
            <div className="text-sm text-muted-foreground">AI-Powered Summarization</div>
          </div>
        </div>
      </header>

      {/* Main Content */}
      <main className="max-w-4xl mx-auto px-6 py-12">
        <div className="text-center mb-12">
          <h2 className="text-4xl md:text-6xl font-bold mb-4 bg-gradient-to-r from-primary to-secondary bg-clip-text text-transparent">
            Transform PDFs into Insights
          </h2>
          <p className="text-xl text-muted-foreground max-w-2xl mx-auto">
            Upload your PDF document and let our AI extract the key insights in seconds
          </p>
        </div>

        {/* Upload Zone */}
        <div className="mb-8">
          <div
            className={`glassmorphism rounded-xl p-8 md:p-12 text-center transition-all duration-300 cursor-pointer ${
              isDragOver
                ? "border-primary neon-pulse scale-105"
                : file
                  ? "border-accent"
                  : "border-border hover:border-primary/50"
            }`}
            onDragOver={handleDragOver}
            onDragLeave={handleDragLeave}
            onDrop={handleDrop}
            onClick={() => !file && fileInputRef.current?.click()}
          >
            <input ref={fileInputRef} type="file" accept=".pdf" onChange={handleFileSelect} className="hidden" />

            {!file ? (
              <div className="float">
                <div className="w-24 h-24 mx-auto mb-6 rounded-full glassmorphism flex items-center justify-center">
                  <svg className="w-12 h-12 text-primary" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                    <path
                      strokeLinecap="round"
                      strokeLinejoin="round"
                      strokeWidth={2}
                      d="M7 16a4 4 0 01-.88-7.903A5 5 0 1115.9 6L16 6a5 5 0 011 9.9M15 13l-3-3m0 0l-3 3m3-3v12"
                    />
                  </svg>
                </div>
                <h3 className="text-2xl font-semibold mb-2 text-foreground">Drop your PDF here</h3>
                <p className="text-muted-foreground mb-4">or click to browse files</p>
                <div className="inline-flex items-center px-4 py-2 rounded-lg glassmorphism text-sm text-primary border border-primary/30">
                  <svg className="w-4 h-4 mr-2" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                    <path
                      strokeLinecap="round"
                      strokeLinejoin="round"
                      strokeWidth={2}
                      d="M9 12h6m-6 4h6m2 5H7a2 2 0 01-2-2V5a2 2 0 012-2h5.586a1 1 0 01.707.293l5.414 5.414a1 1 0 01.293.707V19a2 2 0 01-2 2z"
                    />
                  </svg>
                  PDF files only
                </div>
              </div>
            ) : (
              <div className="slide-up">
                <div className="w-16 h-16 mx-auto mb-4 rounded-lg bg-accent/20 flex items-center justify-center">
                  <svg className="w-8 h-8 text-accent" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                    <path
                      strokeLinecap="round"
                      strokeLinejoin="round"
                      strokeWidth={2}
                      d="M9 12l2 2 4-4m6 2a9 9 0 11-18 0 9 9 0 0118 0z"
                    />
                  </svg>
                </div>
                <h3 className="text-xl font-semibold mb-2 text-foreground">{file.name}</h3>
                <p className="text-muted-foreground mb-4">{(file.size / 1024 / 1024).toFixed(2)} MB</p>
                <button
                  onClick={(e) => {
                    e.stopPropagation()
                    resetUpload()
                  }}
                  className="text-secondary hover:text-secondary/80 text-sm underline"
                >
                  Remove file
                </button>
              </div>
            )}
          </div>
        </div>

        {/* Summarize Button */}
        {file && (
          <div className="text-center mb-8 slide-up">
            <button
              onClick={handleSummarize}
              disabled={isLoading}
              className={`inline-flex items-center px-8 py-4 rounded-xl font-semibold text-lg transition-all duration-300 ${
                isLoading
                  ? "bg-muted text-muted-foreground cursor-not-allowed"
                  : "bg-gradient-to-r from-primary to-secondary text-primary-foreground hover:scale-105 neon-pulse"
              }`}
            >
              {isLoading ? (
                <>
                  <div className="w-6 h-6 mr-3 border-2 border-current border-t-transparent rounded-full animate-spin"></div>
                  Analyzing PDF...
                </>
              ) : (
                <>
                  <svg className="w-6 h-6 mr-3" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M13 10V3L4 14h7v7l9-11h-7z" />
                  </svg>
                  Summarize Now
                </>
              )}
            </button>
          </div>
        )}

        {/* Loading Progress */}
        {isLoading && (
          <div className="mb-8 slide-up">
            <div className="glassmorphism rounded-xl p-6">
              <div className="flex items-center justify-between mb-4">
                <span className="text-foreground font-medium">Processing your PDF...</span>
                <span className="text-primary">AI Analysis</span>
              </div>
              <div className="w-full bg-border rounded-full h-2 overflow-hidden">
                <div className="h-full bg-gradient-to-r from-primary to-secondary animate-pulse"></div>
              </div>
            </div>
          </div>
        )}

        {/* Summary Result */}
        {summary && (
          <div className="slide-up">
            <div className="glassmorphism rounded-xl p-8 border border-accent/30">
              <div className="flex items-center mb-6">
                <div className="w-10 h-10 rounded-lg bg-accent/20 flex items-center justify-center mr-4">
                  <svg className="w-6 h-6 text-accent" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                    <path
                      strokeLinecap="round"
                      strokeLinejoin="round"
                      strokeWidth={2}
                      d="M9 12h6m-6 4h6m2 5H7a2 2 0 01-2-2V5a2 2 0 012-2h5.586a1 1 0 01.707.293l5.414 5.414a1 1 0 01.293.707V19a2 2 0 01-2 2z"
                    />
                  </svg>
                </div>
                <h3 className="text-2xl font-bold text-foreground">Summary</h3>
              </div>
              <div className="prose prose-invert max-w-none">
                <p className="text-foreground leading-relaxed text-lg">{summary}</p>
              </div>
              <div className="mt-6 pt-6 border-t border-border">
                <button
                  onClick={resetUpload}
                  className="inline-flex items-center px-6 py-3 rounded-lg glassmorphism text-primary border border-primary/30 hover:bg-primary/10 transition-all duration-300"
                >
                  <svg className="w-5 h-5 mr-2" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                    <path
                      strokeLinecap="round"
                      strokeLinejoin="round"
                      strokeWidth={2}
                      d="M4 4v5h.582m15.356 2A8.001 8.001 0 004.582 9m0 0H9m11 11v-5h-.581m0 0a8.003 8.003 0 01-15.357-2m15.357 2H15"
                    />
                  </svg>
                  Analyze Another PDF
                </button>
              </div>
            </div>
          </div>
        )}
      </main>

      {/* Footer */}
      <footer className="glassmorphism border-t border-border/50 mt-20">
        <div className="max-w-6xl mx-auto px-6 py-8">
          <div className="text-center">
            <p className="text-muted-foreground">Built with React • Powered by AI • © 2024 PDF Nexus</p>
          </div>
        </div>
      </footer>
    </div>
  )
}
