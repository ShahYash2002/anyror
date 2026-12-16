import React, { useEffect, useRef, useState } from 'react';

export interface ImageDoc {
  url: string;
  eno: number;
}

interface DocumentGalleryProps {
  images: ImageDoc[];
  start: number;
  end: number;
  dtv: string;
}

interface LazyImageItemProps {
  doc: ImageDoc;
  index: number;
  forceLoad: boolean;
}

const LazyImageItem: React.FC<LazyImageItemProps> = ({ doc, index, forceLoad }) => {
  const [isLoaded, setIsLoaded] = useState(false);
  const [hasError, setHasError] = useState(false);
  const [imageSrc, setImageSrc] = useState<string | null>(null);
  const wrapperRef = useRef<HTMLDivElement | null>(null);

  // Lazy loading using IntersectionObserver to not overwhelm the image server
  useEffect(() => {
    if (forceLoad) {
      setImageSrc(doc.url);
      return;
    }

    if (!('IntersectionObserver' in window)) {
      setImageSrc(doc.url);
      return;
    }

    const observer = new IntersectionObserver(
      (entries) => {
        entries.forEach((entry) => {
          if (entry.isIntersecting) {
            // Only trigger image download when entering viewport
            setImageSrc(doc.url);
            if (wrapperRef.current) {
              observer.unobserve(wrapperRef.current);
            }
          }
        });
      },
      {
        rootMargin: '0px 0px 50px 0px',
      }
    );

    if (wrapperRef.current) {
      observer.observe(wrapperRef.current);
    }

    return () => {
      observer.disconnect();
    };
  }, [doc.url, forceLoad]);

  return (
    <div ref={wrapperRef} className="image-wrapper">
      {!isLoaded && !hasError && (
        <div className="loading-text">
          <span className="spinner"></span>
          <span>Loading Image...</span>
        </div>
      )}

      {hasError && (
        <div className="loading-text" style={{ color: '#ef4444' }}>
          <span>Failed to load image.</span>
        </div>
      )}

      {imageSrc && (
        <img
          src={imageSrc}
          alt={`Image ${index + 1}`}
          className={`lazy-image ${isLoaded ? 'loaded' : ''}`}
          loading="lazy"
          onLoad={() => setIsLoaded(true)}
          onError={() => {
            setHasError(true);
            setIsLoaded(false);
          }}
        />
      )}

      <p className="image-caption">
        nondh {doc.eno}
      </p>
    </div>
  );
};

export const DocumentGallery: React.FC<DocumentGalleryProps> = ({ images }) => {
  const [forceLoadAll, setForceLoadAll] = useState(false);

  // Ensure all images are loaded when user opens print preview (Ctrl+P)
  useEffect(() => {
    const handleBeforePrint = () => {
      setForceLoadAll(true);
    };

    window.addEventListener('beforeprint', handleBeforePrint);
    return () => {
      window.removeEventListener('beforeprint', handleBeforePrint);
    };
  }, []);

  if (!images || images.length === 0) {
    return (
      <div className="form-page">
        <div className="empty-state">
          <p>No images found or invalid range provided.</p>
          <br />
          <a
            href={window.location.pathname}
            style={{ color: 'var(--primary)', textDecoration: 'none', fontWeight: 600 }}
          >
            &larr; Go Back
          </a>
        </div>
      </div>
    );
  }

  // Pure clean minimal listing: show only images, full screen width
  return (
    <div className="image-container">
      {images.map((doc, idx) => (
        <LazyImageItem
          key={doc.eno}
          doc={doc}
          index={idx}
          forceLoad={forceLoadAll}
        />
      ))}
    </div>
  );
};
