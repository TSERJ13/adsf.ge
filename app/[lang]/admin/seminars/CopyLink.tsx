"use client";

import { useState } from "react";

export default function CopyLink({ url }: { url: string }) {
  const [copied, setCopied] = useState(false);
  return (
    <div className="copy-link">
      <a href={url} target="_blank" rel="noreferrer">{url.replace(/^https:\/\//, "")}</a>
      <button
        type="button"
        onClick={async () => {
          await navigator.clipboard.writeText(url);
          setCopied(true);
          setTimeout(() => setCopied(false), 1500);
        }}
      >
        {copied ? "✓ დაკოპირდა" : "კოპირება"}
      </button>
    </div>
  );
}
