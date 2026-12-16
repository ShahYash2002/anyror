import React, { useState, useEffect } from 'react';
import { LocationData, Taluka, Village } from '../types/location';
import rawLocationData from '../data/locationData.json';

const locationData = rawLocationData as unknown as LocationData;

interface SearchFormProps {
  dtv: string;
  start: number | '';
  end: number | '';
  isShared: boolean;
  onDtvChange: (newDtv: string) => void;
  onStartChange: (val: number | '') => void;
  onEndChange: (val: number | '') => void;
  onSubmit: (e: React.FormEvent) => void;
  onUnlockShared?: () => void;
}

export const SearchForm: React.FC<SearchFormProps> = ({
  dtv,
  start,
  end,
  isShared,
  onDtvChange,
  onStartChange,
  onEndChange,
  onSubmit,
  onUnlockShared,
}) => {
  const [selectedTaluka, setSelectedTaluka] = useState<string>('05');
  const [selectedVillage, setSelectedVillage] = useState<string>('056');
  const [copied, setCopied] = useState<boolean>(false);

  // Synchronize dropdowns when dtv prop changes
  useEffect(() => {
    if (dtv && dtv.length === 7) {
      const tCode = dtv.slice(2, 4);
      const vCode = dtv.slice(4);
      setSelectedTaluka(tCode);
      setSelectedVillage(vCode);
    }
  }, [dtv]);

  // Current villages for selected taluka
  const currentVillages: Village[] = locationData.villages[selectedTaluka] || [];

  const handleTalukaChange = (newTaluka: string) => {
    setSelectedTaluka(newTaluka);
    const villages = locationData.villages[newTaluka] || [];
    const firstVillageCode = villages.length > 0 ? villages[0].code : '001';
    setSelectedVillage(firstVillageCode);
    const newDtv = `01${newTaluka}${firstVillageCode}`;
    onDtvChange(newDtv);
  };

  const handleVillageChange = (newVillage: string) => {
    setSelectedVillage(newVillage);
    const newDtv = `01${selectedTaluka}${newVillage}`;
    onDtvChange(newDtv);
  };

  const handleShare = () => {
    if (!dtv) {
      alert('Please enter a DTV code first.');
      return;
    }
    const shareUrl = `${window.location.origin}${window.location.pathname}?dtv=${encodeURIComponent(dtv)}`;
    navigator.clipboard
      .writeText(shareUrl)
      .then(() => {
        setCopied(true);
        setTimeout(() => setCopied(false), 2000);
      })
      .catch((err) => {
        console.error('Could not copy text: ', err);
        alert('Failed to copy share link.');
      });
  };

  return (
    <div className="search-container">
      <form onSubmit={onSubmit}>
        {isShared ? (
          <div
            className="form-group"
            style={{
              alignItems: 'center',
              marginBottom: '0.5rem',
              textAlign: 'center',
            }}
          >
            <span
              style={{
                backgroundColor: 'var(--border)',
                padding: '0.5rem 1rem',
                borderRadius: '9999px',
                fontSize: '0.875rem',
                fontWeight: 600,
                color: '#475569',
                display: 'inline-flex',
                alignItems: 'center',
                gap: '0.5rem',
              }}
            >
              <svg
                width="16"
                height="16"
                viewBox="0 0 24 24"
                fill="none"
                stroke="currentColor"
                strokeWidth="2"
                strokeLinecap="round"
                strokeLinejoin="round"
              >
                <path d="M10 13a5 5 0 0 0 7.54.54l3-3a5 5 0 0 0-7.07-7.07l-1.72 1.71"></path>
                <path d="M14 11a5 5 0 0 0-7.54-.54l-3 3a5 5 0 0 0 7.07 7.07l1.71-1.71"></path>
              </svg>
              DTV Code: {dtv}
            </span>
            {onUnlockShared && (
              <button
                type="button"
                onClick={onUnlockShared}
                style={{
                  background: 'none',
                  border: 'none',
                  color: 'var(--primary)',
                  fontSize: '0.8rem',
                  cursor: 'pointer',
                  textDecoration: 'underline',
                  marginTop: '0.25rem',
                }}
              >
                Change Taluka / Village
              </button>
            )}
            <input type="hidden" name="dtv" value={dtv} />
          </div>
        ) : (
          <>
            <div className="form-row" style={{ marginBottom: '1rem' }}>
              <div className="form-group">
                <label htmlFor="taluka_select">Taluka (તાલુકો)</label>
                <select
                  id="taluka_select"
                  value={selectedTaluka}
                  onChange={(e) => handleTalukaChange(e.target.value)}
                  required
                >
                  {locationData.talukas.map((t: Taluka) => (
                    <option key={t.code} value={t.code}>
                      {t.name} ({t.code})
                    </option>
                  ))}
                </select>
              </div>

              <div className="form-group">
                <label htmlFor="village_select">Village (ગામ)</label>
                <select
                  id="village_select"
                  value={selectedVillage}
                  onChange={(e) => handleVillageChange(e.target.value)}
                  required
                >
                  {currentVillages.length === 0 ? (
                    <option value="">કોઈ ગામ મળ્યા નથી</option>
                  ) : (
                    currentVillages.map((v: Village) => (
                      <option key={v.code} value={v.code}>
                        {v.name} ({v.code})
                      </option>
                    ))
                  )}
                </select>
              </div>
            </div>

            <div className="form-group" style={{ marginBottom: '1rem' }}>
              <div
                style={{
                  display: 'flex',
                  alignItems: 'center',
                  justifyContent: 'space-between',
                  background: '#f1f5f9',
                  padding: '0.75rem 1rem',
                  borderRadius: '10px',
                  border: '1px solid var(--border)',
                }}
              >
                <div style={{ fontSize: '0.875rem', color: '#475569', fontWeight: 500 }}>
                  Generated DTV Code:{' '}
                  <strong
                    id="dtvBadge"
                    style={{
                      color: 'var(--primary)',
                      fontSize: '1.1rem',
                      fontFamily: 'monospace',
                    }}
                  >
                    {dtv}
                  </strong>
                </div>
                <button
                  type="button"
                  id="shareBtn"
                  onClick={handleShare}
                  style={{
                    marginTop: 0,
                    padding: '0.5rem 1rem',
                    width: 'auto',
                    backgroundColor: copied ? '#d1fae5' : 'var(--border)',
                    color: copied ? '#10b981' : '#475569',
                    border: 'none',
                    fontSize: '0.875rem',
                    display: 'flex',
                    alignItems: 'center',
                    gap: '0.5rem',
                    borderRadius: '8px',
                    cursor: 'pointer',
                    transition: 'all 0.2s ease',
                  }}
                  title="Copy Sharable Link"
                >
                  {copied ? (
                    <>
                      <svg
                        width="16"
                        height="16"
                        viewBox="0 0 24 24"
                        fill="none"
                        stroke="currentColor"
                        strokeWidth="2"
                        strokeLinecap="round"
                        strokeLinejoin="round"
                      >
                        <polyline points="20 6 9 17 4 12"></polyline>
                      </svg>
                      Copied!
                    </>
                  ) : (
                    <>
                      <svg
                        width="16"
                        height="16"
                        viewBox="0 0 24 24"
                        fill="none"
                        stroke="currentColor"
                        strokeWidth="2"
                        strokeLinecap="round"
                        strokeLinejoin="round"
                      >
                        <rect x="9" y="9" width="13" height="13" rx="2" ry="2"></rect>
                        <path d="M5 15H4a2 2 0 0 1-2-2V4a2 2 0 0 1 2-2h9a2 2 0 0 1 2 2v1"></path>
                      </svg>
                      Share
                    </>
                  )}
                </button>
              </div>
              <input type="hidden" name="dtv" id="dtv" value={dtv} />
            </div>
          </>
        )}

        <div className="form-row">
          <div className="form-group">
            <label htmlFor="start">Start ID</label>
            <input
              type="number"
              name="start"
              id="start"
              value={start}
              onChange={(e) =>
                onStartChange(e.target.value === '' ? '' : parseInt(e.target.value, 10))
              }
              placeholder="1"
              min="1"
              required
            />
          </div>
          <div className="form-group">
            <label htmlFor="end">End ID</label>
            <input
              type="number"
              name="end"
              id="end"
              value={end}
              onChange={(e) =>
                onEndChange(e.target.value === '' ? '' : parseInt(e.target.value, 10))
              }
              placeholder="10"
              min="1"
              required
            />
          </div>
        </div>

        <button type="submit" className="btn-primary">
          Load Documents
        </button>
      </form>
    </div>
  );
};
