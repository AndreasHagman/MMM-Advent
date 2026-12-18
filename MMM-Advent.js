Module.register("MMM-Advent", {
    defaults: {
        theme: "minimal-glow", // "minimal-glow" | "ornate-holiday"
        start: null, // null = auto: Dec 1, current year, 00:00:00
        end: null, // null = auto: Dec 24, current year, 23:59:59
        marks: 24,
        showMarkNumbers: true,
        showDaysBadge: true, // ornate-holiday theme only
        height: 425,
        scale: 1, // size multiplier for the whole candle, e.g. 1.3 = 30 % larger
        flameScale: 1, // size multiplier for the flame and its glow only, e.g. 1.5
        showFlameBeforeStart: false,
        enableAnimation: true,
        updateInterval: 10 * 60 * 1000
    },

    start() {
        Log.info("Starting module: " + this.name);

        if (this.config.updateInterval < 10 * 1000) {
            this.config.updateInterval = 10 * 1000;
        }

        setInterval(() => {
            this.updateDom();
        }, this.config.updateInterval);
    },

    getStyles() {
        return ["MMM-Advent.css", "custom.css"];
    },

    resolveDates(now) {
        const year = now.getFullYear();
        const start = this.config.start ? new Date(this.config.start) : new Date(year, 11, 1, 0, 0, 0);
        const end = this.config.end ? new Date(this.config.end) : new Date(year, 11, 24, 23, 59, 59);
        return { start, end };
    },

    computeOffset(now, start, end) {
        const total = end.getTime() - start.getTime();
        let offset = (now.getTime() - start.getTime()) / total;
        if (offset >= 1.0) {
            offset = 1.0;
        }
        if (offset <= -0.01) {
            offset = -0.01;
        }
        return offset;
    },

    // Whole calendar days from today until the end date (Christmas Eve by
    // default): 9 on Dec 15, 1 on Dec 23, 0 on Dec 24 itself. Time of day is
    // ignored, and Math.round absorbs DST shifts between the two midnights.
    daysRemaining(now, end) {
        const msPerDay = 24 * 60 * 60 * 1000;
        const today = new Date(now.getFullYear(), now.getMonth(), now.getDate());
        const endDay = new Date(end.getFullYear(), end.getMonth(), end.getDate());
        return Math.max(0, Math.round((endDay.getTime() - today.getTime()) / msPerDay));
    },

    renderTickMarks(height, candleStart, candleEnd, color, topInset) {
        if (!this.config.marks || this.config.marks < 1) {
            return "";
        }
        const denom = this.config.marks > 1 ? this.config.marks - 1 : 1;
        // A mark's number is drawn above its tick line, so its glyph needs a
        // few extra pixels of wax above the tick itself or it pokes out onto
        // the black background and disappears (black-on-black).
        const labelBuffer = this.config.showMarkNumbers ? 10 : 0;
        let markup = "";
        for (let i = 0; i < this.config.marks; i++) {
            const y = candleStart + (i / denom) * (height - (candleStart + candleEnd));
            if (typeof topInset === "number" && y < topInset + labelBuffer) {
                // This mark's wax has already burned away (or is too close
                // to the current wax line to fit its number); skip it so it
                // doesn't float in mid-air above the candle or clip.
                continue;
            }
            markup += `<line x1="20" y1="${y}" x2="80" y2="${y}" stroke="${color}" stroke-width="1" opacity="0.35"/>`;
            if (this.config.showMarkNumbers) {
                markup += `<text x="45" y="${y - 4}" font-size="10" text-anchor="middle" class="mark-label">${i + 1}</text>`;
            }
        }
        return markup;
    },

    renderMinimalGlow(offset, showFlame) {
        const height = this.config.height;
        const candleTopSpace = 60;
        // Kept clear of the wax rect's minimum top (candleTopSpace - ~4px
        // before the burn starts) by more than renderTickMarks' label
        // buffer, so mark 1 isn't hidden while the candle is still full.
        const candleStart = 70;
        const candleEnd = 12;
        const flameSpace = 35;
        const topInset = candleTopSpace + Math.round(offset * (height - candleTopSpace - candleEnd));

        const marks = this.renderTickMarks(height, candleStart, candleEnd, "#000000", topInset);

        const flame = showFlame
            ? `<g style="transform: translateY(${topInset - flameSpace}px)">
                   <g transform="${this.flameTransform(45, 20)}">
                   <ellipse cx="45" cy="0" rx="30" ry="30" fill="url(#mg-glow)"/>
                   <g class="flame-group">
                       <path d="M45 -22 C 51 -8, 56 0, 45 20 C 34 0, 39 -8, 45 -22 Z" fill="#ffb347"/>
                       <path d="M45 -10 C 48 -2, 51 2, 45 14 C 39 2, 42 -2, 45 -10 Z" fill="#fff3d6"/>
                   </g>
                   </g>
               </g>`
            : "";
        const pad = this.flamePad(42);

        return `<svg class="advent-svg" viewBox="0 ${-pad} 90 ${height + pad}" width="${this.scaled(90)}" height="${this.scaled(height + pad)}">
            <defs>
                <linearGradient id="mg-wax" x1="0" y1="0" x2="0" y2="1">
                    <stop offset="0%" stop-color="#f5f0e6"/>
                    <stop offset="100%" stop-color="#d8cdb8"/>
                </linearGradient>
                <radialGradient id="mg-glow" cx="50%" cy="50%" r="50%">
                    <stop offset="0%" stop-color="#ffd27a" stop-opacity="0.9"/>
                    <stop offset="100%" stop-color="#ffd27a" stop-opacity="0"/>
                </radialGradient>
            </defs>
            <rect x="10" y="${topInset}" width="70" height="${Math.max(0, height - topInset)}" rx="10" fill="url(#mg-wax)"/>
            ${marks}
            ${flame}
        </svg>`;
    },

    renderOrnateHoliday(offset, showFlame, end, now) {
        const height = this.config.height;
        const candleTopSpace = 55;
        const candleStart = 70;
        // The garland (top at height - 66) and the days badge sit at the foot
        // of the candle. Stop the marks and the burn above them, so the last
        // marks aren't hidden behind the decorations and a decorated stub
        // remains on the final day.
        const candleEnd = 75;
        const flameSpace = 40;
        const topInset = candleTopSpace + Math.round(offset * (height - candleTopSpace - candleEnd));

        const marks = this.renderTickMarks(height, candleStart, candleEnd, "#d4af37", topInset);

        const flame = showFlame
            ? `<g style="transform: translateY(${topInset - flameSpace}px)">
                   <g transform="${this.flameTransform(50, 22)}">
                   <ellipse cx="50" cy="0" rx="36" ry="36" fill="url(#oh-glow)"/>
                   <g class="flame-group">
                       <path d="M50 -25 C 58 -8, 62 0, 50 22 C 38 0, 42 -8, 50 -25 Z" fill="#ff9d2f"/>
                       <path d="M50 -12 C 53 -2, 55 2, 50 16 C 45 2, 47 -2, 50 -12 Z" fill="#fff7dc"/>
                   </g>
                   </g>
               </g>`
            : "";
        const pad = this.flamePad(47);

        const badge = this.config.showDaysBadge
            ? `<g class="days-badge">
                   <circle cx="50" cy="${height - 30}" r="16" fill="#d4af37"/>
                   <text x="50" y="${height - 25}" font-size="13" text-anchor="middle" class="days-number">${this.daysRemaining(now, end)}</text>
               </g>`
            : "";

        return `<svg class="advent-svg" viewBox="0 ${-pad} 100 ${height + pad}" width="${this.scaled(100)}" height="${this.scaled(height + pad)}">
            <defs>
                <radialGradient id="oh-glow" cx="50%" cy="50%" r="50%">
                    <stop offset="0%" stop-color="#ffcf6b" stop-opacity="1"/>
                    <stop offset="100%" stop-color="#ff8a00" stop-opacity="0"/>
                </radialGradient>
            </defs>
            <rect x="15" y="${topInset}" width="70" height="${Math.max(0, height - topInset)}" rx="4" fill="#8c1a1a" stroke="#d4af37" stroke-width="2"/>
            ${marks}
            <path d="M25 ${height - 55} q 25 -10 50 0" stroke="#2e7d32" stroke-width="4" fill="none"/>
            <circle cx="35" cy="${height - 57}" r="3" fill="#d4af37"/>
            <circle cx="50" cy="${height - 63}" r="3" fill="#d4af37"/>
            <circle cx="65" cy="${height - 57}" r="3" fill="#d4af37"/>
            ${badge}
            ${flame}
        </svg>`;
    },

    flameScaleValue() {
        const scale = Number(this.config.flameScale);
        return scale > 0 ? scale : 1;
    },

    // Scales the flame and glow around the flame's base, so it grows upwards from the wick.
    flameTransform(cx, baseY) {
        const s = this.flameScaleValue();
        return s === 1 ? "" : `translate(${cx} ${baseY}) scale(${s}) translate(${-cx} ${-baseY})`;
    },

    // Extra room above the candle for a larger flame, so it is not cut off while the candle is full.
    flamePad(flameHeight) {
        return Math.max(0, Math.ceil(flameHeight * (this.flameScaleValue() - 1)));
    },

    // Rendered size in px; the viewBox stays the same, so the whole drawing scales.
    scaled(px) {
        const scale = Number(this.config.scale);
        return Math.round(px * (scale > 0 ? scale : 1));
    },

    getDom() {
        const now = new Date();
        const { start, end } = this.resolveDates(now);
        const offset = this.computeOffset(now, start, end);
        const showFlame = this.config.showFlameBeforeStart || offset >= 0.0;

        let theme = "minimal-glow";
        if (this.config.theme === "ornate-holiday") {
            theme = "ornate-holiday";
        } else if (this.config.theme !== "minimal-glow") {
            Log.warn(this.name + ": invalid config.theme \"" + this.config.theme + "\", falling back to \"minimal-glow\"");
        }

        const wrapper = document.createElement("div");
        wrapper.className = "theme-" + theme + (this.config.enableAnimation ? "" : " no-animation");

        wrapper.innerHTML =
            theme === "ornate-holiday"
                ? this.renderOrnateHoliday(offset, showFlame, end, now)
                : this.renderMinimalGlow(offset, showFlame);

        return wrapper;
    }
});
