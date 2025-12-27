const stages = [
  "ACID",
  "HEAT 1",
  "HEAT 2",
  "ROUGH",
  "PREFORM",
  "CUTTING",
  "CALIBRATE",
];

const memos = [
  {
    id: "memo-1",
    memoNo: "R2235",
    process: "ACID",
    lotCode: "AJMZ 2",
    description: "Initial acid treatment",
    fromParty: "RUBY Center",
    toParty: "Acid Room",
    dateOut: "2025-07-01",
    dateIn: "2025-07-02",
    remark: "Priority",
    statusLocked: false,
  },
  {
    id: "memo-2",
    memoNo: "R2238",
    process: "HEAT 1",
    lotCode: "AJMZ 2",
    description: "Heat cycle",
    fromParty: "Acid Room",
    toParty: "Heat Room",
    dateOut: "2025-07-03",
    dateIn: "2025-07-05",
    remark: "",
    statusLocked: true,
  },
  {
    id: "memo-3",
    memoNo: "R2241",
    process: "ROUGH TO CUTTING",
    lotCode: "AJMZ 3",
    description: "Move to cutting",
    fromParty: "Rough Area",
    toParty: "Cutting",
    dateOut: "2025-07-04",
    dateIn: "2025-07-06",
    remark: "",
    statusLocked: false,
  },
  {
    id: "memo-4",
    memoNo: "R2248",
    process: "PREFORM TO CALIBRATE",
    lotCode: "AJMZ 4",
    description: "Calibrate",
    fromParty: "Preform",
    toParty: "Calibration",
    dateOut: "2025-07-05",
    dateIn: "2025-07-08",
    remark: "",
    statusLocked: false,
  },
];

const memoItems = [
  {
    memoId: "memo-1",
    itemNo: 1,
    outWeight1: 0,
    outWeight2: 120.5,
    inWeight1: 115.2,
    inWeight2: 0,
    rejCts: 2.4,
    wastageIn: 0.5,
  },
  {
    memoId: "memo-1",
    itemNo: 2,
    outWeight1: 0,
    outWeight2: 98.2,
    inWeight1: 94.6,
    inWeight2: 0,
    rejCts: 1.8,
    wastageIn: 0.3,
  },
  {
    memoId: "memo-2",
    itemNo: 1,
    outWeight1: 0,
    outWeight2: 209.0,
    inWeight1: 201.5,
    inWeight2: 0,
    rejCts: 2.1,
    wastageIn: 0.7,
  },
  {
    memoId: "memo-3",
    itemNo: 1,
    outWeight1: 0,
    outWeight2: 180.4,
    inWeight1: 172.2,
    inWeight2: 0,
    rejCts: 3.1,
    wastageIn: 0.6,
  },
  {
    memoId: "memo-4",
    itemNo: 1,
    outWeight1: 0,
    outWeight2: 95.6,
    inWeight1: 92.4,
    inWeight2: 0,
    rejCts: 1.2,
    wastageIn: 0.2,
  },
];

const cashbookEntries = [
  {
    id: "cash-1",
    date: "2025-07-05",
    memoNo: "R2235",
    lotCode: "AJMZ 2",
    process: "ACID",
    name: "Acid Vendor",
    description: "Acid processing fee",
    debit: 500,
    credit: 0,
    balance: 1500,
    remark: "Posted",
    postedLocked: true,
  },
  {
    id: "cash-2",
    date: "2025-07-08",
    memoNo: "R2241",
    lotCode: "AJMZ 3",
    process: "ROUGH TO CUTTING",
    name: "Cutting Team",
    description: "Cutting advance",
    debit: 0,
    credit: 400,
    balance: 1100,
    remark: "Posted",
    postedLocked: true,
  },
];

const invoice = {
  id: "inv-1001",
  date: "2025-07-10",
  party: "Gemstone Trading Co.",
  totalAmount: 18500,
  invoiceNo: "INV-1001",
  sellId: "SELL-22",
  averagePrice: 95.2,
  transactionType: "SELL",
  totalCts: 194.3,
  items: [
    {
      lotNo: "AJMZ 2",
      description: "Ruby rough",
      shape: "Oval",
      size: "6-8",
      grade: "A",
      pcs: 12,
      cts: 88.5,
      price: 95,
      amount: 8407.5,
      remarks: "",
    },
    {
      lotNo: "AJMZ 3",
      description: "Ruby preform",
      shape: "Round",
      size: "4-6",
      grade: "B",
      pcs: 18,
      cts: 105.8,
      price: 95.4,
      amount: 10092.5,
      remarks: "Priority dispatch",
    },
  ],
};

const auditLog = [];

const state = {
  selectedLot: "AJMZ 2",
  stageFilter: "ALL",
  searchLot: "",
};

const viewContainer = document.getElementById("view-container");

function logAudit(action, entityType, entityId, details) {
  auditLog.push({
    id: `audit-${auditLog.length + 1}`,
    at: new Date().toISOString(),
    action,
    entityType,
    entityId,
    details,
  });
}

function parseProcess(process) {
  const parts = process.split(" TO ");
  if (parts.length === 2) {
    return { type: "transition", from: parts[0], to: parts[1] };
  }
  return { type: "stage", from: process, to: null };
}

function getMemoItems(memoId) {
  return memoItems.filter((item) => item.memoId === memoId);
}

function calculateTotals(items) {
  const totalOut = items.reduce(
    (sum, item) => sum + (item.outWeight2 || item.outWeight1 || 0),
    0
  );
  const totalIn = items.reduce(
    (sum, item) => sum + (item.inWeight1 || item.inWeight2 || 0),
    0
  );
  const totalReject = items.reduce((sum, item) => sum + (item.rejCts || 0), 0);
  const totalWastage = items.reduce(
    (sum, item) => sum + (item.wastageIn || 0),
    0
  );
  const remaining = totalOut - totalIn - totalReject;
  const yieldPercent = totalOut > 0 ? (totalIn / totalOut) * 100 : null;
  return { totalOut, totalIn, totalReject, totalWastage, remaining, yieldPercent };
}

function getMemoTotals(memo) {
  return calculateTotals(getMemoItems(memo.id));
}

function getLots() {
  const lotCodes = new Set(memos.map((memo) => memo.lotCode));
  return Array.from(lotCodes);
}

function getLotMemos(lotCode) {
  return memos
    .filter((memo) => memo.lotCode === lotCode)
    .sort((a, b) => new Date(a.dateOut) - new Date(b.dateOut));
}

function getCurrentStage(lotCode) {
  const lotMemos = getLotMemos(lotCode);
  if (!lotMemos.length) return "Unknown";
  const lastMemo = lotMemos[lotMemos.length - 1];
  const parsed = parseProcess(lastMemo.process);
  return parsed.type === "transition" ? parsed.to : parsed.from;
}

function renderInvoiceSheet() {
  return `
    <div class="invoice-sheet">
      <div class="invoice-card">
        <div class="invoice-title">INVOICE</div>
        <div class="invoice-header">
          <div class="invoice-meta">
            <div><span>DATE</span><strong>${invoice.date}</strong></div>
            <div><span>PARTY</span><strong>${invoice.party}</strong></div>
            <div><span>TOTAL AMOUNT</span><strong>${invoice.totalAmount.toLocaleString()}</strong></div>
          </div>
          <div class="invoice-meta">
            <div><span>INVOICE NO</span><strong>${invoice.invoiceNo}</strong></div>
            <div><span>SELL ID</span><strong>${invoice.sellId}</strong></div>
            <div><span>AVERAGE PRICE</span><strong>${invoice.averagePrice}</strong></div>
          </div>
          <div class="invoice-meta">
            <div><span>TRANSACTION TYPE</span><strong>${invoice.transactionType}</strong></div>
            <div><span>TOTAL CTS</span><strong>${invoice.totalCts}</strong></div>
            <div><span>CURRENCY</span><strong>USD</strong></div>
          </div>
        </div>
        <table class="invoice-grid">
          <thead>
            <tr>
              <th>SR NO</th>
              <th>LOT NO</th>
              <th>DESCRIPTION</th>
              <th>SHAPE</th>
              <th>SIZE</th>
              <th>GRADE</th>
              <th>PCS</th>
              <th>CTS</th>
              <th>PRICE</th>
              <th>AMOUNT</th>
              <th>REMARKS</th>
            </tr>
          </thead>
          <tbody>
            ${invoice.items
              .map(
                (item, index) => `
              <tr>
                <td>${index + 1}</td>
                <td>${item.lotNo}</td>
                <td>${item.description}</td>
                <td>${item.shape}</td>
                <td>${item.size}</td>
                <td>${item.grade}</td>
                <td>${item.pcs}</td>
                <td>${item.cts}</td>
                <td>${item.price}</td>
                <td>${item.amount.toLocaleString()}</td>
                <td>${item.remarks}</td>
              </tr>
            `
              )
              .join("")}
          </tbody>
        </table>
        <div class="invoice-footer">
          <div><strong>REMARKS:</strong> Payment within 7 days.</div>
          <div><strong>AUTHORIZED SIGN</strong> __________________</div>
        </div>
      </div>
    </div>
  `;
}

function renderInventory() {
  viewContainer.innerHTML = `
    <h2>Inventory / Sell Records</h2>
    <p class="subtitle">Track lots, sales, and memo-linked inventory movements.</p>
    <div class="card">
      <table class="table">
        <thead>
          <tr>
            <th>Lot</th>
            <th>Current Stage</th>
            <th>Last Memo</th>
            <th>Status</th>
          </tr>
        </thead>
        <tbody>
          ${getLots()
            .map((lot) => {
              const lotMemos = getLotMemos(lot);
              const lastMemo = lotMemos[lotMemos.length - 1];
              return `
                <tr>
                  <td>${lot}</td>
                  <td>${getCurrentStage(lot)}</td>
                  <td>${lastMemo?.memoNo ?? "-"}</td>
                  <td>${lastMemo?.statusLocked ? "Closed" : "Open"}</td>
                </tr>
              `;
            })
            .join("")}
        </tbody>
      </table>
    </div>
  `;
}

function renderInvoice() {
  viewContainer.innerHTML = `
    <h2>Invoice</h2>
    <p class="subtitle">Form-style invoice layout with print-ready formatting.</p>
    <div class="invoice-actions no-print">
      <button class="button secondary">Save Draft</button>
      <button class="button primary" id="print-invoice">Print / Export PDF</button>
    </div>
    ${renderInvoiceSheet()}
  `;

  document.getElementById("print-invoice").addEventListener("click", () => {
    const printWindow = window.open("#/invoice/print", "_blank");
    if (printWindow) {
      printWindow.focus();
    }
  });
}

function renderMemos() {
  viewContainer.innerHTML = `
    <h2>Memos</h2>
    <p class="subtitle">Create memo-in and memo-out records with immutable closures.</p>
    <div class="card">
      <table class="table">
        <thead>
          <tr>
            <th>Memo</th>
            <th>Process</th>
            <th>Lot</th>
            <th>Date Out</th>
            <th>Date In</th>
            <th>Status</th>
            <th>Totals</th>
          </tr>
        </thead>
        <tbody>
          ${memos
            .map((memo) => {
              const totals = getMemoTotals(memo);
              return `
              <tr>
                <td>${memo.memoNo}</td>
                <td>${memo.process}</td>
                <td>${memo.lotCode}</td>
                <td>${memo.dateOut}</td>
                <td>${memo.dateIn}</td>
                <td>${memo.statusLocked ? "Locked" : "Open"}</td>
                <td>OUT ${totals.totalOut.toFixed(1)} / IN ${totals.totalIn.toFixed(
                1
              )}</td>
              </tr>
            `;
            })
            .join("")}
        </tbody>
      </table>
    </div>
  `;
}

function renderProduction() {
  const lots = getLots();
  const filteredLots = lots.filter((lot) => {
    if (state.searchLot && !lot.toLowerCase().includes(state.searchLot.toLowerCase())) {
      return false;
    }
    if (state.stageFilter !== "ALL") {
      return getCurrentStage(lot) === state.stageFilter;
    }
    return true;
  });

  const selectedLot = state.selectedLot && lots.includes(state.selectedLot)
    ? state.selectedLot
    : lots[0];
  state.selectedLot = selectedLot;
  const lotMemos = getLotMemos(selectedLot);
  const combinedTotals = calculateTotals(
    lotMemos.flatMap((memo) => getMemoItems(memo.id))
  );

  viewContainer.innerHTML = `
    <h2>Production</h2>
    <p class="subtitle">Track gemstone lots across stages and transitions.</p>
    <div class="grid grid-2">
      <div class="card">
        <h3>Lot Finder</h3>
        <div class="field-group">
          <div class="field">
            <label>Search Lot</label>
            <input type="text" id="lot-search" placeholder="Search by lot code" value="${state.searchLot}" />
          </div>
          <div class="field">
            <label>Stage Filter</label>
            <select id="stage-filter">
              <option value="ALL">All Stages</option>
              ${stages.map((stage) => `<option value="${stage}">${stage}</option>`).join("")}
            </select>
          </div>
        </div>
        <div class="card" style="margin-top:16px; padding:16px;">
          <strong>Lots</strong>
          <ul>
            ${filteredLots
              .map(
                (lot) => `
                <li>
                  <button class="button ghost" data-lot="${lot}">${lot}</button>
                </li>
              `
              )
              .join("")}
          </ul>
        </div>
      </div>
      <div class="card">
        <h3>Lot Detail</h3>
        <div class="badge stage">Current Stage: ${getCurrentStage(selectedLot)}</div>
        <p>Last updated: ${lotMemos[lotMemos.length - 1]?.dateIn ?? "-"}</p>
        <div class="grid grid-3">
          <div><strong>OUT</strong><div>${combinedTotals.totalOut.toFixed(1)}</div></div>
          <div><strong>IN</strong><div>${combinedTotals.totalIn.toFixed(1)}</div></div>
          <div><strong>Reject</strong><div>${combinedTotals.totalReject.toFixed(1)}</div></div>
          <div><strong>Wastage</strong><div>${combinedTotals.totalWastage.toFixed(1)}</div></div>
          <div><strong>Remaining</strong><div>${combinedTotals.remaining.toFixed(1)}</div></div>
          <div><strong>Yield%</strong><div>${combinedTotals.yieldPercent?.toFixed(1) ?? "-"}</div></div>
        </div>
        <div class="actions" style="margin-top:16px;">
          <button class="button primary">Create Memo</button>
          <button class="button secondary">Move Stage</button>
          <button class="button danger">Lock Memo</button>
        </div>
      </div>
    </div>
    <div class="grid grid-2" style="margin-top:24px;">
      <div class="card">
        <h3>Timeline</h3>
        <div class="timeline">
          ${lotMemos
            .map((memo) => {
              const parsed = parseProcess(memo.process);
              const totals = getMemoTotals(memo);
              return `
                <div class="timeline-item">
                  <div class="timeline-marker"></div>
                  <div>
                    <strong>${memo.process}</strong>
                    <div>${memo.fromParty} → ${memo.toParty}</div>
                    <div>Date Out: ${memo.dateOut} / Date In: ${memo.dateIn}</div>
                    <div>OUT ${totals.totalOut.toFixed(1)} | IN ${totals.totalIn.toFixed(
                1
              )} | REJ ${totals.totalReject.toFixed(1)} | REM ${totals.remaining.toFixed(
                1
              )}</div>
                    ${
                      parsed.type === "transition"
                        ? `<div>Stage Move: ${parsed.from} → ${parsed.to}</div>`
                        : ""
                    }
                  </div>
                </div>
              `;
            })
            .join("")}
        </div>
      </div>
      <div class="card">
        <h3>Stage Summary</h3>
        <div class="stage-board">
          ${stages
            .map((stage) => {
              const stageLots = lots.filter((lot) => getCurrentStage(lot) === stage);
              return `
                <div class="stage-card" data-stage="${stage}">
                  <strong>${stage}</strong>
                  <div>${stageLots.length} lots</div>
                </div>
              `;
            })
            .join("")}
        </div>
      </div>
    </div>
  `;

  document.getElementById("lot-search").addEventListener("input", (event) => {
    state.searchLot = event.target.value;
    renderProduction();
  });

  document.getElementById("stage-filter").value = state.stageFilter;
  document.getElementById("stage-filter").addEventListener("change", (event) => {
    state.stageFilter = event.target.value;
    renderProduction();
  });

  document.querySelectorAll("[data-lot]").forEach((button) => {
    button.addEventListener("click", () => {
      state.selectedLot = button.dataset.lot;
      renderProduction();
    });
  });

  document.querySelectorAll("[data-stage]").forEach((card) => {
    card.addEventListener("click", () => {
      state.stageFilter = card.dataset.stage;
      renderProduction();
    });
  });
}

function renderCashbook() {
  viewContainer.innerHTML = `
    <h2>Cashbook</h2>
    <p class="subtitle">Ledger with running balance and immutable posted entries.</p>
    <div class="card">
      <table class="table">
        <thead>
          <tr>
            <th>Date</th>
            <th>Memo</th>
            <th>Lot</th>
            <th>Process</th>
            <th>Name</th>
            <th>Description</th>
            <th>Debit</th>
            <th>Credit</th>
            <th>Balance</th>
            <th>Remark</th>
          </tr>
        </thead>
        <tbody>
          ${cashbookEntries
            .map(
              (entry) => `
            <tr>
              <td>${entry.date}</td>
              <td>${entry.memoNo}</td>
              <td>${entry.lotCode}</td>
              <td>${entry.process}</td>
              <td>${entry.name}</td>
              <td>${entry.description}</td>
              <td>${entry.debit}</td>
              <td>${entry.credit}</td>
              <td>${entry.balance}</td>
              <td>${entry.postedLocked ? "Posted" : "Draft"}</td>
            </tr>
          `
            )
            .join("")}
        </tbody>
      </table>
    </div>
  `;
}

function renderReports() {
  const reportRows = memos.map((memo) => {
    const totals = getMemoTotals(memo);
    return {
      memo: memo.memoNo,
      lot: memo.lotCode,
      process: memo.process,
      out: totals.totalOut,
      inWeight: totals.totalIn,
      reject: totals.totalReject,
      remaining: totals.remaining,
      yieldPercent: totals.yieldPercent,
    };
  });

  viewContainer.innerHTML = `
    <h2>Reports</h2>
    <p class="subtitle">Memo, process, wastage, and cashbook summaries.</p>
    <div class="grid grid-2">
      <div class="card">
        <h3>Memo Report</h3>
        <table class="table">
          <thead>
            <tr>
              <th>Memo</th>
              <th>Lot</th>
              <th>Process</th>
              <th>OUT</th>
              <th>IN</th>
              <th>Reject</th>
              <th>Remaining</th>
              <th>Yield%</th>
            </tr>
          </thead>
          <tbody>
            ${reportRows
              .map(
                (row) => `
              <tr>
                <td>${row.memo}</td>
                <td>${row.lot}</td>
                <td>${row.process}</td>
                <td>${row.out.toFixed(1)}</td>
                <td>${row.inWeight.toFixed(1)}</td>
                <td>${row.reject.toFixed(1)}</td>
                <td>${row.remaining.toFixed(1)}</td>
                <td>${row.yieldPercent?.toFixed(1) ?? "-"}</td>
              </tr>
            `
              )
              .join("")}
          </tbody>
        </table>
      </div>
      <div class="card">
        <h3>Wastage Summary</h3>
        <table class="table">
          <thead>
            <tr>
              <th>Memo</th>
              <th>Reject CTS</th>
              <th>Wastage In</th>
            </tr>
          </thead>
          <tbody>
            ${memos
              .map((memo) => {
                const totals = getMemoTotals(memo);
                return `
                <tr>
                  <td>${memo.memoNo}</td>
                  <td>${totals.totalReject.toFixed(1)}</td>
                  <td>${totals.totalWastage.toFixed(1)}</td>
                </tr>
              `;
              })
              .join("")}
          </tbody>
        </table>
      </div>
    </div>
  `;
}

function renderInvoicePrint() {
  viewContainer.innerHTML = `
    <div class="print-only">
      ${renderInvoiceSheet()}
    </div>
    <div class="no-print">
      <div class="card">
        <h2>Print Preview</h2>
        <p class="subtitle">Preparing invoice for print/export.</p>
        ${renderInvoiceSheet()}
      </div>
    </div>
  `;

  if (!window.__printTriggered) {
    window.__printTriggered = true;
    setTimeout(() => window.print(), 500);
  }
}

function renderRoute() {
  const hash = window.location.hash || "#/inventory";
  const route = hash.replace("#/", "");
  document.querySelectorAll(".tab").forEach((tab) => {
    tab.classList.toggle("active", tab.dataset.route === route);
  });

  if (route === "inventory") {
    renderInventory();
  } else if (route === "invoice") {
    renderInvoice();
  } else if (route === "invoice/print") {
    renderInvoicePrint();
  } else if (route === "memos") {
    renderMemos();
  } else if (route === "production") {
    renderProduction();
  } else if (route === "cashbook") {
    renderCashbook();
  } else if (route === "reports") {
    renderReports();
  } else {
    renderInventory();
  }
}

function setupTabs() {
  document.querySelectorAll(".tab").forEach((tab) => {
    tab.addEventListener("click", () => {
      window.location.hash = `#/${tab.dataset.route}`;
    });
  });
}

setupTabs();
renderRoute();
window.addEventListener("hashchange", () => {
  window.__printTriggered = false;
  renderRoute();
});
