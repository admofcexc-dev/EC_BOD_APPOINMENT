
"use client";

import jsPDF from "jspdf";

export default function StaffPDF({
  staff = [],
  calculation = {},
}) {
  const generatePDF = () => {
    if (!staff.length) {
      alert("Please select at least one staff member.");
      return;
    }

    const doc = new jsPDF("p", "mm", "a4");

    const pageWidth = 210;
    const pageHeight = 297;

    const margin = 12;
    const gap = 8;

    const colWidth =
      (pageWidth - margin * 2 - gap) / 2;

    let column = 0;
    let isFirstPage = true;
    let y = 0;
    let serial = 1;

    const money = (amount) =>
      Number(amount || 0).toLocaleString("en-US");

    // =========================
    // PAGE HEADER + CALCULATION
    // =========================

    const drawPageHeader = () => {
      const boxWidth = 85;
      const boxHeight = 38;

      const boxX = pageWidth - margin - boxWidth;
      const boxY = 5;

      const leftWidth = boxX - margin - 5;

      // Hospital Name
      doc.setTextColor(0, 0, 0);
      doc.setFont("times", "bold");
      doc.setFontSize(12.5);

      doc.text(
        "Advanced Dental & Maxillofacial Hospital Ltd.",
        margin + leftWidth / 2,
        17,
        {
          align: "center",
          maxWidth: leftWidth,
        }
      );

      // Attendance Title
      doc.setFontSize(11);

      const currentHour = new Date().getHours();

      const session =
        currentHour < 12 ? "Morning" : "Evening";

        const today = new Date();

        const formattedDate = today.toLocaleDateString("en-GB", {
        day: "numeric",
        month: "long",
        year: "numeric",
        });

        doc.text(
        `Daily Attendance List for ${session} Snacks`,
        margin + leftWidth / 2,
        26,
        { align: "center" }
        );

        doc.setFontSize(9);
        doc.setFont("times", "normal");

        doc.text(
        formattedDate,
        margin + leftWidth / 2,
        32,
        { align: "center" }
        );

      // Calculation Box
      const rows = [
        {
          label: `Employee (${calculation.employee || 0} x 10)`,
          amount: calculation.employeeAmount,
        },
        {
          label: `Superintendent (${calculation.hospitalSuperintendent || 0} x 20)`,
          amount: calculation.superintendentAmount,
        },
        {
          label: `Cafeteria In-Charge (${calculation.cafeteriaInCharge || 0} x 20)`,
          amount: calculation.cafeteriaAmount,
        },
        {
          label: `Consultant (${calculation.consultant || 0} x 20)`,
          amount: calculation.consultantAmount,
        },
      ];

      doc.setFillColor(240, 245, 255);
      doc.setDrawColor(180, 200, 230);

      doc.roundedRect(
        boxX,
        boxY,
        boxWidth,
        boxHeight,
        2,
        2,
        "FD"
      );

      // Box Title
      doc.setFont("times", "bold");
      doc.setFontSize(7);
      doc.setTextColor(0, 0, 0);

      doc.text(
        "CALCULATION",
        boxX + 3,
        boxY + 5
      );

      // Calculation Rows
      doc.setFont("times", "normal");
      doc.setFontSize(6.5);
      doc.setTextColor(0, 0, 0);

      rows.forEach((row, index) => {
        const rowY = boxY + 11 + index * 5;

        doc.text(
          row.label,
          boxX + 3,
          rowY
        );

        doc.text(
          `Tk. ${money(row.amount)}`,
          boxX + boxWidth - 3,
          rowY,
          { align: "right" }
        );
      });

      // Total Separator
      doc.setDrawColor(180, 195, 220);

      doc.line(
        boxX + 3,
        boxY + 32,
        boxX + boxWidth - 3,
        boxY + 32
      );

      // Total
      doc.setFont("times", "bold");
      doc.setFontSize(7.5);
      doc.setTextColor(0, 0, 0);

      doc.text(
        `TOTAL: Tk. ${money(calculation.total)}`,
        boxX + boxWidth - 3,
        boxY + 36,
        { align: "right" }
      );

      // Header Bottom Border
      doc.setDrawColor(180, 190, 205);

      doc.line(
        margin,
        47,
        pageWidth - margin,
        47
      );
    };

    // =========================
    // FOOTER
    // =========================

    const drawFooter = () => {
      doc.setFont("times", "normal");
      doc.setFontSize(8);
      doc.setTextColor(0, 0, 0);

      doc.text(
        `Page ${doc.internal.getNumberOfPages()} of {total_pages_count_string}`,
        pageWidth / 2,
        pageHeight - 7,
        { align: "center" }
      );
    };

    // =========================
    // NEW PAGE
    // =========================

    const newPage = () => {
      drawFooter();

      doc.addPage();

      // Important: Previous page is finished
      isFirstPage = false;

      // No repeated header on next pages
      column = 0;

      // Start from top of new page
      y = 10;
    };

    // =========================
    // COLUMN MANAGEMENT
    // =========================

    const nextColumn = () => {
      if (column === 0) {
        column = 1;

        // First page starts below header
        // Other pages start from top
        y = isFirstPage ? 54 : 10;

      } else {
        newPage();
      }
    };

    const checkSpace = (height) => {
      if (y + height > pageHeight - 15) {
        nextColumn();
      }
    };

    // =========================
    // INITIAL PAGE
    // =========================

    drawPageHeader();

    y = 54;

    // =========================
    // GROUP STAFF BY DEPARTMENT
    // =========================

    const departments = staff.reduce(
      (groups, person) => {
        const dept = person.dept?.trim() || "Other";

        if (!groups[dept]) {
          groups[dept] = [];
        }

        groups[dept].push(person);

        return groups;
      },
      {}
    );

    // =========================
    // DRAW DEPARTMENT
    // =========================

    Object.entries(departments).forEach(
      ([dept, members]) => {

        checkSpace(18);

        let x =
          margin + column * (colWidth + gap);

        // Department Heading
        doc.setFillColor(230, 235, 242);

        doc.rect(
          x,
          y,
          colWidth,
          8,
          "F"
        );

        doc.setFont("times", "bold");
        doc.setFontSize(9);
        doc.setTextColor(0, 0, 0);

        const deptName = doc.splitTextToSize(
          dept,
          colWidth - 5
        );

        doc.text(
          deptName,
          x + 2,
          y + 5.5
        );

        y += 11;

        // Staff Members
        members.forEach((person) => {

          const name = doc.splitTextToSize(
            person.name || "",
            colWidth * 0.48
          );

          const designation = doc.splitTextToSize(
            person.designation || "-",
            colWidth * 0.34
          );

          const rowHeight = Math.max(
            11,
            Math.max(name.length, designation.length) * 4 + 4
          );

          checkSpace(rowHeight);

          // Recalculate X after column change
          x =
            margin + column * (colWidth + gap);

          doc.setFont("times", "normal");
          doc.setFontSize(7.5);
          doc.setTextColor(0, 0, 0);

          // Serial
          doc.text(
            `${serial}.`,
            x + 1,
            y + 4
          );

          // Name
          doc.text(
            name,
            x + 9,
            y + 4
          );

          // Designation
          doc.text(
            designation,
            x + colWidth * 0.62,
            y + 4
          );

          // Row Border
          doc.setDrawColor(220, 220, 220);

          doc.line(
            x,
            y + rowHeight - 1,
            x + colWidth,
            y + rowHeight - 1
          );

          y += rowHeight;

          serial++;
        });

        y += 4;
      }
    );

    // =========================
    // FINAL DOWNLOAD
    // =========================

    drawFooter();

    doc.putTotalPages("{total_pages_count_string}");

    doc.save("Selected-Staff-Directory.pdf");
  };

  return (
    <button
      type="button"
      onClick={generatePDF}
      disabled={!staff.length}
      className="rounded-lg bg-blue-600 px-5 py-2.5 text-sm font-semibold text-white transition hover:bg-blue-700 disabled:cursor-not-allowed disabled:opacity-50"
    >
      Download Selected PDF ({staff.length})
    </button>
  );
}
