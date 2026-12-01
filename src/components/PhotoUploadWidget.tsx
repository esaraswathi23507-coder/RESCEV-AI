import React, { useRef } from 'react';
import { Camera, ImagePlus, X, CheckCircle2 } from 'lucide-react';

export interface UploadedMediaItem {
  id: string;
  dataUrl: string;
  isVideo: boolean;
  name: string;
  timestamp: string;
  caption?: string;
}

interface PhotoUploadWidgetProps {
  title: string;
  subtitle?: string;
  items: UploadedMediaItem[];
  onAddItems: (newItems: UploadedMediaItem[]) => void;
  onRemoveItem: (id: string) => void;
  maxItems?: number;
  allowVideo?: boolean;
  successMessage?: string;
}

export const PhotoUploadWidget: React.FC<PhotoUploadWidgetProps> = ({
  title,
  subtitle,
  items,
  onAddItems,
  onRemoveItem,
  maxItems = 3,
  allowVideo = false,
  successMessage = 'Photo Added ✅ - Rescue team will see your location condition',
}) => {
  const cameraInputRef = useRef<HTMLInputElement | null>(null);
  const galleryInputRef = useRef<HTMLInputElement | null>(null);

  const remaining = Math.max(0, maxItems - items.length);

  const handleFiles = (fileList: FileList | null) => {
    if (!fileList || remaining <= 0) return;
    const files = Array.from(fileList).slice(0, remaining);

    files.forEach((file) => {
      const isVideo = file.type.startsWith('video/');
      const reader = new FileReader();
      reader.onload = () => {
        if (typeof reader.result === 'string') {
          const nowStr = new Date().toLocaleString('en-IN', {
            month: 'short',
            day: 'numeric',
            hour: '2-digit',
            minute: '2-digit',
          });
          onAddItems([
            {
              id: `media-${Date.now()}-${Math.random().toString(36).slice(2, 7)}`,
              dataUrl: reader.result,
              isVideo,
              name: file.name,
              timestamp: nowStr,
            },
          ]);
        }
      };
      reader.readAsDataURL(file);
    });
  };

  return (
    <div className="rounded-2xl bg-[#070D1F] border border-dashed border-sky-400/40 p-4 space-y-3.5">
      <div className="flex flex-wrap items-center justify-between gap-2">
        <div>
          <p className="font-display font-bold text-white text-sm sm:text-base">
            {title}
          </p>
          {subtitle && (
            <p className="text-xs text-slate-400 mt-0.5">{subtitle}</p>
          )}
        </div>
        <span className="font-mono text-[11px] text-sky-300 tabular-nums">
          {items.length} / {maxItems}
        </span>
      </div>

      {/* Hidden File Inputs */}
      <input
        ref={cameraInputRef}
        type="file"
        accept="image/*"
        capture="environment"
        className="hidden"
        onChange={(e) => {
          handleFiles(e.target.files);
          e.target.value = '';
        }}
      />
      <input
        ref={galleryInputRef}
        type="file"
        accept={allowVideo ? 'image/*,video/*' : 'image/*'}
        multiple={maxItems > 1}
        className="hidden"
        onChange={(e) => {
          handleFiles(e.target.files);
          e.target.value = '';
        }}
      />

      {/* Action Buttons: Take Photo & Choose from Gallery */}
      <div className="grid grid-cols-1 sm:grid-cols-2 gap-2.5">
        <button
          type="button"
          disabled={remaining === 0}
          onClick={() => cameraInputRef.current?.click()}
          className={`min-h-[44px] px-4 rounded-xl text-xs font-bold flex items-center justify-center gap-2 transition-all whitespace-nowrap ${
            remaining === 0
              ? 'bg-white/5 text-slate-500 cursor-not-allowed'
              : 'bg-gradient-to-r from-[#5B3DF5] to-[#00A3FF] hover:opacity-95 text-white cursor-pointer'
          }`}
        >
          <Camera className="w-4 h-4" />
          Take Photo
        </button>

        <button
          type="button"
          disabled={remaining === 0}
          onClick={() => galleryInputRef.current?.click()}
          className={`min-h-[44px] px-4 rounded-xl text-xs font-bold border flex items-center justify-center gap-2 transition-colors whitespace-nowrap ${
            remaining === 0
              ? 'bg-white/5 border-white/5 text-slate-500 cursor-not-allowed'
              : 'bg-[#0E1734] hover:bg-[#142047] border-indigo-400/30 text-slate-100 cursor-pointer'
          }`}
        >
          <ImagePlus className="w-4 h-4 text-sky-400" />
          Choose from Gallery
        </button>
      </div>

      {/* Success Banner After Upload */}
      {items.length > 0 && (
        <div className="rounded-xl bg-emerald-500/10 border border-emerald-400/35 px-3 py-2 text-xs text-emerald-300 flex items-center gap-2">
          <CheckCircle2 className="w-4 h-4 shrink-0" />
          <span>{successMessage}</span>
        </div>
      )}

      {/* Previews Grid */}
      {items.length > 0 && (
        <div className="grid grid-cols-3 gap-2.5">
          {items.map((item) => (
            <div
              key={item.id}
              className="relative rounded-xl overflow-hidden border border-white/15 bg-[#0D1631] aspect-square group"
            >
              {item.isVideo ? (
                <video
                  src={item.dataUrl}
                  controls
                  className="w-full h-full object-cover"
                />
              ) : (
                <img
                  src={item.dataUrl}
                  alt={item.name}
                  className="w-full h-full object-cover"
                />
              )}
              <button
                type="button"
                onClick={() => onRemoveItem(item.id)}
                aria-label={`Remove ${item.name}`}
                className="absolute top-1.5 right-1.5 w-7 h-7 rounded-lg bg-black/75 hover:bg-red-600 text-white flex items-center justify-center cursor-pointer transition-colors"
              >
                <X className="w-3.5 h-3.5" />
              </button>
              <span className="pointer-events-none absolute bottom-1 left-1 right-1 truncate rounded bg-black/70 px-1.5 py-0.5 text-[9px] font-mono text-slate-200">
                {item.timestamp}
              </span>
            </div>
          ))}
        </div>
      )}
    </div>
  );
};
