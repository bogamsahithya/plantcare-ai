import { jsPDF } from 'jspdf';
import type { DetectionRecord } from '../types/plant';
import { formatReportDate } from './storage';

async function loadImageAsDataUrl(url: string): Promise<{ dataUrl: string; width: number; height: number } | null> {
  return new Promise((resolve) => {
    const img = new Image();
    img.crossOrigin = 'anonymous';
    img.onload = () => {
      try {
        const maxWidth = 800;
        const scale = Math.min(1, maxWidth / Math.max(img.naturalWidth || 1, 1));
        const w = Math.max(1, Math.round((img.naturalWidth || 400) * scale));
        const h = Math.max(1, Math.round((img.naturalHeight || 300) * scale));
        const canvas = document.createElement('canvas');
        canvas.width = w;
        canvas.height = h;
        const ctx = canvas.getContext('2d');
        if (!ctx) {
          resolve(null);
          return;
        }
        ctx.drawImage(img, 0, 0, w, h);
        resolve({ dataUrl: canvas.toDataURL('image/jpeg', 0.88), width: w, height: h });
      } catch {
        resolve(null);
      }
    };
    img.onerror = () => resolve(null);
    img.src = url;
  });
}

export async function downloadDetectionPdf(record: DetectionRecord): Promise<void> {
  const doc = new jsPDF({ orientation: 'portrait', unit: 'mm', format: 'a4' });
  const pageWidth = doc.internal.pageSize.getWidth();
  const pageHeight = doc.internal.pageSize.getHeight();
  const margin = 18;
  const contentWidth = pageWidth - margin * 2;
  let y = 20;

  const ensureSpace = (needed: number) => {
    if (y + needed > pageHeight - 18) {
      doc.addPage();
      y = 20;
    }
  };

  // Header band
  doc.setFillColor(27, 107, 69);
  doc.rect(0, 0, pageWidth, 26, 'F');
  doc.setTextColor(255, 255, 255);
  doc.setFont('helvetica', 'bold');
  doc.setFontSize(17);
  doc.text('PlantCare AI', margin, 12);
  doc.setFont('helvetica', 'normal');
  doc.setFontSize(9.5);
  doc.text('Plant Disease Detection Report', margin, 18.5);
  doc.text(formatReportDate(record.createdAt), pageWidth - margin, 18.5, { align: 'right' });

  y = 35;

  // Sample notice if demonstration
  if (record.isSample) {
    doc.setFillColor(255, 248, 230);
    doc.setDrawColor(235, 200, 120);
    doc.roundedRect(margin, y, contentWidth, 9, 1.5, 1.5, 'FD');
    doc.setTextColor(146, 64, 14);
    doc.setFont('helvetica', 'bold');
    doc.setFontSize(8.5);
    doc.text(
      'SAMPLE DEMONSTRATION: Preloaded reference example — not generated from a live image diagnosis.',
      margin + 3,
      y + 5.8
    );
    y += 14;
  }

  // Image + Primary summary side by side
  const loadedImage = await loadImageAsDataUrl(record.imageUrl);
  const imgBoxW = 62;
  const imgBoxH = 48;
  let summaryX = margin;
  let summaryW = contentWidth;

  if (loadedImage) {
    const ratio = loadedImage.width / loadedImage.height;
    let drawW = imgBoxW;
    let drawH = drawW / ratio;
    if (drawH > imgBoxH) {
      drawH = imgBoxH;
      drawW = drawH * ratio;
    }
    doc.setFillColor(244, 246, 244);
    doc.setDrawColor(226, 231, 225);
    doc.roundedRect(margin, y, imgBoxW, imgBoxH, 2, 2, 'FD');
    doc.addImage(
      loadedImage.dataUrl,
      'JPEG',
      margin + (imgBoxW - drawW) / 2,
      y + (imgBoxH - drawH) / 2,
      drawW,
      drawH
    );
    summaryX = margin + imgBoxW + 8;
    summaryW = contentWidth - imgBoxW - 8;
  }

  const { analysis } = record;
  const statusColor: [number, number, number] =
    analysis.health_status === 'Healthy'
      ? [22, 163, 74]
      : analysis.health_status === 'Diseased'
        ? [220, 38, 38]
        : [217, 119, 6];

  doc.setTextColor(statusColor[0], statusColor[1], statusColor[2]);
  doc.setFont('helvetica', 'bold');
  doc.setFontSize(10);
  doc.text(`Status: ${analysis.health_status}`, summaryX, y + 6);

  doc.setTextColor(24, 32, 27);
  doc.setFontSize(15);
  const titleLines = doc.splitTextToSize(analysis.disease_name, summaryW);
  doc.text(titleLines, summaryX, y + 14);
  let infoY = y + 14 + titleLines.length * 6;

  doc.setTextColor(85, 98, 89);
  doc.setFont('helvetica', 'normal');
  doc.setFontSize(10);
  const plantLines = doc.splitTextToSize(`Plant: ${analysis.plant_name}`, summaryW);
  doc.text(plantLines, summaryX, infoY + 2);
  infoY += plantLines.length * 5 + 3;

  doc.text(`Severity: ${analysis.severity}`, summaryX, infoY + 2);
  infoY += 6;

  const confidenceText =
    analysis.confidence !== null ? `${analysis.confidence}% (AI visual estimate)` : 'N/A (sample demo)';
  doc.text(`Confidence: ${confidenceText}`, summaryX, infoY + 2);

  if (record.fileName) {
    infoY += 6;
    doc.setFontSize(8.5);
    doc.text(`Source file: ${record.fileName}`, summaryX, infoY + 2);
  }

  y += Math.max(imgBoxH, infoY - y + 4) + 8;

  const addSection = (title: string, items: string[], fallbackText?: string) => {
    ensureSpace(16);
    doc.setDrawColor(226, 231, 225);
    doc.line(margin, y, pageWidth - margin, y);
    y += 6;
    doc.setTextColor(24, 32, 27);
    doc.setFont('helvetica', 'bold');
    doc.setFontSize(11);
    doc.text(title, margin, y);
    y += 6;

    doc.setTextColor(52, 64, 56);
    doc.setFont('helvetica', 'normal');
    doc.setFontSize(9.5);

    const list = items.length > 0 ? items : fallbackText ? [fallbackText] : [];
    for (const item of list) {
      const lines = doc.splitTextToSize(`- ${item}`, contentWidth - 2);
      ensureSpace(lines.length * 4.8 + 2);
      doc.text(lines, margin + 1, y);
      y += lines.length * 4.8 + 1.5;
    }
    y += 3;
  };

  addSection('Visible Symptoms', analysis.visible_symptoms, 'No specific symptoms noted.');
  addSection('Possible Causes', analysis.possible_causes, 'Not determined.');
  addSection('Recommended Treatment', analysis.treatment, 'No specific treatment listed.');
  addSection('Prevention Methods', analysis.prevention, 'Continue standard preventive care.');

  if (analysis.additional_notes) {
    ensureSpace(18);
    doc.setDrawColor(226, 231, 225);
    doc.line(margin, y, pageWidth - margin, y);
    y += 6;
    doc.setTextColor(24, 32, 27);
    doc.setFont('helvetica', 'bold');
    doc.setFontSize(11);
    doc.text('Additional Notes', margin, y);
    y += 6;
    doc.setTextColor(52, 64, 56);
    doc.setFont('helvetica', 'normal');
    doc.setFontSize(9.5);
    const noteLines = doc.splitTextToSize(analysis.additional_notes, contentWidth);
    doc.text(noteLines, margin, y);
    y += noteLines.length * 4.8 + 6;
  }

  // Disclaimer footer
  ensureSpace(16);
  doc.setFillColor(247, 248, 246);
  doc.roundedRect(margin, y, contentWidth, 12, 1.5, 1.5, 'F');
  doc.setTextColor(85, 98, 89);
  doc.setFontSize(8);
  const disclaimerLines = doc.splitTextToSize(
    'Disclaimer: This report is generated for educational and preliminary agricultural screening purposes only. It is not a laboratory-confirmed diagnosis. Consult a qualified agronomist or extension office before applying regulated crop treatments.',
    contentWidth - 6
  );
  doc.text(disclaimerLines, margin + 3, y + 4.8);

  const safeSlug = record.analysis.disease_name
    .toLowerCase()
    .replace(/[^a-z0-9]+/g, '-')
    .replace(/(^-|-$)/g, '')
    .slice(0, 40);
  doc.save(`plantcare-report-${safeSlug || 'analysis'}.pdf`);
}
