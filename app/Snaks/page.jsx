
"use client";

import { useEffect, useMemo, useState } from "react";
import StaffPDF from "./components/StaffPDF";

export default function StaffPage() {
  const [staff, setStaff] = useState([]);
  const [selected, setSelected] = useState([]);
  const [search, setSearch] = useState("");
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  // Fetch Staff Data
  useEffect(() => {
    const fetchStaff = async () => {
      try {
        setLoading(true);
        setError("");

        const response = await fetch("/api/staff");

        if (!response.ok) {
          throw new Error("Failed to fetch staff data.");
        }

        const data = await response.json();

        if (!data.success) {
          throw new Error(data.error || "Staff data not found.");
        }

        setStaff(Array.isArray(data.staff) ? data.staff : []);
      } catch (err) {
        setError(err.message || "Something went wrong.");
      } finally {
        setLoading(false);
      }
    };

    fetchStaff();
  }, []);

  // Create Unique ID
  const validStaff = useMemo(() => {
    return staff
      .map((person, index) => ({
        ...person,
        _id: `${index}-${person.dept}-${person.name}-${person.designation}`,
      }))
      .filter((person) => person.name?.trim());
  }, [staff]);

  // Selected Staff
  const selectedStaff = useMemo(() => {
    return validStaff.filter((person) =>
      selected.includes(person._id)
    );
  }, [validStaff, selected]);

  // Department Grouping
  const departments = useMemo(() => {
    const groups = {};

    validStaff.forEach((person) => {
      const dept = person.dept?.trim() || "Other";

      if (!groups[dept]) {
        groups[dept] = [];
      }

      groups[dept].push(person);
    });

    return groups;
  }, [validStaff]);

  // Search Filter
  const filteredDepartments = useMemo(() => {
    const result = {};
    const keyword = search.toLowerCase().trim();

    Object.entries(departments).forEach(([dept, members]) => {
      const filtered = members.filter((person) => {
        return (
          dept.toLowerCase().includes(keyword) ||
          person.name?.toLowerCase().includes(keyword) ||
          person.designation?.toLowerCase().includes(keyword)
        );
      });

      if (filtered.length > 0) {
        result[dept] = filtered;
      }
    });

    return result;
  }, [departments, search]);

  // Calculation

  // =========================
  // CALCULATION
  // =========================

  const calculation = useMemo(() => {

    const getDesignation = (person) =>
      (person.designation || "")
        .toLowerCase()
        .replace(/[_-]+/g, " ")
        .replace(/\s+/g, " ")
        .trim();

    // Categorize each staff only once
    const categories = {
      employee: [],
      hospitalSuperintendent: [],
      cafeteriaInCharge: [],
      consultant: [],
    };

    selectedStaff.forEach((person) => {
      const designation = getDesignation(person);

      if (designation.includes("superintendent")) {
        categories.hospitalSuperintendent.push(person);

      } else if (
        /cafe|caffe|cafeteria/.test(designation) &&
        /in\s*charge|incharge/.test(designation)
      ) {
        categories.cafeteriaInCharge.push(person);

      } else if (designation.includes("consultant")) {
        categories.consultant.push(person);

      } else {
        categories.employee.push(person);
      }
    });

    // Category Counts
    const employee = categories.employee.length;

    const hospitalSuperintendent =
      categories.hospitalSuperintendent.length;

    const cafeteriaInCharge =
      categories.cafeteriaInCharge.length;

    const consultant = categories.consultant.length;

    // Amount Calculation
    const employeeAmount = employee * 10;

    const superintendentAmount =
      hospitalSuperintendent * 20;

    const cafeteriaAmount =
      cafeteriaInCharge * 20;

    const consultantAmount = consultant * 20;

    // Final Total
    const total =
      employeeAmount +
      superintendentAmount +
      cafeteriaAmount +
      consultantAmount;

    return {
      employee,
      hospitalSuperintendent,
      cafeteriaInCharge,
      consultant,

      employeeAmount,
      superintendentAmount,
      cafeteriaAmount,
      consultantAmount,

      total,
    };

  }, [selectedStaff]);


  // Select Individual Staff
  const toggleStaff = (id) => {
    setSelected((prev) =>
      prev.includes(id)
        ? prev.filter((item) => item !== id)
        : [...prev, id]
    );
  };

  // Select All
  const selectAll = () => {
    setSelected(validStaff.map((person) => person._id));
  };

  // Clear Selection
  const clearSelection = () => {
    setSelected([]);
  };

  // Department Selection
  const toggleDepartment = (members) => {
    const ids = members.map((person) => person._id);

    const allSelected = ids.every((id) =>
      selected.includes(id)
    );

    if (allSelected) {
      setSelected((prev) =>
        prev.filter((id) => !ids.includes(id))
      );
    } else {
      setSelected((prev) =>
        [...new Set([...prev, ...ids])]
      );
    }
  };

  // Loading
  if (loading) {
    return (
      <main className="min-h-screen bg-gray-50 p-6">
        <div className="mx-auto max-w-7xl rounded-xl bg-white p-10 text-center shadow-sm">
          <p className="text-black">
            Loading staff information...
          </p>
        </div>
      </main>
    );
  }

  // Error
  if (error) {
    return (
      <main className="min-h-screen bg-gray-50 p-6">
        <div className="mx-auto max-w-7xl rounded-xl bg-white p-8 text-center shadow-sm">
          <p className="font-medium text-red-600">{error}</p>

          <button
            onClick={() => window.location.reload()}
            className="mt-4 rounded-lg bg-blue-600 px-5 py-2 text-black hover:bg-blue-700"
          >
            Reload Page
          </button>
        </div>
      </main>
    );
  }

  return (
    <main className="min-h-screen bg-gray-50 px-4 py-8 sm:px-6">
      <div className="mx-auto max-w-7xl">

            {/* Page Header */}
        <div className="mb-6">
          <h1 className="text-2xl font-bold text-black">
            Daily Attendance List for Evening Snacks
          </h1>

          <p className="mt-1 text-sm text-black">
            Advanced Dental &amp; Maxillofacial Hospital Ltd.
          </p>
        </div>
        <div className="sticky top-0 z-50 bg-gray-50 pb-2">

        {/* Top Toolbar */}
        <div className="mb-6 rounded-xl border border-gray-200 bg-white p-4 shadow-sm">

          <div className="grid grid-cols-1 gap-5 lg:grid-cols-[1fr_340px]">

            {/* Left Side */}
            <div className="flex flex-col justify-between gap-4">

              <div>
                <label className="mb-2 block text-sm font-medium text-black">
                  Search
                </label>

                <input
                  type="text"
                  value={search}
                  onChange={(e) => setSearch(e.target.value)}
                  placeholder="Search department, name or designation..."
                  className="w-full text-black rounded-lg border border-gray-300 px-4 py-2.5 text-sm outline-none focus:border-blue-500 focus:ring-2 focus:ring-blue-100"
                />
              </div>

              <div className="flex flex-wrap items-center gap-2">

                <button
                  onClick={selectAll}
                  disabled={!validStaff.length}
                  className="rounded-lg border border-gray-300 px-4 py-2.5 text-sm font-medium text-black hover:bg-gray-50 disabled:opacity-50"
                >
                  Select All
                </button>

                <button
                  onClick={clearSelection}
                  disabled={!selected.length}
                  className="rounded-lg border border-gray-300 px-4 py-2.5 text-sm font-medium text-black hover:bg-gray-50 disabled:opacity-50"
                >
                  Clear Selection
                </button>

                <StaffPDF
                  staff={selectedStaff}
                  calculation={calculation}
                />

              </div>

              {/* Statistics */}
              <div className="flex flex-wrap gap-x-6 gap-y-2 border-t border-gray-100 pt-4 text-sm">

                <p className="text-black">
                  Total Staff:
                  <strong className="ml-1 text-black">
                    {validStaff.length}
                  </strong>
                </p>

                <p className="text-black">
                  Departments:
                  <strong className="ml-1 text-black">
                    {Object.keys(departments).length}
                  </strong>
                </p>

                <p className="text-blue-600">
                  Selected:
                  <strong className="ml-1">
                    {selectedStaff.length}
                  </strong>
                </p>

              </div>
            </div>

            {/* Right Side - Calculation */}
            <div className="rounded-lg border border-blue-200 bg-blue-50 p-4">

              <h3 className="mb-3 text-sm font-bold text-black">
                Selected Staff Calculation
              </h3>

              <div className="space-y-3 text-sm">

                <div className="flex items-center justify-between gap-3">
                  <span className="text-black">
                    Employee ({calculation.employee} × 10)
                  </span>

                  <strong className="whitespace-nowrap text-black">
                    ৳ {calculation.employeeAmount.toLocaleString("en-BD")}
                  </strong>
                </div>

                <div className="flex items-center justify-between gap-3">
                  <span className="text-black">
                    Hospital Superintendent ({calculation.hospitalSuperintendent} × 20)
                  </span>

                  <strong className="whitespace-nowrap text-black">
                    ৳ {calculation.superintendentAmount.toLocaleString("en-BD")}
                  </strong>
                </div>

                <div className="flex items-center justify-between gap-3">
                  <span className="text-black">
                    Cafeteria In-Charge ({calculation.cafeteriaInCharge} × 20)
                  </span>

                  <strong className="whitespace-nowrap text-black">
                    ৳ {calculation.cafeteriaAmount.toLocaleString("en-BD")}
                  </strong>
                </div>

                <div className="flex items-center justify-between gap-3">
                  <span className="text-black">
                    Consultant ({calculation.consultant} × 20)
                  </span>

                  <strong className="whitespace-nowrap text-black">
                    ৳ {calculation.consultantAmount.toLocaleString("en-BD")}
                  </strong>
                </div>

                <div className="border-t border-blue-200 pt-3">
                  <div className="flex items-center justify-between gap-3 text-base font-bold text-blue-800">
                    <span>Total Amount</span>

                    <span className="whitespace-nowrap">
                      ৳ {calculation.total.toLocaleString("en-BD")}
                    </span>
                  </div>
                </div>

              </div>
            </div>

          </div>
        </div>
        </div>

        

        {/* Department Staff List */}
        {Object.keys(filteredDepartments).length === 0 ? (

          <div className="rounded-xl border border-gray-200 bg-white p-10 text-center">
            <p className="text-black">
              No staff information found.
            </p>
          </div>

        ) : (

          <div className="space-y-5">

            {Object.entries(filteredDepartments).map(
              ([dept, members]) => {

                const departmentIds = members.map(
                  (person) => person._id
                );

                const allSelected = departmentIds.every((id) =>
                  selected.includes(id)
                );

                const someSelected = departmentIds.some((id) =>
                  selected.includes(id)
                );

                return (
                  <section
                    key={dept}
                    className="overflow-hidden rounded-xl border border-gray-200 bg-white shadow-sm"
                  >

                    {/* Department Header */}
                    <div className="flex flex-wrap items-center justify-between gap-3 border-b border-gray-200 bg-gray-50 px-5 py-4">

                      <div className="flex items-center gap-3">

                        <input
                          type="checkbox"
                          checked={allSelected}
                          ref={(el) => {
                            if (el) {
                              el.indeterminate =
                                someSelected && !allSelected;
                            }
                          }}
                          onChange={() =>
                            toggleDepartment(members)
                          }
                          className="h-4 w-4 cursor-pointer accent-blue-600"
                          aria-label={`Select all ${dept} staff`}
                        />

                        <h2 className="font-semibold text-black">
                          {dept}
                        </h2>

                      </div>

                      <span className="rounded-full bg-gray-200 px-3 py-1 text-xs font-medium text-black">
                        {members.length} Staff
                      </span>

                    </div>

                    {/* Staff Table */}
                    <div className="overflow-x-auto">

                      <table className="w-full text-left text-sm">

                        <thead className="bg-white text-xs uppercase text-black">
                          <tr>
                            <th className="w-14 px-5 py-3">
                              Select
                            </th>

                            <th className="w-16 px-3 py-3">
                              SL
                            </th>

                            <th className="px-3 py-3">
                              Name
                            </th>

                            <th className="px-5 py-3">
                              Designation
                            </th>
                          </tr>
                        </thead>

                        <tbody className="divide-y divide-gray-100">

                          {members.map((person, index) => {

                            const isSelected = selected.includes(
                              person._id
                            );

                            return (
                              <tr
                                key={person._id}
                                className={
                                  isSelected
                                    ? "bg-blue-50/60"
                                    : "hover:bg-gray-50"
                                }
                              >

                                <td className="px-5 py-3">
                                  <input
                                    type="checkbox"
                                    checked={isSelected}
                                    onChange={() =>
                                      toggleStaff(person._id)
                                    }
                                    className="h-4 w-4 cursor-pointer accent-blue-600"
                                    aria-label={`Select ${person.name}`}
                                  />
                                </td>

                                <td className="px-3 py-3 text-black">
                                  {index + 1}
                                </td>

                                <td className="px-3 py-3 font-medium text-black">
                                  {person.name}
                                </td>

                                <td className="px-5 py-3 text-black">
                                  {person.designation || "-"}
                                </td>

                              </tr>
                            );
                          })}

                        </tbody>
                      </table>

                    </div>
                  </section>
                );
              }
            )}

          </div>
        )}

        {/* Bottom Summary */}
        <div className="mt-6 flex flex-wrap items-center justify-between gap-3 rounded-xl border border-gray-200 bg-white p-4">

          <p className="text-sm text-black">
            {selectedStaff.length} staff member(s) selected for PDF.
          </p>

          <StaffPDF
            staff={selectedStaff}
            calculation={calculation}
          />

        </div>

      </div>
    </main>
  );
}
