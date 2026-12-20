"use client"; // file picker and upload state

import { useState, type ChangeEvent } from "react";
import { cldUrl } from "@/lib/cloudinary";

const RULES = {
  image: { accept: ["image/jpeg", "image/png", "image/webp"], maxBytes: 5 * 1024 * 1024, hint: "JPG, PNG or WebP, up to 5 MB each" },
  video: { accept: ["video/mp4", "video/webm"], maxBytes: 50 * 1024 * 1024, hint: "MP4 or WebM, up to 50 MB" },
};

export default function MediaUploader({
  kind,
  urls,
  onChange,
  max,
}: {
  kind: "image" | "video";
  urls: string[];
  onChange: (urls: string[]) => void;
  max: number;
}) {
  const rule = RULES[kind];
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState("");

  // 1) ask our server for a signature  2) send the file straight to Cloudinary
  async function uploadOne(file: File): Promise<string> {
    const signRes = await fetch("/api/cloudinary/sign", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ kind, type: file.type, size: file.size }),
    });
    const sign = await signRes.json();
    if (!signRes.ok) throw new Error(sign.error ?? "Could not start upload.");

    const form = new FormData();
    form.append("file", file);
    form.append("api_key", sign.apiKey);
    form.append("timestamp", String(sign.timestamp));
    form.append("signature", sign.signature);
    form.append("folder", sign.folder);
    form.append("allowed_formats", sign.allowedFormats);

    const up = await fetch(`https://api.cloudinary.com/v1_1/${sign.cloudName}/${kind}/upload`, {
      method: "POST",
      body: form,
    });
    const data = await up.json();
    if (!up.ok) throw new Error(data.error?.message ?? "Upload failed.");
    return data.secure_url as string; // this is what we save in the database
  }

  async function onPick(e: ChangeEvent<HTMLInputElement>) {
    const files = Array.from(e.target.files ?? []);
    e.target.value = ""; // lets you pick the same file again
    if (!files.length) return;
    setError("");

    if (urls.length + files.length > max) return setError(`You can add up to ${max}.`);
    // Quick checks in the browser (the server checks again)
    for (const f of files) {
      if (!rule.accept.includes(f.type)) return setError(`${f.name}: wrong file type.`);
      if (f.size > rule.maxBytes) return setError(`${f.name}: file is too large.`);
    }

    setBusy(true);
    let current = urls;
    try {
      for (const f of files) {
        const url = await uploadOne(f);
        current = [...current, url];
        onChange(current); // saved to the form right away, so one failure doesn't lose the rest
      }
    } catch (err) {
      setError(err instanceof Error ? err.message : "Upload failed.");
    }
    setBusy(false);
  }

  return (
    <div>
      {urls.length > 0 && (
        <div className="mb-3 flex flex-wrap gap-3">
          {urls.map((url, i) => (
            <div key={url} className="w-28">
              {kind === "image" ? (
                <img src={cldUrl(url, 200)} alt="" className="aspect-[3/4] w-full bg-stone-200 object-cover" />
              ) : (
                <video src={url} controls className="aspect-video w-full bg-black" />
              )}
              <div className="mt-1 flex justify-between text-xs">
                {kind === "image" && (i === 0 ? (
                  <span className="font-medium">Main</span>
                ) : (
                  <button type="button" className="underline"
                    onClick={() => onChange([url, ...urls.filter((u) => u !== url)])}>
                    Make main
                  </button>
                ))}
                <button type="button" className="text-red-600"
                  onClick={() => onChange(urls.filter((u) => u !== url))}>
                  Remove
                </button>
              </div>
            </div>
          ))}
        </div>
      )}

      {urls.length < max && (
        <label className="inline-block cursor-pointer border border-dashed border-neutral-400 px-4 py-3 text-sm hover:border-black">
          {busy ? "Uploading..." : `+ Add ${kind}${max > 1 ? "s" : ""}`}
          <input
            type="file"
            accept={rule.accept.join(",")}
            multiple={max > 1}
            disabled={busy}
            onChange={onPick}
            className="hidden"
          />
        </label>
      )}

      <p className="mt-1 text-xs text-neutral-500">{rule.hint}</p>
      {error && <p className="mt-1 text-sm text-red-600">{error}</p>}
    </div>
  );
}