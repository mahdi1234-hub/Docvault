"use client";

import { useState } from "react";

interface PdfViewerProps {
  file: File;
}

export function PdfViewer({ file }: PdfViewerProps) {
  const [objectUrl] = useState(() => URL.createObjectURL(file));

  return (
    <div className="flex flex-col items-center">
      <div className="relative w-full bg-gray-100 rounded-lg overflow-hidden min-h-[500px]">
        <iframe
          src={objectUrl + "#toolbar=0"}
          className="w-full h-[500px] border-0"
          title="PDF Preview"
        />
      </div>
    </div>
  );
}
