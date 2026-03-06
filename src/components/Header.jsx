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
            <div className="header__struck-title">excuse machine</div>
            <h1 className="header__title">
                excuse{' '}
                <Tippy
                    content={COPY.logoTooltip}
                    delay={[600, 0]}
                    placement="bottom"
                    arrow={false}
                    className="tippy-plain"
                >
                    <span className="header__squiggly">generator</span>
                </Tippy>
            </h1>
            <hr className="header__hr" />
            <p className="header__tagline">{tagline}</p>
        </header>
    );
}
