# Design tokens

Same names as the CSS variables in the design: `var(--gain)` → Tailwind `gain`. Font family: Inter. Spinner: 1 turn per second, linear.

`brand` and `gain` are separate tokens with the same green today: `brand` for identity and positive status (Live, Market open, success, Added), `gain` for prices that went up (change text and chips, flash, chart). Avatar index = FNV-1a of the upper-case symbol mod 8.

## Brand and price colours
| Token | Value |
|---|---|
| `brand` | `#19814B` |
| `brand-soft` | `#F1F8F4` |
| `brand-tint` | `rgba(25,129,75,.08)` |
| `brand-border` | `rgba(25,129,75,.28)` |
| `gain` | `#19814B` |
| `gain-soft` | `#F1F8F4` |
| `gain-flash` | `rgba(25,129,75,.22)` |
| `loss` | `#C62B39` |
| `loss-soft` | `#FBE9EB` |
| `loss-flash` | `rgba(198,43,57,.2)` |

## Status
| Token | Value |
|---|---|
| `danger` | `#B42332` |
| `danger-tint` | `rgba(198,43,57,.12)` |
| `danger-border` | `rgba(198,43,57,.28)` |
| `danger-surface` | `rgba(251,233,235,.94)` |
| `warning` | `#7A4F00` |
| `warning-strong` | `#5E3E00` |
| `warning-tint` | `rgba(214,150,20,.18)` |
| `warning-surface` | `rgba(253,241,216,.92)` |
| `success-surface` | `rgba(228,242,234,.96)` |
| `session-pre` | `#7A4F00` |
| `session-pre-tint` | `rgba(214,150,20,.18)` |
| `session-after` | `#5B3FA8` |
| `session-after-tint` | `rgba(91,63,168,.13)` |
| `session-closed` | `#4F5560` |
| `session-closed-tint` | `rgba(15,17,21,.07)` |

## Text and surfaces
| Token | Value |
|---|---|
| `text-primary` | `#0F1115` |
| `text-secondary` | `#5B6270` |
| `text-tertiary` | `#6B717C` |
| `text-quaternary` | `#8A909B` |
| `text-inverse` | `#FFFFFF` |
| `background` | `#FEFEFE` |
| `surface` | `#FFFFFF` |
| `surface-subtle` | `#F1F2F4` |
| `surface-muted` | `#F5F6F8` |
| `surface-inverse` | `rgba(17,17,20,.85)` |
| `scrim` | `rgba(15,17,21,.3)` — backdrop behind sheets |
| `border` | `#E8EAEE` |
| `border-strong` | `#C9CDD6` |
| `hairline` | `rgba(15,17,21,.07)` |
| `track` | `rgba(15,17,21,.06)` |
| `track-active` | `rgba(15,17,21,.08)` |
| `skeleton` | `#EDEFF2` |
| `skeleton-shine` | `#F6F7F9` |

## Glass
| Token | Value |
|---|---|
| `glass-1` | `rgba(255,255,255,.7)` |
| `glass-2` | `rgba(255,255,255,.8)` |
| `glass-3` | `rgba(255,255,255,.95)` |
| `inverse-border` | `rgba(255,255,255,.12)` |
| `inverse-highlight` | `rgba(255,255,255,.3)` |
| `blur-s` | `8px` |
| `blur-m` | `12px` |
| `blur-l` | `16px` |

## Elevation
| Token | Value |
|---|---|
| `highlight` | `inset 0 1px 0 rgba(255,255,255,.7)` |
| `ring-subtle` | `inset 0 0 0 1px rgba(15,17,21,.04)` |
| `shadow-card` | `0 1px 2px rgba(15,17,21,.05)` |
| `shadow-chip` | `inset 0 1px 0 rgba(255,255,255,.75),0 1px 3px rgba(15,17,21,.08)` |
| `shadow-pill` | `inset 0 1px 0 #fff,0 1px 4px rgba(15,17,21,.12)` |
| `shadow-thumb` | `inset 0 1px 0 #fff,0 2px 8px rgba(15,17,21,.12)` |
| `shadow-control` | `0 0 0 1px rgba(15,17,21,.06),0 4px 14px rgba(15,17,21,.12),inset 0 1px 0 #fff` |
| `shadow-dock` | `0 0 0 1px rgba(15,17,21,.06),0 10px 30px rgba(15,17,21,.14),inset 0 1px 0 rgba(255,255,255,.95)` |
| `shadow-banner` | `inset 0 1px 0 rgba(255,255,255,.8),0 10px 28px rgba(15,17,21,.16)` |
| `shadow-toast` | `inset 0 1px 0 rgba(255,255,255,.3),0 12px 28px rgba(15,17,21,.28)` |
| `shadow-sheet` | `0 -8px 32px rgba(15,17,21,.2)` |

## Avatar
| Token | Value |
|---|---|
| `avatar-0` | `#3A4A5C` |
| `avatar-1` | `#4A4458` |
| `avatar-2` | `#5A4A3A` |
| `avatar-3` | `#3A3A44` |
| `avatar-4` | `#2F4A6A` |
| `avatar-5` | `#6A3A5A` |
| `avatar-6` | `#4A3A8C` |
| `avatar-7` | `#1B1B1F` |

## Type
| Token | Value |
|---|---|
| `font-caption` | `12px` |
| `font-label` | `13px` |
| `font-body` | `15px` |
| `font-title` | `17px` |
| `font-heading` | `20px` |
| `font-display` | `28px` |
| `font-price` | `40px` |
| `weight-medium` | `500` |
| `weight-semibold` | `600` |
| `weight-bold` | `700` |

## Radius
| Token | Value |
|---|---|
| `radius-xs` | `4px` |
| `radius-sm` | `8px` |
| `radius-md` | `12px` |
| `radius-lg` | `16px` |
| `radius-sheet` | `24px` |
| `radius-full` | `999px` |

## Spacing (Tailwind default scale: space-1 = p-1)
| Token | Value |
|---|---|
| `space-0-5` | `2px` |
| `space-1` | `4px` |
| `space-1-5` | `6px` |
| `space-2` | `8px` |
| `space-2-5` | `10px` |
| `space-3` | `12px` |
| `space-3-5` | `14px` |
| `space-4` | `16px` |
| `space-5` | `20px` |
| `space-6` | `24px` |
| `space-7` | `28px` |
| `space-8` | `32px` |

## Motion
| Token | Value |
|---|---|
| `ease-standard` | `cubic-bezier(.2,0,0,1)` |
| `ease-spring` | `cubic-bezier(.34,1.4,.64,1)` |
| `duration-fast` | `200ms` |
| `duration-base` | `300ms` |
| `duration-slow` | `400ms` |
| `duration-flash` | `1200ms` |
| `duration-loop` | `1600ms` |

`preview-*` tokens in the design are canvas-only backdrops behind sheets and toasts. Do not build them.
