import { useState } from 'react';
import AppLogoIcon from '@/components/app-logo-icon';

export default function AppLogo() {
    const [showPopup, setShowPopup] = useState(false);

    return (
        <div className="relative flex items-center justify-center w-full">
            <button
                onClick={() => setShowPopup(v => !v)}
                onBlur={() => setTimeout(() => setShowPopup(false), 150)}
                style={{
                    display: 'flex',
                    alignItems: 'center',
                    justifyContent: 'center',
                    width: 44,
                    height: 44,
                    borderRadius: '50%',
                    background: 'linear-gradient(135deg, #66281f, #350616)',
                    border: '2px solid rgba(230,229,213,.25)',
                    boxShadow: '0 4px 16px rgba(53,6,22,.35)',
                    cursor: 'pointer',
                    transition: 'box-shadow .2s, transform .2s',
                    flexShrink: 0,
                }}
                onMouseEnter={e => (e.currentTarget.style.boxShadow = '0 6px 24px rgba(53,6,22,.5)')}
                onMouseLeave={e => (e.currentTarget.style.boxShadow = '0 4px 16px rgba(53,6,22,.35)')}
            >
                <AppLogoIcon
                    className="size-6"
                    style={{ filter: 'brightness(10)', objectFit: 'contain' }}
                />
            </button>

            {/* Popup */}
            {showPopup && (
                <div style={{
                    position: 'absolute',
                    left: 52,
                    top: '50%',
                    transform: 'translateY(-50%)',
                    background: 'linear-gradient(135deg, #350616, #66281f)',
                    border: '1px solid rgba(230,229,213,.2)',
                    borderRadius: 12,
                    padding: '8px 14px',
                    boxShadow: '0 8px 24px rgba(53,6,22,.4)',
                    zIndex: 999,
                    whiteSpace: 'nowrap',
                    pointerEvents: 'none',
                }}>
                    <p style={{ fontSize: 12, fontWeight: 700, color: '#faf9f4', margin: 0, letterSpacing: '0.02em' }}>
                        Kala Karsa Bakery
                    </p>
                    <p style={{ fontSize: 10, color: 'rgba(230,229,213,.6)', margin: 0, marginTop: 1 }}>
                        Toko Roti & Kue Premium
                    </p>
                    {/* Arrow */}
                    <div style={{
                        position: 'absolute',
                        left: -6,
                        top: '50%',
                        transform: 'translateY(-50%)',
                        width: 0, height: 0,
                        borderTop: '5px solid transparent',
                        borderBottom: '5px solid transparent',
                        borderRight: '6px solid #350616',
                    }}/>
                </div>
            )}
        </div>
    );
}
