import React from "react";
import { Camera, MapPin, Upload, Sparkles, FileText, Check } from "lucide-react";
import { IssueCategory, IssueCriticality } from "../types";

interface ReportIssueFormProps {
  onSubmit: (data: {
    description: string;
    location: string;
    beforeImage: string; // Base64 or Unsplash URL
    reporterName: string;
  }) => Promise<void>;
  currentCitizenName: string;
}

// Preset Templates for Hackathon Reviewers to test the live Gemini integration in 1 click
const DEMO_TEMPLATES = [
  {
    id: "tpl-pothole",
    name: "School Pothole",
    label: "Pothole",
    description: "Deep pothole right near the primary school crosswalk. Cars are veering onto the sidewalk to avoid hitting it.",
    location: "415 Maple Ave, near Oakridge School gate",
    image: "https://images.unsplash.com/photo-1515162305285-0293e4767cc2?auto=format&fit=crop&q=80&w=800",
  },
  {
    id: "tpl-trash",
    name: "Illegal Waste Dump",
    label: "Garbage Pile",
    description: "Large heap of commercial garbage bags, construction drywall debris, and old pallets dumped illegally near the cycle highway.",
    location: "S Greenway Corridor, near marker 24",
    image: "https://images.unsplash.com/photo-1611284446314-60a58ac0deb9?auto=format&fit=crop&q=80&w=800",
  },
  {
    id: "tpl-leak",
    name: "Sidewalk Water Pipe Burst",
    label: "Water Leakage",
    description: "Water gushing high into the air from a cracked utility access cover, creating deep pools and making the road dangerously slippery.",
    location: "Corner of Broadway & 42nd St",
    image: "https://images.unsplash.com/photo-1542013936693-8848e5744a70?auto=format&fit=crop&q=80&w=800",
  },
  {
    id: "tpl-light",
    name: "Out Streetlight",
    label: "Broken Light",
    description: "Main streetlight at the high-speed junction is completely dead. Drivers can barely see pedestrians trying to cross the lanes.",
    location: "Junction 5, Northbound exit ramp",
    image: "https://images.unsplash.com/photo-1517059224940-d4af9eec41b7?auto=format&fit=crop&q=80&w=800",
  }
];

export default function ReportIssueForm({ onSubmit, currentCitizenName }: ReportIssueFormProps) {
  const [description, setDescription] = React.useState("");
  const [location, setLocation] = React.useState("");
  const [beforeImage, setBeforeImage] = React.useState("");
  const [isSubmitting, setIsSubmitting] = React.useState(false);
  const [dragActive, setDragActive] = React.useState(false);
  const [selectedTemplate, setSelectedTemplate] = React.useState<string | null>(null);

  // Apply a demo template instantly
  const applyTemplate = (tpl: typeof DEMO_TEMPLATES[0]) => {
    setDescription(tpl.description);
    setLocation(tpl.location);
    setBeforeImage(tpl.image);
    setSelectedTemplate(tpl.id);
  };

  // Convert uploaded files to base64
  const handleImageFile = (file: File) => {
    if (file) {
      const reader = new FileReader();
      reader.onloadend = () => {
        setBeforeImage(reader.result as string);
        setSelectedTemplate(null); // Clear selected template since custom photo uploaded
      };
      reader.readAsDataURL(file);
    }
  };

  const handleFileChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (file) handleImageFile(file);
  };

  const handleDrag = (e: React.DragEvent) => {
    e.preventDefault();
    e.stopPropagation();
    if (e.type === "dragenter" || e.type === "dragover") {
      setDragActive(true);
    } else if (e.type === "dragleave") {
      setDragActive(false);
    }
  };

  const handleDrop = (e: React.DragEvent) => {
    e.preventDefault();
    e.stopPropagation();
    setDragActive(false);
    if (e.dataTransfer.files && e.dataTransfer.files[0]) {
      handleImageFile(e.dataTransfer.files[0]);
    }
  };

  const handleFormSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!description.trim() || !location.trim() || !beforeImage) return;

    setIsSubmitting(true);
    try {
      await onSubmit({
        description: description.trim(),
        location: location.trim(),
        beforeImage,
        reporterName: currentCitizenName,
      });

      // Reset form after successful submit
      setDescription("");
      setLocation("");
      setBeforeImage("");
      setSelectedTemplate(null);
    } catch (err) {
      console.error(err);
    } finally {
      setIsSubmitting(false);
    }
  };

  return (
    <div className="rounded-2xl border border-slate-200 bg-white p-6 shadow-sm" id="report-issue-form-root">
      <div className="border-b border-slate-100 pb-4 mb-5" id="form-header-container">
        <h3 className="font-display text-lg font-extrabold tracking-tight text-slate-800 flex items-center gap-2">
          <Camera className="h-5 w-5 text-indigo-600" />
          Report Infrastructure Issue
        </h3>
        <p className="text-xs text-slate-500 mt-1">
          Submit photos and location. Gemini AI will instantly calculate criticality and route the ticket.
        </p>
      </div>

      {/* One-Click Hackathon Quick Presets */}
      <div className="mb-6 rounded-xl bg-indigo-50/50 border border-indigo-100 p-4" id="quick-presets-box">
        <span className="text-[10px] font-bold uppercase tracking-wider text-indigo-700 block mb-2.5 flex items-center gap-1">
          <Sparkles className="h-3 w-3 animate-spin" />
          One-Click Demo Templates (Recommended for Instant Live Gemini Testing)
        </span>
        <div className="grid grid-cols-2 gap-2 sm:grid-cols-4" id="templates-grid">
          {DEMO_TEMPLATES.map((tpl) => (
            <button
              id={`btn-tpl-${tpl.id}`}
              key={tpl.id}
              type="button"
              onClick={() => applyTemplate(tpl)}
              className={`group flex flex-col items-center justify-between rounded-lg border p-2.5 text-center transition-all ${
                selectedTemplate === tpl.id
                  ? "bg-indigo-600 border-indigo-600 text-white shadow-sm"
                  : "bg-white border-slate-200 text-slate-700 hover:border-indigo-300 hover:bg-slate-50"
              }`}
            >
              <div className="relative mb-2 h-10 w-full rounded overflow-hidden" id={`tpl-image-preview-${tpl.id}`}>
                <img src={tpl.image} alt={tpl.label} className="h-full w-full object-cover" />
                <div className="absolute inset-0 bg-black/10 group-hover:bg-transparent" />
              </div>
              <span className="text-[10px] font-bold block truncate w-full">{tpl.name}</span>
            </button>
          ))}
        </div>
      </div>

      {/* Main Reporting Form */}
      <form onSubmit={handleFormSubmit} className="space-y-4" id="civicfix-reporting-form">
        {/* Reporter Meta Line */}
        <div className="grid grid-cols-1 gap-4 sm:grid-cols-2" id="reporter-meta-row">
          <div id="reporter-name-field">
            <label className="block text-xs font-semibold text-slate-700 mb-1">
              Reporter Name
            </label>
            <div className="flex h-9 items-center rounded-lg border border-slate-200 bg-slate-50 px-3 text-xs text-slate-600 font-medium">
              {currentCitizenName} (logged in)
            </div>
          </div>

          <div id="location-input-field">
            <label className="block text-xs font-semibold text-slate-700 mb-1 flex items-center gap-1">
              <MapPin className="h-3.5 w-3.5 text-indigo-500" />
              Incident Location *
            </label>
            <input
              id="input-location"
              type="text"
              required
              placeholder="e.g., 405 Pine Blvd or Corner of 5th Ave"
              value={location}
              onChange={(e) => {
                setLocation(e.target.value);
                setSelectedTemplate(null);
              }}
              className="h-9 w-full rounded-lg border border-slate-200 bg-white px-3 text-xs text-slate-800 placeholder-slate-400 focus:border-indigo-500 focus:outline-none focus:ring-1 focus:ring-indigo-500"
            />
          </div>
        </div>

        {/* Issue Description */}
        <div id="description-field">
          <label className="block text-xs font-semibold text-slate-700 mb-1 flex items-center gap-1">
            <FileText className="h-3.5 w-3.5 text-indigo-500" />
            Detailed Description *
          </label>
          <textarea
            id="input-description"
            required
            rows={3}
            placeholder="Provide context (e.g., severity, hazards, location markers, impact on residents)..."
            value={description}
            onChange={(e) => {
              setDescription(e.target.value);
              setSelectedTemplate(null);
            }}
            className="w-full rounded-lg border border-slate-200 bg-white p-3 text-xs text-slate-800 placeholder-slate-400 focus:border-indigo-500 focus:outline-none focus:ring-1 focus:ring-indigo-500"
          />
        </div>

        {/* Drag & Drop File Upload Area */}
        <div id="before-image-field">
          <label className="block text-xs font-semibold text-slate-700 mb-1">
            Before Repair Photo *
          </label>
          
          <div
            id="drag-drop-zone"
            onDragEnter={handleDrag}
            onDragOver={handleDrag}
            onDragLeave={handleDrag}
            onDrop={handleDrop}
            className={`relative rounded-xl border-2 border-dashed p-6 text-center transition-all ${
              dragActive
                ? "border-indigo-500 bg-indigo-50/20"
                : beforeImage
                ? "border-emerald-300 bg-emerald-50/10"
                : "border-slate-300 bg-slate-50 hover:bg-slate-50/60"
            }`}
          >
            {beforeImage ? (
              <div className="flex flex-col items-center space-y-3" id="photo-loaded-state">
                <div className="relative h-28 w-44 rounded-lg overflow-hidden border border-slate-200 shadow-sm" id="form-before-preview">
                  <img src={beforeImage} alt="Before Preview" className="h-full w-full object-cover" />
                  <button
                    id="btn-remove-before-photo"
                    type="button"
                    onClick={() => {
                      setBeforeImage("");
                      setSelectedTemplate(null);
                    }}
                    className="absolute top-1 right-1 bg-slate-900/80 text-white rounded-full h-5 w-5 flex items-center justify-center text-xs font-bold hover:bg-slate-950 transition-colors"
                  >
                    ×
                  </button>
                </div>
                <p className="text-xs font-semibold text-emerald-600 flex items-center gap-1 justify-center">
                  <Check className="h-3.5 w-3.5" />
                  Photo registered successfully
                </p>
                <p className="text-[10px] text-slate-400">
                  Click '×' on the photo to clear and upload a custom image.
                </p>
              </div>
            ) : (
              <div className="flex flex-col items-center justify-center space-y-2.5" id="photo-empty-state">
                <div className="rounded-full bg-slate-100 p-3 text-slate-400">
                  <Upload className="h-5 w-5" />
                </div>
                <div className="text-xs text-slate-500">
                  <span className="font-bold text-indigo-600 hover:underline cursor-pointer relative">
                    Click to select file
                    <input
                      id="input-before-image"
                      type="file"
                      accept="image/*"
                      onChange={handleFileChange}
                      className="absolute inset-0 opacity-0 cursor-pointer w-full h-full"
                    />
                  </span>{" "}
                  or drag and drop here
                </div>
                <p className="text-[10px] text-slate-400">Supports PNG, JPG, or WEBP formats up to 10MB</p>
              </div>
            )}
          </div>
        </div>

        {/* Submit button */}
        <div className="pt-2" id="submit-button-container">
          <button
            id="btn-submit-issue"
            type="submit"
            disabled={isSubmitting || !description.trim() || !location.trim() || !beforeImage}
            className={`w-full rounded-xl bg-indigo-600 py-2.5 text-center text-xs font-bold text-white shadow shadow-indigo-100 hover:bg-indigo-700 transition-all flex items-center justify-center gap-2 ${
              (isSubmitting || !description.trim() || !location.trim() || !beforeImage) && "opacity-50 cursor-not-allowed"
            }`}
          >
            {isSubmitting ? (
              <>
                <svg className="animate-spin h-4 w-4 text-white" fill="none" viewBox="0 0 24 24">
                  <circle className="opacity-25" cx="12" cy="12" r="10" stroke="currentColor" strokeWidth="4"></circle>
                  <path className="opacity-75" fill="currentColor" d="M4 12a8 8 0 018-8V0C5.373 0 0 5.373 0 12h4zm2 5.291A7.962 7.962 0 014 12H0c0 3.042 1.135 5.824 3 7.938l3-2.647z"></path>
                </svg>
                <span>Analyzing Issue with Gemini AI...</span>
              </>
            ) : (
              <>
                <Sparkles className="h-4 w-4" />
                <span>Submit & Auto-Analyze with Gemini AI</span>
              </>
            )}
          </button>
        </div>
      </form>
    </div>
  );
}
