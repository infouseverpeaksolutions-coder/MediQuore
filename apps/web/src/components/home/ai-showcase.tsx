import { useState } from 'react';
import { BellRing, Check, Languages, Mic, Sparkles } from 'lucide-react';
import { alertTimelineSamples, multiLangSamples, vitaAiSamples } from '@/data/mediquore';

const TABS = [
	{ id: 'vita-ai', label: 'VITA AI Voice-to-Rx', icon: Mic },
	{ id: 'dosage', label: 'Multi-Language Dosage', icon: Languages },
	{ id: 'alerts', label: 'Follow-Up & Medicine Alerts', icon: BellRing },
] as const;

export function AiShowcase() {
	const [activeTab, setActiveTab] = useState<'vita-ai' | 'dosage' | 'alerts'>('vita-ai');
	const [sampleIdx, setSampleIdx] = useState(0);
	const [langIdx, setLangIdx] = useState(0);

	const vitaAi = vitaAiSamples[sampleIdx];
	const lang = multiLangSamples[langIdx];

	return (
		<section id="ai-showcase" className="ai-band" aria-labelledby="ai-showcase-title">
			<div className="section">
				<div className="section-heading">
					<div className="section-marker">
							<h2 id="ai-showcase-title">
							Faster outpatient charting.<br />
							Clearer patient instructions.
						</h2>
					</div>
					<span className="sample-badge">
						<Sparkles size={13} aria-hidden="true" /> SAMPLE PREVIEW · ILLUSTRATIVE OUTPUT
					</span>
				</div>

				<div className="ai-tabs" role="tablist" aria-label="MediQuore AI capabilities">
					{TABS.map((tab, idx) => {
						const Icon = tab.icon;
						const selected = activeTab === tab.id;
						return (
							<button
								key={tab.id}
								type="button"
								role="tab"
								id={`ai-tab-${tab.id}`}
								aria-selected={selected}
								aria-controls="ai-showcase-panel"
								tabIndex={selected ? 0 : -1}
								onClick={() => setActiveTab(tab.id)}
								onKeyDown={(e) => {
									if (e.key === 'ArrowRight') {
										const next = TABS[(idx + 1) % TABS.length];
										setActiveTab(next.id);
										document.getElementById(`ai-tab-${next.id}`)?.focus();
									}
									if (e.key === 'ArrowLeft') {
										const prev = TABS[(idx - 1 + TABS.length) % TABS.length];
										setActiveTab(prev.id);
										document.getElementById(`ai-tab-${prev.id}`)?.focus();
									}
								}}
							>
								<Icon size={16} aria-hidden="true" />
								{tab.label}
							</button>
						);
					})}
				</div>

				<div
					id="ai-showcase-panel"
					role="tabpanel"
					aria-labelledby={`ai-tab-${activeTab}`}
					className="ai-showcase-panel"
					tabIndex={0}
				>
					{activeTab === 'vita-ai' && (
						<>
							<div className="ai-meta">
								<h3>Ambient consultation capture without typing delays</h3>
								<p>
									As you speak with your patient, VITA AI drafts structured complaints, vitals, and medication lines inside <strong>md.mediquore.com</strong>—ready for your review and one-click sign-off.
								</p>
								<ul>
									<li><Check size={16} /> Captures chief complaints &amp; vitals naturally</li>
									<li><Check size={16} /> Structures dose, frequency, and meal timing</li>
									<li><Check size={16} /> Doctor approves every edit before Rx issuance</li>
								</ul>
							</div>
							<div className="ai-preview-box">
								<div className="ai-preview-top">
									<span>SAMPLE AUDIO TRANSCRIPT → DRAFT RX</span>
									<div className="ai-sub-pills">
										{vitaAiSamples.map((s, i) => (
											<button
												key={s.id}
												type="button"
												aria-pressed={sampleIdx === i}
												onClick={() => setSampleIdx(i)}
											>
												{s.label}
											</button>
										))}
									</div>
								</div>
								<div className="ai-transcript">{vitaAi.transcript}</div>
								<div className="ai-rx-card">
									<h4>Draft Prescription Preview (Unapproved Sample)</h4>
									<div className="ai-rx-item">
										<strong>Chief Complaint &amp; Vitals</strong>
										<span>{vitaAi.complaint} · {vitaAi.vitals}</span>
									</div>
									{vitaAi.rx.map((med) => (
										<div className="ai-rx-item" key={med.name}>
											<strong>{med.name}</strong>
											<span>{med.dosage}</span>
										</div>
									))}
									<div className="ai-rx-item">
										<strong>Follow-Up Plan</strong>
										<span>{vitaAi.advice}</span>
									</div>
								</div>
							</div>
						</>
					)}

					{activeTab === 'dosage' && (
						<>
							<div className="ai-meta">
								<h3>Dosage instructions patients actually understand</h3>
								<p>
									Automatically translate signed prescriptions into regional languages so patients and caregivers know exact timing, meal instructions, and duration.
								</p>
								<ul>
									<li><Check size={16} /> English, Hindi, Marathi, Tamil &amp; more</li>
									<li><Check size={16} /> Delivered cleanly in Patient App &amp; WhatsApp</li>
									<li><Check size={16} /> Reduces dosing confusion after clinic discharge</li>
								</ul>
							</div>
							<div className="ai-preview-box">
								<div className="ai-preview-top">
									<span>SELECT SAMPLE PATIENT LANGUAGE</span>
									<div className="ai-sub-pills">
										{multiLangSamples.map((item, i) => (
											<button
												key={item.code}
												type="button"
												aria-pressed={langIdx === i}
												onClick={() => setLangIdx(i)}
											>
												{item.language}
											</button>
										))}
									</div>
								</div>
								<div className="ai-rx-card">
									<h4>{lang.language} · Sample Dosage Card</h4>
									<div className="ai-rx-item">
										<strong>{lang.medication}</strong>
										<span>{lang.instruction}</span>
									</div>
									<div className="ai-rx-item">
										<strong>Adherence Note</strong>
										<span>{lang.timingNote}</span>
									</div>
								</div>
							</div>
						</>
					)}

					{activeTab === 'alerts' && (
						<>
							<div className="ai-meta">
								<h3>Automated follow-up &amp; medicine timing reminders</h3>
								<p>
									Built-in WhatsApp and SMS credit bundles automate pill-time reminders and scheduled follow-up nudges without extra staff phone calls.
								</p>
								<ul>
									<li><Check size={16} /> Morning &amp; evening medicine timing alerts</li>
									<li><Check size={16} /> Automated 7-day / 14-day follow-up continuity reminders</li>
									<li><Check size={16} /> Includes 250–1,500 monthly alert credits by plan</li>
								</ul>
							</div>
							<div className="ai-preview-box">
								<div className="ai-preview-top">
									<span>SAMPLE PATIENT REMINDER TIMELINE</span>
								</div>
								{alertTimelineSamples.map((alert) => (
									<div className="ai-rx-card" key={alert.title}>
										<h4>{alert.time}</h4>
										<div className="ai-rx-item" style={{ borderTop: 0, paddingTop: 0, marginTop: 0 }}>
											<strong>{alert.title}</strong>
											<span>{alert.detail}</span>
										</div>
									</div>
								))}
							</div>
						</>
					)}
				</div>
			</div>
		</section>
	);
}
