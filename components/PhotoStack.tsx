'use client'

import { useEffect, useRef, useState } from 'react'
import Image from 'next/image'

/* Impressionen 2026 — echte Club-Fotos vom 25.09.2026, in der Reihenfolge des
   Abends (Ankommen → Rennen → DJ → Ziel → Siegerehrung). Dateien liegen in
   public/dirty-laps-2026/ (lange Kante 1600 px). `alt` ist zugleich die
   Bildunterschrift, `pos` die object-position für den 3:4-Ausschnitt.
   Weitere Fotos: Datei dazulegen und hier eine Zeile ergänzen. */
export type Photo = { src: string; alt: string; pos?: string }
export const PHOTOS_2026: Photo[] = [
	{ src: '/dirty-laps-2026/01.jpg', alt: 'Start unter dem Saucony-Bogen', pos: 'center 72%' },
	{ src: '/dirty-laps-2026/02.jpg', alt: 'Ankommen vor der ENTER Technikwelt', pos: 'center 78%' },
	{ src: '/dirty-laps-2026/03.jpg', alt: 'Abendsonne an der ENTER Technikwelt', pos: 'center 62%' },
	{ src: '/dirty-laps-2026/04.jpg', alt: 'Warten auf den nächsten Lauf — von oben', pos: 'center 70%' },
	{ src: '/dirty-laps-2026/05.jpg', alt: 'Start und Ziel mit DJ im Hintergrund', pos: 'center 55%' },
	{ src: '/dirty-laps-2026/06.jpg', alt: 'Briefing in der Dämmerung', pos: 'center 62%' },
	{ src: '/dirty-laps-2026/07.jpg', alt: 'Die Rampe hoch', pos: 'center 75%' },
	{ src: '/dirty-laps-2026/08.jpg', alt: 'Oben auf dem Parkdeck, mit Mond', pos: 'center 70%' },
	{ src: '/dirty-laps-2026/09.jpg', alt: 'Durch den roten Tunnel', pos: 'center 62%' },
	{ src: '/dirty-laps-2026/10.jpg', alt: 'Vollgas auf der Rampe', pos: 'center 50%' },
	{ src: '/dirty-laps-2026/11.jpg', alt: 'Anfeuern mit dem Megafon', pos: 'center 50%' },
	{ src: '/dirty-laps-2026/12.jpg', alt: 'DJ-Setup unter dem Vordach', pos: 'center 50%' },
	{ src: '/dirty-laps-2026/13.jpg', alt: 'DJ am Pult', pos: 'center 40%' },
	{ src: '/dirty-laps-2026/14.jpg', alt: 'Der Bogen bei Nacht', pos: 'center 55%' },
	{ src: '/dirty-laps-2026/15.jpg', alt: 'DJ vor der Dirty-Laps-Leinwand', pos: 'center 45%' },
	{ src: '/dirty-laps-2026/16.jpg', alt: 'Briefing bei Nacht', pos: 'center 60%' },
	{ src: '/dirty-laps-2026/17.jpg', alt: 'Konfetti im Ziel', pos: 'center 88%' },
	{ src: '/dirty-laps-2026/18.jpg', alt: 'Siegerteam 2026', pos: 'center 50%' },
]

// Leichte, feste Schräglage pro Foto, damit der Stapel nach echten Abzügen aussieht.
const TILTS = [-2.5, 3, -1.5, 2, -3.5, 1.5, -1, 3.5, -2, 2.5, -3, 1, -1.5, 3, -2.5, 2, -1, 1.5]

/** Foto-Stapel: oberstes Bild antippen/wischen oder Pfeile → nächstes Foto.
 *  Darunter alle Fotos als Mini-Vorschau zum direkten Springen. Gerendert
 *  werden nur die obersten Karten, damit nicht alle Bilder gleichzeitig laden. */
export default function PhotoStack({ photos }: { photos: Photo[] }) {
	const [index, setIndex] = useState(0)
	const n = photos.length
	const startX = useRef<number | null>(null)
	const thumbsRef = useRef<HTMLUListElement>(null)

	// Mini-Vorschau horizontal zum aktiven Foto mitscrollen (nur der Streifen,
	// nicht die ganze Seite — deshalb kein scrollIntoView).
	useEffect(() => {
		const list = thumbsRef.current
		const item = list?.children[index] as HTMLElement | undefined
		if (!list || !item || list.scrollWidth <= list.clientWidth) return
		const target = item.offsetLeft - (list.clientWidth - item.offsetWidth) / 2
		list.scrollTo({ left: Math.max(0, target), behavior: 'smooth' })
	}, [index])

	const go = (delta: number) => setIndex((i) => (i + delta + n) % n)

	function onPointerDown(e: React.PointerEvent<HTMLButtonElement>) {
		if (e.button !== 0) return // nur Hauptklick/Touch, kein Rechtsklick
		e.currentTarget.setPointerCapture(e.pointerId)
		startX.current = e.clientX
	}
	function onPointerUp(e: React.PointerEvent) {
		if (startX.current === null) return
		const dx = e.clientX - startX.current
		startX.current = null
		if (Math.abs(dx) > 40) go(dx < 0 ? 1 : -1)
		else go(1)
	}
	function onKeyDown(e: React.KeyboardEvent) {
		if (e.key === 'ArrowRight') {
			e.preventDefault()
			go(1)
		} else if (e.key === 'ArrowLeft') {
			e.preventDefault()
			go(-1)
		}
	}

	const label = (i: number) => String(i + 1).padStart(2, '0')

	return (
		<div
			className="dl-stack"
			role="region"
			aria-roledescription="Fotostapel"
			aria-label="Impressionen Dirty Laps 2026"
			onKeyDown={onKeyDown}
		>
			{/* Stapel */}
			<div className="dl-stack__deck">
				<button
					type="button"
					className="dl-stack__hit"
					// Tastatur läuft über die Pfeil-Buttons und ←/→, damit Screenreader
					// „Nächstes Foto" nicht doppelt hören.
					tabIndex={-1}
					aria-label={`Nächstes Foto (${label((index + 1) % n)} von ${n})`}
					onPointerDown={onPointerDown}
					onPointerUp={onPointerUp}
					onPointerCancel={() => (startX.current = null)}
					// Tastatur (Enter/Leertaste) löst nur click aus, keine Pointer-Events
					onClick={(e) => {
						if (e.detail === 0) go(1)
					}}
				/>
				{photos.map((photo, i) => {
					const depth = (i - index + n) % n
					const leaving = depth === n - 1
					if (depth > 3 && !leaving) return null
					const tilt = TILTS[i % TILTS.length]
					const style: React.CSSProperties = leaving
						? {
								transform: `translate(-115%, 4%) rotate(${tilt - 14}deg)`,
								opacity: 0,
								zIndex: n + 1,
							}
						: {
								transform: `translate(${depth * 14}px, ${depth * -10}px) rotate(${depth === 0 ? tilt * 0.4 : tilt}deg) scale(${1 - depth * 0.035})`,
								opacity: depth === 3 ? 0 : 1,
								zIndex: n - depth,
							}
					return (
						<figure
							key={photo.src}
							className="dl-stack__card"
							style={style}
							aria-hidden={depth !== 0}
						>
							<Image
								src={photo.src}
								alt={photo.alt}
								fill
								sizes="(max-width: 900px) 88vw, 460px"
								style={{
									objectFit: 'cover',
									objectPosition: photo.pos ?? 'center',
								}}
							/>
						</figure>
					)
				})}
			</div>

			{/* Steuerung */}
			<div className="dl-stack__bar">
				<div aria-live="polite">
					<div className="dl-stack__count">
						{label(index)}
						<span> / {String(n).padStart(2, '0')}</span>
					</div>
					<div className="dl-stack__caption">{photos[index].alt}</div>
				</div>
				<div className="dl-stack__nav">
					<button
						type="button"
						className="dl-stack__btn"
						onClick={() => go(-1)}
						aria-label="Vorheriges Foto"
					>
						←
					</button>
					<button
						type="button"
						className="dl-stack__btn dl-stack__btn--solid"
						onClick={() => go(1)}
						aria-label="Nächstes Foto"
					>
						→
					</button>
				</div>
			</div>

			{/* Alle Fotos auf einen Blick */}
			<ul className="dl-stack__thumbs" aria-label="Alle Fotos" ref={thumbsRef}>
				{photos.map((photo, i) => (
					<li key={photo.src}>
						<button
							type="button"
							className="dl-stack__thumb"
							onClick={() => setIndex(i)}
							aria-label={`Foto ${label(i)}: ${photo.alt}`}
							aria-current={i === index ? 'true' : undefined}
						>
							<Image
								src={photo.src}
								alt=""
								fill
								sizes="80px"
								style={{
									objectFit: 'cover',
									objectPosition: photo.pos ?? 'center',
								}}
							/>
						</button>
					</li>
				))}
			</ul>

			<style dangerouslySetInnerHTML={{ __html: `
				.dl-stack {
					display: grid;
					grid-template-columns: minmax(0, 460px) minmax(0, 1fr);
					grid-template-areas: "deck bar" "deck thumbs";
					grid-template-rows: auto 1fr;
					column-gap: clamp(40px,6vw,110px);
					row-gap: 28px;
					align-items: start;
				}
				.dl-stack__deck {
					grid-area: deck;
					position: relative;
					aspect-ratio: 3 / 4;
					width: 100%;
					margin: 12px 0 0 12px;
				}
				.dl-stack__hit {
					position: absolute; inset: 0; z-index: 100;
					background: transparent; border: 0; cursor: pointer;
					touch-action: pan-y;
					border-radius: 20px;
				}
				.dl-stack__hit:focus-visible { outline: 3px solid var(--red); outline-offset: 6px; }
				.dl-stack__card {
					position: absolute; inset: 0; margin: 0;
					border-radius: 20px; overflow: hidden;
					background: var(--black);
					border: 6px solid #fff;
					box-shadow: 0 18px 40px -18px rgba(13,12,11,0.45);
					transition: transform 0.5s cubic-bezier(0.5,0,0.2,1), opacity 0.4s ease;
					will-change: transform;
				}
				.dl-stack__bar {
					grid-area: bar;
					display: flex; justify-content: space-between; align-items: flex-end;
					gap: 20px; flex-wrap: wrap;
					border-bottom: 1.5px solid rgba(13,12,11,0.15);
					padding-bottom: 22px;
				}
				.dl-stack__count {
					font-family: var(--font-anton), sans-serif;
					font-size: clamp(48px,5vw,72px);
					line-height: 1;
					font-variant-numeric: tabular-nums;
				}
				.dl-stack__count span { color: var(--ash); }
				.dl-stack__caption {
					font-family: var(--font-ibm-plex-mono), monospace;
					font-size: 12px; letter-spacing: 0.16em; text-transform: uppercase;
					color: var(--red); margin-top: 10px; min-height: 1.4em;
				}
				.dl-stack__nav { display: flex; gap: 10px; }
				.dl-stack__btn {
					width: 54px; height: 54px; border-radius: 50%;
					border: 1.5px solid var(--black); background: transparent; color: var(--black);
					font-size: 20px; cursor: pointer;
					transition: background 0.2s, color 0.2s, transform 0.2s;
				}
				.dl-stack__btn--solid { background: var(--red); border-color: var(--red); color: var(--chalk); }
				@media (hover: hover) {
					.dl-stack__btn:hover { background: var(--black); border-color: var(--black); color: var(--chalk); }
					.dl-stack__thumb:hover { filter: grayscale(0.3); }
				}
				.dl-stack__btn:focus-visible, .dl-stack__thumb:focus-visible { outline: 3px solid var(--red); outline-offset: 3px; }
				.dl-stack__thumbs {
					grid-area: thumbs;
					list-style: none; margin: 0; padding: 0;
					display: grid; grid-template-columns: repeat(6, minmax(0, 1fr)); gap: 10px;
				}
				.dl-stack__thumb {
					position: relative; display: block; width: 100%;
					aspect-ratio: 3 / 4; border-radius: 10px; overflow: hidden;
					border: 0; padding: 0; cursor: pointer; background: var(--black);
					filter: grayscale(1) brightness(0.85); transition: filter 0.2s;
				}
				.dl-stack__thumb[aria-current="true"] {
					filter: none; box-shadow: 0 0 0 3px var(--chalk), 0 0 0 5px var(--red);
				}
				@media (max-width: 900px) {
					.dl-stack {
						grid-template-columns: minmax(0, 1fr);
						grid-template-areas: "deck" "bar" "thumbs";
						grid-template-rows: auto;
					}
					.dl-stack__deck { width: calc(100% - 40px); max-width: 420px; margin: 12px auto 8px; }
					.dl-stack__thumbs {
						display: flex; overflow-x: auto; scroll-snap-type: x proximity;
						padding: 6px 4px 10px; margin: 0 -4px;
					}
					.dl-stack__thumbs li { flex: 0 0 64px; scroll-snap-align: start; }
				}
				@media (prefers-reduced-motion: reduce) {
					.dl-stack__card { transition: none; }
				}
			` }} />
		</div>
	)
}

