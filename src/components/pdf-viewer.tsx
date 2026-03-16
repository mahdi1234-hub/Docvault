"use client";

import { useEffect, useRef, useState, useCallback } from "react";
import { renderPdfPage } from "@/lib/pdf-utils";
import { ChevronLeft, ChevronRight } from "lucide-react";
import { Button } from "@/components/ui/button";

interface PdfViewerProps {
  file: File;
}

export function PdfViewer({ file }: PdfViewerProps) {
  const canvasRef = useRef<HTMLCanvasElement>(null);
  const [currentPage, setCurrentPage] = useState(1);
  const [totalPages, setTotalPages] = useState(1);
  const [loading, setLoading] = useState(true);

  const renderPage = useCallback(async (pageNum: number) => {
    if (!canvasRef.current) return;
    setLoading(true);
    try {
      const numPages = await renderPdfPage(file, pageNum, canvasRef.current, 1.5);
      setTotalPages(numPages);
    } catch (err) {
      console.error("Error rendering PDF page:", err);
    }
    setLoading(false);
  }, [file]);

  useEffect(() => {
    renderPage(currentPage);
  }, [currentPage, renderPage]);

  return (
    <div className="flex flex-col items-center">
      <div className="relative w-full bg-gray-100 rounded-lg overflow-hidden flex items-center justify-center min-h-[400px]">
        {loading && (
          <div className="absolute inset-0 flex items-center justify-center bg-gray-100/80 z-10">
            <div className="animate-spin rounded-full h-8 w-8 border-b-2 border-gray-900" />
          </div>
        )}
        <canvas ref={canvasRef} className="max-w-full h-auto" />
      </div>
      {totalPages > 1 && (
        <div className="flex items-center gap-4 mt-4">
          <Button
            variant="outline"
            size="icon"
            onClick={() => setCurrentPage((p) => Math.max(1, p - 1))}
            disabled={currentPage <= 1}
          >
            <ChevronLeft className="h-4 w-4" />
          </Button>
          <span className="text-sm text-muted-foreground">
            Page {currentPage} of {totalPages}
          </span>
          <Button
            variant="outline"
            size="icon"
            onClick={() => setCurrentPage((p) => Math.min(totalPages, p + 1))}
            disabled={currentPage >= totalPages}
          >
            <ChevronRight className="h-4 w-4" />
          </Button>
        </div>
      )}
    </div>
  );
}
