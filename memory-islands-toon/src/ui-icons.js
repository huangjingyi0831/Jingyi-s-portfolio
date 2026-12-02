// A small, consistent set of rounded, two-tone woodland symbols.
const paths = {
 book: '<path d="M16 10C10 7 5 8 3 9v20c4-2 8-1 13 1 5-2 9-3 13-1V9c-3-1-8-2-13 1Z" fill="var(--icon-fill,#ead7a4)"/><path d="M16 10v20M7 14l5 1M7 19l5 1M21 14l4-1M21 19l4-1"/>',
 leaf: '<path d="M27 5C11 3 3 10 6 22c11 7 22-2 21-17Z" fill="var(--icon-fill,#b9cda3)"/><path d="M5 29 22 11M11 22l-1-7M17 16l6 1"/>',
 sound: '<path d="M4 12h6l7-6v22l-7-6H4Z" fill="var(--icon-fill,#edc9b2)"/><path d="M22 11q6 6 0 12M26 6q10 11 0 22"/>',
 mute: '<path d="M4 12h6l7-6v22l-7-6H4Z" fill="var(--icon-fill,#edc9b2)"/><path d="m23 13 7 8m0-8-7 8"/>',
 settings: '<path d="M16 4c3-4 6 0 5 4 5-2 9 2 5 6 5 2 4 7-1 8 1 5-4 7-7 3-3 4-8 2-7-3-5 1-8-4-4-7-4-4 0-8 5-6-2-4 1-8 4-5Z" fill="var(--icon-fill,#e9c4b7)"/><circle cx="16" cy="16" r="4" fill="#fff9e9"/>',
 pause: '<rect x="7" y="6" width="7" height="23" rx="3" fill="var(--icon-fill,#b9cda3)"/><rect x="21" y="6" width="7" height="23" rx="3" fill="var(--icon-fill,#b9cda3)"/>',
 close: '<path d="m9 9 16 16M25 9 9 25"/>',
 spring: '<path d="M17 19v12m0-6-6-4m6 1 5-4"/><path d="M17 5c4-6 10 0 5 5 7 0 7 8 0 8 2 6-6 9-8 3-5 3-9-4-4-7-6-3-2-10 3-8 0-5 5-5 4-1Z" fill="var(--icon-fill,#e9c4b7)"/><circle cx="16" cy="13" r="3" fill="#f3d38b"/>',
 summer: '<path d="M5 24C-2 7 11 5 17 11c6-6 19-4 12 13l-12 6Z" fill="var(--icon-fill,#edc9b2)"/><path d="m17 28-7-14m7 14V13m0 15 7-14"/>',
 autumn: '<path d="M17 3 9 11l3 1-8 9 10 1 3 8 3-8 10-1-8-9 3-1Z" fill="var(--icon-fill,#e7be83)"/><path d="M17 12v20"/>',
 winter: '<path d="M17 3v28M5 10l24 14M5 24l24-14M12 6l5 4 5-4M12 28l5-4 5 4M5 16l6-2-1-6M24 26l-1-6 6-2"/>',
 lighthouse: '<path d="m11 14-3 17h18l-3-17Z" fill="var(--icon-fill,#e9c4b7)"/><path d="M10 14V8h14v6M7 8l10-6 10 6ZM6 31h22M16 25v6"/><path d="M14 11h6" stroke="#b58b3c"/>',
 heart: '<path d="M17 28C-7 14 7-1 17 10 27-1 41 14 17 28Z" fill="var(--icon-fill,#e9c4b7)"/>',
 arrow: '<path d="M6 17h22m-8-8 8 8-8 8"/>',
};
export function icon(name, extra='') {return `<svg class="ui-icon ${extra}" viewBox="0 0 34 34" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">${paths[name] || paths.leaf}</svg>`;}
export function buttonFace(name,label){return `${icon(name)}<span>${label}</span>`;}
