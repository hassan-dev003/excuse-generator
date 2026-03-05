import { useMemo } from 'react';
import Tippy from '@tippyjs/react';
import 'tippy.js/dist/tippy.css';
import COPY from '../data/COPY';

export default function Header() {
    const tagline = useMemo(
        () => COPY.taglines[Math.floor(Math.random() * COPY.taglines.length)],
        []
    );

    return (
        <header className="header">
            <div className="header__logo-row nudge-left">
                <Tippy
                    content={COPY.logoTooltip}
                    delay={[600, 0]}
                    placement="bottom-start"
                    arrow={false}
                    className="tippy-plain"
                >
                    <span className="header__icon" tabIndex={0}>🫠</span>
                </Tippy>
                <h1 className="header__title">{COPY.appName}</h1>
            </div>
            <p className="header__tagline">{tagline}</p>
        </header>
    );
}
