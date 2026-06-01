import { Link } from '@inertiajs/react';
import AppLogoIcon from '@/components/app-logo-icon';
import { home } from '@/routes';
import type { AuthLayoutProps } from '@/types';
import ('https://fonts.googleapis.com/css2?family=DM+Serif+Display:ital@0;1&display=swap');

export default function AuthSimpleLayout({
    children,
    title,
    description,
}: AuthLayoutProps) {
    return (
        <>
            <style>{`
                @keyframes kkb-drift {
                    0%   { background-position: 0% 50%; }
                    50%  { background-position: 100% 50%; }
                    100% { background-position: 0% 50%; }
                }
                .kkb-bg {
                    background: linear-gradient(
                        135deg,
                        #ffffff 0%,
                        #fdf6f0 12%,
                        #f5e6e0 28%,
                        #e8c4b8 45%,
                        #d4907a 58%,
                        #66281f 80%,
                        #350616 100%
                    );
                    background-size: 400% 400%;
                    animation: kkb-drift 12s ease infinite;
                }
                .kkb-card {
                    background: linear-gradient(160deg, #ffffff 0%, #faf9f4 100%);
                    border: 0.5px solid #bfb9a3;
                    border-radius: 20px;
                    padding: 36px 36px 32px;
                    box-shadow:
                        0 8px 48px rgba(53, 6, 22, 0.25),
                        0 2px 8px rgba(53, 6, 22, 0.12);
                }
                .kkb-card label {
                    color: #66281f !important;
                }
                .kkb-accent-bar {
                    height: 3px;
                    background: linear-gradient(
                        90deg,
                        #350616,
                        #66281f,
                        #994d47,
                        #9d8361,
                        #bfb9a3,
                        #9d8361,
                        #994d47
                    );
                    background-size: 200% 100%;
                    animation: kkb-drift 6s ease infinite;
                    border-radius: 20px 20px 0 0;
                    margin: -36px -36px 32px -36px;
                }
                .kkb-logo-ring {
                    width: 60px;
                    height: 60px;
                    border-radius: 50%;
                    background: linear-gradient(135deg, #faf9f4 0%, #e6e5d5 100%);
                    border: 1.5px solid #bfb9a3;
                    display: flex;
                    align-items: center;
                    justify-content: center;
                    box-shadow: 0 2px 8px rgba(53, 6, 22, 0.08);
                    transition: box-shadow 0.2s;
                }
                .kkb-logo-ring:hover {
                    box-shadow: 0 4px 16px rgba(153, 77, 71, 0.18);
                }
                .kkb-title {
                    font-size: 20px;
                    font-weight: 400;
                    color: #350616;
                    text-align: center;
                    letter-spacing: -0.01em;
                    margin: 0;
                    font-family: 'DM Serif Display', Georgia, serif;
                }
                .kkb-desc {
                    font-size: 13px;
                    color: #9d8361;
                    text-align: center;
                    margin: 0;
                    font-family: system-ui, sans-serif;
                    line-height: 1.5;
                }
                .kkb-divider {
                    height: 0.5px;
                    background: linear-gradient(90deg, transparent, #bfb9a3 40%, #bfb9a3 60%, transparent);
                    margin: 0 -4px;
                }
                .kkb-brand {
                    font-size: 13px;
                    font-weight: 600;
                    color: #66281f;
                    letter-spacing: 0.04em;
                    font-family: Georgia, serif;
                }
                input:-webkit-autofill,
                input:-webkit-autofill:hover,
                input:-webkit-autofill:focus {
                    -webkit-text-fill-color: #1a1a1a !important;
                    -webkit-box-shadow: 0 0 0px 1000px #ffffff inset !important;
                    transition: background-color 5000s ease-in-out 0s !important;}
            `}</style>

            <div
                className="kkb-bg flex min-h-svh flex-col items-center justify-center gap-6 p-6 md:p-10"
            >
                <div className="w-full max-w-sm">
                    <div className="kkb-card">
                        <div className="kkb-accent-bar" />

                        <div style={{ display: 'flex', flexDirection: 'column', gap: 24 }}>
                            {/* Logo + Brand */}
                            <div style={{ display: 'flex', flexDirection: 'column', alignItems: 'center', gap: 10 }}>
                                <Link
                                    href={home()}
                                    className="kkb-logo-ring"
                                    aria-label="Kembali ke beranda"
                                >
                                    <AppLogoIcon className="size-8 fill-current" style={{ color: '#66281f' }} />
                                </Link>
                                <span className="kkb-brand">Kala Karsa Bakery</span>
                            </div>

                            {/* Title & Description */}
                            <div style={{ display: 'flex', flexDirection: 'column', gap: 6 }}>
                                <h1 className="kkb-title">{title}</h1>
                                <p className="kkb-desc">{description}</p>
                            </div>

                            <div className="kkb-divider" />

                            {/* Form content */}
                            {children}
                        </div>
                    </div>
                </div>
            </div>
        </>
    );
}
