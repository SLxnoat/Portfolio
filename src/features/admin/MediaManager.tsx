import { useState, type ChangeEvent, type DragEvent } from 'react';
import { Check, Copy, Upload } from 'lucide-react';
import { storageService, type MediaKind } from '../../services/supabase/storageService';
import { normalizeError } from '../../utils/sanitize';

interface MediaManagerProps {
  onNotify: (msg: string, isError?: boolean) => void;
}

export function MediaManager({ onNotify }: MediaManagerProps) {
  const [kind, setKind] = useState<MediaKind>('image');
  const [folder, setFolder] = useState<'avatars' | 'thumbnails' | 'resumes'>('thumbnails');
  const [uploading, setUploading] = useState(false);
  const [uploadedUrls, setUploadedUrls] = useState<string[]>([]);
  const [copiedUrl, setCopiedUrl] = useState<string | null>(null);

  const processFile = async (file: File) => {
    setUploading(true);
    try {
      const url = await storageService.uploadFile(file, folder, kind);
      setUploadedUrls((prev) => [url, ...prev]);
      onNotify(`Uploaded ${file.name} to portfolio-media/${folder}.`);
    } catch (err) {
      onNotify(normalizeError(err, 'Upload failed'), true);
    } finally {
      setUploading(false);
    }
  };

  const handleFileInput = (e: ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (file) void processFile(file);
  };

  const handleDrop = (e: DragEvent<HTMLDivElement>) => {
    e.preventDefault();
    const file = e.dataTransfer.files?.[0];
    if (file) void processFile(file);
  };

  const handleCopy = async (url: string) => {
    await navigator.clipboard.writeText(url);
    setCopiedUrl(url);
    window.setTimeout(() => setCopiedUrl(null), 1500);
  };

  return (
    <div className="space-y-6">
      <div className="flex flex-wrap gap-4">
        <div>
          <label htmlFor="media-folder" className="mb-1 block font-mono text-xs text-ink-secondary">
            Target Folder
          </label>
          <select
            id="media-folder"
            value={folder}
            onChange={(e) => {
              const val = e.target.value as 'avatars' | 'thumbnails' | 'resumes';
              setFolder(val);
              setKind(val === 'resumes' ? 'resume' : 'image');
            }}
            className="rounded border border-white/10 bg-canvas px-3 py-2 font-mono text-xs text-ink"
          >
            <option value="thumbnails">thumbnails (Image &le; 2 MB)</option>
            <option value="avatars">avatars (Image &le; 2 MB)</option>
            <option value="resumes">resumes (PDF &le; 5 MB)</option>
          </select>
        </div>
      </div>

      <div
        onDragOver={(e) => e.preventDefault()}
        onDrop={handleDrop}
        className="flex flex-col items-center justify-center rounded-lg border-2 border-dashed border-white/15 bg-canvas p-10 text-center"
      >
        <Upload className="mb-3 h-8 w-8 text-emerald" aria-hidden="true" />
        <p className="text-sm text-ink">Drag &amp; drop a file here, or select from disk</p>
        <p className="mt-1 font-mono text-xs text-ink-muted">
          Bucket: portfolio-media/{folder}
        </p>
        <label className="mt-4 cursor-pointer rounded-md bg-emerald px-4 py-2 text-xs font-semibold text-canvas hover:bg-emerald/90">
          <span>{uploading ? 'Uploading...' : 'Choose File'}</span>
          <input
            type="file"
            accept={kind === 'resume' ? 'application/pdf' : 'image/jpeg,image/png,image/webp'}
            className="hidden"
            onChange={handleFileInput}
          />
        </label>
      </div>

      {uploadedUrls.length > 0 && (
        <div className="space-y-2">
          <h3 className="font-mono text-xs uppercase text-ink-secondary">Uploaded URLs (Session)</h3>
          {uploadedUrls.map((url) => (
            <div
              key={url}
              className="flex items-center justify-between gap-2 rounded border border-white/10 bg-canvas px-3 py-2 font-mono text-xs"
            >
              <span className="truncate text-ink-secondary">{url}</span>
              <button
                type="button"
                onClick={() => void handleCopy(url)}
                className="inline-flex items-center gap-1 text-emerald hover:underline"
              >
                {copiedUrl === url ? <Check className="h-3.5 w-3.5" /> : <Copy className="h-3.5 w-3.5" />}
                <span>{copiedUrl === url ? 'Copied' : 'Copy'}</span>
              </button>
            </div>
          ))}
        </div>
      )}
    </div>
  );
}
