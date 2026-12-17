import React from 'react';
import { BookOpen, Sparkles, Sun, CheckCircle } from 'lucide-react';

export default function HeritageGuide() {
  const sections = [
    {
      title: 'Chukkalu (చుక్కలు) — The Dot Framework',
      subtitle: 'Straight Grids vs Interlaced Coordinates',
      desc: 'Dots represent cosmic constellations and earthly coordinate anchors. There are two primary types: Ner Chukkalu (Straight grid where dots sit aligned in orthogonal rows) and Sandhu Chukkalu (Interlaced/rhombic dots where each row nests in the spaces of the preceding row, e.g. 5-3-1 or 7-1).',
      badge: 'Geometry'
    },
    {
      title: 'Sikku & Brahma Mudi (బ్రహ్మముడి) — The Endless Knot',
      subtitle: 'Eulerian Paths & Mathematical Loops',
      desc: 'The purest form of traditional floor art where a continuous unbroken line weaves *around* dots without intersecting directly or breaking continuity. In ancient folklore, these infinite knot designs prevent negative energy from entering the thresholds while welcoming auspicious prosperity.',
      badge: 'Knot Theory'
    },
    {
      title: 'Ratham Muggu (రథం ముగ్గు) — Chariot of the Sun',
      subtitle: 'Sankranti & Rathasapthami Symbolism',
      desc: 'During Dhanurmasam and the winter harvest festival, grand chariots (Rathams) are drawn facing East. Flanked by ornate chariot ropes, sugarcane stalks, and festive flags, the design welcomes Surya Bhagavan as the sun enters Makara Rasi (Capricorn).',
      badge: 'Festive'
    },
    {
      title: 'Gobbemmalu (గొబ్బెమ్మలు) & Pumpkin Blossoms',
      subtitle: 'Goddess Gauri & Nature Reverence',
      desc: 'Small consecrated cow-dung cones decorated with turmeric, kumkum, and golden yellow Gummadi (pumpkin) blossoms are placed within the central lotuses of the muggu, with young women dancing around them singing traditional folk songs.',
      badge: 'Tradition'
    },
    {
      title: 'Kaavi / Geru (కావి అంచు) — The Sacred Red Border',
      subtitle: 'Terracotta Protection & Visual Contrast',
      desc: 'Red terracotta earth (Kaavi / Geru) is painted along the outer margins of the white rice flour pattern. Culturally, it signifies Mother Earth and provides stunning optical contrast that elevates the luminosity of the white contours.',
      badge: 'Aesthetics'
    },
    {
      title: 'Ecological Purpose — Feeding Living Beings',
      subtitle: 'Bhuta Yajna in Daily Life',
      desc: 'Authentic muggus are drawn with unpolished, coarsely ground rice flour (Biyyapu Pindi). As family members wake up at dawn, ants, birds, and small creatures feed on the rice flour, making the doorstep floor art a silent daily act of charity (Dana).',
      badge: 'Eco-Philosophy'
    }
  ];

  const contestTips = [
    'Always wash and dampen the courtyard surface before drawing to enhance flour adhesion.',
    'Keep your thumb and index finger fluid when dispensing rice flour to maintain uniform line thickness.',
    'Plan the dot matrix with strict equidistant spacing — symmetry is the #1 judging criterion in contests.',
    'In Sikku / Melikala contests, ensure lines make smooth graceful loops rather than sharp angular turns.',
    'Frame your creation with crisp Kaavi borders to give it high-contrast photographic clarity.'
  ];

  return (
    <div className="max-w-5xl mx-auto space-y-8">
      <div className="bg-gradient-to-r from-amber-700 via-orange-800 to-red-900 text-white rounded-3xl p-8 sm:p-10 shadow-xl border border-amber-600/30">
        <div className="inline-flex items-center gap-2 bg-amber-400/20 px-3.5 py-1 rounded-full text-xs font-semibold text-amber-300 uppercase tracking-wider mb-3">
          <BookOpen className="w-3.5 h-3.5" /> Cultural Heritage & Art History
        </div>
        <h1 className="text-3xl sm:text-4xl font-bold font-serif">The Heritage of Muggu & Rangavalli</h1>
        <p className="mt-2 text-amber-100/90 text-sm sm:text-base max-w-3xl font-light leading-relaxed">
          More than decorative floor art, <em>Muggu</em> (Telugu) and <em>Kolam</em> (Tamil) embody sacred mathematics, symmetry, hospitality, and ecological balance passed down lovingly through countless generations.
        </p>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
        {sections.map((sec, idx) => (
          <div key={idx} className="bg-white rounded-3xl p-6 border border-stone-200/90 shadow-sm hover:shadow-md transition">
            <div className="flex items-center justify-between mb-3">
              <span className="text-[11px] font-bold text-orange-700 bg-orange-50 px-2.5 py-0.5 rounded-full border border-orange-200">
                {sec.badge}
              </span>
              <Sparkles className="w-4 h-4 text-amber-400" />
            </div>
            <h3 className="text-lg font-bold font-serif text-stone-900">{sec.title}</h3>
            <p className="text-xs font-semibold text-amber-800 mt-0.5 mb-2">{sec.subtitle}</p>
            <p className="text-stone-600 text-xs sm:text-sm leading-relaxed">{sec.desc}</p>
          </div>
        ))}
      </div>

      <div className="bg-stone-900 text-white rounded-3xl p-6 sm:p-8 border border-amber-500/30 space-y-4">
        <div className="flex items-center gap-2 text-amber-400 text-xs font-bold uppercase tracking-wider">
          <Sun className="w-4 h-4" /> Grandmaster Tips for Muggu Contest Participants
        </div>
        <h3 className="text-xl sm:text-2xl font-bold font-serif text-amber-100">
          How State Judges Score Winning Submissions
        </h3>

        <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 pt-2">
          {contestTips.map((tip, idx) => (
            <div key={idx} className="flex items-start gap-2.5 bg-stone-800/80 p-3.5 rounded-2xl border border-stone-700">
              <CheckCircle className="w-4 h-4 text-emerald-400 shrink-0 mt-0.5" />
              <span className="text-xs text-stone-200 leading-relaxed">{tip}</span>
            </div>
          ))}
        </div>
      </div>
    </div>
  );
}
