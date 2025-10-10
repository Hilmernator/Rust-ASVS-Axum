"use client"

import type React from "react"

import { useState, useRef } from "react"
import { Upload, FileUp } from "lucide-react"
import { Button } from "@/components/ui/button"
import { Card, CardContent } from "@/components/ui/card"

export function UploadView() {
  const [file, setFile] = useState<File | null>(null)
  const [isDragging, setIsDragging] = useState(false)
  const fileInputRef = useRef<HTMLInputElement>(null)

  const handleFileChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    if (e.target.files && e.target.files[0]) {
      setFile(e.target.files[0])
    }
  }

  const handleDragOver = (e: React.DragEvent) => {
    e.preventDefault()
    setIsDragging(true)
  }

  const handleDragLeave = () => {
    setIsDragging(false)
  }

  const handleDrop = (e: React.DragEvent) => {
    e.preventDefault()
    setIsDragging(false)

    if (e.dataTransfer.files && e.dataTransfer.files[0]) {
      setFile(e.dataTransfer.files[0])
    }
  }

  const handleUpload = async () => {
    if (!file) return;
  
    const formData = new FormData();
    formData.append("file", file);
  
    const encodedFileName = encodeURIComponent(file.name);
  
    try {
      const response = await fetch(`http://192.168.1.129:3001/upload/0Trust/${encodedFileName}`, {
        method: "POST",
        body: formData,
      });
  
      const text = await response.text();
  
      if (response.ok) {
        alert(`✅ Upload successful: ${text}`);
      } else {
        alert(`❌ Upload failed: ${text}`);
      }
    } catch (err) {
      console.error("Upload error:", err);
      alert("🚨 Error uploading file");
    }
  };
  
  

  return (
    <div className="space-y-6">
      <div className="flex justify-between items-center">
        <h2 className="text-2xl font-semibold text-[#0e5c36]">Upload Document</h2>
      </div>

      <Card
        className={`border-2 border-dashed p-8 ${
          isDragging ? "border-[#0e5c36] bg-[#e0f0e9]" : "border-gray-200"
        } transition-colors duration-200`}
        onDragOver={handleDragOver}
        onDragLeave={handleDragLeave}
        onDrop={handleDrop}
      >
        <CardContent className="flex flex-col items-center justify-center py-12 text-center space-y-6">
          <div className="w-16 h-16 bg-[#e0f0e9] rounded-full flex items-center justify-center">
            <Upload className="h-8 w-8 text-[#0e5c36]" />
          </div>
          <div className="space-y-2">
            <h3 className="font-medium text-lg">Drag and drop your file here</h3>
            <p className="text-sm text-gray-500">or click the button below to browse</p>
          </div>
          <Button onClick={() => fileInputRef.current?.click()} className="bg-[#0e5c36] hover:bg-[#0a4529]">
            <FileUp className="mr-2 h-4 w-4" />
            Browse Files
          </Button>
          <input type="file" ref={fileInputRef} onChange={handleFileChange} className="hidden" />
        </CardContent>
      </Card>

      {file && (
        <div className="bg-[#f0f9f4] p-4 rounded-lg border border-[#c3e6d3] space-y-4">
          <div className="flex justify-between items-center">
            <div>
              <h3 className="font-medium">Selected File</h3>
              <p className="text-sm text-gray-600">{file.name}</p>
            </div>
            <Button onClick={handleUpload} className="bg-[#0e5c36] hover:bg-[#0a4529]">
              Upload File
            </Button>
          </div>
        </div>
      )}
    </div>
  )
}
