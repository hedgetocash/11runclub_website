'use client'

import { useEffect, useRef, useState } from 'react'
import Link from 'next/link'
import Image, { type StaticImageData } from 'next/image'
import YpsomedLogo from '../../reference/ypsomed-logo.jpg'
import SauconyLogo from '../../reference/saucony-logo.webp'
import PeaqLogo from '../../reference/peaq-logo.webp'
import SolidLogoWhite from '../../reference/solid-logo-white.png'

/* Dirty Laps — Rewind 2026 + Save the Date 2027.
   Die Ausgabe 2026 ist gelaufen (FR 25.09.2026). Diese Seite ist der
   Rückblick und der Teaser für 2027. Nichts erfinden, was nicht feststeht:
   Ort, Startzeit, Format und Tickets für 2027 sind noch offen → „Infos folgen". */

const NEXT_EDITION_ISO = '2027-09-24'
const NEXT_EDITION_LABEL = 'FR 24.09.2027'

const INSTAGRAM_URL = 'https://instagram.com/11.runclub'
const WHATSAPP_URL = 'https://tr.ee/wKzGb4-Rug'

/* Impressionen 2026 — echte Club-Fotos vom 25.09.2026, in der Reihenfolge des
   Abends (Ankommen → Rennen → DJ → Ziel → Siegerehrung). Dateien liegen in
   public/dirty-laps-2026/ (lange Kante 1600 px). `alt` ist zugleich die
   Bildunterschrift, `pos` die object-position für den 3:4-Ausschnitt.
   Weitere Fotos: Datei dazulegen und hier eine Zeile ergänzen. */
type Photo = { src: string; alt: string; pos?: string }
const PHOTOS: Photo[] = [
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

const ROUNDS = ['Qualifikation', 'Viertelfinal', 'Halbfinal', 'Final']

const RECAP_FACTS = [
	{ k: 'STAFFEL', v: '4×400M' },
	{ k: 'TEAMS', v: 'À 4' },
	{ k: 'K.O.-RUNDEN', v: '4' },
	{ k: 'STRECKE', v: 'RAMPE' },
]

// Sponsoren 2026 — Reihenfolge wie vom Club vorgegeben.
const SPONSORS: {
	name: string
	logo: StaticImageData
	/** Nur als weisse Variante geliefert — für die helle Platte invertiert. */
	invert?: boolean
}[] = [
	{ name: 'Saucony', logo: SauconyLogo },
	{ name: 'PEAQ', logo: PeaqLogo },
	{ name: 'Ypsomed', logo: YpsomedLogo },
	{ name: 'SOL-ID', logo: SolidLogoWhite, invert: true },
]

function Reveal({
	children,
	delay = 0,
	style = {},
	className = '',
}: {
	children: React.ReactNode
	delay?: number
	style?: React.CSSProperties
	className?: string
}) {
	const ref = useRef<HTMLDivElement>(null)
	useEffect(() => {
		if (window.matchMedia('(prefers-reduced-motion: reduce)').matches)
			return
		const el = ref.current
		if (!el) return
		const io = new IntersectionObserver(
			([entry]) => {
				if (entry.isIntersecting) {
					el.classList.add('in')
					io.disconnect()
				}
			},
			{ threshold: 0.12 },
		)
		io.observe(el)
		return () => io.disconnect()
	}, [])

	return (
		<div
			ref={ref}
			className={`reveal ${className}`}
			style={{ transitionDelay: `${delay}ms`, ...style }}
		>
			{children}
		</div>
	)
}

/** Ganze Tage bis zur nächsten Ausgabe (lokale Zeit). Startzeit 2027 steht
 *  noch nicht fest, deshalb bewusst nur Tage statt Stunden/Minuten. */
function DaysToGo() {
	const [days, setDays] = useState<number | null>(null)

	useEffect(() => {
		function calc() {
			const [y, m, d] = NEXT_EDITION_ISO.split('-').map(Number)
			const target = new Date(y, m - 1, d)
			const now = new Date()
			const today = new Date(
				now.getFullYear(),
				now.getMonth(),
				now.getDate(),
			)
			setDays(
				Math.max(
					0,
					Math.round((target.getTime() - today.getTime()) / 86400000),
				),
			)
		}
		calc()
		const id = setInterval(calc, 60_000)
		return () => clearInterval(id)
	}, [])

	// Ab dem Renntag nichts mehr anzeigen statt „0 Tage".
	if (days !== null && days <= 0) return null

	return (
		<div
			className="dl-days"
			role="img"
			aria-label={
				days === null ? 'Tage bis Dirty Laps 2027' : `Noch ${days} Tage bis Dirty Laps 2027`
			}
		>
			<span className="dl-days__label">NOCH</span>
			<span className="dl-days__num">{days === null ? '–' : days}</span>
			<span className="dl-days__label">TAGE</span>
		</div>
	)
}

// Leichte, feste Schräglage pro Foto, damit der Stapel nach echten Abzügen aussieht.
const TILTS = [-2.5, 3, -1.5, 2, -3.5, 1.5, -1, 3.5, -2, 2.5, -3, 1, -1.5, 3, -2.5, 2, -1, 1.5]

/** Foto-Stapel: oberstes Bild antippen/wischen oder Pfeile → nächstes Foto.
 *  Darunter alle Fotos als Mini-Vorschau zum direkten Springen. Gerendert
 *  werden nur die obersten Karten, damit nicht alle Bilder gleichzeitig laden. */
function PhotoStack({ photos }: { photos: Photo[] }) {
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

			<style>{`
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
			`}</style>
		</div>
	)
}

export default function DirtyLapsPage() {
	return (
		<>
			{/* ── Hero: Rewind 2026 ── */}
			<section
				className="dl-hero"
				style={{
					background: 'var(--black)',
					color: 'var(--chalk)',
					minHeight: '100svh',
					padding: 'clamp(60px,8vw,120px) clamp(20px,4vw,56px)',
					position: 'relative',
					overflow: 'hidden',
				}}
			>
				{/* Hintergrund: Serpentinen der Rampe */}
				<svg
					viewBox="0 0 600 700"
					aria-hidden="true"
					style={{
						position: 'absolute',
						right: '-5%',
						top: '50%',
						transform: 'translateY(-50%)',
						width: 'clamp(280px, 45vw, 620px)',
						opacity: 0.07,
						pointerEvents: 'none',
					}}
				>
					<g
						fill="none"
						stroke="#EE3829"
						strokeWidth="3"
						strokeLinecap="round"
					>
						{[0, 1, 2, 3, 4, 5, 6].map((i) => (
							<path
								key={i}
								d={
									i % 2 === 0
										? `M 60 ${80 + i * 90} C 60 ${80 + i * 90} 200 ${60 + i * 90} 540 ${80 + i * 90}`
										: `M 540 ${80 + i * 90} C 540 ${80 + i * 90} 400 ${60 + i * 90} 60 ${80 + i * 90}`
								}
							/>
						))}
					</g>
				</svg>

				<div style={{ position: 'relative' }}>
					<Reveal>
						<Link
							href="/"
							style={{
								fontFamily: 'var(--font-ibm-plex-mono)',
								fontSize: 12,
								letterSpacing: '0.15em',
								color: 'var(--ash)',
								textDecoration: 'none',
								display: 'inline-flex',
								alignItems: 'center',
								gap: 8,
								padding: '12px 0',
								marginBottom: 28,
							}}
						>
							← 11RUNCLUB
						</Link>
					</Reveal>

					<div className="dl-hero__cols">
						<div className="dl-hero__title">
							<Reveal delay={40}>
								<div className="kicker">Rewind — 25.09.2026</div>
							</Reveal>
							<Reveal delay={80}>
								<h1
									className="dl-hero__h1"
									style={{
										fontFamily: 'var(--font-anton)',
										fontSize: 'clamp(64px,13vw,200px)',
										lineHeight: 0.88,
										textTransform: 'uppercase',
										letterSpacing: '-0.01em',
									}}
								>
									<span style={{ color: 'var(--red)' }}>Dirty</span>
									<br />
									<span
										style={{
											color: 'transparent',
											WebkitTextStroke: '2px var(--chalk)',
										}}
									>
										Laps
									</span>
								</h1>
							</Reveal>
							<Reveal delay={120}>
								<div
									style={{
										fontFamily: 'var(--font-ibm-plex-mono)',
										fontSize: 'clamp(13px,1.5vw,18px)',
										letterSpacing: '0.2em',
										marginTop: 24,
									}}
								>
									2026 — BY 11RUNCLUB
								</div>
							</Reveal>
						</div>

						<Reveal delay={200} className="dl-hero__thanks">
							<aside aria-label="Danke an unsere Sponsoren">
								<div className="dl-hero__thanks-label">Danke an</div>
								<ul className="dl-hero__thanks-list">
									{SPONSORS.map(({ name, logo, invert }) => (
										<li key={name} className="dl-hero__thanks-item">
											<Image
												src={logo}
												alt={name}
												sizes="(max-width: 900px) 45vw, 300px"
												style={{
													maxWidth: '100%',
													maxHeight: '100%',
													width: 'auto',
													height: 'auto',
													objectFit: 'contain',
													mixBlendMode: 'multiply',
													...(invert ? { filter: 'invert(1)' } : {}),
												}}
											/>
										</li>
									))}
								</ul>
							</aside>
						</Reveal>
					</div>

					<Reveal delay={160}>
						<p
							style={{
								fontFamily: 'var(--font-archivo)',
								fontSize: 'clamp(16px,1.5vw,19px)',
								lineHeight: 1.7,
								color: 'rgba(244,241,235,0.78)',
								maxWidth: 560,
								marginTop: 44,
							}}
						>
							Danke an alle Teams, die mit uns die Rampe der ENTER
							Technikwelt rauf- und runtergerannt sind, und an alle,
							die am Streckenrand dabei waren. Die erste Ausgabe ist
							im Kasten — und es geht weiter.
						</p>
					</Reveal>

					<Reveal delay={220}>
						<div
							style={{
								display: 'flex',
								gap: 14,
								flexWrap: 'wrap',
								marginTop: 36,
							}}
						>
							<a href="#impressionen" className="btn btn--chalk">
								Impressionen ↓
							</a>
							<a href="#save-the-date-2027" className="btn btn--solid">
								Save the Date 2027 ↓
							</a>
						</div>
					</Reveal>
				</div>

				<style>{`
					.dl-hero { display: flex; flex-direction: column; justify-content: center; }
					.dl-hero__cols {
						display: grid;
						grid-template-columns: auto auto;
						justify-content: space-between;
						align-items: end;
						column-gap: clamp(40px,8vw,160px);
					}
					.dl-hero__thanks { width: clamp(220px,22vw,300px); }
					.dl-hero__thanks-label {
						font-family: var(--font-ibm-plex-mono), monospace;
						font-size: 12px;
						letter-spacing: 0.2em;
						text-transform: uppercase;
						color: rgba(244,241,235,0.45);
						padding-bottom: 12px;
						margin-bottom: 14px;
						border-bottom: 1px solid rgba(244,241,235,0.16);
					}
					.dl-hero__thanks-list {
						list-style: none; margin: 0; padding: 0;
						display: grid; grid-template-columns: 1fr 1fr; gap: 10px;
					}
					.dl-hero__thanks-item {
						background: var(--chalk);
						border-radius: 12px;
						height: clamp(54px,4.4vw,68px);
						padding: 10px 16px;
						display: flex; align-items: center; justify-content: center;
						isolation: isolate;
					}
					@media (max-width: 600px) {
						.dl-hero__h1 { font-size: clamp(96px,26vw,200px) !important; }
					}
					@media (max-width: 900px) {
						.dl-hero__cols { grid-template-columns: 1fr; }
						.dl-hero__thanks { width: 100%; max-width: 440px; margin-top: 44px; }
					}
				`}</style>
			</section>

			{/* ── Rückblick ── */}
			<section
				style={{
					background: 'var(--red)',
					color: 'var(--chalk)',
					padding: 'clamp(70px,10vw,130px) clamp(20px,4vw,56px)',
					position: 'relative',
					overflow: 'hidden',
				}}
			>
				<div
					aria-hidden="true"
					style={{
						position: 'absolute',
						right: '-5%',
						top: '-10%',
						fontFamily: 'var(--font-anton)',
						fontSize: 'clamp(200px,35vw,500px)',
						color: 'transparent',
						WebkitTextStroke: '1.5px rgba(244,241,235,0.1)',
						lineHeight: 1,
						userSelect: 'none',
					}}
				>
					11
				</div>

				<div style={{ position: 'relative' }}>
					<Reveal>
						<div className="kicker kicker--chalk">Rückblick</div>
					</Reveal>
					<Reveal delay={60}>
						<h2
							style={{
								fontFamily: 'var(--font-anton)',
								fontSize: 'clamp(44px,7vw,100px)',
								lineHeight: 0.95,
								textTransform: 'uppercase',
								marginBottom: 40,
							}}
						>
							Eine Rampe.
							<br />
							<span
								style={{
									color: 'transparent',
									WebkitTextStroke: '2px var(--chalk)',
								}}
							>
								Vier Runden.
							</span>
						</h2>
					</Reveal>

					<div
						style={{
							display: 'grid',
							gridTemplateColumns: 'repeat(auto-fit, minmax(160px, 1fr))',
							gap: 20,
							marginBottom: 48,
							maxWidth: 980,
						}}
					>
						{RECAP_FACTS.map(({ k, v }, i) => (
							<Reveal key={k} delay={i * 60}>
								<div
									style={{
										background: 'rgba(244,241,235,0.12)',
										border: '1px solid rgba(244,241,235,0.2)',
										borderRadius: 16,
										padding: '24px 22px',
									}}
								>
									<div
										style={{
											fontFamily: 'var(--font-ibm-plex-mono)',
											fontSize: 11,
											letterSpacing: '0.2em',
											color: 'rgba(244,241,235,0.6)',
											marginBottom: 12,
										}}
									>
										{k}
									</div>
									<div
										style={{
											fontFamily: 'var(--font-anton)',
											fontSize: 'clamp(26px,2.8vw,40px)',
											textTransform: 'uppercase',
											lineHeight: 1,
										}}
									>
										{v}
									</div>
								</div>
							</Reveal>
						))}
					</div>

					<Reveal delay={260}>
						<p
							style={{
								fontSize: 17,
								lineHeight: 1.75,
								color: 'rgba(244,241,235,0.88)',
								maxWidth: 620,
								fontFamily: 'var(--font-archivo)',
								marginBottom: 40,
							}}
						>
							Am 25. September 2026 wurde das Parkdeck der ENTER
							Technikwelt in Derendingen zur Rennstrecke: 4er-Teams
							im K.O.-Modus, mehrere Teams gleichzeitig auf der
							Rampe, rauf aufs Dach und wieder runter. Dazu DJ und
							Good Vibes.
						</p>
					</Reveal>

					<Reveal delay={320}>
						<ol
							className="dl-rounds"
							style={{
								listStyle: 'none',
								display: 'flex',
								flexWrap: 'wrap',
								gap: '10px 0',
								fontFamily: 'var(--font-ibm-plex-mono)',
								fontSize: 13,
								letterSpacing: '0.14em',
								textTransform: 'uppercase',
								borderTop: '1.5px solid rgba(244,241,235,0.3)',
								paddingTop: 22,
								maxWidth: 760,
							}}
						>
							{ROUNDS.map((r, i) => (
								<li
									key={r}
									style={{ display: 'flex', alignItems: 'center' }}
								>
									<span style={{ color: 'rgba(244,241,235,0.6)', marginRight: 10 }}>
										{String(i + 1).padStart(2, '0')}
									</span>
									{r}
									{i < ROUNDS.length - 1 && (
										<span
											aria-hidden="true"
											className="dl-rounds__arrow"
											style={{ margin: '0 18px', opacity: 0.6 }}
										>
											→
										</span>
									)}
								</li>
							))}
						</ol>
					</Reveal>
				</div>
				<style>{`
					@media (max-width: 600px) {
						.dl-rounds { display: grid !important; grid-template-columns: 1fr 1fr; gap: 12px 16px !important; }
						.dl-rounds__arrow { display: none; }
					}
				`}</style>
			</section>

			{/* ── Impressionen ── */}
			<section
				id="impressionen"
				style={{
					background: 'var(--chalk)',
					padding: 'clamp(70px,10vw,130px) clamp(20px,4vw,56px)',
					scrollMarginTop: 100,
				}}
			>
				<Reveal>
					<div className="kicker">Impressionen</div>
				</Reveal>
				<Reveal delay={60}>
					<h2
						style={{
							fontFamily: 'var(--font-anton)',
							fontSize: 'clamp(44px,7vw,100px)',
							lineHeight: 0.95,
							textTransform: 'uppercase',
							marginBottom: 48,
						}}
					>
						So sah&rsquo;s
						<br />
						<span
							style={{
								color: 'transparent',
								WebkitTextStroke: '2px var(--black)',
							}}
						>
							aus.
						</span>
					</h2>
				</Reveal>

				<Reveal delay={100}>
					<PhotoStack photos={PHOTOS} />
				</Reveal>

				<Reveal delay={120}>
					<div style={{ marginTop: 48 }}>
						<a
							href={INSTAGRAM_URL}
							target="_blank"
							rel="noopener noreferrer"
							className="btn btn--ghost"
						>
							Mehr auf Instagram →
						</a>
					</div>
				</Reveal>

			</section>

			{/* ── Teaser 2027: Save the Date ── */}
			<section
				id="save-the-date-2027"
				style={{
					background: 'var(--red)',
					color: 'var(--chalk)',
					padding: 'clamp(80px,12vw,160px) clamp(20px,4vw,56px)',
					position: 'relative',
					overflow: 'hidden',
					scrollMarginTop: 100,
				}}
			>
				{/* Jahreszahl als Wasserzeichen, rechts */}
				<div
					aria-hidden="true"
					className="dl-std__wm"
					style={{
						position: 'absolute',
						right: '-4%',
						top: '50%',
						transform: 'translateY(-50%)',
						fontFamily: 'var(--font-anton)',
						fontSize: 'clamp(220px,38vw,600px)',
						lineHeight: 1,
						color: 'transparent',
						WebkitTextStroke: '1.5px rgba(244,241,235,0.14)',
						userSelect: 'none',
						pointerEvents: 'none',
					}}
				>
					2027
				</div>

				<div className="dl-std" style={{ position: 'relative' }}>
					<div>
						<Reveal>
							<div className="kicker kicker--chalk">
								Save the Date — Dirty Laps 2027
							</div>
						</Reveal>
						<Reveal delay={60}>
							<div
								style={{
									fontFamily: 'var(--font-ibm-plex-mono)',
									fontSize: 'clamp(14px,1.6vw,20px)',
									letterSpacing: '0.3em',
									marginTop: 8,
								}}
							>
								FREITAG
							</div>
						</Reveal>
						<Reveal delay={100}>
							<h2
								style={{
									fontFamily: 'var(--font-anton)',
									fontSize: 'clamp(96px,14vw,220px)',
									lineHeight: 0.88,
									letterSpacing: '-0.01em',
									marginTop: 10,
									fontVariantNumeric: 'tabular-nums',
								}}
							>
								<span className="sr-only">Dirty Laps 2027: </span>
								24.09.
								<br />
								<span
									style={{
										color: 'transparent',
										WebkitTextStroke: '2px var(--chalk)',
									}}
								>
									2027
								</span>
							</h2>
						</Reveal>

						<Reveal delay={160}>
							<p
								style={{
									fontFamily: 'var(--font-archivo)',
									fontSize: 17,
									lineHeight: 1.7,
									color: 'rgba(244,241,235,0.88)',
									maxWidth: 460,
									marginTop: 32,
								}}
							>
								Runde zwei kommt. Trag dir das Datum ein und stell
								schon mal dein Team zusammen — alle Infos folgen.
							</p>
						</Reveal>

						<Reveal delay={220}>
							<div
								style={{
									display: 'flex',
									gap: 14,
									flexWrap: 'wrap',
									marginTop: 36,
								}}
							>
								<a
									href={INSTAGRAM_URL}
									target="_blank"
									rel="noopener noreferrer"
									className="btn dl-btn-chalk-solid"
								>
									Instagram folgen →
								</a>
								<a
									href={WHATSAPP_URL}
									target="_blank"
									rel="noopener noreferrer"
									className="btn btn--chalk"
								>
									WhatsApp-Community →
								</a>
							</div>
						</Reveal>

						<Reveal delay={280}>
							<div style={{ marginTop: 40 }}>
								<Link
									href="/"
									style={{
										fontFamily: 'var(--font-ibm-plex-mono)',
										fontSize: 12,
										letterSpacing: '0.15em',
										color: 'rgba(244,241,235,0.8)',
										textDecoration: 'none',
										display: 'inline-block',
										padding: '12px 0',
									}}
								>
									← Zurück zur Homepage
								</Link>
							</div>
						</Reveal>
					</div>

					<Reveal delay={200} className="dl-std__badge">
						<DaysToGo />
					</Reveal>
				</div>

				<style>{`
					.dl-std {
						display: grid;
						grid-template-columns: minmax(0, 1fr) auto;
						align-items: center;
						gap: clamp(32px,6vw,96px);
					}
					.dl-days {
						width: clamp(170px,20vw,280px);
						aspect-ratio: 1;
						border-radius: 50%;
						background: var(--black);
						color: var(--chalk);
						display: flex; flex-direction: column;
						align-items: center; justify-content: center;
						gap: 6px;
						box-shadow: 0 0 0 10px var(--red), 0 0 0 12px rgba(244,241,235,0.6);
					}
					.dl-days__num {
						font-family: var(--font-anton), sans-serif;
						font-size: clamp(56px,6.5vw,96px);
						line-height: 1;
						font-variant-numeric: tabular-nums;
					}
					.dl-days__label {
						font-family: var(--font-ibm-plex-mono), monospace;
						font-size: 11px;
						letter-spacing: 0.25em;
						color: rgba(244,241,235,0.6);
					}
					.dl-btn-chalk-solid {
						background: var(--chalk);
						border-color: var(--chalk);
						color: var(--red);
					}
					.dl-btn-chalk-solid:hover {
						background: var(--black);
						border-color: var(--black);
						color: var(--chalk);
						transform: translateY(-2px);
					}
					@media (max-width: 760px) {
						.dl-std__wm { display: none; }
						.dl-std { grid-template-columns: 1fr; }
						.dl-std__badge { order: -1; justify-self: start; margin-bottom: 8px; }
					}
				`}</style>
			</section>
		</>
	)
}
