'use client';

import { useRef, useState, type ReactNode } from 'react';
import { Button } from './ui/button';
import { cn } from 'cn';

const API_URL = process.env.NEXT_PUBLIC_API_URL ?? 'http://localhost:3001';
const DEFAULT_MAX_SIZE_BYTES = 5 * 1024 * 1024;
const DEFAULT_ACCEPT = 'image/*';

type SignedUpload =
  | { method: 'PUT'; url: string; headers?: Record<string, string> }
  | { method: 'POST'; url: string; fields: Record<string, string> };

interface UploadProps {
  /** Called with the storage key once the file is uploaded and confirmed. */
  onUploaded: (key: string) => void;
  /** Storage folder passed to /uploads/presign (default: "uploads"). */
  folder?: string;
  accept?: string;
  maxSizeBytes?: number;
  disabled?: boolean;
  className?: string;
  children?: ReactNode;
}

async function presignUpload(params: {
  filename: string;
  contentType: string;
  folder?: string;
}): Promise<{ key: string; upload: SignedUpload }> {
  const res = await fetch(`${API_URL}/uploads/presign`, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify(params),
  });
  if (!res.ok) throw new Error('Failed to prepare upload');
  return res.json();
}

async function uploadToStorage(file: File, upload: SignedUpload): Promise<void> {
  if (upload.method === 'PUT') {
    const res = await fetch(upload.url, {
      method: 'PUT',
      headers: { 'Content-Type': file.type, ...upload.headers },
      body: file,
    });
    if (!res.ok) throw new Error('Upload failed');
    return;
  }

  const formData = new FormData();
  for (const [name, value] of Object.entries(upload.fields)) {
    formData.append(name, value);
  }
  formData.append('file', file);
  const res = await fetch(upload.url, { method: 'POST', body: formData });
  if (!res.ok) throw new Error('Upload failed');
}

async function confirmUpload(key: string): Promise<void> {
  const res = await fetch(`${API_URL}/uploads/complete`, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({ key }),
  });
  if (!res.ok) throw new Error('Failed to confirm upload');
}

export function Upload({
  onUploaded,
  folder,
  accept = DEFAULT_ACCEPT,
  maxSizeBytes = DEFAULT_MAX_SIZE_BYTES,
  disabled = false,
  className,
  children,
}: UploadProps) {
  const inputRef = useRef<HTMLInputElement>(null);
  const [isUploading, setIsUploading] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const handleFile = async (file: File | undefined) => {
    if (!file || disabled || isUploading) return;
    setError(null);

    if (!file.type.startsWith('image/') && accept !== DEFAULT_ACCEPT) {
      setError('Invalid file type');
      return;
    }
    if (file.size > maxSizeBytes) {
      setError(`File exceeds ${Math.round(maxSizeBytes / 1024 / 1024)}MB limit`);
      return;
    }

    setIsUploading(true);
    try {
      const { key, upload } = await presignUpload({
        filename: file.name,
        contentType: file.type,
        ...(folder ? { folder } : {}),
      });
      await uploadToStorage(file, upload);
      await confirmUpload(key);
      onUploaded(key);
    } catch {
      setError('Upload failed, please try again');
    } finally {
      setIsUploading(false);
      if (inputRef.current) inputRef.current.value = '';
    }
  };

  return (
    <div className={cn('flex flex-col gap-2', className)}>
      <input
        ref={inputRef}
        type="file"
        accept={accept}
        className="hidden"
        onChange={(event) => void handleFile(event.target.files?.[0])}
      />
      <Button
        type="button"
        variant="outline"
        disabled={disabled || isUploading}
        onClick={() => inputRef.current?.click()}
      >
        {isUploading ? 'Uploading…' : (children ?? 'Upload image')}
      </Button>
      {error ? <p className="text-sm text-destructive">{error}</p> : null}
    </div>
  );
}
