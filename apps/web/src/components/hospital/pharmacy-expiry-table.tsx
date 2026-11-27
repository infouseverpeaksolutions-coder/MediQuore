import { useState } from 'react';
import { sampleBatchExpiryRows } from '@/data/hospital';

const FILTER_OPTIONS = ['All', 'Expired', 'Critical', 'Upcoming', 'Safe'] as const;

export function PharmacyExpiryTable() {
	const [selectedAlert, setSelectedAlert] = useState<(typeof FILTER_OPTIONS)[number]>('All');

	const visibleRows =
		selectedAlert === 'All'
			? sampleBatchExpiryRows
			: sampleBatchExpiryRows.filter((row) => row.alertStatus === selectedAlert);

	return (
		<div className="hosp-expiry-panel">
			<div className="hosp-expiry-header">
				<div>
					<h3 id="pharmacy-batch-caption">Batch-Wise Expiry Tracking &amp; FEFO Preview</h3>
					<p>
						Expired batches are blocked on the server during dispensing and billing. Valid stock follows First Expiry, First Out (FEFO).
					</p>
				</div>
				<div className="filter-pills" style={{ marginTop: 0 }} role="group" aria-label="Filter expiry alert status">
					{FILTER_OPTIONS.map((option) => (
						<button
							key={option}
							type="button"
							aria-pressed={selectedAlert === option}
							onClick={() => setSelectedAlert(option)}
						>
							{option}
						</button>
					))}
				</div>
			</div>

			{/* Accessible keyboard-scrollable container with container-query stacked layout */}
			<div tabIndex={0} role="region" aria-labelledby="pharmacy-batch-caption" className="hosp-table-wrap">
				<table className="hosp-batch-table">
					<caption className="visually-hidden">Hospital pharmacy batch inventory and expiry tracking matrix</caption>
					<thead>
						<tr>
							<th scope="col">Medicine ID &amp; Item</th>
							<th scope="col">Batch Number</th>
							<th scope="col">Mfg Date</th>
							<th scope="col">Expiry Date</th>
							<th scope="col">Available Qty</th>
							<th scope="col">Supplier</th>
							<th scope="col">Purchase Date</th>
							<th scope="col">Alert</th>
							<th scope="col">Dispense Rule</th>
						</tr>
					</thead>
					<tbody>
						{visibleRows.map((row) => (
							<tr key={`${row.medicineId}-${row.batchNumber}`}>
								<th scope="row">
									<span className="hosp-med-code">{row.medicineId}</span>
									<span className="hosp-med-name">{row.medicineName}</span>
								</th>
								<td>{row.batchNumber}</td>
								<td>{row.mfgDate}</td>
								<td>{row.expiryDate}</td>
								<td>{row.availableQty} units</td>
								<td>{row.supplier}</td>
								<td>{row.purchaseDate}</td>
								<td>
									<span className={`hosp-alert-badge is-${row.alertStatus.toLowerCase()}`}>
										{row.alertStatus}
									</span>
								</td>
								<td>{row.fefoRule}</td>
							</tr>
						))}
					</tbody>
				</table>
			</div>
		</div>
	);
}
