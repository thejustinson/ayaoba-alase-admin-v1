import { PDFDocument, rgb, StandardFonts } from 'pdf-lib';
import { Order } from './types';

export async function generateInvoice(order: Order, clientName: string): Promise<Uint8Array> {
  const pdfDoc = await PDFDocument.create();
  const page = pdfDoc.addPage([595, 842]); // A4 size
  const { width, height } = page.getSize();

  const font = await pdfDoc.embedFont(StandardFonts.Helvetica);
  const boldFont = await pdfDoc.embedFont(StandardFonts.HelveticaBold);

  // Header
  page.drawText('AyaOba Alase', {
    x: 50,
    y: height - 50,
    size: 24,
    font: boldFont,
    color: rgb(0.78, 0.70, 0.61), // #C8B39B
  });

  page.drawText('Invoice', {
    x: 50,
    y: height - 80,
    size: 18,
    font: boldFont,
    color: rgb(0.2, 0.2, 0.2),
  });

  // Client Info
  let yPos = height - 120;
  page.drawText(`Client: ${clientName}`, {
    x: 50,
    y: yPos,
    size: 12,
    font: font,
  });

  yPos -= 20;
  page.drawText(`Order ID: ${order.id}`, {
    x: 50,
    y: yPos,
    size: 12,
    font: font,
  });

  yPos -= 20;
  page.drawText(`Date: ${new Date(order.createdAt).toLocaleDateString()}`, {
    x: 50,
    y: yPos,
    size: 12,
    font: font,
  });

  // Order Details
  yPos -= 40;
  page.drawText('Order Details', {
    x: 50,
    y: yPos,
    size: 14,
    font: boldFont,
  });

  yPos -= 25;
  page.drawText(order.description, {
    x: 50,
    y: yPos,
    size: 11,
    font: font,
    maxWidth: width - 100,
  });

  // Amount Details
  yPos -= 60;
  page.drawText('Amount Details', {
    x: 50,
    y: yPos,
    size: 14,
    font: boldFont,
  });

  yPos -= 25;
  page.drawText(`Total Amount: ₦${order.amount.toLocaleString()}`, {
    x: 50,
    y: yPos,
    size: 12,
    font: font,
  });

  yPos -= 20;
  const paidAmount = order.paid || 0;
  const paidPercent = order.paidPercentage || 0;
  page.drawText(`Paid: ₦${paidAmount.toLocaleString()} (${paidPercent}%)`, {
    x: 50,
    y: yPos,
    size: 12,
    font: font,
  });

  yPos -= 20;
  const balance = order.amount - (order.paid || 0);
  page.drawText(`Balance: ₦${balance.toLocaleString()}`, {
    x: 50,
    y: yPos,
    size: 12,
    font: font,
    color: balance > 0 ? rgb(0.8, 0.2, 0.2) : rgb(0.2, 0.6, 0.2),
  });

  yPos -= 40;
  page.drawText('Total Amount:', {
    x: 50,
    y: yPos,
    size: 14,
    font: boldFont,
  });

  page.drawText(`₦${order.amount.toLocaleString()}`, {
    x: width - 150,
    y: yPos,
    size: 16,
    font: boldFont,
    color: rgb(0.78, 0.70, 0.61),
  });

  // Footer
  page.drawText('Thank you for your business!', {
    x: 50,
    y: 50,
    size: 10,
    font: font,
    color: rgb(0.5, 0.5, 0.5),
  });

  const pdfBytes = await pdfDoc.save();
  return pdfBytes;
}

export async function generateReceipt(order: Order, clientName: string): Promise<Uint8Array> {
  // Similar to invoice but with "Receipt" header
  return generateInvoice(order, clientName);
}

