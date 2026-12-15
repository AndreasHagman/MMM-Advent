# MMM Advent Change Log
All notable changes to this project will be documented in this file.

The format is based on [Keep a Changelog](http://keepachangelog.com/) 
and this project adheres to [Semantic Versioning](http://semver.org/).

## [Unreleased]
### Fixed
- `ornate-holiday`: the days badge now counts whole days until Christmas Eve (9 on Dec 15, 0 on Dec 24) instead of days left of the candle including today (it showed 1 on Christmas Eve)
- `ornate-holiday`: marks 21-24 were hidden behind the garland and the days badge; the marks and the burn now stop above the decorations

## [2.0.0] - 2026-09-18
### Changed
- Forked to a personal GitHub fork (`AndreasHagman/MMM-Advent`)
- Full rewrite of the candle rendering to SVG
- Added two selectable themes via `config.theme`: `minimal-glow` (default) and `ornate-holiday`
- `start`/`end` now auto-compute to Dec 1 - Dec 24 of the current year when left unset

### Removed
- `fontCSS`, `fontColor`, `candleColor`, and `font` config options
- Array-based `start`/`end` and multi-candle support

## [1.0.2] - 2016-12-04
### Changed
- Configuration options:
    - `start` and `end` can be an array of timestamps now
    - if they are, multiple candles are created side by side, one for each element in both arrays (length of both arrays should match)
    - Example for four red candles, lightning up at each advent sunday (disable animation with `enableAnimation: false,` if the flicker does not look nice):
```javascript
    {
        module: "MMM-Advent",
        position: "bottom_center",
        config: {
            marks: 0,
            candleColor: "#EE1111",
            start: ["2016-11-27 14:00:00", "2016-12-04 14:00:00", "2016-12-11 14:00:00", "2016-12-18 14:00:00"],
            end: ["2016-12-24 22:00:00", "2016-12-24 22:00:00", "2016-12-24 22:00:00", "2016-12-24 22:00:00"]
        }
    },
```

## [1.0.1] - 2016-11-22
### Added
- Configuration options:
    - `enableAnimation` - set to `false` to disable flame animation, default is `true`
    - `fontCSS` - link to a custom font stylesheet, default is `https://fonts.googleapis.com/css?family=Dosis`
    - `fontColor` - the color of the marks on the candle, default is `#000000` (black)
    - `candleColor` - the color of the candle, default is `#FFFFFF` (white)
    - `font` - the font used (probably depends on the `fontCSS` option, default is `'Dosis', sans-serif`

### Changed
- Value are applied through a `css` stylesheet
- Default font is a **bold** version of `Dosis`
- Default candle height is 425

### Fixed
- If flame is shown before the start time, it does no longer hover way above the candle

### Removed
- Loading of pumpkin font

## [1.0.0] - 2016-11-20
### Initial release of the Advent module.
