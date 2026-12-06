import { useEffect, useState } from 'react';
import { doc, getDoc } from 'firebase/firestore';
import { db } from '../firebase';
import { useFirebase } from '../context/FirebaseContext';

interface SmartImageProps {
  src: string;
  alt: string;
  className?: string;
}

/**
 * Resolves standard URLs, local asset paths, Firebase Storage URLs,
 * and #media:{mediaId} references stored in Firestore / JSON backups.
 */
export function SmartImage({ src, alt, className = '' }: SmartImageProps) {
  const { mediaMap } = useFirebase();
  const isMediaRef = src.startsWith('#media:');
  const mediaId = isMediaRef ? src.slice('#media:'.length) : '';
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
        const snap = await getDoc(doc(db, 'media', mediaId));
        if (!cancelled && snap.exists()) {
          const data = snap.data() as { dataUrl?: string };
          if (data.dataUrl) {
            setFetchedUrl(data.dataUrl);
          }
        }
      } catch {
        // Silently show styled fallback
      }
    })();

    return () => {
      cancelled = true;
    };
  }, [isMediaRef, mediaId, cachedDataUrl]);

  const resolvedSrc = isMediaRef ? cachedDataUrl || fetchedUrl || '' : src;

  if (!resolvedSrc || errored) {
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
      referrerPolicy="no-referrer"
      onError={() => setErrored(true)}
      className={className}
    />
  );
}
