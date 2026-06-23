import { useState } from 'react';
import { useMutation, useQueryClient } from '@tanstack/react-query';
import { jobsApi } from '../api/jobs.api';
import { useJobsStore } from '../store/jobs.store';

function isValidUrl(url: string) {
  try {
    const parsed = new URL(url);
    return parsed.protocol === 'http:' || parsed.protocol === 'https:';
  } catch {
    return false;
  }
}

function normalizeText(raw: string) {
  return raw
    .split('\n')
    .flatMap((line) => line.split(/(?=https?:\/\/)/g).map((u) => u.trimStart()))
    .join('\n');
}

export function JobCreateForm() {
  const [text, setText] = useState('');
  const setActiveJobId = useJobsStore((s) => s.setActiveJobId);
  const queryClient = useQueryClient();

  const urls = text.split('\n').map((u) => u.trim()).filter(Boolean);
  const invalidUrls = urls.filter((u) => !isValidUrl(u));
  const hasError = invalidUrls.length > 0;

  const handlePaste = (e: React.ClipboardEvent<HTMLTextAreaElement>) => {
    e.preventDefault();
    const pasted = e.clipboardData.getData('text');
    const normalized = normalizeText(pasted);
    const el = e.currentTarget;
    const before = text.slice(0, el.selectionStart);
    const after = text.slice(el.selectionEnd);
    setText([before, normalized, after].filter((s) => s !== '').join('\n'));
  };

  const { mutate, isPending } = useMutation({
    mutationFn: (urls: string[]) => jobsApi.create(urls),
    onSuccess: ({ jobId }) => {
      setActiveJobId(jobId);
      queryClient.invalidateQueries({ queryKey: ['jobs'] });
      setText('');
    },
  });

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (urls.length === 0 || hasError) return;
    mutate(urls);
  };

  return (
    <form onSubmit={handleSubmit} className="flex flex-col gap-3">
      <textarea
        value={text}
        onChange={(e) => setText(normalizeText(e.target.value))}
        onPaste={handlePaste}
        placeholder={'https://example.com\nhttps://google.com'}
        rows={6}
        className={`w-full rounded-lg border text-sm p-3 resize-none focus:outline-none bg-white transition-colors ${
          hasError
            ? 'border-red-400 focus:border-red-500'
            : 'border-gray-300 focus:border-indigo-500'
        }`}
      />
      {hasError && (
        <p className="text-xs text-red-500">
          Invalid URLs (must start with http:// or https://):{' '}
          {invalidUrls.join(', ')}
        </p>
      )}
      <button
        type="submit"
        disabled={isPending || urls.length === 0 || hasError}
        className="rounded-lg bg-indigo-600 hover:bg-indigo-500 disabled:opacity-40 disabled:cursor-not-allowed text-white text-sm font-medium py-2 px-4 transition-colors"
      >
        {isPending ? 'Starting...' : 'Run check'}
      </button>
    </form>
  );
}
