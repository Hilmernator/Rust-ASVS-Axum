"use client"

import { useState, useEffect } from "react"
import { File, Folder, Eye, ArrowLeft } from "lucide-react"
import { Button } from "@/components/ui/button"
import { Card } from "@/components/ui/card"
import { Input } from "@/components/ui/input"

interface ListViewProps {
  onSelectFile: (filename: string) => void
}

interface Document {
  id: number
  name: string
  size: string
  modified: string
}

export function ListView({ onSelectFile }: ListViewProps) {
  const [searchTerm, setSearchTerm] = useState("")
  const [documents, setDocuments] = useState<Document[]>([])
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

  const isFolder = (name: string) => !name.includes(".")

  const navigateBack = () => {
    const segments = currentPath.split("/")
    segments.pop()
    setCurrentPath(segments.join("/"))
  }

  return (
    <div className="space-y-6">
      <div className="flex justify-between items-center">
        <h2 className="text-2xl font-semibold text-[#0e5c36]">Document List</h2>
        <Input
          placeholder="Search documents..."
          value={searchTerm}
          onChange={(e) => setSearchTerm(e.target.value)}
          className="max-w-xs"
        />
      </div>

      {currentPath && (
        <Button onClick={navigateBack} variant="outline" className="mb-4">
          <ArrowLeft className="h-4 w-4 mr-1" /> Back
        </Button>
      )}

      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
        {filteredDocuments.map((doc) => (
          <Card key={doc.id} className="p-4 hover:shadow-md transition-shadow">
            <div className="flex items-start space-x-4">
              <div className="bg-[#e0f0e9] p-2 rounded">
                {isFolder(doc.name) ? (
                  <Folder className="h-8 w-8 text-[#0e5c36]" />
                ) : (
                  <File className="h-8 w-8 text-[#0e5c36]" />
                )}
              </div>
              <div className="flex-1 min-w-0">
                <p className="font-medium truncate">{doc.name}</p>
                <div className="flex justify-between text-sm text-gray-500">
                  <span>{doc.size}</span>
                  <span>{doc.modified}</span>
                </div>
              </div>
            </div>
            <div className="mt-4 flex justify-end">
              <Button
                variant="outline"
                size="sm"
                className="text-[#0e5c36] border-[#0e5c36] hover:bg-[#e0f0e9] hover:text-[#0e5c36]"
                onClick={() => {
                  if (isFolder(doc.name)) {
                    setCurrentPath((prev) =>
                      prev ? `${prev}/${doc.name}` : doc.name
                    )
                  } else {
                    onSelectFile(currentPath ? `${currentPath}/${doc.name}` : doc.name)
                  }
                }}
              >
                <Eye className="h-4 w-4 mr-1" />
                {isFolder(doc.name) ? "Open" : "View"}
              </Button>
            </div>
          </Card>
        ))}
      </div>

      {filteredDocuments.length === 0 && (
        <div className="text-center py-12 text-gray-500">
          <p>No documents found</p>
        </div>
      )}
    </div>
  )
}
