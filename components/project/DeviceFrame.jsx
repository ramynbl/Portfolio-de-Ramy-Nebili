'use client';

import { useLayoutEffect, useRef, useState } from 'react';
import './devices.css';
import styles from './DeviceFrame.module.css';

/* Tailles d'origine des cadres de devices.css, et de leur écran. */
const DEVICES = {
    macbook: { className: 'device device-macbook-pro device-spacegray', width: 740, height: 434, screen: [600, 375] },
    iphone: { className: 'device device-iphone-14-pro device-black', width: 428, height: 868, screen: [390, 830] },
};

/**
 * Un MacBook ou un iPhone dessiné en CSS (devices.css), mis à l'échelle
 * de la largeur disponible. `children` remplit l'écran, à sa taille d'origine
 * (600 × 375 pour le MacBook, 390 × 830 pour l'iPhone).
 */
export default function DeviceFrame({ type = 'macbook', className = '', children }) {
    const device = DEVICES[type];
    const box = useRef(null);
    const [scale, setScale] = useState(0);

    useLayoutEffect(() => {
        const el = box.current;
        if (!el) return;
        const fit = () => setScale(el.clientWidth / device.width);
        fit();
        const ro = new ResizeObserver(fit);
        ro.observe(el);
        return () => ro.disconnect();
    }, [device.width]);

    return (
        <div
            ref={box}
            className={`${styles.box} ${className}`}
            style={{ aspectRatio: `${device.width} / ${device.height}` }}
        >
            <div
                className={`${device.className} ${styles.device}`}
                style={{ transform: `scale(${scale})`, opacity: scale ? 1 : 0 }}
            >
                <div className="device-frame">
                    <div className={`device-screen ${styles.screen}`}>{children}</div>
                </div>
                <div className="device-stripe" />
                <div className="device-header" />
                <div className="device-sensors" />
                <div className="device-btns" />
                <div className="device-power" />
            </div>
        </div>
    );
}

export { DEVICES };
