
"use client";

import React, { useEffect, useState } from "react";
import "./page.css";

export default function Page() {
  const [dataList, setDataList] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  // Fetch Google Sheet Data
  useEffect(() => {
    async function fetchData() {
      try {
        setLoading(true);
        setError("");

        const response = await fetch("/api/appointments", {
          cache: "no-store",
        });

        if (!response.ok) {
          throw new Error("Google Sheet থেকে Data Load করা যায়নি");
        }

        const data = await response.json();

        setDataList(data);
      } catch (err) {
        setError(err.message);
      } finally {
        setLoading(false);
      }
    }

    fetchData();
  }, []);

  // Loading
  if (loading) {
    return (
      <div className="status-message">
        Google Sheet থেকে তথ্য লোড হচ্ছে...
      </div>
    );
  }

  // Error
  if (error) {
    return (
      <div className="status-message error">
        {error}
      </div>
    );
  }

  // No Data
  if (!dataList.length) {
    return (
      <div className="status-message">
        Google Sheet-এ কোনো তথ্য পাওয়া যায়নি।
      </div>
    );
  }

  return (
    <div className="document-container">

      {dataList.map((data, index) => {

        // Google Sheet Row Data
        const employee = {
          name: data.name,
          fatherName: data.fatherName,
          phone: data.phone,
          address: data.address,
          designation: data.designation,
        };

        const appointment = {
          vivaDate: data.vivaDate,
          joiningDate: data.joiningDate,
          designation: data.designation,
          salary: data.salary,
          salaryInWords: data.salaryInWords,
        };

        return (
          <main className="page" key={index}>

            {/* Date & Reference */}
            <div className="date justify-between flex">
              <p>তারিখঃ {data.date}</p>
{/*
              <p>
                সূত্রঃ নিয়োগ/এডিএম/{data.sl}
              </p>
              */}
            </div>

            {/* Employee Information */}
            <div className="employee-info">
              <div>{employee.name}</div>

              <div>
                পিতা: {employee.fatherName}
              </div>

              <div>{employee.phone}</div>

              <div>{employee.address}</div>
            </div>

            {/* Document Title */}
            <h3 className="document-title">
              নিয়োগপত্র
            </h3>

            {/* Letter Body */}
            <section className="letter-body">

              <p className="recipient">
                সম্মানিত মহোদয়,
                <br />
                আসসালামু আলাইকুম।
              </p>

              <p>
                আপনার আবেদনের প্রেক্ষিতে গত{" "}
                {appointment.vivaDate} ইং তারিখে অনুষ্ঠিত
                মৌখিক পরীক্ষায় উত্তীর্ণ হইয়া এডভান্সড
                ডেন্টাল এন্ড ম্যাক্সিলোফেসিয়াল হাসপাতাল
                লিমিটেড কর্তৃপক্ষ আপনাকে এডভান্সড ডেন্টাল
                এন্ড ম্যাক্সিলোফেসিয়াল হাসপাতাল,
                ধানমন্ডি, ঢাকা-১২০৫-এ নিম্নবর্ণিত শর্তে
                "{appointment.designation}" পদে{" "}
                {appointment.joiningDate} তারিখ হতে
                নিয়োগের সিদ্ধান্ত গ্রহণ করেছেনঃ
              </p>

              <ol>
                <li>
                  ১। প্রাথমিকভাবে আপনাকে যোগদানের তারিখ
                  থেকে পরবর্তী ৬ (ছয়) মাসের জন্য
                  প্রবেশনকালীন নিয়োগ প্রদান করা হলো।
                </li>

                <li>
                  ২। প্রবেশনকালীন সময়ে আপনাকে মাসিক
                  সর্বসাকুল্যে {appointment.salary} (
                  {appointment.salaryInWords}) টাকা
                  বেতন-ভাতা প্রদান করা হবে।
                </li>

                <li>
                  ৩। আপনার সার্ভিস সন্তোষজনক এবং
                  প্রতিষ্ঠানের প্রয়োজন অনুযায়ী
                  পরবর্তীতে এ মেয়াদ বৃদ্ধি অথবা চাকরি
                  নিয়মিতকরণের বিষয়টি বিবেচিত হবে।
                </li>

                <li>
                  ৪। প্রবেশনকালীন সময়ে যে কোনো পক্ষ
                  ১ (এক) মাসের অগ্রিম নোটিশ অথবা নোটিশ
                  পে প্রদান সাপেক্ষে নিয়োগ বাতিল করতে
                  পারবেন। চাকরি নিয়মিতকরণের (Confirm)
                  পরে নোটিশ বা নোটিশ পে হবে ৩ মাসের।
                </li>

                <li>
                  ৫। অসদাচরণ, শৃঙ্খলাভঙ্গ অথবা নৈতিক
                  অপরাধজনিত কারণে কর্তৃপক্ষ আপনাকে
                  তাৎক্ষণিকভাবে চাকরি থেকে অপসারণ/
                  অব্যাহতি করার ক্ষমতা সংরক্ষণ করেন।
                </li>

                <li>
                  ৬। আপনার চাকরি এডভান্সড ডেন্টাল এন্ড
                  ম্যাক্সিলোফেসিয়াল হাসপাতাল লিমিটেডের
                  সার্ভিস রুল দ্বারা পরিচালিত হবে।
                </li>

                <li>
                  ৭। আপনার চাকরি বদলিযোগ্য। আপনাকে
                  এডভান্সড ডেন্টাল এন্ড ম্যাক্সিলোফেসিয়াল
                  হাসপাতাল লিমিটেড পরিচালিত যে কোনো
                  প্রতিষ্ঠানে বদলি করা হতে পারে।
                </li>

                <li>
                  ৮। আপনাকে প্রতিষ্ঠান কর্তৃক নির্ধারিত
                  জেনারেল/রোস্টার ভিত্তিতে ডিউটি করতে হবে।
                  প্রতিষ্ঠানের প্রয়োজনে নির্ধারিত সময়ের
                  আগে বা পরে অথবা ছুটির দিনেও ডিউটি করার
                  জন্য প্রস্তুত থাকতে হবে।
                </li>

                <li>
                  ৯। হাসপাতাল কর্তৃক সরবরাহকৃত
                  Job Description যথাযথভাবে মেনে চলতে হবে।
                </li>

                <li>
                  ১০। আপনাকে হাসপাতালের সকল স্তরের
                  জনশক্তির সাথে সৌহার্দ্যপূর্ণ সম্পর্ক
                  বজায় রাখতে সচেষ্ট হতে হবে এবং আপনার
                  জ্ঞান, দক্ষতা, সুন্দর ও মার্জিত আচরণ
                  দ্বারা হাসপাতালের সুনাম আরও বৃদ্ধি করতে
                  আন্তরিক প্রচেষ্টা চালাতে হবে।
                </li>

                <li>
                  ১১। দায়িত্বে নিয়োজিত থাকাকালে আপনি
                  হাসপাতালের সকল প্রকার সম্পদ ও অন্যান্য
                  উপকরণাদি পূর্ণ আমানতদারী ও বিশ্বস্ততার
                  সহিত ব্যবহার এবং রক্ষণাবেক্ষণ করবেন।
                </li>

                <li>
                  ১২। অত্র হাসপাতালের চাকরিরত অবস্থায়
                  অন্য কোনো প্রতিষ্ঠানে চাকরি করা যাবে না।
                </li>

                <li>
                  ১৩। চাকরিতে থাকাকালে হাসপাতালের
                  সাধারণভাবে প্রকাশযোগ্য তথ্যাদি ছাড়া
                  অন্যান্য সকল প্রকার তথ্য যথাযথ
                  কর্তৃপক্ষের অনুমতি ছাড়া অন্য কারো
                  নিকট প্রকাশ করা যাবে না।
                </li>

                <li>
                  ১৪। চাকরিতে যোগদানের সময় আপনাকে
                  নির্ধারিত পুলিশ প্রতিবেদন ফরম পূরণ
                  করতে হবে। প্রাথমিকভাবে নিয়োগের পর
                  পুলিশ ভেরিফিকেশন ও সন্তোষজনক
                  পারফরমেন্স প্রতিবেদন পাওয়া সাপেক্ষে
                  আপনার চাকরি নিয়মিত/চুক্তি নবায়ন
                  করা হবে।
                </li>
              </ol>

            </section>
          </main>
        );
      })}

      {/* Print Button */}
      <div className="print-button">
        <button onClick={() => window.print()}>
          Print / Save PDF
        </button>
      </div>

    </div>
  );
}
