import type { jsPDF as JsPdfInstance } from "jspdf";

export interface DonorPdfRow {
  name: string;
  bloodGroup: string;
  district: string;
  upazila: string;
}

export interface DonorPdfMeta {
  bloodGroup: string;
  districtName: string;
  upazilaName: string;
}

const PAGE_WIDTH_PX = 794; // A4 width at 96 DPI
const PAGE_HEIGHT_PX = 1123; // A4 height at 96 DPI
const PAGE_PADDING_X = 48;
const PAGE_PADDING_Y = 44;

// Use single-quoted family names: these values are interpolated into
// double-quoted HTML style attributes, so double quotes would break parsing.
const FONT_BODY =
  "'Segoe UI', 'Nirmala UI', 'Noto Sans Bengali', Arial, sans-serif";
const FONT_DISPLAY = "Georgia, 'Times New Roman', serif";
const FONT_MONO = "'Consolas', 'Courier New', monospace";

const COLORS = {
  ink: "#2B1216",
  muted: "#6B5A5E",
  burgundy: "#6D071A",
  crimson: "#B91C35",
  ivory: "#FFF7F7",
  mist: "#F3DCE0",
  mistSoft: "#F8ECEE",
  white: "#FFFFFF",
};

function escapeHtml(value: string): string {
  return value
    .replace(/&/g, "&amp;")
    .replace(/</g, "&lt;")
    .replace(/>/g, "&gt;")
    .replace(/"/g, "&quot;")
    .replace(/'/g, "&#39;");
}

function formatGeneratedAt(date: Date): string {
  return date.toLocaleString("en-GB", {
    day: "2-digit",
    month: "short",
    year: "numeric",
    hour: "2-digit",
    minute: "2-digit",
  });
}

function criteriaLabel(meta: DonorPdfMeta) {
  return [
    { label: "Blood Group", value: meta.bloodGroup || "Any blood group" },
    { label: "District", value: meta.districtName || "All districts" },
    { label: "Upazila", value: meta.upazilaName || "All upazilas" },
  ];
}

function buildFirstHeader(donorCount: number, meta: DonorPdfMeta, generatedAt: string) {
  const pills = criteriaLabel(meta)
    .map(
      (item) => `
        <div style="display:inline-block;margin:0 8px 8px 0;padding:6px 12px;border:1px solid #F0C4CB;border-radius:999px;background:${COLORS.ivory};font-size:11px;color:${COLORS.burgundy};">
          <span style="font-family:${FONT_MONO};font-size:9px;letter-spacing:0.08em;text-transform:uppercase;color:${COLORS.muted};">${escapeHtml(item.label)}:</span>
          <span style="font-weight:700;margin-left:4px;">${escapeHtml(item.value)}</span>
        </div>`
    )
    .join("");

  return `
    <div style="display:flex;align-items:center;justify-content:space-between;border-bottom:2px solid ${COLORS.mist};padding-bottom:16px;">
      <div style="display:flex;align-items:center;gap:10px;">
        <svg width="38" height="38" viewBox="0 0 40 40" xmlns="http://www.w3.org/2000/svg">
          <rect width="40" height="40" rx="11" fill="${COLORS.crimson}"/>
          <path d="M20 8c0 0-8 8.6-8 14a8 8 0 0 0 16 0c0-5.4-8-14-8-14Z" fill="#FFFFFF"/>
        </svg>
        <div>
          <div style="font-family:${FONT_DISPLAY};font-size:22px;font-weight:700;letter-spacing:0.02em;color:${COLORS.burgundy};line-height:1;">REDORA</div>
          <div style="font-family:${FONT_MONO};font-size:8.5px;letter-spacing:0.16em;text-transform:uppercase;color:${COLORS.muted};margin-top:5px;">Every Drop. A New Hope.</div>
        </div>
      </div>
      <div style="text-align:right;">
        <div style="font-family:${FONT_MONO};font-size:9px;letter-spacing:0.14em;text-transform:uppercase;color:${COLORS.muted};">Generated</div>
        <div style="font-size:11.5px;font-weight:600;color:${COLORS.ink};margin-top:3px;">${escapeHtml(generatedAt)}</div>
      </div>
    </div>

    <div style="margin-top:22px;">
      <div style="font-family:${FONT_MONO};font-size:9px;font-weight:700;letter-spacing:0.18em;text-transform:uppercase;color:${COLORS.crimson};">Donor Discovery Report</div>
      <div style="font-family:${FONT_DISPLAY};font-size:28px;font-weight:700;color:${COLORS.ink};margin-top:6px;line-height:1.15;">Blood Donor Search Results</div>
      <div style="font-size:12px;color:${COLORS.muted};margin-top:6px;">
        ${donorCount} matching donor${donorCount === 1 ? "" : "s"} from the REDORA active donor directory.
      </div>
      <div style="margin-top:14px;">${pills}</div>
    </div>`;
}

function buildContinuationHeader(donorCount: number, generatedAt: string) {
  return `
    <div style="display:flex;align-items:center;justify-content:space-between;border-bottom:2px solid ${COLORS.mist};padding-bottom:12px;">
      <div style="display:flex;align-items:baseline;gap:10px;">
        <span style="font-family:${FONT_DISPLAY};font-size:17px;font-weight:700;color:${COLORS.burgundy};">REDORA</span>
        <span style="font-size:12px;font-weight:600;color:${COLORS.ink};">Blood Donor Search Results</span>
        <span style="font-size:11px;color:${COLORS.muted};">(continued)</span>
      </div>
      <div style="font-size:10px;color:${COLORS.muted};">${donorCount} donors &middot; ${escapeHtml(generatedAt)}</div>
    </div>`;
}

function buildFooter(pageNumber: number, totalPages: number) {
  return `
    <div style="margin-top:auto;padding-top:14px;border-top:1px solid ${COLORS.mist};">
      <div style="border:1px solid ${COLORS.mist};border-radius:10px;background:${COLORS.ivory};padding:10px 12px;font-size:10px;line-height:1.55;color:${COLORS.muted};">
        <span style="font-weight:700;color:${COLORS.burgundy};">Privacy note:</span>
        This report only includes publicly listed directory details (name, blood group, district and upazila). Private contact details such as email addresses and phone numbers are never exposed. Always confirm availability directly with the donor before making arrangements.
      </div>
      <div style="display:flex;justify-content:space-between;align-items:center;margin-top:10px;font-size:9.5px;color:${COLORS.muted};">
        <span>REDORA &mdash; Blood Donation Community Platform &middot; General information only, not medical advice.</span>
        <span style="font-family:${FONT_MONO};font-weight:700;color:${COLORS.burgundy};">Page ${pageNumber} of ${totalPages}</span>
      </div>
    </div>`;
}

function buildTable(donors: DonorPdfRow[], startIndex: number, rowHeight?: number) {
  const headCells = [
    { label: "#", width: "34px", align: "left" },
    { label: "Donor Name", width: "auto", align: "left" },
    { label: "Blood Group", width: "104px", align: "center" },
    { label: "District", width: "146px", align: "left" },
    { label: "Upazila", width: "146px", align: "left" },
  ];

  const header = headCells
    .map(
      (cell) =>
        `<th style="width:${cell.width};text-align:${cell.align};padding:9px 10px;font-family:${FONT_MONO};font-size:9px;font-weight:700;letter-spacing:0.08em;text-transform:uppercase;white-space:nowrap;color:${COLORS.white};background:${COLORS.burgundy};">${escapeHtml(cell.label)}</th>`
    )
    .join("");

  const body = donors
    .map((donor, index) => {
      const background = index % 2 === 0 ? COLORS.white : COLORS.ivory;
      const heightStyle = rowHeight ? `height:${rowHeight}px;` : "";
      return `
        <tr style="background:${background};${heightStyle}">
          <td style="padding:8px 10px;border-bottom:1px solid ${COLORS.mistSoft};font-family:${FONT_MONO};font-size:10px;color:${COLORS.muted};vertical-align:middle;">${startIndex + index + 1}</td>
          <td style="padding:8px 10px;border-bottom:1px solid ${COLORS.mistSoft};font-size:12.5px;font-weight:700;color:${COLORS.ink};vertical-align:middle;">${escapeHtml(donor.name)}</td>
          <td style="padding:8px 10px;border-bottom:1px solid ${COLORS.mistSoft};text-align:center;vertical-align:middle;">
            <span style="display:inline-block;min-width:38px;padding:3px 8px;border-radius:7px;background:${COLORS.mistSoft};font-family:${FONT_DISPLAY};font-size:12.5px;font-weight:700;color:${COLORS.crimson};">${escapeHtml(donor.bloodGroup)}</span>
          </td>
          <td style="padding:8px 10px;border-bottom:1px solid ${COLORS.mistSoft};font-size:12px;color:${COLORS.ink};vertical-align:middle;">${escapeHtml(donor.district)}</td>
          <td style="padding:8px 10px;border-bottom:1px solid ${COLORS.mistSoft};font-size:12px;color:${COLORS.muted};vertical-align:middle;">${escapeHtml(donor.upazila)}</td>
        </tr>`;
    })
    .join("");

  return `
    <table style="width:100%;border-collapse:collapse;table-layout:fixed;">
      <thead><tr>${header}</tr></thead>
      <tbody>${body}</tbody>
    </table>`;
}

function pageStyle(): string {
  return [
    `width:${PAGE_WIDTH_PX}px`,
    `height:${PAGE_HEIGHT_PX}px`,
    "box-sizing:border-box",
    `padding:${PAGE_PADDING_Y}px ${PAGE_PADDING_X}px`,
    `background:${COLORS.white}`,
    `color:${COLORS.ink}`,
    `font-family:${FONT_BODY}`,
    "display:flex",
    "flex-direction:column",
    "overflow:hidden",
    "-webkit-font-smoothing:antialiased",
  ].join(";");
}

function createMeasureHost(): HTMLDivElement {
  const host = document.createElement("div");
  host.setAttribute("aria-hidden", "true");
  host.style.cssText = `position:fixed;left:-10000px;top:0;width:${PAGE_WIDTH_PX}px;background:#ffffff;pointer-events:none;z-index:-1;`;
  document.body.appendChild(host);
  return host;
}

function measureHtml(
  host: HTMLElement,
  html: string,
  width: number
): HTMLElement {
  const wrapper = document.createElement("div");
  wrapper.style.cssText = `width:${width}px;box-sizing:border-box;`;
  wrapper.innerHTML = html;
  host.appendChild(wrapper);
  return wrapper;
}

interface PdfPage {
  headerHtml: string;
  donors: DonorPdfRow[];
  startIndex: number;
}

function paginateDonors(
  host: HTMLElement,
  donors: DonorPdfRow[],
  meta: DonorPdfMeta,
  generatedAt: string
): PdfPage[] {
  const contentWidth = PAGE_WIDTH_PX - PAGE_PADDING_X * 2;
  const usableHeight = PAGE_HEIGHT_PX - PAGE_PADDING_Y * 2;

  const firstHeaderHtml = buildFirstHeader(donors.length, meta, generatedAt);
  const continuationHeaderHtml = buildContinuationHeader(
    donors.length,
    generatedAt
  );

  const firstHeaderEl = measureHtml(host, firstHeaderHtml, contentWidth);
  const firstHeaderHeight = firstHeaderEl.getBoundingClientRect().height;
  firstHeaderEl.remove();

  const continuationEl = measureHtml(
    host,
    continuationHeaderHtml,
    contentWidth
  );
  const continuationHeaderHeight = continuationEl.getBoundingClientRect().height;
  continuationEl.remove();

  const footerEl = measureHtml(
    host,
    buildFooter(99, 99),
    contentWidth
  );
  const footerHeight = footerEl.getBoundingClientRect().height;
  footerEl.remove();

  const tableEl = measureHtml(
    host,
    buildTable(donors, 0),
    contentWidth
  );
  const tableHeadHeight =
    tableEl.querySelector("thead")?.getBoundingClientRect().height ?? 0;
  const rowHeights = Array.from(tableEl.querySelectorAll("tbody tr")).map(
    (row) => row.getBoundingClientRect().height
  );
  tableEl.remove();

  const GAP_HEADER = 18;
  const GAP_FOOTER = 16;
  const GAP_TABLE = 14;

  const firstAvailable =
    usableHeight -
    firstHeaderHeight -
    footerHeight -
    GAP_HEADER -
    GAP_FOOTER -
    GAP_TABLE -
    tableHeadHeight;
  const nextAvailable =
    usableHeight -
    continuationHeaderHeight -
    footerHeight -
    GAP_HEADER -
    GAP_FOOTER -
    GAP_TABLE -
    tableHeadHeight;

  const pages: PdfPage[] = [];
  let cursor = 0;

  while (cursor < donors.length) {
    const isFirst = pages.length === 0;
    const available = isFirst ? firstAvailable : nextAvailable;
    let used = 0;
    const startIndex = cursor;
    const chunk: DonorPdfRow[] = [];

    while (cursor < donors.length) {
      const rowHeight = rowHeights[cursor] ?? 36;
      // Always place at least one row per page so pagination can never stall.
      if (chunk.length > 0 && used + rowHeight > available) break;
      used += rowHeight;
      chunk.push(donors[cursor]);
      cursor += 1;
    }

    pages.push({
      headerHtml: isFirst ? firstHeaderHtml : continuationHeaderHtml,
      donors: chunk,
      startIndex,
    });
  }

  return pages;
}

/**
 * Builds a branded, print-ready PDF from search results and triggers a
 * browser download. The PDF is rendered from a private HTML template (not the
 * live page) so it stays clean, paginates row-by-row, and renders Bangla and
 * English donor names with the browser's own text shaping.
 */
export async function downloadDonorsPdf(
  donors: DonorPdfRow[],
  meta: DonorPdfMeta
): Promise<void> {
  const [{ jsPDF }, { default: html2canvas }] = await Promise.all([
    import("jspdf"),
    import("html2canvas"),
  ]);

  const generatedAt = formatGeneratedAt(new Date());
  const host = createMeasureHost();

  try {
    const pages = paginateDonors(host, donors, meta, generatedAt);
    const pageElements: HTMLElement[] = [];

    pages.forEach((page, index) => {
      const pageEl = document.createElement("div");
      pageEl.style.cssText = pageStyle();
      pageEl.innerHTML = `
        <div class="pdf-header">${page.headerHtml}</div>
        <div class="pdf-table" style="margin-top:14px;">${buildTable(page.donors, page.startIndex)}</div>
        <div class="pdf-footer">${buildFooter(index + 1, pages.length)}</div>`;
      host.appendChild(pageEl);
      pageElements.push(pageEl);
    });

    const doc: JsPdfInstance = new jsPDF({
      unit: "mm",
      format: "a4",
      orientation: "portrait",
    });
    const pageWidthMm = doc.internal.pageSize.getWidth();
    const pageHeightMm = doc.internal.pageSize.getHeight();

    for (let index = 0; index < pageElements.length; index += 1) {
      const canvas = await html2canvas(pageElements[index], {
        scale: 2,
        backgroundColor: COLORS.white,
        logging: false,
        useCORS: true,
        width: PAGE_WIDTH_PX,
        height: PAGE_HEIGHT_PX,
      });

      if (index > 0) doc.addPage();
      doc.addImage(
        canvas.toDataURL("image/jpeg", 0.92),
        "JPEG",
        0,
        0,
        pageWidthMm,
        pageHeightMm,
        undefined,
        "FAST"
      );
    }

    const today = new Date();
    const stamp = `${today.getFullYear()}-${String(today.getMonth() + 1).padStart(2, "0")}-${String(today.getDate()).padStart(2, "0")}`;
    doc.save(`redora-donor-results-${stamp}.pdf`);
  } finally {
    host.remove();
  }
}
