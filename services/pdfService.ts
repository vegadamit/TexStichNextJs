import { jsPDF } from "jspdf";
import autoTable from "jspdf-autotable";
import { OrderModel } from "@/models/order";

const loadLogoImage = (): Promise<HTMLImageElement | null> => {
  return new Promise((resolve) => {
    if (typeof window === "undefined") {
      resolve(null);
      return;
    }
    const img = new Image();
    img.src = "/assets/png/textstich_full_logo.png";
    img.onload = () => resolve(img);
    img.onerror = () => resolve(null);
  });
};

const formatPaymentMethod = (method: string): string => {
  const m = (method || "Razorpay").toLowerCase();
  if (m.includes("card")) return "CARD";
  if (m.includes("upi")) return "UPI";
  if (m.includes("netbanking")) return "NETBANKING";
  if (m.includes("wallet")) return "WALLET";
  if (m.includes("mock") || m.includes("test") || m.includes("sandbox") || m.includes("fallback")) {
    if (m.includes("card")) return "CARD (TEST)";
    if (m.includes("upi")) return "UPI (TEST)";
    return "CARD/UPI (TEST)";
  }
  return method.toUpperCase();
};

export const generateInvoicePdf = async (
  order: OrderModel,
  userName: string,
  userEmail: string
): Promise<void> => {
  const doc = new jsPDF() as any;

  const invId = order.id.replace("ORD-", "INV-");
  const dateObj = new Date(order.createdAt);
  const dateStr = isNaN(dateObj.getTime())
    ? "N/A"
    : `${dateObj.getDate()}/${dateObj.getMonth() + 1}/${dateObj.getFullYear()}`;

  // Custom Theme Colors
  const slate800: [number, number, number] = [30, 41, 59]; // #1E293B
  const slate500: [number, number, number] = [100, 116, 139]; // #64748B
  const slate700: [number, number, number] = [51, 65, 85]; // #334155
  const slate200: [number, number, number] = [226, 232, 240]; // #E2E8F0
  const emerald700: [number, number, number] = [4, 120, 87]; // #047857

  // Load and draw branding logo image
  let logoImg: HTMLImageElement | null = null;
  try {
    logoImg = await loadLogoImage();
  } catch (e) {
    console.error("Failed to load invoice logo image", e);
  }

  if (logoImg) {
    doc.addImage(logoImg, "PNG", 15, 14, 45, 12);
  } else {
    // Fallback to text branding
    doc.setFont("helvetica", "bold");
    doc.setFontSize(22);
    doc.setTextColor(slate800[0], slate800[1], slate800[2]);
    doc.text("TEXSTITCH", 15, 25);
  }

  doc.setFont("helvetica", "normal");
  doc.setFontSize(9);
  doc.setTextColor(slate500[0], slate500[1], slate500[2]);
  doc.text("Premium Embroidery Designs", 15, 30);

  // Add invoice title & details on the right
  doc.setFont("helvetica", "bold");
  doc.setFontSize(20);
  doc.setTextColor(emerald700[0], emerald700[1], emerald700[2]);
  doc.text("INVOICE", 195, 25, { align: "right" });

  doc.setFont("helvetica", "bold");
  doc.setFontSize(10);
  doc.setTextColor(slate700[0], slate700[1], slate700[2]);
  doc.text(invId, 195, 31, { align: "right" });

  // Draw a PAID badge decoration
  doc.setFillColor(209, 250, 229); // light green background
  doc.roundedRect(173, 35, 22, 6, 1, 1, "F");
  doc.setFont("helvetica", "bold");
  doc.setFontSize(8);
  doc.setTextColor(emerald700[0], emerald700[1], emerald700[2]);
  doc.text("PAID", 184, 39, { align: "center" });

  // Horizontal divider
  doc.setDrawColor(slate200[0], slate200[1], slate200[2]);
  doc.line(15, 47, 195, 47);

  // Metadata sections
  doc.setFont("helvetica", "bold");
  doc.setFontSize(9);
  doc.setTextColor(slate500[0], slate500[1], slate500[2]);
  doc.text("BILLED TO:", 15, 56);
  doc.text("DATE OF ISSUE:", 195, 56, { align: "right" });

  doc.setFont("helvetica", "bold");
  doc.setFontSize(11);
  doc.setTextColor(slate800[0], slate800[1], slate800[2]);
  doc.text(order.billingDetails?.name || userName, 15, 62);
  doc.text(dateStr, 195, 62, { align: "right" });

  doc.setFont("helvetica", "normal");
  doc.setFontSize(9);
  doc.setTextColor(slate700[0], slate700[1], slate700[2]);
  doc.text(order.billingDetails?.email || userEmail, 15, 67);

  let nextY = 72;
  if (order.billingDetails?.address) {
    const billingAddress = `${order.billingDetails.address}, ${order.billingDetails.city || ""}, ${order.billingDetails.state || ""} ${order.billingDetails.zip || ""}`;
    doc.text(billingAddress, 15, 72);
    nextY = 77;
  }

  doc.setFont("helvetica", "bold");
  doc.setTextColor(slate500[0], slate500[1], slate500[2]);
  doc.text("PAYMENT METHOD:", 195, nextY, { align: "right" });

  doc.setFont("helvetica", "normal");
  doc.setTextColor(slate700[0], slate700[1], slate700[2]);
  doc.text(formatPaymentMethod(order.paymentMethod), 195, nextY + 5, { align: "right" });

  nextY += 15;

  doc.setFont("helvetica", "bold");
  doc.setTextColor(slate700[0], slate700[1], slate700[2]);
  doc.text("ORDER ITEMS", 15, nextY);

  // Items table
  const tableRows: any[] = [];
  order.items.forEach((item) => {
    tableRows.push([
      {
        content: `${item.title}\nby ${item.creator}`,
        styles: { fontStyle: "bold" },
      },
      item.formats.length === 0 ? "All Formats" : item.formats.join(", "),
      "1",
      `INR ${item.price.toFixed(2)}`,
    ]);
  });

  autoTable(doc, {
    startY: nextY + 4,
    head: [["Design Description", "Format", "Qty", "Price"]],
    body: tableRows,
    theme: "striped",
    headStyles: {
      fillColor: [241, 245, 249],
      textColor: slate800,
      fontSize: 9,
      fontStyle: "bold",
    },
    bodyStyles: {
      fontSize: 9,
      textColor: slate700,
    },
    columnStyles: {
      0: { cellWidth: 80 },
      1: { cellWidth: 50 },
      2: { cellWidth: 20, halign: "center" },
      3: { cellWidth: 30, halign: "right" },
    },
    margin: { left: 15, right: 15 },
  });

  const finalY = doc.lastAutoTable.finalY + 10;

  // Summary totals
  const subtotal = order.amount / 1.18;
  const gst = order.amount - subtotal;

  doc.setFont("helvetica", "normal");
  doc.setFontSize(9);
  doc.setTextColor(slate700[0], slate700[1], slate700[2]);

  doc.text("Subtotal:", 140, finalY);
  doc.text(`INR ${subtotal.toFixed(2)}`, 195, finalY, { align: "right" });

  doc.text("GST (18% Included):", 140, finalY + 5);
  doc.text(`INR ${gst.toFixed(2)}`, 195, finalY + 5, { align: "right" });

  doc.setDrawColor(slate200[0], slate200[1], slate200[2]);
  doc.line(140, finalY + 8, 195, finalY + 8);

  doc.setFont("helvetica", "bold");
  doc.setFontSize(10);
  doc.setTextColor(slate800[0], slate800[1], slate800[2]);
  doc.text("Total Paid:", 140, finalY + 13);
  doc.setTextColor(emerald700[0], emerald700[1], emerald700[2]);
  doc.text(`INR ${order.amount.toFixed(2)}`, 195, finalY + 13, { align: "right" });

  // Footer notes at the bottom of the page
  const pageHeight = doc.internal.pageSize.height;
  doc.setDrawColor(slate200[0], slate200[1], slate200[2]);
  doc.line(15, pageHeight - 30, 195, pageHeight - 30);

  doc.setFont("helvetica", "normal");
  doc.setFontSize(9);
  doc.setTextColor(slate500[0], slate500[1], slate500[2]);
  doc.text("Thank you for your purchase from TexStitch!", 105, pageHeight - 22, {
    align: "center",
  });

  doc.setFontSize(7);
  doc.text(
    "This is a computer generated invoice and does not require a physical signature.",
    105,
    pageHeight - 17,
    { align: "center" }
  );

  const filename = `${order.id.replace("ORD-", "INV-")}.pdf`;
  doc.save(filename);
};
