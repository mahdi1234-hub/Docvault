"use client";

import type { Document } from "@/lib/document-store";
import { Dialog, DialogContent } from "@/components/ui/dialog";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { PdfViewer } from "@/components/pdf-viewer";
import { Download, Copy, Trash2, X } from "lucide-react";
import { formatFileSize } from "@/lib/utils";

interface DocumentDetailProps {
  document: Document | null;
  open: boolean;
  onOpenChange: (open: boolean) => void;
  onDelete: (id: string) => void;
  onRemoveTag: (docId: string, tag: string) => void;
}

export function DocumentDetail({
  document,
  open,
  onOpenChange,
  onDelete,
  onRemoveTag,
}: DocumentDetailProps) {
  if (!document) return null;

  const handleDownload = () => {
    const url = URL.createObjectURL(document.file);
    const a = window.document.createElement("a");
    a.href = url;
    a.download = document.name;
    window.document.body.appendChild(a);
    a.click();
    window.document.body.removeChild(a);
    URL.revokeObjectURL(url);
  };

  const handleCopy = async () => {
    try {
      const text = `${document.title}\n${document.description}\nTags: ${document.tags.join(", ")}`;
      await navigator.clipboard.writeText(text);
    } catch {
      console.error("Failed to copy");
    }
  };

  const handleDelete = () => {
    onDelete(document.id);
    onOpenChange(false);
  };

  const isPdf = document.fileType === "application/pdf";

  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent className="max-w-3xl" onClose={() => onOpenChange(false)}>
        <div className="p-6">
          <div className="flex items-center justify-between mb-4">
            <div className="flex items-center gap-2 min-w-0 flex-1 mr-8">
              <h2 className="text-lg font-semibold truncate">{document.title}</h2>
              <span className="text-sm text-muted-foreground whitespace-nowrap">
                {formatFileSize(document.fileSize)}
              </span>
            </div>
            <div className="flex items-center gap-1">
              <Button variant="ghost" size="icon" onClick={handleDownload} title="Download">
                <Download className="h-4 w-4" />
              </Button>
              <Button variant="ghost" size="icon" onClick={handleCopy} title="Copy info">
                <Copy className="h-4 w-4" />
              </Button>
              <Button variant="ghost" size="icon" onClick={handleDelete} title="Delete">
                <Trash2 className="h-4 w-4" />
              </Button>
            </div>
          </div>

          {isPdf && (
            <div className="mb-4">
              <PdfViewer file={document.file} />
            </div>
          )}

          {!isPdf && document.thumbnailUrl && (
            <div className="mb-4 rounded-lg overflow-hidden bg-gray-50">
              <img
                src={document.thumbnailUrl}
                alt={document.title}
                className="max-w-full h-auto mx-auto"
              />
            </div>
          )}

          <p className="text-sm text-muted-foreground mb-4">{document.description}</p>

          <div className="flex flex-wrap gap-2">
            {document.tags.map((tag) => (
              <Badge key={tag} variant="secondary" className="gap-1 pr-1">
                {tag}
                <button
                  onClick={() => onRemoveTag(document.id, tag)}
                  className="ml-1 rounded-full hover:bg-gray-300 p-0.5 cursor-pointer"
                >
                  <X className="h-3 w-3" />
                </button>
              </Badge>
            ))}
          </div>
        </div>
      </DialogContent>
    </Dialog>
  );
}
