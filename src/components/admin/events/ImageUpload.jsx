"use client";

import { useState, useRef } from "react";
import { Upload, X, Loader2 } from "lucide-react";
import { cn } from "@/lib/utils";
import { showToast } from "@/components/ui/Toast";

export default function ImageUpload({ value, onChange, className }) {
  const [uploading, setUploading] = useState(false);
  const [preview, setPreview] = useState(value || null);
  const fileInputRef = useRef(null);

  const handleFileSelect = async (e) => {
    const file = e.target.files?.[0];
    if (!file) return;

    // Check size limit: 4MB (Vercel limit is 4.5MB)
    const MAX_SIZE = 4 * 1024 * 1024;
    if (file.size > MAX_SIZE) {
      showToast("File is too large. Maximum size is 4MB.", "error");
      if (fileInputRef.current) fileInputRef.current.value = "";
      return;
    }

    try {
      setUploading(true);
      // Create local preview
      const localPreview = URL.createObjectURL(file);
      setPreview(localPreview);

      // Upload to MongoDB GridFS via API route
      const formData = new FormData();
      formData.append("file", file);

      const res = await fetch("/api/upload", {
        method: "POST",
        body: formData,
      });

      if (!res.ok) {
        let errorMessage = "Upload failed";
        try {
          const errorData = await res.json();
          errorMessage = errorData.error || errorMessage;
        } catch {
          // In case of non-JSON error (e.g. Vercel 413 "Payload Too Large" plain text response)
          try {
            const text = await res.text();
            errorMessage = text || errorMessage;
          } catch {}
        }
        throw new Error(errorMessage);
      }

      const data = await res.json();
      onChange(data.url);
      showToast("Banner uploaded successfully!", "success");
    } catch (err) {
      console.error("Error uploading image:", err);
      showToast(err.message || "Error uploading image", "error");
      setPreview(value || null); // Revert on failure
    } finally {
      setUploading(false);
    }
  };

  const handleRemove = () => {
    setPreview(null);
    onChange(null);
    if (fileInputRef.current) fileInputRef.current.value = "";
  };

  return (
    <div className={cn("space-y-4", className)}>
      <div
        onClick={() => !uploading && fileInputRef.current?.click()}
        className={cn(
          "relative h-48 rounded-2xl border-2 border-dashed flex flex-col items-center justify-center cursor-pointer transition-all overflow-hidden",
          preview
            ? "border-transparent"
            : "border-white/10 hover:border-brand-red/40 hover:bg-white/5",
          uploading && "opacity-50 cursor-wait",
        )}
      >
        {preview ? (
          <>
            <img
              src={preview}
              alt="Preview"
              className="w-full h-full object-cover"
            />
            {!uploading && (
              <button
                onClick={(e) => {
                  e.stopPropagation();
                  handleRemove();
                }}
                className="absolute top-2 right-2 p-1 bg-black/60 backdrop-blur-md rounded-lg text-white hover:bg-brand-red transition-colors"
              >
                <X size={16} />
              </button>
            )}
          </>
        ) : (
          <>
            <div className="p-3 bg-white/5 rounded-full mb-3">
              <Upload size={24} className="text-text-tertiary" />
            </div>
            <p className="text-sm font-medium text-text-secondary">
              Click to upload banner
            </p>
            <p className="text-[10px] text-text-tertiary mt-1 uppercase tracking-widest font-mono font-bold">
              Max 4MB (16:9 recommended)
            </p>
          </>
        )}

        {uploading && (
          <div className="absolute inset-0 bg-black/40 backdrop-blur-sm flex flex-col items-center justify-center">
            <Loader2 className="animate-spin text-brand-red mb-2" size={24} />
            <span className="text-xs font-mono uppercase tracking-widest font-bold">
              Uploading Temple Asset...
            </span>
          </div>
        )}
      </div>

      <input
        type="file"
        ref={fileInputRef}
        onChange={handleFileSelect}
        className="hidden"
        accept="image/*"
      />
    </div>
  );
}
