"use client"

import { useState } from "react"
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs"
import { UploadView } from "@/components/upload-view"
import { ListView } from "@/components/list-view"
import { ReadView } from "@/components/read-view"
import { ExportView } from "@/components/export-view"
import { UserBadge } from "@/components/user-badge"

export default function DocumentManager() {
  const [selectedFile, setSelectedFile] = useState<string | null>(null)
  const [activeTab, setActiveTab] = useState<string>("upload")

  return (
    <div className="min-h-screen bg-[#f8faf8]">
      <div className="container mx-auto py-8 px-4">
        <header className="flex justify-between items-center mb-8">
          <h1 className="text-3xl font-bold text-[#0e5c36]">Document Manager</h1>
          <UserBadge username="Rasmus" />
        </header>

        <Tabs value={activeTab} onValueChange={setActiveTab} className="w-full">
          <TabsList className="grid grid-cols-4 mb-8">
            <TabsTrigger value="upload">Upload</TabsTrigger>
            <TabsTrigger value="list">List</TabsTrigger>
            <TabsTrigger value="read">Read</TabsTrigger>
            <TabsTrigger value="export">Export</TabsTrigger>
          </TabsList>

          <div className="bg-white p-6 rounded-lg shadow-sm border border-[#e0f0e9]">
            <TabsContent value="upload">
              <UploadView />
            </TabsContent>

            <TabsContent value="list">
              <ListView
                onSelectFile={(filename) => {
                  setSelectedFile(filename)
                  setActiveTab("read")
                }}
              />
            </TabsContent>

            <TabsContent value="read">
              <ReadView selectedFile={selectedFile} />
            </TabsContent>

            <TabsContent value="export">
              <ExportView />
            </TabsContent>
          </div>
        </Tabs>
      </div>
    </div>
  )
}
