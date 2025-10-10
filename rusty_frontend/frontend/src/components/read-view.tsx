"use client"

import { useState, useEffect } from "react"
import { File, Download } from "lucide-react"
import { Button } from "@/components/ui/button"
import { Input } from "@/components/ui/input"
import { Card, CardContent } from "@/components/ui/card"

interface ReadViewProps {
  selectedFile: string | null
}

export function ReadView({ selectedFile }: ReadViewProps) {
  const [filename, setFilename] = useState(selectedFile || "")
  const [fileContent, setFileContent] = useState<string | null>(null)

  useEffect(() => {
    if (selectedFile) {
      setFilename(selectedFile)
      fetchFileContent(selectedFile)
    }
  }, [selectedFile])

  const fetchFileContent = async (name: string) => {
    try {
      const res = await fetch(`http://192.168.1.129:3001/get/0Trust/${encodeURIComponent(name)}`)
      if (!res.ok) throw new Error("File not found")
      const text = await res.text()
      setFileContent(text)
    } catch (err) {
      console.error("Error fetching file:", err)
      setFileContent(null)
    }
  }

  const handleViewFile = () => {
    if (filename) {
      fetchFileContent(filename)
    }
  }

  const handleDownload = () => {
    if (filename) {
      const url = `http://192.168.1.129:3001/get/0Trust/${encodeURIComponent(filename)}`
      window.open(url, "_blank")
    }
  }

  return (
    <div className="space-y-6">
      <div className="flex justify-between items-center">
        <h2 className="text-2xl font-semibold text-[#0e5c36]">Read Document</h2>
      </div>

      <div className="flex space-x-4">
        <Input
          placeholder="Enter filename to view"
          value={filename}
          onChange={(e) => setFilename(e.target.value)}
          className="flex-1"
        />
        <Button onClick={handleViewFile} className="bg-[#0e5c36] hover:bg-[#0a4529]">
          View
        </Button>
      </div>

      {fileContent ? (
        <Card className="border border-[#e0f0e9]">
          <div className="bg-[#f0f9f4] px-4 py-2 border-b border-[#e0f0e9] flex justify-between items-center">
            <div className="flex items-center">
              <File className="h-4 w-4 mr-2 text-[#0e5c36]" />
              <span className="font-medium">{filename}</span>
            </div>
            <Button variant="ghost" size="sm" className="text-[#0e5c36]" onClick={handleDownload}>
              <Download className="h-4 w-4" />
            </Button>
          </div>
          <CardContent className="p-4">
            <div className="bg-white border rounded-md p-4 min-h-[300px] whitespace-pre-line">{fileContent}</div>
          </CardContent>
        </Card>
      ) : (
        <Card className="border border-[#e0f0e9] p-12 text-center text-gray-500">
          <p>Enter a filename to view its contents</p>
        </Card>
      )}
    </div>
  )
}
