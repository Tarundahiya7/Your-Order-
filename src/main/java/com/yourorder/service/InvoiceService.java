package com.yourorder.service;

import com.itextpdf.kernel.colors.ColorConstants;
import com.itextpdf.kernel.geom.PageSize;
import com.itextpdf.kernel.pdf.*;
import com.itextpdf.layout.Document;
import com.itextpdf.layout.element.*;
import com.itextpdf.layout.properties.*;
import com.yourorder.exception.ResourceNotFoundException;
import com.yourorder.model.Order;
import com.yourorder.model.OrderItem;
import com.yourorder.repository.OrderRepository;
import lombok.RequiredArgsConstructor;
import lombok.extern.slf4j.Slf4j;
import org.springframework.stereotype.Service;

import java.io.ByteArrayOutputStream;
import java.time.ZoneOffset;
import java.time.format.DateTimeFormatter;

@Slf4j
@Service
@RequiredArgsConstructor
public class InvoiceService {

    private final OrderRepository orderRepository;

    private static final DateTimeFormatter DATE_FMT =
            DateTimeFormatter.ofPattern("dd MMM yyyy HH:mm")
                             .withZone(ZoneOffset.UTC);

    /**
     * Generates a PDF invoice for a given order and returns raw bytes.
     * The controller streams these bytes directly to the HTTP response.
     */
    public byte[] generateInvoice(String orderId, String restaurantId) {
        Order order = orderRepository
                .findByIdAndRestaurantId(orderId, restaurantId)
                .orElseThrow(() -> new ResourceNotFoundException(
                    "Order","id",orderId));

        try (ByteArrayOutputStream baos = new ByteArrayOutputStream()) {
            PdfWriter   writer   = new PdfWriter(baos);
            PdfDocument pdfDoc   = new PdfDocument(writer);
            Document    document = new Document(pdfDoc, PageSize.A4);
            document.setMargins(36, 36, 36, 36);

            // ── Header ────────────────────────────────────────────────────────
            document.add(new Paragraph("YourOrder")
                    .setFontSize(24).setBold()
                    .setFontColor(ColorConstants.DARK_GRAY));

            document.add(new Paragraph("INVOICE")
                    .setFontSize(16).setBold());

            document.add(new Paragraph("\n"));

            // ── Order Meta ────────────────────────────────────────────────────
            document.add(buildMeta("Order ID",      order.getId()));
            document.add(buildMeta("Restaurant ID", order.getRestaurantId()));
            document.add(buildMeta("Table",         order.getTableId()));
            document.add(buildMeta("Date",
                    DATE_FMT.format(order.getPlacedAt())));
            document.add(buildMeta("Status",
                    order.getStatus().name() + " / " +
                    order.getPaymentStatus().name()));

            if (order.getSpecialInstructions() != null) {
                document.add(buildMeta("Notes", order.getSpecialInstructions()));
            }

            document.add(new Paragraph("\n"));

            // ── Items Table ───────────────────────────────────────────────────
            float[] colWidths = {3, 1, 2, 2};
            Table table = new Table(UnitValue.createPercentArray(colWidths))
                    .useAllAvailableWidth();

            // Header row
            addHeaderCell(table, "Item");
            addHeaderCell(table, "Qty");
            addHeaderCell(table, "Unit Price");
            addHeaderCell(table, "Subtotal");

            // Data rows
            for (OrderItem item : order.getItems()) {
                table.addCell(new Cell().add(
                        new Paragraph(item.getItemName())));
                table.addCell(new Cell().add(
                        new Paragraph(String.valueOf(item.getQuantity()))));
                table.addCell(new Cell().add(
                        new Paragraph(formatMoney(item.getUnitPrice()))));
                table.addCell(new Cell().add(
                        new Paragraph(formatMoney(item.getSubtotal()))));
            }

            document.add(table);
            document.add(new Paragraph("\n"));

            // ── Total ─────────────────────────────────────────────────────────
            document.add(new Paragraph("TOTAL: " +
                    formatMoney(order.getTotalPrice()))
                    .setFontSize(14).setBold()
                    .setTextAlignment(TextAlignment.RIGHT));

            // ── Footer ────────────────────────────────────────────────────────
            document.add(new Paragraph("\n\n"));
            document.add(new Paragraph("Thank you for dining with us!")
                    .setFontSize(10)
                    .setFontColor(ColorConstants.GRAY)
                    .setTextAlignment(TextAlignment.CENTER));

            document.close();
            log.info("Invoice generated: orderId={}", orderId);
            return baos.toByteArray();

        } catch (Exception e) {
            throw new RuntimeException("Invoice generation failed: " + e.getMessage(), e);
        }
    }

    // ── Helpers ───────────────────────────────────────────────────────────────

    private Paragraph buildMeta(String label, String value) {
        return new Paragraph()
                .add(new Text(label + ": ").setBold())
                .add(new Text(value));
    }

    private void addHeaderCell(Table table, String text) {
        table.addHeaderCell(new Cell()
                .setBackgroundColor(ColorConstants.LIGHT_GRAY)
                .add(new Paragraph(text).setBold()));
    }

    private String formatMoney(java.math.BigDecimal amount) {
        return amount == null ? "0.00" :
               "$" + amount.setScale(2, java.math.RoundingMode.HALF_UP);
    }
}