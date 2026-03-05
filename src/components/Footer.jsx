import { useState } from 'react';
import COPY from '../data/COPY';

export default function Footer() {
    const [hovered, setHovered] = useState(false);

    return (
        <footer className="footer">
            <p className="footer__version">{COPY.footer.version}</p>
            <p
                className="footer__disclaimer"
                onMouseEnter={() => setHovered(true)}
                onMouseLeave={() => setHovered(false)}
            >
                {hovered ? COPY.footer.disclaimerHover : COPY.footer.disclaimer}
            </p>
        </footer>
    );
}
