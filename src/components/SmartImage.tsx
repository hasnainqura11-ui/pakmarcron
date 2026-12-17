import { useEffect, useState } from 'react';
import { supabase } from '../supabase';
import { useSupabase } from '../context/SupabaseContext';
import { getLocalMediaById } from '../utils/localMediaStore';

interface SmartImageProps {
  src: string;
  alt: string;
  className?: string;
  loading?: 'eager' | 'lazy';
  decoding?: 'async' | 'sync' | 'auto';
  fetchPriority?: 'high' | 'low' | 'auto';
  fallbackSrc?: string;
}

/**
 * Resolves standard URLs, local asset paths, Supabase Storage URLs,
 * IndexedDB local media, and #media:{mediaId} references stored in Supabase / JSON backups.
 */
export function SmartImage({
  src,
  alt,
  className = '',
  loading = 'lazy',
  decoding = 'async',
  fetchPriority = 'auto',
  fallbackSrc,
}: SmartImageProps) {
  const { mediaMap } = useSupabase();
  const safeSrc = typeof src === 'string' ? src.trim() : '';
  const isMediaRef = safeSrc.startsWith('#media:');
  const mediaId = isMediaRef ? safeSrc.slice('#media:'.length) : '';
  const cachedDataUrl = isMediaRef ? mediaMap[mediaId] : undefined;
  const [fetchedUrl, setFetchedUrl] = useState<string | null>(null);
  const [errored, setErrored] = useState(false);

  useEffect(() => {
    setErrored(false);
    if (!isMediaRef || !mediaId || cachedDataUrl) {
      setFetchedUrl(null);
      return;
    }

    let cancelled = false;
    void (async () => {
      try {
        const localItem = await getLocalMediaById(mediaId);
        if (!cancelled && localItem?.dataUrl) {
          setFetchedUrl(localItem.dataUrl);
          return;
        }
        if (supabase) {
          const { data } = await supabase
            .from('media')
            .select('data_url')
            .eq('id', mediaId)
            .maybeSingle();
          const dataUrl = (data as { data_url?: string } | null)?.data_url;
          if (!cancelled && dataUrl) {
            setFetchedUrl(dataUrl);
          }
        }
      } catch {
        // Silently fall back to fallbackSrc or styled placeholder
      }
    })();

    return () => {
      cancelled = true;
    };
  }, [isMediaRef, mediaId, cachedDataUrl]);

  const primarySrc = isMediaRef ? cachedDataUrl || fetchedUrl || '' : safeSrc;
  const resolvedSrc = !errored && primarySrc ? primarySrc : fallbackSrc || '';

  if (!resolvedSrc) {
    return (
      <div
        className={`bg-gradient-to-br from-[#061830] via-[#0057A8]/35 to-slate-800 flex items-center justify-center text-center p-4 ${className}`}
        role="img"
        aria-label={alt}
      >
        <span className="text-xs font-medium text-white/80 line-clamp-2">{alt}</span>
      </div>
    );
  }

  return (
    <img
      src={resolvedSrc}
      alt={alt}
      loading={loading}
      decoding={decoding}
      fetchPriority={fetchPriority}
      referrerPolicy="no-referrer"
      onError={() => {
        if (!errored) {
          setErrored(true);
        }
      }}
      className={className}
    />
  );
}
