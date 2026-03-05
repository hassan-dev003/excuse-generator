import { useMemo } from 'react';
import { TAGLINES } from '../data/roundMeta';

export default function Header() {
    const tagline = useMemo(
        () => TAGLINES[Math.floor(Math.random() * TAGLINES.length)],
        []
    );

    return (
        <header className="header">
            <div className="header__logo-row nudge-left">
                <span className="header__icon">🫠</span>
                <h1 className="header__title">excuse generator</h1>
                <span className="header__tooltip">
                    we had a better logo but it's complicated
                </span>
            </div>
            <p className="header__tagline">{tagline}</p>
        </header>
    );
}
