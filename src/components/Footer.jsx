import Tippy from '@tippyjs/react';
import COPY from '../data/COPY';

export default function Footer() {
    return (
        <footer className="footer">
            <p className="footer__version"><b>{COPY.footer.version}</b></p>
            <Tippy
                content={COPY.footer.disclaimerHover}
                placement="top"
                arrow={false}
                className="tippy-plain"
                delay={[400, 0]}
            >
                <p className="footer__disclaimer">
                    {COPY.footer.disclaimer}
                </p>
            </Tippy>
        </footer>
    );
}
