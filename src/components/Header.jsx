import { useMemo } from 'react';
import COPY from '../data/COPY';

export default function Header() {
    const tagline = useMemo(
        () => COPY.taglines[Math.floor(Math.random() * COPY.taglines.length)],
        []
    );

    return (
        <header className="header">
            <div className="header__logo-row nudge-left">
                <span className="header__icon">🫠</span>
                <h1 className="header__title">{COPY.appName}</h1>
                <span className="header__tooltip">
                    {COPY.logoTooltip}
                </span>
            </div>
            <p className="header__tagline">{tagline}</p>
        </header>
    );
}
