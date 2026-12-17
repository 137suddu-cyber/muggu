import React, { useState } from 'react';
import { X, Upload, Sparkles } from 'lucide-react';
import { MUGGU_CATEGORIES } from '../data/mockData';

export default function SubmitEntryModal({
  contests,
  defaultContestId,
  prefilledImage,
  prefilledDotSpec,
  onSubmit,
  onClose
}) {
  const [contestId, setContestId] = useState(defaultContestId || (contests[0] ? contests[0].id : ''));
  const [title, setTitle] = useState('');
  const [titleTelugu, setTitleTelugu] = useState('');
  const [artistName, setArtistName] = useState('');
  const [location, setLocation] = useState('');
  const [category, setCategory] = useState('Sikku / Melikalu');
  const [dotSpec, setDotSpec] = useState(prefilledDotSpec || '5 to 1 Interlaced (Sandhu Chukkalu)');
  const [materialsUsed, setMaterialsUsed] = useState('Rice powder (Biyyapu Pindi), Geru / Kaavi border');
  const [description, setDescription] = useState('');
  const [imagePreview, setImagePreview] = useState(prefilledImage || '');
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [errorMsg, setErrorMsg] = useState('');

  const handleImageFileChange = (e) => {
    const file = e.target.files[0];
    if (file) {
      setErrorMsg('');
      const reader = new FileReader();
      reader.onloadend = () => {
        setImagePreview(reader.result);
      };
      reader.readAsDataURL(file);
    }
  };

  const handleSubmit = (e) => {
    e.preventDefault();
    if (!title || !artistName || !imagePreview) {
      setErrorMsg('Please provide a title, your name, and an image of your Muggu artwork.');
      return;
    }

    setIsSubmitting(true);
    const newEntry = {
      id: `entry-${Date.now()}`,
      contestId,
      title,
      titleTelugu,
      artistName,
      location: location || 'Andhra / Telangana',
      category,
      dotSpec,
      materialsUsed,
      description: description || 'A handcrafted festive floor art submission honoring cultural heritage.',
      imageUrl: imagePreview,
      votes: 1,
      juryScore: null,
      createdAt: new Date().toISOString()
    };

    setTimeout(() => {
      onSubmit(newEntry);
      setIsSubmitting(false);
      onClose();
    }, 400);
  };

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-stone-950/80 backdrop-blur-sm overflow-y-auto" onClick={onClose}>
      <div
        className="bg-white w-full max-w-2xl rounded-3xl overflow-hidden shadow-2xl border border-stone-200 my-8 relative animate-in fade-in zoom-in-95 duration-200"
        onClick={e => e.stopPropagation()}
      >
        <div className="p-6 bg-gradient-to-r from-orange-600 via-amber-600 to-red-700 text-white flex items-center justify-between">
          <div>
            <div className="flex items-center gap-2 text-xs font-semibold uppercase tracking-wider text-amber-200 mb-1">
              <Sparkles className="w-3.5 h-3.5" /> Participant Registration
            </div>
            <h2 className="text-xl font-bold font-serif">Enter Muggu Contest (పోటీకి ప్రవేశం)</h2>
          </div>
          <button
            onClick={onClose}
            className="w-8 h-8 rounded-full bg-white/20 hover:bg-white/30 flex items-center justify-center text-white transition"
          >
            <X className="w-4 h-4" />
          </button>
        </div>

        <form onSubmit={handleSubmit} className="p-6 space-y-4 max-h-[75vh] overflow-y-auto">
          {errorMsg && (
            <div className="bg-rose-50 border border-rose-200 text-rose-700 text-xs font-medium px-3 py-2 rounded-xl">
              {errorMsg}
            </div>
          )}

          <div>
            <label className="block text-xs font-bold text-stone-700 uppercase tracking-wider mb-1">
              Select Contest <span className="text-red-500">*</span>
            </label>
            <select
              value={contestId}
              onChange={e => setContestId(e.target.value)}
              className="w-full bg-stone-50 border border-stone-200 rounded-xl p-3 text-sm font-semibold text-stone-800 outline-none focus:ring-2 focus:ring-orange-500"
              required
            >
              {contests.map(c => (
                <option key={c.id} value={c.id}>
                  {c.title} ({c.status})
                </option>
              ))}
            </select>
          </div>

          <div>
            <label className="block text-xs font-bold text-stone-700 uppercase tracking-wider mb-1">
              Muggu Artwork / Photo <span className="text-red-500">*</span>
            </label>

            {imagePreview ? (
              <div className="relative rounded-2xl overflow-hidden border border-stone-300 aspect-16/9 bg-stone-100 flex items-center justify-center">
                <img src={imagePreview} alt="Preview" className="w-full h-full object-contain" />
                <button
                  type="button"
                  onClick={() => setImagePreview('')}
                  className="absolute top-3 right-3 bg-red-600 text-white text-xs px-3 py-1.5 rounded-xl font-semibold shadow hover:bg-red-700 transition"
                >
                  Change Photo
                </button>
              </div>
            ) : (
              <label className="border-2 border-dashed border-stone-300 hover:border-orange-500 rounded-2xl p-6 flex flex-col items-center justify-center cursor-pointer bg-stone-50 hover:bg-orange-50/40 transition">
                <Upload className="w-8 h-8 text-orange-600 mb-2" />
                <span className="text-sm font-bold text-stone-700">Upload Muggu Photo or Sketch</span>
                <span className="text-xs text-stone-500 mt-0.5">PNG, JPG, or WEBP from camera/gallery</span>
                <input
                  type="file"
                  accept="image/*"
                  onChange={handleImageFileChange}
                  className="hidden"
                />
              </label>
            )}
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            <div>
              <label className="block text-xs font-bold text-stone-700 uppercase tracking-wider mb-1">
                Artwork Title <span className="text-red-500">*</span>
              </label>
              <input
                type="text"
                value={title}
                onChange={e => setTitle(e.target.value)}
                placeholder="e.g. Navagraha Endless Brahma Mudi"
                className="w-full bg-stone-50 border border-stone-200 rounded-xl p-3 text-sm text-stone-800 outline-none focus:ring-2 focus:ring-orange-500"
                required
              />
            </div>

            <div>
              <label className="block text-xs font-bold text-stone-700 uppercase tracking-wider mb-1">
                Telugu Title (Optional)
              </label>
              <input
                type="text"
                value={titleTelugu}
                onChange={e => setTitleTelugu(e.target.value)}
                placeholder="e.g. నవగ్రహ అఖండ ముగ్గు"
                className="w-full bg-stone-50 border border-stone-200 rounded-xl p-3 text-sm text-stone-800 outline-none focus:ring-2 focus:ring-orange-500"
              />
            </div>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            <div>
              <label className="block text-xs font-bold text-stone-700 uppercase tracking-wider mb-1">
                Artist Name(s) <span className="text-red-500">*</span>
              </label>
              <input
                type="text"
                value={artistName}
                onChange={e => setArtistName(e.target.value)}
                placeholder="e.g. Smt. Lakshmi & Ananya"
                className="w-full bg-stone-50 border border-stone-200 rounded-xl p-3 text-sm text-stone-800 outline-none focus:ring-2 focus:ring-orange-500"
                required
              />
            </div>

            <div>
              <label className="block text-xs font-bold text-stone-700 uppercase tracking-wider mb-1">
                Town / City / State
              </label>
              <input
                type="text"
                value={location}
                onChange={e => setLocation(e.target.value)}
                placeholder="e.g. Rajahmundry, Andhra Pradesh"
                className="w-full bg-stone-50 border border-stone-200 rounded-xl p-3 text-sm text-stone-800 outline-none focus:ring-2 focus:ring-orange-500"
              />
            </div>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            <div>
              <label className="block text-xs font-bold text-stone-700 uppercase tracking-wider mb-1">
                Category
              </label>
              <select
                value={category}
                onChange={e => setCategory(e.target.value)}
                className="w-full bg-stone-50 border border-stone-200 rounded-xl p-3 text-sm text-stone-800 outline-none focus:ring-2 focus:ring-orange-500"
              >
                {MUGGU_CATEGORIES.filter(c => c !== 'All Categories').map(c => (
                  <option key={c} value={c}>{c}</option>
                ))}
              </select>
            </div>

            <div>
              <label className="block text-xs font-bold text-stone-700 uppercase tracking-wider mb-1">
                Dot Spec / Chukkala Count
              </label>
              <input
                type="text"
                value={dotSpec}
                onChange={e => setDotSpec(e.target.value)}
                placeholder="e.g. 5 to 1 Sandhu, or 11x11 Ner"
                className="w-full bg-stone-50 border border-stone-200 rounded-xl p-3 text-sm text-stone-800 outline-none focus:ring-2 focus:ring-orange-500"
              />
            </div>
          </div>

          <div>
            <label className="block text-xs font-bold text-stone-700 uppercase tracking-wider mb-1">
              Materials Used
            </label>
            <input
              type="text"
              value={materialsUsed}
              onChange={e => setMaterialsUsed(e.target.value)}
              placeholder="e.g. Raw Rice Powder, Geru / Kaavi border, Turmeric, Kumkum"
              className="w-full bg-stone-50 border border-stone-200 rounded-xl p-3 text-sm text-stone-800 outline-none focus:ring-2 focus:ring-orange-500"
            />
          </div>

          <div>
            <label className="block text-xs font-bold text-stone-700 uppercase tracking-wider mb-1">
              Story, Symbolism & Cultural Significance
            </label>
            <textarea
              rows={3}
              value={description}
              onChange={e => setDescription(e.target.value)}
              placeholder="Explain the pattern flow, inspiration, family heritage or festival symbolism..."
              className="w-full bg-stone-50 border border-stone-200 rounded-xl p-3 text-sm text-stone-800 outline-none focus:ring-2 focus:ring-orange-500"
            />
          </div>

          <div className="pt-4 border-t border-stone-200 flex items-center justify-end gap-3">
            <button
              type="button"
              onClick={onClose}
              className="px-5 py-2.5 rounded-xl border border-stone-300 text-stone-600 text-sm font-semibold hover:bg-stone-50 transition"
            >
              Cancel
            </button>
            <button
              type="submit"
              disabled={isSubmitting}
              className="flex items-center gap-2 bg-gradient-to-r from-orange-600 to-amber-600 hover:from-orange-500 hover:to-amber-500 text-white font-bold px-6 py-2.5 rounded-xl shadow-md transition disabled:opacity-50"
            >
              <Sparkles className="w-4 h-4 text-amber-200" />
              <span>{isSubmitting ? 'Registering...' : 'Submit Entry to Contest'}</span>
            </button>
          </div>
        </form>
      </div>
    </div>
  );
}
