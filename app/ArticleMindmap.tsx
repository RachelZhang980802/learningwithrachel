"use client";

import { useEffect, useRef } from "react";

export function ArticleMindmap({ articleId, title, onClose }: { articleId: string; title: string; onClose: () => void }) {
  const frame = useRef<HTMLIFrameElement>(null);
  useEffect(() => {
    function handleMessage(event: MessageEvent) {
      if (event.origin !== window.location.origin || event.source !== frame.current?.contentWindow) return;
      if (event.data?.type === "close-reading-mindmap") onClose();
      if (event.data?.type === "mindmap-paper" && CSS.supports("color", event.data.paper)) {
        frame.current?.parentElement?.style.setProperty("--map-paper", event.data.paper);
      }
    }
    const handleEscape = (event: KeyboardEvent) => { if (event.key === "Escape") onClose(); };
    window.addEventListener("keydown", handleEscape);
    window.addEventListener("message", handleMessage);
    return () => {
      window.removeEventListener("keydown", handleEscape);
      window.removeEventListener("message", handleMessage);
    };
  }, [onClose]);

  return <iframe ref={frame} className="article-mindmap-frame" title={`Mindmap — ${title}`}
    src={`/mindmaps/index.html?article=${encodeURIComponent(articleId)}&rev=answer-boxes-1`} />;
}
