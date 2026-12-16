import React, { useState, useEffect, useCallback } from 'react';
import { Header } from './components/Header';
import { SearchForm } from './components/SearchForm';
import { DocumentGallery, ImageDoc } from './components/DocumentGallery';

export const App: React.FC = () => {
  const [dtv, setDtv] = useState<string>('0105056');
  const [start, setStart] = useState<number | ''>('');
  const [end, setEnd] = useState<number | ''>('');
  const [isShared, setIsShared] = useState<boolean>(false);
  const [images, setImages] = useState<ImageDoc[]>([]);
  const [hasSearched, setHasSearched] = useState<boolean>(false);

  const parseUrlState = useCallback(() => {
    const params = new URLSearchParams(window.location.search);
    const paramStart = params.get('start');
    const paramEnd = params.get('end');
    const paramDtv = params.get('dtv');

    let initialDtv = '0105056';
    let shared = false;

    // Check if path is /dtv/:dtvCode
    const pathMatch = window.location.pathname.match(/\/dtv\/([a-zA-Z0-9]+)\/?/);
    if (pathMatch && pathMatch[1]) {
      initialDtv = pathMatch[1].trim();
      shared = true;
    } else if (paramDtv) {
      initialDtv = paramDtv.trim();
      shared = true;
    }

    setDtv(initialDtv);
    setIsShared(shared);

    const sNum = paramStart ? parseInt(paramStart, 10) : NaN;
    const eNum = paramEnd ? parseInt(paramEnd, 10) : NaN;

    if (!isNaN(sNum) && !isNaN(eNum) && sNum <= eNum) {
      setStart(sNum);
      setEnd(eNum);
      const generated: ImageDoc[] = [];
      for (let i = sNum; i <= eNum; i++) {
        generated.push({
          eno: i,
          url: `https://anyror.gujarat.gov.in/WebHandler/Info6oldImage.ashx?dtv=${initialDtv}&eno=${i}&pagecnt=1`,
        });
      }
      setImages(generated);
      setHasSearched(true);
    } else {
      setHasSearched(false);
      setImages([]);
    }
  }, []);

  // Parse URL on mount and when browser back/forward buttons are pressed
  useEffect(() => {
    parseUrlState();

    const handlePopState = () => {
      parseUrlState();
    };

    window.addEventListener('popstate', handlePopState);
    return () => {
      window.removeEventListener('popstate', handlePopState);
    };
  }, [parseUrlState]);

  const handleSearchSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (start !== '' && end !== '' && Number(start) <= Number(end)) {
      const generated: ImageDoc[] = [];
      for (let i = Number(start); i <= Number(end); i++) {
        generated.push({
          eno: i,
          url: `https://anyror.gujarat.gov.in/WebHandler/Info6oldImage.ashx?dtv=${dtv}&eno=${i}&pagecnt=1`,
        });
      }
      setImages(generated);
      setHasSearched(true);

      const url = new URL(window.location.href);
      url.searchParams.set('dtv', dtv);
      url.searchParams.set('start', start.toString());
      url.searchParams.set('end', end.toString());
      window.history.pushState({}, '', url.toString());
      window.scrollTo(0, 0);
    }
  };

  if (hasSearched) {
    return (
      <DocumentGallery
        images={images}
        start={typeof start === 'number' ? start : 1}
        end={typeof end === 'number' ? end : 1}
        dtv={dtv}
      />
    );
  }

  return (
    <div className="form-page">
      <Header />
      <SearchForm
        dtv={dtv}
        start={start}
        end={end}
        isShared={isShared}
        onDtvChange={setDtv}
        onStartChange={setStart}
        onEndChange={setEnd}
        onSubmit={handleSearchSubmit}
        onUnlockShared={isShared ? () => setIsShared(false) : undefined}
      />
    </div>
  );
};

export default App;
