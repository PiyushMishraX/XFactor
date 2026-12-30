/**
 * Executive Decision Brief exporters (Printable PDF view + JSON download).
 */

function escapeHtml(value) {
  return String(value ?? '')
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
    .replace(/"/g, '&quot;')
    .replace(/'/g, '&#39;')
}

function fmtUsd(value) {
  if (typeof value !== 'number' || Number.isNaN(value)) return '—'
  return `$${value.toLocaleString('en-US', { maximumFractionDigits: 2 })}`
}

/**
 * Download structured audit/proposal data as JSON.
 */
export function exportDecisionJson(filename, payload) {
  const blob = new Blob([JSON.stringify(payload, null, 2)], { type: 'application/json' })
  const url = URL.createObjectURL(blob)
  const link = document.createElement('a')
  link.href = url
  link.download = filename.endsWith('.json') ? filename : `${filename}.json`
  document.body.appendChild(link)
  link.click()
  document.body.removeChild(link)
  URL.revokeObjectURL(url)
}

/**
 * Open a clean, branded, print-ready Executive Decision Brief window.
 * Users can print directly or choose "Save as PDF".
 */
export function openDecisionBriefPrint({
  title = 'Executive Decision Brief',
  threadId = '—',
  status = '—',
  eventId = '—',
  summary = '',
  totalCostUsd = null,
  riskScore = null,
  approvalLevel = '—',
  proposalVersion = null,
  actions = [],
  findings = [],
  notes = '',
}) {
  const win = window.open('', '_blank', 'width=900,height=720')
  if (!win) {
    alert('Please allow pop-ups in your browser to export the printable Decision Brief.')
    return
  }

  const generatedAt = new Date().toLocaleString()
  const actionsHtml =
    actions.length > 0
      ? actions
          .map(
            (a) =>
              `<li>${escapeHtml(
                typeof a === 'string' ? a : a?.label || a?.action || a?.description || JSON.stringify(a),
              )}</li>`,
          )
          .join('')
      : '<li>No execution actions recorded.</li>'

  const findingsHtml =
    findings.length > 0
      ? findings
          .map(
            (f) => `
          <tr>
            <td><strong>${escapeHtml(f.rule_id || f.label || 'Check')}</strong></td>
            <td>${escapeHtml(f.status || (f.passed === false ? 'Failed' : 'Verified'))}</td>
            <td>${escapeHtml(f.detail || f.reason || '—')}</td>
          </tr>`,
          )
          .join('')
      : '<tr><td colspan="3">No rule findings recorded for this record.</td></tr>'

  const html = `<!doctype html>
<html lang="en">
<head>
  <meta charset="UTF-8" />
  <title>X FACTOR — ${escapeHtml(threadId)}</title>
  <style>
    * { box-sizing: border-box; }
    body {
      margin: 0;
      padding: 36px;
      font-family: -apple-system, BlinkMacSystemFont, 'Segoe UI', Roboto, sans-serif;
      color: #111318;
      background: #f5f5f7;
    }
    .sheet {
      max-width: 820px;
      margin: 0 auto;
      padding: 40px 44px;
      background: #ffffff;
      border-radius: 18px;
      box-shadow: 0 12px 36px rgba(0, 0, 0, 0.08);
    }
    .top {
      display: flex;
      justify-content: space-between;
      align-items: flex-start;
      padding-bottom: 20px;
      border-bottom: 2px solid #f97316;
      margin-bottom: 24px;
    }
    .brand {
      font-size: 20px;
      font-weight: 800;
      color: #f97316;
      letter-spacing: -0.3px;
    }
    .title {
      margin: 6px 0 4px;
      font-size: 24px;
      font-weight: 800;
    }
    .meta {
      color: #6b7280;
      font-size: 12.5px;
    }
    .pill {
      display: inline-block;
      padding: 5px 12px;
      border-radius: 999px;
      background: #fff7ed;
      color: #c2410c;
      font-size: 12px;
      font-weight: 700;
      text-transform: uppercase;
    }
    .kpis {
      display: grid;
      grid-template-columns: repeat(4, 1fr);
      gap: 12px;
      margin-bottom: 24px;
    }
    .kpi {
      padding: 14px;
      border-radius: 12px;
      background: #f7f7f8;
      border: 1px solid #ececef;
    }
    .kpi span {
      display: block;
      font-size: 11px;
      font-weight: 700;
      color: #6b7280;
      text-transform: uppercase;
    }
    .kpi strong {
      display: block;
      margin-top: 4px;
      font-size: 16px;
      font-weight: 800;
    }
    h2 {
      margin: 22px 0 10px;
      font-size: 14px;
      font-weight: 800;
      text-transform: uppercase;
      letter-spacing: 0.5px;
      color: #374151;
    }
    p, li { font-size: 13.5px; line-height: 1.55; color: #374151; }
    table {
      width: 100%;
      border-collapse: collapse;
      font-size: 12.5px;
      margin-top: 8px;
    }
    th, td {
      padding: 10px 12px;
      border-bottom: 1px solid #e5e7eb;
      text-align: left;
    }
    th {
      background: #f7f7f8;
      color: #6b7280;
      font-size: 11px;
      text-transform: uppercase;
    }
    .sign {
      display: grid;
      grid-template-columns: 1fr 1fr;
      gap: 24px;
      margin-top: 32px;
      padding-top: 18px;
      border-top: 1px solid #e5e7eb;
    }
    .line {
      height: 28px;
      border-bottom: 1px dashed #9ca3af;
      margin-bottom: 6px;
    }
    .print-bar {
      max-width: 820px;
      margin: 0 auto 16px;
      display: flex;
      justify-content: flex-end;
      gap: 10px;
    }
    .btn {
      padding: 10px 18px;
      border: none;
      border-radius: 999px;
      background: #111318;
      color: #fff;
      font-weight: 700;
      cursor: pointer;
    }
    .footer {
      margin-top: 24px;
      font-size: 11.5px;
      color: #6b7280;
    }
    @media print {
      body { padding: 0; background: #fff; }
      .sheet { box-shadow: none; padding: 20px; border-radius: 0; }
      .print-bar { display: none; }
    }
  </style>
</head>
<body>
  <div class="print-bar">
    <button class="btn" onclick="window.print()">Print / Save as PDF</button>
  </div>
  <div class="sheet">
    <div class="top">
      <div>
        <div class="brand">X FACTOR · Control Tower</div>
        <h1 class="title">${escapeHtml(title)}</h1>
        <div class="meta">Thread: ${escapeHtml(threadId)} · Event: ${escapeHtml(eventId)} · Generated: ${escapeHtml(generatedAt)}</div>
      </div>
      <span class="pill">${escapeHtml(status)}</span>
    </div>

    <div class="kpis">
      <div class="kpi">
        <span>Estimated Cost</span>
        <strong>${escapeHtml(fmtUsd(totalCostUsd))}</strong>
      </div>
      <div class="kpi">
        <span>Risk Score</span>
        <strong>${riskScore != null ? escapeHtml(riskScore) : '—'}</strong>
      </div>
      <div class="kpi">
        <span>Approval Level</span>
        <strong>${escapeHtml(approvalLevel || '—')}</strong>
      </div>
      <div class="kpi">
        <span>Proposal Ver.</span>
        <strong>${proposalVersion != null ? `v${escapeHtml(proposalVersion)}` : '—'}</strong>
      </div>
    </div>

    <h2>Executive Summary</h2>
    <p>${escapeHtml(summary || 'No summary text recorded for this workflow run.')}</p>

    <h2>Proposed / Executed Actions</h2>
    <ul>${actionsHtml}</ul>

    <h2>Compliance &amp; Audit Findings</h2>
    <table>
      <thead>
        <tr><th>Rule / Check</th><th>Status</th><th>Detail</th></tr>
      </thead>
      <tbody>${findingsHtml}</tbody>
    </table>

    ${notes ? `<h2>Reviewer Notes</h2><p>${escapeHtml(notes)}</p>` : ''}

    <div class="sign">
      <div><div class="line"></div><div class="meta">Authorized Approver Signature &amp; Role</div></div>
      <div><div class="line"></div><div class="meta">Approval Timestamp (UTC)</div></div>
    </div>

    <div class="footer">
      Generated by X FACTOR (SAP Resilient Supply Chains Hackathon). Simulated data integrations are clearly labelled inside the platform.
    </div>
  </div>
</body>
</html>`

  win.document.open()
  win.document.write(html)
  win.document.close()
}
