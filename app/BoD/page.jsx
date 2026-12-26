
"use client";

import React, { useEffect, useRef, useState } from "react";

export default function Page() {
  const pdfRef = useRef(null);

  const [recipients, setRecipients] = useState([]);
  const [loading, setLoading] = useState(true);
  const [downloading, setDownloading] = useState(false);

  // Load JSON
  useEffect(() => {
    fetch("/data/BoD Member.json")
      .then((res) => {
        if (!res.ok) throw new Error("JSON Load Failed");
        return res.json();
      })
      .then((json) => setRecipients(json))
      .catch((err) => console.error(err))
      .finally(() => setLoading(false));
  }, []);

  // Download All PDF - One Recipient = One Page
  const downloadPDF = async () => {
    if (!pdfRef.current || downloading) return;

    setDownloading(true);

    try {
      const html2canvas = (await import("html2canvas")).default;
      const { jsPDF } = await import("jspdf");

      // Wait for Bengali fonts
      if (document.fonts?.ready) {
        await document.fonts.ready;
      }

      const pages = pdfRef.current.querySelectorAll(".pdf-page");

      const pdf = new jsPDF({
        orientation: "portrait",
        unit: "mm",
        format: "a4",
        compress: true,
      });

      for (let i = 0; i < pages.length; i++) {
        const canvas = await html2canvas(pages[i], {
          scale: 2,
          useCORS: true,
          backgroundColor: "#ffffff",
          logging: false,
          width: pages[i].offsetWidth,
          height: pages[i].offsetHeight,
          windowWidth: pages[i].offsetWidth,
        });

        const image = canvas.toDataURL("image/jpeg", 0.98);

        if (i > 0) {
          pdf.addPage("a4", "portrait");
        }

        pdf.addImage(
          image,
          "JPEG",
          0,
          0,
          210,
          297,
          undefined,
          "FAST"
        );
      }

      pdf.save("৭ম মাসিক সভা.pdf");

    } catch (error) {
      console.error("PDF Error:", error);
      alert("PDF তৈরি করা সম্ভব হয়নি!");
    } finally {
      setDownloading(false);
    }
  };

  if (loading) {
    return (
      <div className="flex min-h-screen items-center justify-center">
        Loading...
      </div>
    );
  }

  if (!recipients.length) {
    return (
      <div className="p-10 text-center text-red-600">
        Meeting data not found!
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-gray-100 py-8">

      {/* Header */}
      <div className="mx-auto mb-6 flex max-w-[210mm] items-center justify-between px-4">

        <div>
          <h2 className="text-xl font-bold text-gray-800">
            Meeting Notice
          </h2>

          <p className="text-sm text-gray-500">
            Total Notice: {recipients.length}
          </p>
        </div>

        <button
          onClick={downloadPDF}
          disabled={downloading}
          className="rounded-lg bg-blue-600 px-5 py-3 text-sm font-semibold text-white shadow hover:bg-blue-700 disabled:cursor-not-allowed disabled:opacity-50"
        >
          {downloading
            ? "Generating PDF..."
            : "Download All PDF"}
        </button>

      </div>

      {/* PDF Pages */}
      <div ref={pdfRef}>

        {recipients.map((recipient, index) => (

          <div
            key={index}
            className="pdf-page mx-auto mb-6 bg-white text-black shadow-lg"
          >

            <div className="notice-content">

              {/* Date */}
              <p className="mb-5">
                তারিখ: ২৩ নভেম্বর ২০২৬
              </p>

              {/* Recipient */}
              <div className="mb-5">
                <p>বরাবর</p>

                <p>{recipient.name}</p>

                <p>{recipient.designation}</p>

                <p>
                  এডভান্সড ডেন্টাল এন্ড ম্যাক্সিলোফেসিয়াল
                  হাসপাতাল লিমিটেড।
                </p>
              </div>

              {/* Subject */}
              <p className="mb-4 font-bold ">
                বিষয়: বোর্ড অব ডিরেক্টরস সভার নোটিশ
              </p>

              {/* Notice Body */}
              <p className="mb-3 text-justify">
                এতদ্বারা আপনাকে অবগত করা যাচ্ছে যে,
                এডভান্সড ডেন্টাল এন্ড ম্যাক্সিলোফেসিয়াল
                হাসপাতাল লিমিটেড-এর বোর্ড অব ডিরেক্টরস-এর ৭ম
                মাসিক সভা আগামী মঙ্গলবার, ২৪ নভেম্বর ২০২৬
                তারিখে দুপুর ২:৩০ ঘটিকায় হাসপাতালের নিজস্ব
                ভবন নং # ৩৯, রোড # ২, ধানমন্ডি, ঢাকা-১২০৫
                ঠিকানায় অনুষ্ঠিত হবে।
              </p>

              <p className="mb-3 text-justify">
                উক্ত সভায় হাসপাতালের কৌশলগত পরিকল্পনা,
                ভবিষ্যৎ পরিচালনাগত সিদ্ধান্ত এবং গুরুত্বপূর্ণ
                সাংগঠনিক বিষয়াদি নিয়ে আলোচনা করা হবে।
                যথাসময়ে সভায় উপস্থিত থাকার জন্য আপনাকে
                অনুরোধ করা হলো। হাসপাতালের কার্যকর সিদ্ধান্ত
                গ্রহণ এবং সার্বিক উন্নয়ন ও অগ্রগতির স্বার্থে
                আপনার উপস্থিতি, গঠনমূলক আলোচনা, মূল্যবান
                মতামত ও দিকনির্দেশনা অত্যন্ত গুরুত্বপূর্ণ।
              </p>

              <p className="mb-3 text-justify">
                আপনার সদয় সহযোগিতার জন্য আন্তরিক ধন্যবাদ।
              </p>

              {/* Agenda */}

              <p className="mb-1 font-bold underline">
                সভার আলোচ্যসূচি:
              </p>

              <div className="agenda-list mb-6">
                {[
                  " পূর্ববর্তী সভার কার্যবিবরণী পর্যালোচনা।",
                  " অক্টোবর ২০২৬ মাসের আর্থিক প্রতিবেদন উপস্থাপন।",
                  " চেয়ারম্যান এর অনুমোদন", 
                  " ব্যবস্থাপনা পরিচালক এর অনুমোদন",                   
                  " গ্রুপ ডিরেক্টর অনুমোদন।",
                  " নতুন ডিরেক্টর সংযোজন",
                  " ডিরেক্টরদের প্রতিনিধি নির্ধারণ",
                  " ব্যবসায়িক উন্নয়ন ও সম্প্রসারণ কমিটি গঠন",
                  " Designation এর যোগ্যতা নির্ধারণ", 
                  " বিবিধ আলোচনা।",
                ].map((item, index) => (
                  <div className="agenda-item" key={index}>
                    <span className="agenda-number">
                      {index + 1}.
                    </span>

                    <span className="agenda-text">
                      {item}
                    </span>
                  </div>
                ))}
              </div>

              {/* Sender */}
              <div>
                <p>ধন্যবাদান্তে,</p>

                <p>ডা. মোঃ মোস্তাফিজুর রহমান</p>

                <p>ব্যবস্থাপনা পরিচালক</p>

                <p>
                  এডভান্সড ডেন্টাল এন্ড ম্যাক্সিলোফেসিয়াল
                  হাসপাতাল লিমিটেড।
                </p>
              </div>

            </div>
          </div>

        ))}

      </div>

      {/* Styling */}
      <style jsx global>{`
        @import url('https://fonts.googleapis.com/css2?family=Noto+Serif+Bengali:wght@400;500;600;700&display=swap');

        .pdf-page {
          width: 210mm;
          height: 297mm;
          box-sizing: border-box;
          overflow: hidden;
          font-family: 'Noto Serif Bengali', serif;
          font-size: 14px;
          line-height: 1.75;
          background: #ffffff;
        }

        .notice-content {
          padding: 50.8mm 18mm 18mm 18mm;
          box-sizing: border-box;
        }

        @media print {
          .pdf-page {
            margin: 0;
            box-shadow: none;
          }
        }
      `}</style>

    </div>
  );
}
