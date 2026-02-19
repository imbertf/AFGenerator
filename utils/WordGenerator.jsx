import {
  Document, Packer, Paragraph, TextRun, Table, TableRow, TableCell,
  Header, Footer, AlignmentType, HeadingLevel, BorderStyle,
  WidthType, ShadingType, VerticalAlign, PageNumber, PageBreak,
  TabStopType,
} from "docx";
import { saveAs } from "file-saver";

const C = {
  primary: "1F4E79",
  secondary: "2E75B6",
  accent: "D5E8F0",
  text: "2C2C2C",
  muted: "6B7280",
  white: "FFFFFF",
  tableHeader: "1F4E79",
  tableRow: "EBF3FB",
  border: "BFCFE7",
};

const PAGE_W = 11906;
const PAGE_H = 16838;
const MARGIN = 1134;
const CONTENT_W = PAGE_W - MARGIN * 2;

export function inject(text, vars) {
  return text.replace(/\{\{(\w+)\}\}/g, (_, k) => vars[k] ?? `{{${k}}}`);
}

export function buildHeader(vars) {
  return new Header({
    children: [
      new Paragraph({
        border: { bottom: { style: BorderStyle.SINGLE, size: 6, color: C.secondary, space: 4 } },
        tabStops: [{ type: TabStopType.RIGHT, position: CONTENT_W }],
        children: [
          new TextRun({ text: `Analyse Fonctionnelle WMS — ${vars.client_name || "Client"}`, font: "Arial", size: 18, color: C.muted }),
          new TextRun({ text: `\t${vars.project_name || ""}`, font: "Arial", size: 18, color: C.muted, italics: true }),
        ],
      }),
    ],
  });
}

export function buildFooter(vars) {
  return new Footer({
    children: [
      new Paragraph({
        border: { top: { style: BorderStyle.SINGLE, size: 4, color: C.border, space: 4 } },
        tabStops: [
          { type: TabStopType.CENTER, position: CONTENT_W / 2 },
          { type: TabStopType.RIGHT, position: CONTENT_W },
        ],
        children: [
          new TextRun({ text: `Version ${vars.version || "1.0"} — Confidentiel`, font: "Arial", size: 16, color: C.muted }),
          new TextRun({ children: ["\tPage ", PageNumber.CURRENT, " / ", PageNumber.TOTAL_PAGES], font: "Arial", size: 16, color: C.muted }),
          new TextRun({ text: `\t${vars.date}`, font: "Arial", size: 16, color: C.muted }),
        ],
      }),
    ],
  });
}

export function buildCoverPage(vars) {
  const colW1 = Math.floor(CONTENT_W * 0.35);
  const colW2 = CONTENT_W - colW1;
  const b = { style: BorderStyle.SINGLE, size: 1, color: C.border };
  const borders = { top: b, bottom: b, left: b, right: b };

  const infoRows = [
    ["Client", vars.client_name || "—"],
    ["Projet", vars.project_name || "—"],
    ["Version", vars.version || "1.0"],
    ["Date", vars.date || "—"],
    ["Rédigé par", vars.author || "—"],
  ];

  return [
    new Paragraph({ spacing: { before: 2880 }, children: [] }),
    new Paragraph({
      alignment: AlignmentType.CENTER,
      spacing: { before: 0, after: 200 },
      children: [new TextRun({ text: "Analyse Fonctionnelle", font: "Arial", size: 56, bold: true, color: C.primary })],
    }),
    new Paragraph({
      alignment: AlignmentType.CENTER,
      spacing: { before: 0, after: 800 },
      children: [new TextRun({ text: `Configuration WMS — ${vars.project_name || "Projet"}`, font: "Arial", size: 30, color: C.secondary, italics: true })],
    }),
    new Table({
      width: { size: CONTENT_W, type: WidthType.DXA },
      columnWidths: [colW1, colW2],
      rows: infoRows.map(([label, value]) =>
        new TableRow({
          children: [
            new TableCell({
              borders, width: { size: colW1, type: WidthType.DXA },
              shading: { fill: C.accent, type: ShadingType.CLEAR },
              margins: { top: 100, bottom: 100, left: 160, right: 160 },
              children: [new Paragraph({ children: [new TextRun({ text: label, font: "Arial", size: 22, bold: true, color: C.primary })] })],
            }),
            new TableCell({
              borders, width: { size: colW2, type: WidthType.DXA },
              margins: { top: 100, bottom: 100, left: 160, right: 160 },
              children: [new Paragraph({ children: [new TextRun({ text: value, font: "Arial", size: 22, color: C.text })] })],
            }),
          ],
        })
      ),
    }),
    new Paragraph({ children: [new PageBreak()] }),
  ];
}

export function buildSection(section, vars) {
  const elements = [];
  const headingLevel = [HeadingLevel.HEADING_1, HeadingLevel.HEADING_2, HeadingLevel.HEADING_3][Math.min((section.level || 1) - 1, 2)];

  elements.push(new Paragraph({ heading: headingLevel, children: [new TextRun(inject(section.title, vars))] }));

  const text = inject(section.editedContent ?? section.content ?? "", vars);
  text.split("\n").filter(Boolean).forEach((line) => {
    elements.push(new Paragraph({ spacing: { before: 60, after: 60, line: 276 }, children: [new TextRun({ text: line, font: "Arial", size: 22, color: C.text })] }));
  });

  if (section.table) {
    const { headers, rows } = section.table;
    const count = headers.length;
    const colW = Math.floor(CONTENT_W / count);
    const colWidths = Array(count).fill(colW);
    colWidths[count - 1] = CONTENT_W - colW * (count - 1);
    const b = { style: BorderStyle.SINGLE, size: 1, color: C.border };
    const borders = { top: b, bottom: b, left: b, right: b };

    elements.push(new Paragraph({ spacing: { before: 160 }, children: [] }));
    elements.push(
      new Table({
        width: { size: CONTENT_W, type: WidthType.DXA },
        columnWidths: colWidths,
        rows: [
          new TableRow({
            tableHeader: true,
            children: headers.map((h, i) =>
              new TableCell({
                borders, width: { size: colWidths[i], type: WidthType.DXA },
                shading: { fill: C.tableHeader, type: ShadingType.CLEAR },
                margins: { top: 100, bottom: 100, left: 160, right: 160 },
                children: [new Paragraph({ children: [new TextRun({ text: inject(h, vars), font: "Arial", size: 20, bold: true, color: C.white })] })],
              })
            ),
          }),
          ...rows.map((row, ri) =>
            new TableRow({
              children: row.map((cell, i) =>
                new TableCell({
                  borders, width: { size: colWidths[i], type: WidthType.DXA },
                  shading: { fill: ri % 2 === 0 ? C.tableRow : C.white, type: ShadingType.CLEAR },
                  margins: { top: 80, bottom: 80, left: 160, right: 160 },
                  children: [new Paragraph({ children: [new TextRun({ text: inject(String(cell), vars), font: "Arial", size: 20, color: C.text })] })],
                })
              ),
            })
          ),
        ],
      })
    );
  }
  elements.push(new Paragraph({ spacing: { after: 240 }, children: [] }));
  return elements;
}

export async function generateWord(vars, sections) {
  const coverChildren = buildCoverPage(vars);
  const bodyChildren = sections.flatMap((s) => buildSection(s, vars));

  const doc = new Document({
    styles: {
      default: { document: { run: { font: "Arial", size: 22, color: C.text } } },
      paragraphStyles: [
        {
          id: "Heading1", name: "Heading 1", basedOn: "Normal", next: "Normal", quickFormat: true,
          run: { font: "Arial", size: 32, bold: true, color: C.primary },
          paragraph: {
            spacing: { before: 360, after: 120 }, outlineLevel: 0,
            border: { bottom: { style: BorderStyle.SINGLE, size: 6, color: C.secondary, space: 4 } }
          }
        },
        {
          id: "Heading2", name: "Heading 2", basedOn: "Normal", next: "Normal", quickFormat: true,
          run: { font: "Arial", size: 26, bold: true, color: C.secondary },
          paragraph: { spacing: { before: 240, after: 80 }, outlineLevel: 1 }
        },
      ],
    },
    sections: [
      {
        properties: {
          page: { size: { width: PAGE_W, height: PAGE_H }, margin: { top: MARGIN, bottom: MARGIN, left: MARGIN, right: MARGIN, header: 720, footer: 720 } },
        },
        children: coverChildren,
      },
      {
        properties: {
          page: { size: { width: PAGE_W, height: PAGE_H }, margin: { top: 1440, bottom: MARGIN, left: MARGIN, right: MARGIN, header: 720, footer: 720 } },
        },
        headers: { default: buildHeader(vars) },
        footers: { default: buildFooter(vars) },
        children: bodyChildren,
      },
    ],
  });

  const blob = await Packer.toBlob(doc);
  const filename = `Analyse_Fonctionnelle_${(vars.client_name || "export")}_V${(vars.version || "1.0")}.docx`;
  saveAs(blob, filename);
}