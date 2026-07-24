"use client";
import { useEffect, useState } from "react";
import { fetchFileObjectUrl } from "../lib/api";

// Renders the original document. Auth headers can't ride on <img>/<iframe> src,
// so we fetch the bytes as a blob and build an object URL.
export default function DocViewer({ id, mimeType }) {
  const [obj, setObj] = useState(null);
  const [text, setText] = useState(null);
  const [error, setError] = useState("");

  useEffect(() => {
    let revoke;
    (async () => {
      try {
        const { url, type } = await fetchFileObjectUrl(id);
        revoke = url;
        const t = type || mimeType || "";
        if (t.includes("xml") || t.startsWith("text/")) {
          const res = await fetch(url);
          setText(await res.text());
        } else {
          setObj({ url, type: t });
        }
      } catch (e) {
        setError(e.message);
      }
    })();
    return () => revoke && URL.revokeObjectURL(revoke);
  }, [id, mimeType]);

  if (error) return <Placeholder>⚠️ {error}</Placeholder>;
  if (text !== null)
    return (
      <pre className="h-full w-full overflow-auto bg-ink-2 p-4 font-mono text-xs leading-relaxed text-fg">
        {text}
      </pre>
    );
  if (!obj) return <Placeholder>Loading document…</Placeholder>;

  if (obj.type.startsWith("image/"))
    // eslint-disable-next-line @next/next/no-img-element
    return (
      <div className="h-full w-full overflow-auto bg-ink p-4">
        <img src={obj.url} alt="Invoice" className="mx-auto max-w-full rounded-lg shadow-card" />
      </div>
    );

  return <iframe src={obj.url} title="Invoice" className="h-full w-full bg-white" />;
}

function Placeholder({ children }) {
  return (
    <div className="grid h-full place-items-center bg-ink text-sm text-fg-faint">{children}</div>
  );
}
