import React from 'react';
import { Pill, TestTube, Eye, FileText, TrendingUp } from 'lucide-react';
import { ExtractedData } from '../services/geminiService';
import { motion } from 'motion/react';

interface ExtractionPreviewProps {
  data: ExtractedData;
}

export default function ExtractionPreview({ data }: ExtractionPreviewProps) {
  const drugTotal = data.drugs.reduce((acc, d) => acc + (d.estimatedCost || 0), 0);
  const testTotal = data.lab_tests.reduce((acc, t) => acc + (t.estimatedCost || 0), 0);
  const consultationFee = 50;
  const grandTotal = drugTotal + testTotal + consultationFee;

  return (
    <motion.div 
      initial={{ opacity: 0, y: 20 }}
      animate={{ opacity: 1, y: 0 }}
      className="flex flex-col h-full gap-4 max-h-full"
    >
      {/* AI Extraction Panel */}
      <section className="bg-white border border-slate-200 rounded-lg p-3 flex-1 flex flex-col overflow-hidden min-h-0">
        <p className="text-xs font-bold text-slate-800 mb-3 border-b border-slate-100 pb-2 flex justify-between items-center">
          AI EXTRACTION <span className="text-blue-600 text-[10px] font-normal animate-pulse">Processing Active</span>
        </p>
        
        <div className="space-y-4 overflow-y-auto pr-1 scrollbar-thin">
          {/* Drugs */}
          <div>
            <p className="text-[10px] font-bold text-green-600 uppercase mb-2 flex items-center gap-1">
              <Pill size={10} />
              Drugs & Dosages
            </p>
            <div className="space-y-2">
              {data.drugs.map((drug, i) => (
                <div key={i} className="bg-green-50 p-2 rounded border border-green-100 flex justify-between items-start">
                  <div>
                    <p className="text-xs font-bold">{drug.name}</p>
                    <p className="text-[10px] text-green-800">{drug.dosage} • {drug.frequency} • {drug.duration}</p>
                  </div>
                  <span className="font-mono text-[10px] text-green-700">${drug.estimatedCost.toFixed(2)}</span>
                </div>
              ))}
            </div>
          </div>

          {/* Labs */}
          <div>
            <p className="text-[10px] font-bold text-purple-600 uppercase mb-2 flex items-center gap-1">
              <TestTube size={10} />
              Lab Tests
            </p>
            <div className="space-y-1">
              {data.lab_tests.map((test, i) => (
                <div key={i} className="bg-purple-50 p-2 rounded border border-purple-100 flex justify-between items-center">
                  <p className="text-xs font-bold">{test.name}</p>
                  <span className="font-mono text-[10px] text-purple-700">${test.estimatedCost.toFixed(2)}</span>
                </div>
              ))}
            </div>
          </div>

          {/* Observations */}
          <div>
            <p className="text-[10px] font-bold text-blue-600 uppercase mb-2 flex items-center gap-1">
              <Eye size={10} />
              Observations
            </p>
            <div className="text-[11px] p-2 bg-blue-50 border border-blue-100 rounded text-blue-800 leading-snug">
              {data.observations.join(', ')}
            </div>
          </div>

          {/* Summary */}
          <div>
            <p className="text-[10px] font-bold text-slate-500 uppercase mb-2 flex items-center gap-1">
              <FileText size={10} />
              Clinical Summary
            </p>
            <p className="text-[11px] text-slate-600 bg-slate-50 p-2 rounded border border-slate-100 italic">
              {data.clinicalSummary}
            </p>
          </div>
        </div>
      </section>

      {/* Real-time Billing */}
      <section className="bg-slate-900 text-white rounded-lg p-4 flex flex-col gap-3 h-52 shrink-0">
        <p className="text-xs font-bold text-slate-400 uppercase tracking-widest flex items-center justify-between">
          Real-time Billing
          <TrendingUp size={12} className="text-blue-400" />
        </p>
        
        <div className="space-y-1 text-xs">
          <div className="flex justify-between">
            <span>Consultation Fee</span>
            <span className="font-mono">$50.00</span>
          </div>
          <div className="flex justify-between text-slate-400 italic">
            <span>Medications</span>
            <span className="font-mono">${drugTotal.toFixed(2)}</span>
          </div>
          <div className="flex justify-between text-slate-400 italic border-b border-slate-700 pb-2 mb-2">
            <span>Laboratory</span>
            <span className="font-mono">${testTotal.toFixed(2)}</span>
          </div>
          <div className="flex justify-between font-bold text-lg text-blue-400 mt-1">
            <span>TOTAL DUE</span>
            <span className="font-mono tracking-tighter">${grandTotal.toFixed(2)}</span>
          </div>
        </div>
        
        <div className="mt-auto flex gap-2">
          <div className="text-[9px] uppercase tracking-wider text-slate-500 font-bold self-center">Ready for Print</div>
        </div>
      </section>
    </motion.div>
  );
}
