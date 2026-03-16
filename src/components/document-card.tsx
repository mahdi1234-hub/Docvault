"use client";

import type { Document } from "@/lib/document-store";
import { Badge } from "@/components/ui/badge";
import { FileText } from "lucide-react";

interface DocumentCardProps {
  document: Document;
  onClick: () => void;
}

export function DocumentCard({ document, onClick }: DocumentCardProps) {
  return (
    <div
      className="border rounded-lg p-4 hover:shadow-md transition-shadow cursor-pointer bg-card"
      onClick={onClick}
    >
      <div className="mb-3">
        {document.thumbnailUrl ? (
          <div className="w-full h-40 rounded-md overflow-hidden bg-gray-50 flex items-center justify-center">
            <img
              src={document.thumbnailUrl}
              alt={document.title}
              className="w-full h-full object-contain"
            />
          </div>
        ) : (
          <div className="w-full h-40 rounded-md bg-gray-50 flex items-center justify-center">
            <FileText className="h-16 w-16 text-gray-300" />
          </div>
        )}
      </div>

      <h3 className="font-semibold text-sm mb-2 line-clamp-2">{document.title}</h3>

      <p className="text-xs text-muted-foreground mb-3 line-clamp-3">
        {document.description}
      </p>

      <div className="flex flex-wrap gap-1.5">
        {document.tags.slice(0, 3).map((tag) => (
          <Badge key={tag} variant="outline" className="text-xs font-normal">
            {tag}
          </Badge>
        ))}
      </div>
    </div>
  );
}
