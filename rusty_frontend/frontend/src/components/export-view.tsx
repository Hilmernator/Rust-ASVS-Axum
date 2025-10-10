"use client"

import { useState, useEffect } from "react"
import { Download, Check, ArrowLeft, Folder, File } from "lucide-react"
import { Button } from "@/components/ui/button"
import { Card } from "@/components/ui/card"
import { Checkbox } from "@/components/ui/checkbox"
import { Input } from "@/components/ui/input"

interface Document {
  id: number
  name: string
  size: string
  modified: string
}

export function ExportView() {
  const [searchTerm, setSearchTerm] = useState("")
  const [selectedFiles, setSelectedFiles] = useState<number[]>([])
  const [documents, setDocuments] = useState<Document[]>([])
  const [exportSuccess, setExportSuccess] = useState<string | null>(null)
  const [currentPath, setCurrentPath] = useState<string>("")

  useEffect(() => {
    async function fetchDocuments(path = "") {
      try {
        const url = path
          ? `http://192.168.1.129:3001/list/0Trust/${encodeURIComponent(path)}`
          : "http://192.168.1.129:3001/list/0Trust"

        const res = await fetch(url)
        const text = await res.text()

        const files = text
          .split("\n")
          .map((name) => name.trim())
          .filter(Boolean)

        const docs: Document[] = files.map((name, index) => {
          let size = "unknown"
          if (!name.includes(".")) {
            size = "Folder"
          } else if (name.endsWith(".txt")) {
            size = "Text File"
          } else if (name.endsWith(".pdf")) {
            size = "PDF"
          } else {
            size = "File"
          }

          return {
            id: index + 1,
            name,
            size,
            modified: "unknown",
          }
        })

        setDocuments(docs)
      } catch (err) {
        console.error("Failed to fetch file list:", err)
      }
    }

    fetchDocuments(currentPath)
  }, [currentPath])

  const filteredDocuments = documents.filter((doc) =>
    doc.name.toLowerCase().includes(searchTerm.toLowerCase())
  )

  const handleSelectFile = (id: number) => {
    setSelectedFiles((prev) =>
      prev.includes(id) ? prev.filter((fileId) => fileId !== id) : [...prev, id]
    )
  }

  const handleSelectAll = () => {
    if (selectedFiles.length === filteredDocuments.length) {
      setSelectedFiles([])
    } else {
      setSelectedFiles(filteredDocuments.map((doc) => doc.id))
    }
  }

  const handleExport = async () => {
    const selectedDocs = documents.filter((doc) => selectedFiles.includes(doc.id) && doc.size !== "Folder")

    for (const doc of selectedDocs) {
      try {
        const filePath = currentPath ? `${currentPath}/${doc.name}` : doc.name
        const res = await fetch(`http://192.168.1.129:3001/export/0Trust/${encodeURIComponent(filePath)}`)

        if (!res.ok) {
          throw new Error(`Failed to export ${doc.name}`)
        }

        const blob = await res.blob()
        const url = window.URL.createObjectURL(blob)
        const a = document.createElement("a")
        a.href = url
        a.download = doc.name
        document.body.appendChild(a)
        a.click()
        a.remove()
      } catch (err) {
        console.error(`❌ Export failed for ${doc.name}`, err)
      }
    }

    if (selectedDocs.length === 1) {
      setExportSuccess(`File \"${selectedDocs[0].name}\" exported successfully`)
    } else {
      setExportSuccess(`${selectedDocs.length} files exported successfully`)
    }

    setTimeout(() => {
      setExportSuccess(null)
    }, 3000)
  }

  const isFolder = (name: string) => !name.includes(".")

  const navigateBack = () => {
    const segments = currentPath.split("/")
    segments.pop()
    setCurrentPath(segments.join("/"))
  }

  return (
    <div className="space-y-6">
      <div className="flex justify-between items-center">
        <h2 className="text-2xl font-semibold text-[#0e5c36]">Export Documents</h2>
        <Input
          placeholder="Search documents..."
          value={searchTerm}
          onChange={(e) => setSearchTerm(e.target.value)}
          className="max-w-xs"
        />
      </div>

      {exportSuccess && (
        <div className="bg-[#e0f0e9] border border-[#c3e6d3] text-[#0e5c36] p-3 rounded-md flex items-center">
          <Check className="h-5 w-5 mr-2" />
          {exportSuccess}
        </div>
      )}

      {currentPath && (
        <Button onClick={navigateBack} variant="outline" className="mb-4">
          <ArrowLeft className="h-4 w-4 mr-1" /> Back
        </Button>
      )}

      <Card className="border border-[#e0f0e9]">
        <div className="p-4 border-b border-[#e0f0e9] flex items-center">
          <Checkbox
            id="select-all"
            checked={selectedFiles.length === filteredDocuments.length && filteredDocuments.length > 0}
            onCheckedChange={handleSelectAll}
          />
          <label htmlFor="select-all" className="ml-2 text-sm font-medium">
            Select All
          </label>
          <div className="ml-auto">
            <Button
              onClick={handleExport}
              disabled={selectedFiles.length === 0}
              className="bg-[#0e5c36] hover:bg-[#0a4529]"
            >
              <Download className="mr-2 h-4 w-4" />
              Export Selected
            </Button>
          </div>
        </div>

        <div className="divide-y divide-[#e0f0e9]">
          {filteredDocuments.map((doc) => (
            <div key={doc.id} className="p-4 flex items-center hover:bg-gray-50">
              <Checkbox
                id={`file-${doc.id}`}
                checked={selectedFiles.includes(doc.id)}
                onCheckedChange={() => handleSelectFile(doc.id)}
              />
              <label htmlFor={`file-${doc.id}`} className="ml-3 flex-1 flex items-center">
                <span className="font-medium">
                  {isFolder(doc.name) ? <Folder className="inline h-4 w-4 mr-1 text-[#0e5c36]" /> : <File className="inline h-4 w-4 mr-1 text-[#0e5c36]" />}
                  {doc.name}
                </span>
                <span className="ml-4 text-sm text-gray-500">{doc.size}</span>
              </label>
              {doc.size !== "Folder" ? (
                <Button
                  variant="ghost"
                  size="sm"
                  className="text-[#0e5c36]"
                  onClick={() => {
                    setSelectedFiles([doc.id])
                    handleExport()
                  }}
                >
                  <Download className="h-4 w-4" />
                </Button>
              ) : (
                <Button
                  variant="ghost"
                  size="sm"
                  className="text-[#0e5c36]"
                  onClick={() => setCurrentPath((prev) => prev ? `${prev}/${doc.name}` : doc.name)}
                >
                  Open
                </Button>
              )}
            </div>
          ))}

          {filteredDocuments.length === 0 && (
            <div className="p-8 text-center text-gray-500">
              <p>No documents found</p>
            </div>
          )}
        </div>
      </Card>
    </div>
  )
}
