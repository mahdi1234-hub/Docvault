"use client";

import { useState, useCallback, useMemo } from "react";
import { Search, SlidersHorizontal, Calendar, Tag, ChevronRight, Plus } from "lucide-react";
import { Input } from "@/components/ui/input";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { DocumentCard } from "@/components/document-card";
import { DocumentDetail } from "@/components/document-detail";
import { UploadZone } from "@/components/upload-zone";
import type { Document } from "@/lib/document-store";
import { generateTags, generateDescription, generateTitle } from "@/lib/document-store";
import { generateId } from "@/lib/utils";

export default function Home() {
  const [documents, setDocuments] = useState<Document[]>([]);
  const [searchQuery, setSearchQuery] = useState("");
  const [globalSearch, setGlobalSearch] = useState("");
  const [selectedDocument, setSelectedDocument] = useState<Document | null>(null);
  const [detailOpen, setDetailOpen] = useState(false);
  const [showFilters, setShowFilters] = useState(false);
  const [showDateFilter, setShowDateFilter] = useState(false);
  const [showTagFilter, setShowTagFilter] = useState(false);
  const [selectedTags, setSelectedTags] = useState<string[]>([]);
  const [selectedDateRange, setSelectedDateRange] = useState<string>("");
  const [uploading, setUploading] = useState(false);
  const [showUpload, setShowUpload] = useState(false);

  const allTags = useMemo(() => {
    const tagSet = new Set<string>();
    documents.forEach((doc) => doc.tags.forEach((tag) => tagSet.add(tag)));
    return Array.from(tagSet).sort();
  }, [documents]);

  const filteredDocuments = useMemo(() => {
    let filtered = documents;

    const query = (searchQuery || globalSearch).toLowerCase();
    if (query) {
      filtered = filtered.filter(
        (doc) =>
          doc.title.toLowerCase().includes(query) ||
          doc.description.toLowerCase().includes(query) ||
          doc.tags.some((tag) => tag.toLowerCase().includes(query)) ||
          doc.name.toLowerCase().includes(query)
      );
    }

    if (selectedTags.length > 0) {
      filtered = filtered.filter((doc) =>
        selectedTags.some((tag) => doc.tags.includes(tag))
      );
    }

    if (selectedDateRange) {
      const now = new Date();
      let cutoff: Date;
      switch (selectedDateRange) {
        case "today":
          cutoff = new Date(now.getFullYear(), now.getMonth(), now.getDate());
          break;
        case "week":
          cutoff = new Date(now.getTime() - 7 * 24 * 60 * 60 * 1000);
          break;
        case "month":
          cutoff = new Date(now.getTime() - 30 * 24 * 60 * 60 * 1000);
          break;
        default:
          cutoff = new Date(0);
      }
      filtered = filtered.filter((doc) => new Date(doc.uploadDate) >= cutoff);
    }

    return filtered;
  }, [documents, searchQuery, globalSearch, selectedTags, selectedDateRange]);

  const processFile = useCallback(async (file: File): Promise<Document> => {
    let text = "";
    let thumbnailUrl: string | null = null;

    if (file.type === "application/pdf") {
      const { extractTextFromPdf, generateThumbnail } = await import("@/lib/pdf-utils");
      try {
        text = await extractTextFromPdf(file);
        thumbnailUrl = await generateThumbnail(file);
      } catch (err) {
        console.error("Error processing PDF:", err);
      }
    } else if (file.type.startsWith("text/")) {
      text = await file.text();
    } else if (file.type.startsWith("image/")) {
      thumbnailUrl = URL.createObjectURL(file);
    }

    const tags = generateTags(text, file.name);
    const description = generateDescription(text, file.name);
    const title = generateTitle(text, file.name);

    return {
      id: generateId(),
      name: file.name,
      title,
      description,
      tags,
      fileSize: file.size,
      fileType: file.type,
      uploadDate: new Date().toISOString(),
      thumbnailUrl,
      fileUrl: URL.createObjectURL(file),
      file,
    };
  }, []);

  const handleFilesSelected = useCallback(
    async (files: FileList) => {
      setUploading(true);
      const newDocs: Document[] = [];
      for (let i = 0; i < files.length; i++) {
        const doc = await processFile(files[i]);
        newDocs.push(doc);
      }
      setDocuments((prev) => [...newDocs, ...prev]);
      setUploading(false);
      setShowUpload(false);
    },
    [processFile]
  );

  const handleDelete = useCallback((id: string) => {
    setDocuments((prev) => prev.filter((doc) => doc.id !== id));
  }, []);

  const handleRemoveTag = useCallback((docId: string, tag: string) => {
    setDocuments((prev) =>
      prev.map((doc) =>
        doc.id === docId
          ? { ...doc, tags: doc.tags.filter((t) => t !== tag) }
          : doc
      )
    );
    setSelectedDocument((prev) =>
      prev && prev.id === docId
        ? { ...prev, tags: prev.tags.filter((t) => t !== tag) }
        : prev
    );
  }, []);

  const toggleTagFilter = useCallback((tag: string) => {
    setSelectedTags((prev) =>
      prev.includes(tag) ? prev.filter((t) => t !== tag) : [...prev, tag]
    );
  }, []);

  return (
    <div className="min-h-screen bg-background">
      {/* Global search bar */}
      <div className="border-b">
        <div className="max-w-4xl mx-auto px-4 py-3">
          <div className="relative">
            <Search className="absolute left-3 top-1/2 -translate-y-1/2 h-4 w-4 text-muted-foreground" />
            <Input
              placeholder="Find anything..."
              value={globalSearch}
              onChange={(e) => setGlobalSearch(e.target.value)}
              className="pl-9 border-0 shadow-none focus-visible:ring-0 text-sm"
            />
          </div>
        </div>
      </div>

      <div className="max-w-4xl mx-auto px-4 py-6">
        {/* Upload button */}
        <div className="flex justify-end mb-4">
          <Button
            variant="outline"
            size="sm"
            onClick={() => setShowUpload(!showUpload)}
            className="gap-2"
          >
            <Plus className="h-4 w-4" />
            Upload Document
          </Button>
        </div>

        {/* Upload zone */}
        {showUpload && (
          <div className="mb-6">
            <UploadZone onFilesSelected={handleFilesSelected} />
            {uploading && (
              <div className="flex items-center gap-2 mt-3 text-sm text-muted-foreground">
                <div className="animate-spin rounded-full h-4 w-4 border-b-2 border-gray-900" />
                Processing documents...
              </div>
            )}
          </div>
        )}

        {/* Document search and filter */}
        <div className="border rounded-lg mb-6">
          <div className="flex items-center px-3">
            <Search className="h-4 w-4 text-muted-foreground" />
            <Input
              placeholder="Search documents..."
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              className="border-0 shadow-none focus-visible:ring-0"
            />
            <Button
              variant="ghost"
              size="icon"
              onClick={() => setShowFilters(!showFilters)}
              className="text-muted-foreground"
            >
              <SlidersHorizontal className="h-4 w-4" />
            </Button>
          </div>

          {/* Filter panel */}
          {showFilters && (
            <div className="border-t">
              {/* Date filter */}
              <div
                className="flex items-center justify-between px-4 py-3 cursor-pointer hover:bg-muted/50"
                onClick={() => setShowDateFilter(!showDateFilter)}
              >
                <div className="flex items-center gap-2">
                  <Calendar className="h-4 w-4 text-muted-foreground" />
                  <span className="text-sm">Date</span>
                </div>
                <ChevronRight
                  className={`h-4 w-4 text-muted-foreground transition-transform ${
                    showDateFilter ? "rotate-90" : ""
                  }`}
                />
              </div>
              {showDateFilter && (
                <div className="px-4 pb-3 flex gap-2">
                  {[
                    { label: "Today", value: "today" },
                    { label: "This Week", value: "week" },
                    { label: "This Month", value: "month" },
                    { label: "All Time", value: "" },
                  ].map((option) => (
                    <Button
                      key={option.value}
                      variant={selectedDateRange === option.value ? "default" : "outline"}
                      size="sm"
                      onClick={() => setSelectedDateRange(option.value)}
                    >
                      {option.label}
                    </Button>
                  ))}
                </div>
              )}

              {/* Tags filter */}
              <div
                className="flex items-center justify-between px-4 py-3 cursor-pointer hover:bg-muted/50 border-t"
                onClick={() => setShowTagFilter(!showTagFilter)}
              >
                <div className="flex items-center gap-2">
                  <Tag className="h-4 w-4 text-muted-foreground" />
                  <span className="text-sm">Tags</span>
                </div>
                <ChevronRight
                  className={`h-4 w-4 text-muted-foreground transition-transform ${
                    showTagFilter ? "rotate-90" : ""
                  }`}
                />
              </div>
              {showTagFilter && (
                <div className="px-4 pb-3 flex flex-wrap gap-2">
                  {allTags.length === 0 ? (
                    <p className="text-xs text-muted-foreground">No tags yet</p>
                  ) : (
                    allTags.map((tag) => (
                      <Badge
                        key={tag}
                        variant={selectedTags.includes(tag) ? "default" : "outline"}
                        className="cursor-pointer"
                        onClick={(e) => {
                          e.stopPropagation();
                          toggleTagFilter(tag);
                        }}
                      >
                        {tag}
                      </Badge>
                    ))
                  )}
                </div>
              )}
            </div>
          )}
        </div>

        {/* Active filters */}
        {(selectedTags.length > 0 || selectedDateRange) && (
          <div className="flex flex-wrap gap-2 mb-4">
            {selectedDateRange && (
              <Badge variant="secondary" className="gap-1">
                Date: {selectedDateRange}
                <button
                  onClick={() => setSelectedDateRange("")}
                  className="ml-1 hover:text-foreground cursor-pointer"
                >
                  ×
                </button>
              </Badge>
            )}
            {selectedTags.map((tag) => (
              <Badge key={tag} variant="secondary" className="gap-1">
                {tag}
                <button
                  onClick={() => toggleTagFilter(tag)}
                  className="ml-1 hover:text-foreground cursor-pointer"
                >
                  ×
                </button>
              </Badge>
            ))}
          </div>
        )}

        {/* Document grid */}
        {documents.length === 0 ? (
          <div className="text-center py-16">
            <p className="text-muted-foreground text-sm">
              No documents yet. Upload your first document to get started.
            </p>
          </div>
        ) : filteredDocuments.length === 0 ? (
          <div className="text-center py-16">
            <p className="text-muted-foreground text-sm">No documents match your search.</p>
          </div>
        ) : (
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4">
            {filteredDocuments.map((doc) => (
              <DocumentCard
                key={doc.id}
                document={doc}
                onClick={() => {
                  setSelectedDocument(doc);
                  setDetailOpen(true);
                }}
              />
            ))}
          </div>
        )}
      </div>

      {/* Document detail modal */}
      <DocumentDetail
        document={selectedDocument}
        open={detailOpen}
        onOpenChange={setDetailOpen}
        onDelete={handleDelete}
        onRemoveTag={handleRemoveTag}
      />
    </div>
  );
}
