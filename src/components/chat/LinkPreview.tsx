import { ExternalLink } from 'lucide-react';

const URL_REGEX = /https?:\/\/[^\s<>"{}|\\^`[\]]+/g;

export function extractUrls(text: string): string[] {
  return text.match(URL_REGEX) || [];
}

function getDomain(url: string): string {
  try { return new URL(url).hostname.replace('www.', ''); } catch { return url; }
}

function getFavicon(url: string): string {
  try { const u = new URL(url); return `https://www.google.com/s2/favicons?domain=${u.hostname}&sz=32`; } catch { return ''; }
}

interface LinkPreviewProps {
  url: string;
  isMine: boolean;
}

export function LinkPreview({ url, isMine }: LinkPreviewProps) {
  const domain = getDomain(url);
  const favicon = getFavicon(url);

  return (
    <a
      href={url}
      target="_blank"
      rel="noopener noreferrer"
      className="block mt-2 rounded-lg overflow-hidden transition-opacity hover:opacity-80"
      style={{
        background: isMine ? 'rgba(255,255,255,0.1)' : 'rgba(255,255,255,0.15)',
        border: `1px solid ${isMine ? 'rgba(255,255,255,0.15)' : 'rgba(255,255,255,0.2)'}`,
      }}
      onClick={(e) => e.stopPropagation()}
    >
      <div className="flex items-center gap-2.5 px-3 py-2.5">
        {favicon && (
          <img src={favicon} alt="" className="h-4 w-4 rounded-sm flex-shrink-0" />
        )}
        <div className="min-w-0 flex-1">
          <p className="text-[12px] font-semibold truncate" style={{ color: 'rgba(255,255,255,0.9)' }}>
            {domain}
          </p>
          <p className="text-[11px] truncate" style={{ color: 'rgba(255,255,255,0.6)' }}>
            {url.length > 60 ? url.slice(0, 60) + '…' : url}
          </p>
        </div>
        <ExternalLink className="h-3.5 w-3.5 flex-shrink-0" style={{ color: 'rgba(255,255,255,0.5)' }} />
      </div>
    </a>
  );
}
