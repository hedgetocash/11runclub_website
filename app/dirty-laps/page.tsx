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

/* Impressionen 2026 — echte Event-Fotos hier eintragen.
   Dateien nach public/dirty-laps-2026/ legen und `src` setzen, z. B.
   src: '/dirty-laps-2026/01.jpg'. Solange `src` fehlt, zeigt die Kachel
   einen Platzhalter. Keine Stock-Fotos, nur Club-Fotos (siehe CLAUDE.md).
   Die erste Kachel wird gross dargestellt — dort das stärkste Bild.
   `alt` pro Bild konkret beschreiben, was darauf zu sehen ist. */
const PHOTOS: { src?: string; alt: string }[] = [
	{ alt: 'Dirty Laps 2026 — Impression 01' },
	{ alt: 'Dirty Laps 2026 — Impression 02' },
	{ alt: 'Dirty Laps 2026 — Impression 03' },
	{ alt: 'Dirty Laps 2026 — Impression 04' },
	{ alt: 'Dirty Laps 2026 — Impression 05' },
	{ alt: 'Dirty Laps 2026 — Impression 06' },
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

function PhotoTile({
	photo,
	index,
	big = false,
}: {
	photo: { src?: string; alt: string }
	index: number
	big?: boolean
}) {
	const label = String(index + 1).padStart(2, '0')
	return (
		<div
			style={{
				position: 'relative',
				width: '100%',
				height: '100%',
				minHeight: big ? 0 : 220,
				aspectRatio: big ? undefined : '4 / 3',
				borderRadius: 20,
				overflow: 'hidden',
				background: photo.src ? 'var(--black)' : 'rgba(13,12,11,0.05)',
				border: photo.src ? 'none' : '1.5px dashed rgba(13,12,11,0.22)',
			}}
		>
			{photo.src ? (
				<Image
					src={photo.src}
					alt={photo.alt}
					fill
					sizes={
						big
							? '(max-width: 900px) 100vw, 66vw'
							: '(max-width: 900px) 100vw, 33vw'
					}
					style={{ objectFit: 'cover' }}
				/>
			) : (
				<div
					style={{
						position: 'absolute',
						inset: 0,
						display: 'flex',
						flexDirection: 'column',
						justifyContent: 'space-between',
						padding: 18,
						fontFamily: 'var(--font-ibm-plex-mono)',
						fontSize: 11,
						letterSpacing: '0.2em',
						color: 'var(--ash)',
					}}
				>
					<span>FOTO {label}</span>
					<span>FOLGT</span>
				</div>
			)}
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

				<div className="dl-gallery">
					{PHOTOS.map((photo, i) => (
						<Reveal
							key={i}
							delay={(i % 3) * 80}
							className={i === 0 ? 'dl-gallery__big' : ''}
							style={{ height: '100%' }}
						>
							<PhotoTile photo={photo} index={i} big={i === 0} />
						</Reveal>
					))}
				</div>

				<Reveal delay={120}>
					<div style={{ marginTop: 40 }}>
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

				<style>{`
					.dl-gallery {
						display: grid;
						grid-template-columns: repeat(3, minmax(0, 1fr));
						gap: clamp(12px,1.6vw,22px);
					}
					.dl-gallery__big { grid-column: span 2; grid-row: span 2; }
					.dl-gallery__big > div { min-height: 100%; }
					@media (max-width: 900px) {
						.dl-gallery { grid-template-columns: repeat(2, minmax(0, 1fr)); }
						.dl-gallery__big { grid-column: span 2; grid-row: auto; }
						.dl-gallery__big > div { aspect-ratio: 4 / 3; }
						/* 5 kleine Kacheln in 2 Spalten: letzte über volle Breite,
						   damit keine einzelne Kachel allein in der Zeile steht */
						.dl-gallery > :last-child { grid-column: span 2; }
						.dl-gallery > :last-child > div { aspect-ratio: 16 / 9; }
					}
				`}</style>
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
