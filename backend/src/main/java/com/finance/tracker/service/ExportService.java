package com.finance.tracker.service;

import com.finance.tracker.model.Transaction;
import com.lowagie.text.*;
import com.lowagie.text.Font;
import com.lowagie.text.pdf.PdfPCell;
import com.lowagie.text.pdf.PdfPTable;
import com.lowagie.text.pdf.PdfWriter;
import com.opencsv.CSVWriter;
import lombok.RequiredArgsConstructor;
import org.springframework.stereotype.Service;

import java.awt.*;
import java.io.ByteArrayOutputStream;
import java.io.OutputStreamWriter;
import java.math.BigDecimal;
import java.nio.charset.StandardCharsets;
import java.time.LocalDate;
import java.time.format.DateTimeFormatter;
import java.util.List;

/**
 * Export is handled entirely on the backend (OpenPDF + OpenCSV).
 * Frontend simply downloads the blob — no jspdf/jspdf-autotable needed.
 */
@Service
@RequiredArgsConstructor
public class ExportService {

    private final TransactionService transactionService;

    /**
     * Generate CSV report for a given month/year.
     */
    public byte[] exportCsv(Long userId, int month, int year) {
        List<Transaction> transactions = transactionService.getTransactionsForExport(userId, month, year);

        try (ByteArrayOutputStream baos = new ByteArrayOutputStream();
             CSVWriter writer = new CSVWriter(new OutputStreamWriter(baos, StandardCharsets.UTF_8))) {

            // Header row
            writer.writeNext(new String[]{"Date", "Type", "Category", "Amount", "Description"});

            // Data rows
            BigDecimal totalIncome = BigDecimal.ZERO;
            BigDecimal totalExpense = BigDecimal.ZERO;

            for (Transaction t : transactions) {
                writer.writeNext(new String[]{
                        t.getDate().format(DateTimeFormatter.ISO_LOCAL_DATE),
                        t.getType().name(),
                        t.getCategory(),
                        t.getAmount().toPlainString(),
                        t.getDescription() != null ? t.getDescription() : ""
                });

                switch (t.getType()) {
                    case INCOME -> totalIncome = totalIncome.add(t.getAmount());
                    case EXPENSE -> totalExpense = totalExpense.add(t.getAmount());
                }
            }

            // Summary rows
            writer.writeNext(new String[]{});
            writer.writeNext(new String[]{"", "", "Total Income", totalIncome.toPlainString(), ""});
            writer.writeNext(new String[]{"", "", "Total Expense", totalExpense.toPlainString(), ""});
            writer.writeNext(new String[]{"", "", "Balance", totalIncome.subtract(totalExpense).toPlainString(), ""});

            writer.flush();
            return baos.toByteArray();

        } catch (Exception e) {
            throw new RuntimeException("Failed to generate CSV report", e);
        }
    }

    /**
     * Generate PDF report using OpenPDF (LGPL — no AGPL licensing issues).
     */
    public byte[] exportPdf(Long userId, int month, int year) {
        List<Transaction> transactions = transactionService.getTransactionsForExport(userId, month, year);

        try (ByteArrayOutputStream baos = new ByteArrayOutputStream()) {
            Document document = new Document(PageSize.A4);
            PdfWriter.getInstance(document, baos);
            document.open();

            // Title
            Font titleFont = new Font(Font.HELVETICA, 20, Font.BOLD, new Color(55, 65, 81));
            Paragraph title = new Paragraph("Personal Finance Report", titleFont);
            title.setAlignment(Element.ALIGN_CENTER);
            title.setSpacingAfter(10);
            document.add(title);

            // Subtitle with month/year
            Font subtitleFont = new Font(Font.HELVETICA, 12, Font.NORMAL, new Color(107, 114, 128));
            String monthName = LocalDate.of(year, month, 1).getMonth().toString();
            Paragraph subtitle = new Paragraph(monthName + " " + year, subtitleFont);
            subtitle.setAlignment(Element.ALIGN_CENTER);
            subtitle.setSpacingAfter(20);
            document.add(subtitle);

            // Transaction table
            PdfPTable table = new PdfPTable(5);
            table.setWidthPercentage(100);
            table.setWidths(new float[]{2f, 1.5f, 2f, 2f, 3f});

            // Table header
            Font headerFont = new Font(Font.HELVETICA, 10, Font.BOLD, Color.WHITE);
            Color headerBg = new Color(79, 70, 229); // Indigo
            String[] headers = {"Date", "Type", "Category", "Amount", "Description"};
            for (String header : headers) {
                PdfPCell cell = new PdfPCell(new Phrase(header, headerFont));
                cell.setBackgroundColor(headerBg);
                cell.setPadding(8);
                cell.setHorizontalAlignment(Element.ALIGN_CENTER);
                table.addCell(cell);
            }

            // Table data
            Font dataFont = new Font(Font.HELVETICA, 9, Font.NORMAL, new Color(55, 65, 81));
            BigDecimal totalIncome = BigDecimal.ZERO;
            BigDecimal totalExpense = BigDecimal.ZERO;
            boolean alternate = false;

            for (Transaction t : transactions) {
                Color rowBg = alternate ? new Color(243, 244, 246) : Color.WHITE;
                alternate = !alternate;

                addCell(table, t.getDate().format(DateTimeFormatter.ofPattern("dd/MM/yyyy")), dataFont, rowBg);
                addCell(table, t.getType().name(), dataFont, rowBg);
                addCell(table, t.getCategory(), dataFont, rowBg);
                addCell(table, "₹" + t.getAmount().toPlainString(), dataFont, rowBg);
                addCell(table, t.getDescription() != null ? t.getDescription() : "-", dataFont, rowBg);

                switch (t.getType()) {
                    case INCOME -> totalIncome = totalIncome.add(t.getAmount());
                    case EXPENSE -> totalExpense = totalExpense.add(t.getAmount());
                }
            }

            document.add(table);

            // Summary section
            document.add(new Paragraph("\n"));
            Font summaryFont = new Font(Font.HELVETICA, 12, Font.BOLD, new Color(55, 65, 81));

            PdfPTable summaryTable = new PdfPTable(2);
            summaryTable.setWidthPercentage(50);
            summaryTable.setHorizontalAlignment(Element.ALIGN_RIGHT);

            addSummaryRow(summaryTable, "Total Income:", "₹" + totalIncome.toPlainString(),
                    summaryFont, new Font(Font.HELVETICA, 12, Font.BOLD, new Color(16, 185, 129)));
            addSummaryRow(summaryTable, "Total Expense:", "₹" + totalExpense.toPlainString(),
                    summaryFont, new Font(Font.HELVETICA, 12, Font.BOLD, new Color(239, 68, 68)));
            addSummaryRow(summaryTable, "Balance:", "₹" + totalIncome.subtract(totalExpense).toPlainString(),
                    summaryFont, new Font(Font.HELVETICA, 12, Font.BOLD, new Color(79, 70, 229)));

            document.add(summaryTable);

            // Footer
            document.add(new Paragraph("\n"));
            Font footerFont = new Font(Font.HELVETICA, 8, Font.ITALIC, new Color(156, 163, 175));
            Paragraph footer = new Paragraph("Generated on " +
                    LocalDate.now().format(DateTimeFormatter.ofPattern("dd MMMM yyyy")), footerFont);
            footer.setAlignment(Element.ALIGN_CENTER);
            document.add(footer);

            document.close();
            return baos.toByteArray();

        } catch (Exception e) {
            throw new RuntimeException("Failed to generate PDF report", e);
        }
    }

    private void addCell(PdfPTable table, String text, Font font, Color bg) {
        PdfPCell cell = new PdfPCell(new Phrase(text, font));
        cell.setBackgroundColor(bg);
        cell.setPadding(6);
        cell.setBorderColor(new Color(229, 231, 235));
        table.addCell(cell);
    }

    private void addSummaryRow(PdfPTable table, String label, String value,
                               Font labelFont, Font valueFont) {
        PdfPCell labelCell = new PdfPCell(new Phrase(label, labelFont));
        labelCell.setBorder(0);
        labelCell.setPadding(5);
        labelCell.setHorizontalAlignment(Element.ALIGN_RIGHT);
        table.addCell(labelCell);

        PdfPCell valueCell = new PdfPCell(new Phrase(value, valueFont));
        valueCell.setBorder(0);
        valueCell.setPadding(5);
        valueCell.setHorizontalAlignment(Element.ALIGN_RIGHT);
        table.addCell(valueCell);
    }
}
