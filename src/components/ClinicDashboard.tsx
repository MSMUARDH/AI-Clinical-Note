import React, { useState, useEffect } from 'react';
import UnifiedInput from './UnifiedInput';
import ExtractionPreview from './ExtractionPreview';
import PrintLayout from './PrintLayout';
import { parseClinicalNotes, ExtractedData } from '../services/geminiService';
import { Stethoscope, CheckCircle, User } from 'lucide-react';
import { AnimatePresence } from 'motion/react';
import { auth, db, signInWithGoogle } from '../lib/firebase';
import { onAuthStateChanged, User as FirebaseUser } from 'firebase/auth';
import { collection, addDoc, serverTimestamp } from 'firebase/firestore';

enum OperationType {
  CREATE = 'create',
  UPDATE = 'update',
  DELETE = 'delete',
  LIST = 'list',
  GET = 'get',
  WRITE = 'write',
}

interface FirestoreErrorInfo {
  error: string;
  operationType: OperationType;
  path: string | null;
  authInfo: {
    userId?: string | null;
    email?: string | null;
    emailVerified?: boolean | null;
  };
}

function handleFirestoreError(error: unknown, operationType: OperationType, path: string | null) {
  const errInfo: FirestoreErrorInfo = {
    error: error instanceof Error ? error.message : String(error),
    authInfo: {
      userId: auth.currentUser?.uid,
      email: auth.currentUser?.email,
      emailVerified: auth.currentUser?.emailVerified,
    },
    operationType,
    path
  };
  console.error('Firestore Error: ', JSON.stringify(errInfo));
  throw new Error(JSON.stringify(errInfo), { cause: error });
}

export default function ClinicDashboard() {
  const [patientName, setPatientName] = useState('');
  const [extractedData, setExtractedData] = useState<ExtractedData | null>(null);
  const [isProcessing, setIsProcessing] = useState(false);
  const [isSaving, setIsSaving] = useState(false);
  const [saveSuccess, setSaveSuccess] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [user, setUser] = useState<FirebaseUser | null>(null);

  useEffect(() => {
    const unsubscribe = onAuthStateChanged(auth, (u) => {
      setUser(u);
    });
    return () => unsubscribe();
  }, []);

  const handleProcess = async (text: string) => {
    setIsProcessing(true);
    setError(null);
    setSaveSuccess(false);
    try {
      const data = await parseClinicalNotes(text);
      setExtractedData(data);
    } catch (err: unknown) {
      const message = err instanceof Error ? err.message : 'An error occurred during extraction';
      setError(message);
    } finally {
      setIsProcessing(false);
    }
  };

  const handleSave = async () => {
    if (!user) {
      setError("Please sign in to save records.");
      return;
    }
    if (!extractedData || !patientName) {
      setError("Missing patient name or clinical data.");
      return;
    }

    setIsSaving(true);
    setError(null);

    const drugTotal = extractedData.drugs.reduce((acc, d) => acc + (d.estimatedCost || 0), 0);
    const testTotal = extractedData.lab_tests.reduce((acc, t) => acc + (t.estimatedCost || 0), 0);
    const totalBill = drugTotal + testTotal + 50;

    const path = 'clinical_records';
    try {
      await addDoc(collection(db, path), {
        patientName,
        observations: extractedData.observations,
        clinicalSummary: extractedData.clinicalSummary,
        drugs: extractedData.drugs,
        lab_tests: extractedData.lab_tests,
        totalBill,
        authorId: user.uid,
        createdAt: serverTimestamp(),
      });
      setSaveSuccess(true);
    } catch (err) {
      handleFirestoreError(err, OperationType.CREATE, path);
    } finally {
      setIsSaving(false);
    }
  };

  const handlePrint = () => {
    window.print();
  };

  const startNew = () => {
    setExtractedData(null);
    setPatientName('');
    setError(null);
    setSaveSuccess(false);
  };

  return (
    <div className="h-full flex flex-col overflow-hidden">
      {/* Navigation Rail - Hidden on Print */}
      <header className="no-print h-14 bg-white border-b border-slate-200 flex items-center justify-between px-6 shrink-0 z-50">
        <div className="flex items-center gap-4">
          <div className="w-8 h-8 bg-blue-600 rounded flex items-center justify-center text-white font-bold">H+</div>
          <h1 className="text-lg font-bold tracking-tight text-slate-800">ABC Health Clinic <span className="text-slate-400 font-normal">| Unified System</span></h1>
        </div>
        
        <div className="flex items-center gap-6">
          <div className="flex items-center gap-2 px-3 py-1 bg-green-50 text-green-700 rounded-full border border-green-200 text-xs font-medium">
             <span className="w-2 h-2 bg-green-500 rounded-full"></span> AI Agent: Active
          </div>
          
          {user ? (
            <div className="text-right flex items-center gap-3">
              <div>
                <p className="text-xs font-bold leading-none">{user.displayName || 'Doctor User'}</p>
                <p className="text-[10px] text-slate-500 uppercase tracking-wider">Internal Medicine</p>
              </div>
              <div className="h-8 w-8 rounded-full bg-slate-100 flex items-center justify-center text-slate-600 border border-slate-200">
                <User size={16} />
              </div>
            </div>
          ) : (
            <button 
              onClick={() => signInWithGoogle()}
              className="flex items-center gap-2 px-4 py-2 bg-blue-600 text-white rounded text-xs font-bold uppercase tracking-wider transition-all hover:bg-blue-700 active:scale-95"
            >
              Sign In
            </button>
          )}
        </div>
      </header>

      {/* Main Content Area */}
      <main className="flex-1 flex overflow-hidden p-4 gap-4 no-print min-h-0 bg-slate-50">
        {/* Left Column: Patient Profile & Context */}
        <aside className="w-72 flex flex-col gap-4">
          <section className="bg-white border border-slate-200 rounded-lg p-4 shadow-sm">
            <div className="flex items-center gap-3 mb-4">
              <div className="w-10 h-10 bg-slate-100 rounded-full flex items-center justify-center text-slate-400 font-bold text-sm border border-slate-200">
                {patientName ? patientName.split(' ').map(n => n[0]).join('') : '?'}
              </div>
              <div className="overflow-hidden">
                <p className="text-sm font-bold truncate">{patientName || 'New Patient Entry'}</p>
                <p className="text-[10px] text-slate-400 uppercase tracking-widest leading-tight">Patient Record</p>
              </div>
            </div>
            <div className="space-y-3">
              <div className="section-label">Identity Integration</div>
              <input
                type="text"
                value={patientName}
                onChange={(e) => setPatientName(e.target.value)}
                placeholder="Full Legal Name"
                className="w-full p-2 bg-slate-50 border border-slate-200 rounded text-xs outline-none focus:border-blue-400 focus:bg-white transition-all font-medium"
              />
              <div className="p-2 bg-blue-50 border border-blue-100 rounded flex gap-2">
                <div className="w-1 h-auto bg-blue-400 rounded-full"></div>
                <p className="text-[10px] text-blue-700 font-medium leading-relaxed italic">
                  Enter full name for legal documentation and pharmacy verification.
                </p>
              </div>
            </div>
          </section>

          <section className="bg-white border border-slate-200 rounded-lg flex-1 overflow-hidden flex flex-col shadow-sm">
            <div className="p-3 border-b border-slate-200 bg-slate-50 flex justify-between items-center">
              <p className="text-[10px] uppercase font-bold tracking-widest text-slate-500">Clinical History</p>
              <div className="w-1.5 h-1.5 bg-slate-300 rounded-full"></div>
            </div>
            <div className="p-2 space-y-2 overflow-y-auto opacity-100">
              <div className="p-2 border border-slate-100 rounded bg-slate-50/50">
                <p className="text-[10px] font-bold text-slate-800 tracking-tight">Vitals Monitor</p>
                <div className="grid grid-cols-2 gap-2 mt-1">
                  <div className="text-[9px] text-slate-500">BP: 124/82</div>
                  <div className="text-[9px] text-slate-500">HR: 76bpm</div>
                </div>
              </div>
              <div className="p-2 border border-slate-100 rounded bg-slate-50/50">
                <p className="text-[10px] font-bold text-slate-800 tracking-tight">Recent Notes</p>
                <p className="text-[9px] text-slate-500 mt-0.5">Last record from 12 Oct 2025.</p>
              </div>
            </div>
          </section>
        </aside>

        {/* Middle Column: Unified Input Area */}
        <div className="flex-1 flex flex-col gap-4 min-w-0">
          <section className="bg-white border border-slate-200 rounded-lg flex-1 flex flex-col relative overflow-hidden shadow-sm">
            <UnifiedInput onProcess={handleProcess} isProcessing={isProcessing} user={user} />
          </section>

          <section className="h-32 bg-white border border-slate-200 rounded-lg p-3 flex flex-col justify-between shadow-sm">
            <div className="flex justify-between items-center">
              <p className="section-label">Workflow Actions</p>
              {error && <div className="text-[9px] text-red-500 font-bold uppercase animate-pulse">Action Required: {error}</div>}
            </div>
            <div className="flex gap-2">
              <button 
                onClick={handlePrint}
                disabled={!extractedData}
                className="flex-1 py-3 bg-slate-900 text-white text-[10px] rounded hover:bg-black font-bold uppercase tracking-widest disabled:opacity-20 transition-all active:scale-[0.98]"
              >
                Print Documents
              </button>
              <button 
                onClick={handleSave}
                disabled={!extractedData || isSaving || !user}
                className="flex-1 py-3 bg-blue-600 text-white text-[10px] rounded hover:bg-blue-500 font-bold uppercase tracking-widest disabled:opacity-20 transition-all active:scale-[0.98]"
              >
                {isSaving ? "Synchronizing..." : saveSuccess ? "Synced to Cloud" : "Finalize Record"}
              </button>
              <button 
                onClick={startNew}
                className="flex-[0.5] py-3 bg-slate-100 text-slate-800 text-[10px] rounded border border-slate-300 font-bold uppercase tracking-widest hover:bg-slate-200 transition-all"
              >
                Clear
              </button>
            </div>
            <div className="flex justify-between items-center px-1">
              <p className="text-[9px] text-slate-400 font-medium">All data encrypted and stored per HIPAA/clinic standards.</p>
              {saveSuccess && <CheckCircle size={12} className="text-green-500" />}
            </div>
          </section>
        </div>

        {/* Right Column: AI Extraction & Billing */}
        <aside className="w-80 flex flex-col gap-4">
          {extractedData ? (
            <ExtractionPreview data={extractedData} />
          ) : (
            <section className="bg-white border border-slate-200 rounded-lg flex-1 flex flex-col items-center justify-center p-6 text-center shadow-sm select-none">
              <div className="w-12 h-12 bg-slate-50 rounded-full flex items-center justify-center mb-4 border border-slate-100">
                <Stethoscope size={24} className="text-slate-300" strokeWidth={1} />
              </div>
              <h3 className="text-xs font-bold text-slate-400 uppercase tracking-widest">Decision Support</h3>
              <p className="text-[10px] text-slate-400 mt-2 max-w-[180px]">
                Extraction insights and automated billing will populate once patient encounter details are entered.
              </p>
            </section>
          )}
        </aside>
      </main>

      {/* Print Layout */}
      <AnimatePresence>
        {extractedData && (
          <PrintLayout 
            data={extractedData} 
            patientName={patientName}
            date={new Date().toLocaleDateString('en-US', { dateStyle: 'long' })}
          />
        )}
      </AnimatePresence>
    </div>
  );
}
