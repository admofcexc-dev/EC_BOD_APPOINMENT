
import { NextResponse } from "next/server";

const SHEET_ID = "104UqvjSunCuoiYvFE6ASeo4SSrIHRHj6vaMqkhqrM-Q"

function parseCSV(csv) {
  const rows = [];
  let row = [];
  let value = "";
  let insideQuotes = false;

  for (let i = 0; i < csv.length; i++) {
    const char = csv[i];
    const next = csv[i + 1];

    if (char === '"' && insideQuotes && next === '"') {
      value += '"';
      i++;
    } else if (char === '"') {
      insideQuotes = !insideQuotes;
    } else if (char === "," && !insideQuotes) {
      row.push(value);
      value = "";
    } else if ((char === "\n" || char === "\r") && !insideQuotes) {
      if (char === "\r" && next === "\n") i++;

      row.push(value);

      if (row.some((cell) => cell.trim() !== "")) {
        rows.push(row);
      }

      row = [];
      value = "";
    } else {
      value += char;
    }
  }

  if (value || row.length) {
    row.push(value);
    rows.push(row);
  }

  return rows;
}

export async function GET() {
  try {
    if (!SHEET_ID) {
      return NextResponse.json(
        { error: "Google Sheet ID is missing" },
        { status: 500 }
      );
    }

    const url =
      `https://docs.google.com/spreadsheets/d/${SHEET_ID}/gviz/tq?tqx=out:csv&gid=0`;

    const response = await fetch(url, {
      cache: "no-store",
    });

    if (!response.ok) {
      throw new Error("Google Sheet data fetch failed");
    }

    const csv = await response.text();
    const rows = parseCSV(csv);

    const headers = rows[0].map((header) =>
      header.trim().replace(/^\uFEFF/, "")
    );

    const data = rows.slice(1).map((row) => {
      const item = {};

      headers.forEach((header, index) => {
        item[header] = (row[index] || "").trim();
      });

      return item;
    });

    return NextResponse.json(data);
  } catch (error) {
    console.error("Google Sheet API Error:", error);

    return NextResponse.json(
      { error: "Unable to load Google Sheet data" },
      { status: 500 }
    );
  }
}
