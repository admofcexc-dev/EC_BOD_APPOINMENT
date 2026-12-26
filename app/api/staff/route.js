
const SHEET_ID = "1joHUqDQXtW4n9vAX0iq2XsqqT7_ayd5q39cPMowR1NI";

export async function GET() {
  try {
    const url = `https://docs.google.com/spreadsheets/d/${SHEET_ID}/gviz/tq?tqx=out:json&headers=1`;

    const response = await fetch(url, {
      cache: "no-store",
    });

    const raw = await response.text();

    if (!response.ok) {
      throw new Error(`Google response: ${response.status} ${raw.slice(0, 300)}`);
    }

    if (!raw.includes("google.visualization.Query.setResponse")) {
      throw new Error("Invalid Google Sheet response: " + raw.slice(0, 300));
    }

    const jsonText = raw.slice(
      raw.indexOf("{"),
      raw.lastIndexOf("}") + 1
    );

    const result = JSON.parse(jsonText);

    if (result.status === "error") {
      throw new Error(JSON.stringify(result.errors));
    }

    const table = result.table;

    const headers = table.cols.map(col =>
      (col.label || col.id || "").trim().toLowerCase()
    );

    console.log("Google Sheet Headers:", headers);

    const deptIndex = headers.findIndex(
      h => ["dept", "department"].includes(h)
    );
    const nameIndex = headers.indexOf("name");
    const designationIndex = headers.indexOf("designation");

    if (deptIndex === -1 || nameIndex === -1 || designationIndex === -1) {
      throw new Error("Column mismatch. Found: " + headers.join(", "));
    }

    let currentDept = "";

    const staff = table.rows.map(row => {
      const cells = row.c || [];

      const get = index =>
        String(cells[index]?.f ?? cells[index]?.v ?? "").trim();

      const dept = get(deptIndex);

      if (dept) currentDept = dept;

      return {
        dept: currentDept,
        name: get(nameIndex),
        designation: get(designationIndex),
      };
    }).filter(item => item.dept && item.name);

    return Response.json({
      success: true,
      total: staff.length,
      staff,
    });

  } catch (error) {
    console.error("STAFF API ERROR:", error);

    return Response.json({
      success: false,
      error: error.message,
    }, { status: 500 });
  }
}
