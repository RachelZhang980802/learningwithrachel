"use client";

import { useEffect, useRef } from "react";

export function ArticleMindmap({ articleId, title, onClose }: { articleId: string; title: string; onClose: () => void }) {
  const frame = useRef<HTMLIFrameElement>(null);
  useEffect(() => {
    function handleClose(event: MessageEvent) {
      if (event.origin === window.location.origin && event.source === frame.current?.contentWindow
        && event.data?.type === "close-reading-mindmap") onClose();
    }
    const handleEscape = (event: KeyboardEvent) => { if (event.key === "Escape") onClose(); };
    window.addEventListener("keydown", handleEscape);
    window.addEventListener("message", handleClose);
    return () => {
      window.removeEventListener("keydown", handleEscape);
      window.removeEventListener("message", handleClose);
    };
  }, [onClose]);

  return <iframe ref={frame} className="article-mindmap-frame" title={`Mindmap — ${title}`}
    src={`/mindmaps/index.html?article=${encodeURIComponent(articleId)}&rev=original-canvas-2`} />;
}
