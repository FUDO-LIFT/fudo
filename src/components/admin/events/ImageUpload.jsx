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

    // Check size limit: 10MB (Cloudinary handles large uploads seamlessly)
    const MAX_SIZE = 10 * 1024 * 1024;
    if (file.size > MAX_SIZE) {
      showToast("File is too large. Maximum size is 10MB.", "error");
      if (fileInputRef.current) fileInputRef.current.value = "";
      return;
    }

    try {
      setUploading(true);
      // Create local preview
      const localPreview = URL.createObjectURL(file);
      setPreview(localPreview);

      const timestamp = Math.round(new Date().getTime() / 1000);
      const folder = "event-banners";

      // 1. Get Signature from API
      const signRes = await fetch("/api/upload/sign", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          paramsToSign: { timestamp, folder },
        }),
      });

      if (!signRes.ok) {
        throw new Error("Failed to generate upload signature");
      }

      const { signature } = await signRes.json();

      // 2. Upload directly to Cloudinary
      const cloudinaryFormData = new FormData();
      cloudinaryFormData.append("file", file);
      cloudinaryFormData.append("api_key", process.env.NEXT_PUBLIC_CLOUDINARY_API_KEY || "");
      cloudinaryFormData.append("timestamp", timestamp.toString());
      cloudinaryFormData.append("folder", folder);
      cloudinaryFormData.append("signature", signature);

      const cloudName = process.env.NEXT_PUBLIC_CLOUDINARY_CLOUD_NAME;
      if (!cloudName) {
        throw new Error("Cloudinary cloud name is not configured");
      }

      const uploadRes = await fetch(
        `https://api.cloudinary.com/v1_1/${cloudName}/image/upload`,
        {
          method: "POST",
          body: cloudinaryFormData,
        }
      );

      if (!uploadRes.ok) {
        let errorMessage = "Cloudinary upload failed";
        try {
          const errorData = await uploadRes.json();
          errorMessage = errorData.error?.message || errorMessage;
        } catch {}
        throw new Error(errorMessage);
      }

      const data = await uploadRes.json();
      onChange(data.secure_url);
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
              alt=""
              className="absolute inset-0 w-full h-full object-cover opacity-20 blur-sm scale-110"
            />
            <img
              src={preview}
              alt="Preview"
              className="relative w-full h-full object-contain z-10"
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
              Max 10MB (16:9 recommended)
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
