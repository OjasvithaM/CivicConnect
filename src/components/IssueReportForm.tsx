/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import React, { useState, useEffect, useRef } from 'react';
import {
  ShieldAlert,
  MapPin,
  Camera,
  Mic,
  MicOff,
  CheckCircle2,
  AlertTriangle,
  Sparkles,
  Info,
  Navigation,
  ArrowRight,
} from 'lucide-react';
import { IssueCategory, CivicUser, CivicReport } from '../types';
import {
  classifyCivicIssueBaseline,
  calculateExplainablePriority,
  detectCivicRecurrence,
} from '../utils/civic-algorithms';
import { civicDb } from '../services/civicDb';
import { Language, translations } from '../utils/translations';

interface IssueReportFormProps {
  currentUser: CivicUser;
  language: Language;
  onReportCreated: (report: CivicReport) => void;
  onNavigateToCase: (caseId: string) => void;
}

// Preset photo options to make live college demo / evaluation fast and effortless
const SAMPLE_PHOTOS = [
  {
    name: 'Pothole & Asphalt Crater',
    url: 'https://images.unsplash.com/photo-1515162816999-a0c47dc192f7?auto=format&fit=crop&w=800&q=80',
    caption: 'Deep asphalt pothole crater on arterial road',
  },
  {
    name: 'Water Leakage / Pipeline Burst',
    url: 'https://images.unsplash.com/photo-1542601906990-b4d3fb778b09?auto=format&fit=crop&w=800&q=80',
    caption: 'Pressurized water pipe rupture flooding street',
  },
  {
    name: 'Garbage Black Spot',
    url: 'https://images.unsplash.com/photo-1605600659908-0ef719419d41?auto=format&fit=crop&w=800&q=80',
    caption: 'Illegal garbage accumulation blocking walkway',
  },
  {
    name: 'Broken Streetlight',
    url: 'https://images.unsplash.com/photo-1509198397868-475647b2a1e5?auto=format&fit=crop&w=800&q=80',
    caption: 'Damaged luminaire pole creating dark stretch',
  },
  {
    name: 'Clogged Storm Drain',
    url: 'https://images.unsplash.com/photo-1618477388954-7852f32655ec?auto=format&fit=crop&w=800&q=80',
    caption: 'Plastic waste damming rainwater culvert',
  },
];

const PRESET_LOCATIONS = [
  { name: 'Indiranagar 100ft Rd (Hotspot)', lat: 12.9716, lng: 77.6412, address: '100 Feet Rd, Indiranagar, Bengaluru' },
  { name: 'Koramangala 80ft Rd', lat: 12.9352, lng: 77.6245, address: '80 Feet Rd, 4th Block, Koramangala, Bengaluru' },
  { name: 'Malleshwaram 15th Cross', lat: 13.0035, lng: 77.5702, address: '15th Cross Rd, Malleshwaram, Bengaluru' },
  { name: 'Jayanagar 4th Block', lat: 12.9255, lng: 77.5938, address: '9th Main Rd, 4th Block, Jayanagar, Bengaluru' },
  { name: 'Shivaji Nagar Queens Rd', lat: 12.9818, lng: 77.6015, address: 'Queens Rd, Shivaji Nagar, Bengaluru' },
];

export const IssueReportForm: React.FC<IssueReportFormProps> = ({
  currentUser,
  language,
  onReportCreated,
  onNavigateToCase,
}) => {
  const t = translations[language];

  // Form Fields
  const [title, setTitle] = useState('');
  const [description, setDescription] = useState('');
  const [category, setCategory] = useState<IssueCategory>('pothole');
  const [categoryManuallyOverridden, setCategoryManuallyOverridden] = useState(false);
  const [coordinates, setCoordinates] = useState<[number, number]>([12.9716, 77.6412]);
  const [address, setAddress] = useState('100 Feet Rd, HAL 2nd Stage, Indiranagar, Bengaluru');
  const [landmark, setLandmark] = useState('');
  const [ward, setWard] = useState('Ward 112 (Indiranagar/Domlur)');
  const [photoUrl, setPhotoUrl] = useState(SAMPLE_PHOTOS[0].url);
  const [photoCaption, setPhotoCaption] = useState(SAMPLE_PHOTOS[0].caption);
  const [isAnonymous, setIsAnonymous] = useState(false);

  // AI & Analytics States
  const [aiClassification, setAiClassification] = useState({
    suggestedCategory: 'pothole' as IssueCategory,
    confidence: 0.85,
    matchedKeywords: [] as string[],
  });
  const [explainablePriority, setExplainablePriority] = useState<any>(null);
  const [civicMemoryMatches, setCivicMemoryMatches] = useState<any[]>([]);

  // Speech Recognition state
  const [isListening, setIsListening] = useState(false);
  const [speechSupported, setSpeechSupported] = useState(false);
  const recognitionRef = useRef<any>(null);

  // Submission State
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [createdReport, setCreatedReport] = useState<CivicReport | null>(null);
  const [errorMessage, setErrorMessage] = useState('');

  // Initialize Speech Recognition
  useEffect(() => {
    const SpeechRecognition =
      (window as any).SpeechRecognition || (window as any).webkitSpeechRecognition;
    if (SpeechRecognition) {
      setSpeechSupported(true);
      const recognition = new SpeechRecognition();
      recognition.continuous = false;
      recognition.interimResults = false;
      recognition.lang = language === 'kn' ? 'kn-IN' : 'en-IN';

      recognition.onresult = (event: any) => {
        const transcript = event.results[0][0].transcript;
        setDescription((prev) => (prev ? `${prev} ${transcript}` : transcript));
        setIsListening(false);
      };

      recognition.onerror = () => {
        setIsListening(false);
      };

      recognition.onend = () => {
        setIsListening(false);
      };

      recognitionRef.current = recognition;
    }
  }, [language]);

  const toggleSpeech = () => {
    if (!recognitionRef.current) return;
    if (isListening) {
      recognitionRef.current.stop();
      setIsListening(false);
    } else {
      try {
        recognitionRef.current.lang = language === 'kn' ? 'kn-IN' : 'en-IN';
        recognitionRef.current.start();
        setIsListening(true);
      } catch {
        setIsListening(false);
      }
    }
  };

  // Run Real-time Baseline AI Classification and Civic Memory Detection
  useEffect(() => {
    const combinedText = `${title} ${description}`;
    const classification = classifyCivicIssueBaseline(combinedText);
    setAiClassification(classification);

    if (!categoryManuallyOverridden && combinedText.length > 5) {
      setCategory(classification.suggestedCategory);
    }

    // Check civic memory recurrence near selected coordinates
    const existing = civicDb.getReports();
    const recurrence = detectCivicRecurrence(
      coordinates,
      category,
      combinedText,
      existing
    );
    setCivicMemoryMatches(recurrence);

    // Calculate real-time explainable priority score
    const priority = calculateExplainablePriority({
      category,
      description: combinedText,
      recurrenceCountAtLocation: recurrence.length,
      supportVotes: 1,
      hoursUnresolved: 0.5,
      nearVitalFacility: combinedText.toLowerCase().includes('metro') || combinedText.toLowerCase().includes('school'),
    });
    setExplainablePriority(priority);
  }, [title, description, category, coordinates, categoryManuallyOverridden]);

  // Handle Photo File Upload
  const handleFileUpload = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;

    if (!file.type.startsWith('image/')) {
      setErrorMessage('Please upload a valid image file (.jpg, .png, .webp).');
      return;
    }

    if (file.size > 5 * 1024 * 1024) {
      setErrorMessage('Image size must be under 5MB.');
      return;
    }

    setErrorMessage('');
    const reader = new FileReader();
    reader.onload = (event) => {
      if (event.target?.result) {
        setPhotoUrl(event.target.result as string);
        setPhotoCaption(file.name);
      }
    };
    reader.readAsDataURL(file);
  };

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    setErrorMessage('');

    if (!title.trim() || title.length < 5) {
      setErrorMessage('Please provide a descriptive title (at least 5 characters).');
      return;
    }

    if (!description.trim() || description.length < 10) {
      setErrorMessage('Please describe the problem in more detail (at least 10 characters).');
      return;
    }

    if (!photoUrl) {
      setErrorMessage('Please attach a photo as evidence of the problem.');
      return;
    }

    setIsSubmitting(true);

    try {
      const report = civicDb.createReport({
        title: title.trim(),
        description: description.trim(),
        category,
        coordinates,
        address,
        landmark: landmark.trim() || undefined,
        ward,
        beforePhotoUrl: photoUrl,
        beforePhotoCaption: photoCaption,
        preferredLanguage: language,
        reportedBy: {
          id: currentUser.id,
          name: isAnonymous ? 'Anonymous Citizen' : currentUser.name,
          email: isAnonymous ? undefined : currentUser.email,
          phone: isAnonymous ? undefined : currentUser.phone,
          isAnonymous,
        },
      });

      setCreatedReport(report);
      onReportCreated(report);
    } catch (err: any) {
      setErrorMessage(err?.message || 'Failed to submit report. Please check required fields.');
    } finally {
      setIsSubmitting(false);
    }
  };

  if (createdReport) {
    return (
      <div className="max-w-2xl mx-auto p-6 bg-white rounded-3xl border border-slate-200 shadow-xl my-8 text-center space-y-6">
        <div className="w-16 h-16 rounded-2xl bg-emerald-100 text-emerald-600 flex items-center justify-center mx-auto shadow-inner">
          <CheckCircle2 className="w-10 h-10 stroke-[2.5]" />
        </div>

        <div>
          <span className="text-xs font-bold uppercase tracking-wider text-emerald-700 bg-emerald-50 px-3 py-1 rounded-full border border-emerald-200">
            Report Submitted & Persisted in Database
          </span>
          <h2 className="text-2xl font-extrabold text-slate-900 mt-3">
            Civic Case Created Successfully!
          </h2>
          <div className="mt-2 inline-block px-4 py-1.5 rounded-lg bg-slate-900 text-teal-300 font-mono text-base font-bold tracking-wide">
            {createdReport.caseId}
          </div>
          <p className="text-slate-600 text-xs mt-2 max-w-md mx-auto">
            Your report is permanently recorded in the civic intelligence ledger with initial explainable priority{' '}
            <strong className="text-slate-900">{createdReport.priority.totalScore}/100 [{createdReport.priority.priorityBand.toUpperCase()}]</strong>.
          </p>
        </div>

        <div className="bg-slate-50 border border-slate-200 rounded-2xl p-4 text-left text-xs space-y-2">
          <div className="flex justify-between">
            <span className="text-slate-500">Category:</span>
            <span className="font-semibold text-slate-800">{createdReport.category.replace('_', ' ').toUpperCase()}</span>
          </div>
          <div className="flex justify-between">
            <span className="text-slate-500">Location:</span>
            <span className="font-semibold text-slate-800 line-clamp-1">{createdReport.address}</span>
          </div>
          <div className="flex justify-between">
            <span className="text-slate-500">Reporter:</span>
            <span className="font-semibold text-slate-800">{createdReport.reportedBy.name}</span>
          </div>
          <div className="flex justify-between">
            <span className="text-slate-500">SLA Target Deadline:</span>
            <span className="font-semibold text-slate-800">{new Date(createdReport.deadline || '').toLocaleDateString()}</span>
          </div>
        </div>

        <div className="flex flex-wrap items-center justify-center gap-3 pt-2">
          <button
            onClick={() => onNavigateToCase(createdReport.caseId)}
            className="flex items-center gap-2 px-6 py-3 rounded-xl bg-teal-500 hover:bg-teal-400 text-slate-950 font-bold text-sm shadow transition"
          >
            <span>Track Case & View Proof</span>
            <ArrowRight className="w-4 h-4" />
          </button>
          <button
            onClick={() => {
              setCreatedReport(null);
              setTitle('');
              setDescription('');
              setCategoryManuallyOverridden(false);
            }}
            className="px-5 py-3 rounded-xl bg-slate-100 hover:bg-slate-200 text-slate-800 font-semibold text-sm transition"
          >
            Report Another Issue
          </button>
        </div>
      </div>
    );
  }

  return (
    <div className="max-w-4xl mx-auto p-4 sm:p-6 lg:p-8">
      <div className="mb-6">
        <span className="text-xs font-bold uppercase tracking-wider text-teal-700 bg-teal-50 px-2.5 py-1 rounded-full border border-teal-200">
          Smart Civic Reporting Engine
        </span>
        <h1 className="text-2xl sm:text-3xl font-extrabold text-slate-900 mt-2">
          {t.reportIssueBtn}
        </h1>
        <p className="text-slate-600 text-xs sm:text-sm mt-1">
          Submit local infrastructure defects. The explainable AI engine scores urgency and checks Civic Memory for recurrence patterns.
        </p>
      </div>

      {errorMessage && (
        <div className="mb-6 p-4 rounded-xl bg-rose-50 border border-rose-200 text-rose-800 text-xs flex items-center gap-2">
          <AlertTriangle className="w-4 h-4 shrink-0 text-rose-600" />
          <span>{errorMessage}</span>
        </div>
      )}

      <form onSubmit={handleSubmit} className="space-y-6">
        {/* Title & Description with Speech Recognition */}
        <div className="bg-white rounded-2xl p-5 border border-slate-200 shadow-sm space-y-4">
          <div>
            <label className="block text-xs font-bold text-slate-800 mb-1">
              {t.formTitle} <span className="text-rose-500">*</span>
            </label>
            <input
              type="text"
              value={title}
              onChange={(e) => setTitle(e.target.value)}
              placeholder="e.g. Deep pothole crater near Indiranagar 100ft road junction"
              className="w-full px-3.5 py-2.5 text-sm rounded-xl border border-slate-300 focus:outline-none focus:ring-2 focus:ring-teal-500 focus:border-transparent transition"
              required
            />
          </div>

          <div>
            <div className="flex items-center justify-between mb-1">
              <label className="block text-xs font-bold text-slate-800">
                {t.formDesc} <span className="text-rose-500">*</span>
              </label>
              {speechSupported && (
                <button
                  type="button"
                  onClick={toggleSpeech}
                  className={`flex items-center gap-1.5 px-2.5 py-1 rounded-lg text-xs font-semibold transition ${
                    isListening
                      ? 'bg-rose-100 text-rose-700 animate-pulse border border-rose-300'
                      : 'bg-slate-100 text-slate-700 hover:bg-slate-200'
                  }`}
                  title="Speech to text dictation"
                >
                  {isListening ? (
                    <>
                      <MicOff className="w-3.5 h-3.5 text-rose-600" />
                      <span>{t.formSpeechListening}</span>
                    </>
                  ) : (
                    <>
                      <Mic className="w-3.5 h-3.5 text-teal-600" />
                      <span>{t.formSpeechInput}</span>
                    </>
                  )}
                </button>
              )}
            </div>

            <textarea
              rows={4}
              value={description}
              onChange={(e) => setDescription(e.target.value)}
              placeholder="Provide exact details: size, road damage, danger to traffic, or water accumulation..."
              className="w-full px-3.5 py-2.5 text-sm rounded-xl border border-slate-300 focus:outline-none focus:ring-2 focus:ring-teal-500 focus:border-transparent transition"
              required
            />

            {/* Baseline AI Category Suggestion Pill */}
            {aiClassification.matchedKeywords.length > 0 && (
              <div className="mt-2 flex items-center gap-2 text-xs bg-slate-50 p-2 rounded-lg border border-slate-200">
                <Sparkles className="w-3.5 h-3.5 text-teal-600 shrink-0" />
                <span className="text-slate-600">AI Baseline Classifier:</span>
                <span className="font-semibold text-slate-900 uppercase">
                  {aiClassification.suggestedCategory}
                </span>
                <span className="px-1.5 py-0.5 rounded text-[10px] bg-teal-100 text-teal-800 font-mono">
                  {(aiClassification.confidence * 100).toFixed(0)}% confidence
                </span>
                <span className="text-[11px] text-slate-500 hidden sm:inline">
                  (Keywords: {aiClassification.matchedKeywords.join(', ')})
                </span>
              </div>
            )}
          </div>

          {/* Category Selector */}
          <div>
            <label className="block text-xs font-bold text-slate-800 mb-2">
              {t.formCategory}
            </label>
            <div className="grid grid-cols-2 sm:grid-cols-3 gap-2">
              {(Object.keys(t.categories) as IssueCategory[]).map((cat) => (
                <button
                  type="button"
                  key={cat}
                  onClick={() => {
                    setCategory(cat);
                    setCategoryManuallyOverridden(true);
                  }}
                  className={`p-2.5 rounded-xl text-left border transition text-xs ${
                    category === cat
                      ? 'bg-teal-50 border-teal-500 text-teal-950 ring-2 ring-teal-500/20 font-semibold'
                      : 'bg-white border-slate-200 text-slate-700 hover:bg-slate-50'
                  }`}
                >
                  <div className="font-semibold">{t.categories[cat].label}</div>
                  <div className="text-[10px] text-slate-500 mt-0.5 line-clamp-1">
                    {t.categories[cat].desc}
                  </div>
                </button>
              ))}
            </div>
          </div>
        </div>

        {/* Civic Memory Alert (if nearby cases detected) */}
        {civicMemoryMatches.length > 0 && (
          <div className="bg-amber-50 rounded-2xl p-4 border border-amber-300 text-xs text-amber-900 space-y-2">
            <div className="flex items-center gap-2 font-bold text-amber-950">
              <ShieldAlert className="w-4 h-4 text-amber-700" />
              <span>{t.recurrenceWarning}</span>
            </div>
            <p className="text-amber-800">
              CivicSense detected <strong>{civicMemoryMatches.length} existing incident(s)</strong> within 250m of your coordinates.
            </p>
            <div className="space-y-1.5">
              {civicMemoryMatches.slice(0, 2).map((m, idx) => (
                <div key={idx} className="bg-white/80 p-2 rounded-lg border border-amber-200 flex items-center justify-between text-[11px]">
                  <div>
                    <span className="font-mono font-bold text-slate-900">{m.matchedCaseId}</span>
                    <span className="text-slate-600 ml-2">({m.distanceMeters}m away • {m.timeDeltaDays} days ago)</span>
                    <p className="text-amber-900 mt-0.5">{m.reason}</p>
                  </div>
                  <span className="px-2 py-0.5 rounded text-[10px] font-bold bg-amber-200 text-amber-900 uppercase">
                    {m.matchType.replace('_', ' ')}
                  </span>
                </div>
              ))}
            </div>
          </div>
        )}

        {/* Location & Landmark Section */}
        <div className="bg-white rounded-2xl p-5 border border-slate-200 shadow-sm space-y-4">
          <div className="flex items-center justify-between">
            <label className="block text-xs font-bold text-slate-800">
              {t.formLocation} <span className="text-rose-500">*</span>
            </label>
            <div className="text-[11px] text-slate-500 font-mono">
              GPS: {coordinates[0].toFixed(4)}, {coordinates[1].toFixed(4)}
            </div>
          </div>

          {/* Quick Location Presets for Live Viva Demo */}
          <div>
            <div className="text-[11px] text-slate-500 mb-1.5 font-medium flex items-center gap-1">
              <Navigation className="w-3 h-3 text-teal-600" />
              <span>Quick Municipal Hotspots (Click to select for demonstration):</span>
            </div>
            <div className="flex flex-wrap gap-1.5">
              {PRESET_LOCATIONS.map((loc) => (
                <button
                  type="button"
                  key={loc.name}
                  onClick={() => {
                    setCoordinates([loc.lat, loc.lng]);
                    setAddress(loc.address);
                    setLandmark(loc.name);
                  }}
                  className={`px-2.5 py-1 rounded-lg text-xs font-medium border transition ${
                    coordinates[0] === loc.lat && coordinates[1] === loc.lng
                      ? 'bg-slate-900 text-teal-300 border-slate-800'
                      : 'bg-slate-50 text-slate-700 border-slate-200 hover:bg-slate-100'
                  }`}
                >
                  {loc.name}
                </button>
              ))}
            </div>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
            <div>
              <label className="block text-[11px] text-slate-600 mb-1">Address / Street</label>
              <input
                type="text"
                value={address}
                onChange={(e) => setAddress(e.target.value)}
                className="w-full px-3 py-2 text-xs rounded-xl border border-slate-300 focus:outline-none focus:ring-1 focus:ring-teal-500"
                required
              />
            </div>
            <div>
              <label className="block text-[11px] text-slate-600 mb-1">{t.formLandmark}</label>
              <input
                type="text"
                value={landmark}
                onChange={(e) => setLandmark(e.target.value)}
                placeholder="e.g. Opposite Pillar 142 or Near Petrol Bunk"
                className="w-full px-3 py-2 text-xs rounded-xl border border-slate-300 focus:outline-none focus:ring-1 focus:ring-teal-500"
              />
            </div>
          </div>
        </div>

        {/* Photo Evidence Section */}
        <div className="bg-white rounded-2xl p-5 border border-slate-200 shadow-sm space-y-4">
          <label className="block text-xs font-bold text-slate-800">
            {t.formPhoto} <span className="text-rose-500">*</span>
          </label>

          {/* Quick Select Preset Images */}
          <div>
            <div className="text-[11px] text-slate-500 mb-1.5">
              Select a sample civic photograph or upload your own:
            </div>
            <div className="grid grid-cols-2 sm:grid-cols-5 gap-2">
              {SAMPLE_PHOTOS.map((sample, idx) => (
                <button
                  type="button"
                  key={idx}
                  onClick={() => {
                    setPhotoUrl(sample.url);
                    setPhotoCaption(sample.caption);
                  }}
                  className={`p-1.5 rounded-xl border text-left transition ${
                    photoUrl === sample.url
                      ? 'border-teal-500 ring-2 ring-teal-500/30'
                      : 'border-slate-200 hover:border-slate-300'
                  }`}
                >
                  <img
                    src={sample.url}
                    alt={sample.name}
                    className="w-full h-16 object-cover rounded-lg"
                  />
                  <div className="text-[10px] font-medium text-slate-700 mt-1 line-clamp-1">
                    {sample.name}
                  </div>
                </button>
              ))}
            </div>
          </div>

          <div className="flex items-center gap-3">
            <label className="flex items-center gap-2 px-3 py-2 rounded-xl bg-slate-100 hover:bg-slate-200 text-slate-700 font-semibold text-xs cursor-pointer border border-slate-200 transition">
              <Camera className="w-4 h-4 text-teal-600" />
              <span>Upload Custom Image</span>
              <input
                type="file"
                accept="image/*"
                onChange={handleFileUpload}
                className="hidden"
              />
            </label>
            <span className="text-[11px] text-slate-500">
              {photoCaption || 'Max 5MB (JPG, PNG, WebP)'}
            </span>
          </div>

          {photoUrl && (
            <div className="relative rounded-xl overflow-hidden border border-slate-200 max-w-sm">
              <img src={photoUrl} alt="Incident preview" className="w-full h-44 object-cover" />
              <div className="absolute bottom-0 inset-x-0 bg-slate-900/80 p-2 text-white text-[11px]">
                {photoCaption}
              </div>
            </div>
          )}
        </div>

        {/* Explainable Priority Score Preview Card */}
        {explainablePriority && (
          <div className="bg-slate-900 text-white rounded-2xl p-5 border border-slate-800 space-y-3">
            <div className="flex items-center justify-between">
              <div className="flex items-center gap-2">
                <Sparkles className="w-4 h-4 text-teal-400" />
                <span className="text-xs font-bold uppercase tracking-wider text-teal-300">
                  Explainable Priority Score Preview
                </span>
              </div>
              <div className="flex items-center gap-2">
                <span className="text-xl font-black text-white">
                  {explainablePriority.totalScore}/100
                </span>
                <span className="px-2 py-0.5 rounded text-[10px] font-bold uppercase bg-teal-500 text-slate-950">
                  {explainablePriority.priorityBand}
                </span>
              </div>
            </div>

            <div className="w-full bg-slate-800 rounded-full h-2 overflow-hidden">
              <div
                className="bg-gradient-to-r from-teal-400 to-rose-400 h-2 rounded-full transition-all duration-300"
                style={{ width: `${explainablePriority.totalScore}%` }}
              />
            </div>

            <p className="text-[11px] text-slate-300">
              {explainablePriority.summaryExplanation}
            </p>

            <div className="grid grid-cols-2 sm:grid-cols-3 gap-2 pt-1 text-[11px]">
              <div className="bg-slate-800/80 p-2 rounded-lg">
                <div className="text-slate-400">Safety Impact:</div>
                <div className="font-semibold text-white">
                  {explainablePriority.factors.safetyImpact} / 25 pts
                </div>
              </div>
              <div className="bg-slate-800/80 p-2 rounded-lg">
                <div className="text-slate-400">Issue Severity:</div>
                <div className="font-semibold text-white">
                  {explainablePriority.factors.severity} / 20 pts
                </div>
              </div>
              <div className="bg-slate-800/80 p-2 rounded-lg">
                <div className="text-slate-400">Civic Recurrence:</div>
                <div className="font-semibold text-amber-300">
                  {explainablePriority.factors.recurrenceHistory} / 15 pts
                </div>
              </div>
            </div>
          </div>
        )}

        {/* Reporter Privacy & Submission */}
        <div className="flex flex-col sm:flex-row items-center justify-between gap-4 pt-2">
          <label className="flex items-center gap-2 text-xs text-slate-700 cursor-pointer">
            <input
              type="checkbox"
              checked={isAnonymous}
              onChange={(e) => setIsAnonymous(e.target.checked)}
              className="rounded text-teal-600 focus:ring-teal-500 w-4 h-4"
            />
            <span>Report anonymously (Hides name & contact on public community feed)</span>
          </label>

          <button
            type="submit"
            disabled={isSubmitting}
            className="w-full sm:w-auto px-8 py-3.5 rounded-xl bg-teal-500 hover:bg-teal-400 text-slate-950 font-bold text-sm shadow-lg shadow-teal-500/25 transition active:scale-95 disabled:opacity-50 cursor-pointer"
          >
            {isSubmitting ? 'Submitting & Computing...' : t.formSubmitBtn}
          </button>
        </div>
      </form>
    </div>
  );
};
