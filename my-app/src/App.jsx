// "use client"

import { useState, useRef } from "react"
import "./index.css"

function App() {
  const [selectedFile, setSelectedFile] = useState(null)
  const [isLoading, setIsLoading] = useState(false)
  const [summary, setSummary] = useState("")
  const [isDragOver, setIsDragOver] = useState(false)
  const fileInputRef = useRef(null)

  const handleFileSelect = (file) => {
    if (file && file.type === "application/pdf") {
      setSelectedFile(file)
      setSummary("")
    } else {
      alert("Please select a valid PDF file.")
    }
  }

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
    const files = e.dataTransfer.files
    if (files.length > 0) {
      handleFileSelect(files[0])
    }
  }

  const handleFileInputChange = (e) => {
    const file = e.target.files[0]
    if (file) {
      handleFileSelect(file)
    }
  }

  const handleSummarize = async () => {
    if (!selectedFile) return

    setIsLoading(true)

    // Simulate API call for demo purposes
    setTimeout(() => {
      setSummary(`This is a simulated summary of the PDF "${selectedFile.name}". 

In a real implementation, this would contain:
• Key points extracted from the document
• Main themes and topics discussed
• Important conclusions and findings
• Relevant data and statistics mentioned

The AI would analyze the entire document content and provide a comprehensive yet concise overview of the most important information, making it easy to quickly understand the document's core message without reading the full text.

This futuristic interface demonstrates how modern web technologies can create engaging user experiences for document processing tasks.`)
      setIsLoading(false)
    }, 3000)
  }

  const openFileDialog = () => {
    fileInputRef.current?.click()
  }

  return (
    <div className="App">
      {/* Header */}
      <header className="header">
        <div className="container">
          <h1 className="float-animation">PDF Nexus</h1>
        </div>
      </header>

      {/* Main Content */}
      <main className="main-content">
        <div className="container">
          {/* Upload Zone */}
          <div
            className={`upload-zone ${isDragOver ? "drag-over" : ""} ${selectedFile ? "neon-glow-blue" : ""}`}
            onDragOver={handleDragOver}
            onDragLeave={handleDragLeave}
            onDrop={handleDrop}
            onClick={openFileDialog}
          >
            <div className="upload-icon pulse-animation">📄</div>
            <h2>{selectedFile ? selectedFile.name : "Drop your PDF here or click to browse"}</h2>
            <p className="text-secondary">
              {selectedFile ? "File ready for processing" : "Supports PDF files up to 10MB"}
            </p>
            <input
              ref={fileInputRef}
              type="file"
              accept=".pdf"
              onChange={handleFileInputChange}
              style={{ display: "none" }}
            />
          </div>

          {/* Summarize Button */}
          {selectedFile && (
            <div className="text-center">
              <button
                className={`btn btn-primary ${isLoading ? "spin-glow-animation" : "pulse-animation"}`}
                onClick={handleSummarize}
                disabled={isLoading}
              >
                {isLoading && <div className="loading-spinner spin-glow-animation"></div>}
                {isLoading ? "Processing..." : "Summarize Now"}
              </button>
            </div>
          )}

          {/* Results Section */}
          {summary && (
            <div className="result-card slide-up neon-glow-lime">
              <h3>📋 Document Summary</h3>
              <div className="result-text">
                {summary.split("\n").map((paragraph, index) => (
                  <p key={index} style={{ marginBottom: "16px" }}>
                    {paragraph}
                  </p>
                ))}
              </div>
            </div>
          )}
        </div>
      </main>

      {/* Footer */}
      <footer className="footer">
        <div className="container">
          <p>
            Built with{" "}
            <a href="https://react.dev" target="_blank" rel="noopener noreferrer">
              React
            </a>{" "}
            &amp;{" "}
            <a href="https://vitejs.dev" target="_blank" rel="noopener noreferrer">
              Vite
            </a>{" "}
            • © 2024 PDF Nexus
          </p>
        </div>
      </footer>
    </div>
  )
}

export default App
