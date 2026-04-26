import React from 'react';
import { ExtractedData } from '../services/geminiService';

interface PrintLayoutProps {
  data: ExtractedData;
  patientName: string;
  date: string;
}

export default function PrintLayout({ data, patientName, date }: PrintLayoutProps) {
  const drugTotal = data.drugs.reduce((acc, d) => acc + (d.estimatedCost || 0), 0);
  const testTotal = data.lab_tests.reduce((acc, t) => acc + (t.estimatedCost || 0), 0);
  const consultationFee = 50;
  const grandTotal = drugTotal + testTotal + consultationFee;

  return (
    <div className="print-only hidden p-12 bg-white text-black font-sans min-h-screen">
      {/* Clinic Header */}
      <div className="text-center border-b-2 border-black pb-8 mb-8">
        <h1 className="text-3xl font-bold uppercase tracking-tighter mb-1">ABC Health Clinic</h1>
        <p className="text-sm opacity-70">123 Medical Avenue, Healthcare City · +1 (555) 000-1234</p>
        <p className="text-xs mt-1">Reg No: MED-ABC-987654</p>
      </div>

      <div className="flex justify-between mb-12">
        <div>
          <div className="text-xs uppercase font-bold text-gray-500 mb-1">Patient Name</div>
          <div className="text-xl font-semibold underline underline-offset-4">{patientName || 'N/A'}</div>
        </div>
        <div className="text-right">
          <div className="text-xs uppercase font-bold text-gray-500 mb-1">Date</div>
          <div className="text-lg">{date}</div>
        </div>
      </div>

      <div className="grid grid-cols-2 gap-12">
        {/* Prescription */}
        <div className="space-y-6">
          <section>
            <h2 className="text-sm font-bold border-b border-black pb-1 mb-4 uppercase flex justify-between">
              Rx: Prescription
              <span className="font-normal italic normal-case text-xs opacity-50">Authorized Physician</span>
            </h2>
            <div className="space-y-4">
              {data.drugs.map((drug, i) => (
                <div key={i}>
                  <div className="font-bold flex justify-between">
                    <span>{drug.name}</span>
                    <span className="font-mono text-xs">${drug.estimatedCost.toFixed(2)}</span>
                  </div>
                  <div className="text-sm italic">
                    {drug.dosage} — {drug.frequency} for {drug.duration}
                  </div>
                </div>
              ))}
            </div>
          </section>

          <section>
            <h2 className="text-sm font-bold border-b border-black pb-1 mb-4 uppercase">Clinical Summary</h2>
            <p className="text-sm leading-relaxed">{data.clinicalSummary}</p>
          </section>
        </div>

        {/* Labs & Bill */}
        <div className="space-y-6">
          <section>
            <h2 className="text-sm font-bold border-b border-black pb-1 mb-4 uppercase">Investigations</h2>
            <div className="space-y-2">
              {data.lab_tests.map((test, i) => (
                <div key={i} className="flex justify-between text-sm">
                  <span>{test.name}</span>
                  <span className="font-mono">${test.estimatedCost.toFixed(2)}</span>
                </div>
              ))}
            </div>
          </section>

          <section className="bg-gray-50 p-4 border border-gray-200">
            <h2 className="text-xs font-bold uppercase mb-4 text-center border-b border-gray-300 pb-2">Invoice Summary</h2>
            <div className="space-y-2 text-sm">
              <div className="flex justify-between">
                <span>Consultation Fee</span>
                <span>$50.00</span>
              </div>
              <div className="flex justify-between">
                <span>Pharmacy Fees</span>
                <span>${drugTotal.toFixed(2)}</span>
              </div>
              <div className="flex justify-between">
                <span>Investigation Fees</span>
                <span>${testTotal.toFixed(2)}</span>
              </div>
              <div className="flex justify-between font-bold text-lg border-t-2 border-black pt-2 mt-4">
                <span>TOTAL DUE</span>
                <span>${grandTotal.toFixed(2)}</span>
              </div>
            </div>
          </section>
        </div>
      </div>

      {/* Footer */}
      <div className="fixed bottom-12 left-12 right-12 text-center border-t border-gray-100 pt-8 opacity-50 text-[10px]">
        <p>This is a computer-generated prescription. No signature required.</p>
        <p>© 2026 ABC Health Clinic. All records stored securely in compliance with healthcare regulations.</p>
      </div>
    </div>
  );
}
