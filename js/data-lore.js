/**
 * Jyotish Vidya Peeth — Classical Vedic Lore Database
 * 12 Rashis, 9 Navagrahas, 27 Nakshatras (with 108 Padas), and 12 Bhavas.
 */
(function (global) {
  'use strict';

  const RASHIS = [
    {
      index: 0, id: 'Mesha', english: 'Aries', devanagari: 'मेष', symbol: 'मेष',
      ruler: 'Mars', element: 'Agni (Fire)', modality: 'Chara (Movable)', gender: 'Male / Odd',
      direction: 'East', bodyParts: 'Head, Brain, Forehead, Eyes',
      nakshatras: ['Ashwini (4 Padas)', 'Bharani (4 Padas)', 'Krittika (Pada 1)'],
      color: 'Crimson / Coral Red', luckyNumbers: [1, 9],
      traits: 'Pioneering, courageous, impulsive, independent, decisive, protective',
      sutra: 'Charah Agni-tatwah Pitthaprakritih Mesho — Movable fiery sign ruled by Mangala, initiating action.'
    },
    {
      index: 1, id: 'Vrishabha', english: 'Taurus', devanagari: 'वृषभ', symbol: 'वृष',
      ruler: 'Venus', element: 'Prithvi (Earth)', modality: 'Sthira (Fixed)', gender: 'Female / Even',
      direction: 'South', bodyParts: 'Face, Throat, Neck, Vocal Cords, Lower Jaw',
      nakshatras: ['Krittika (Padas 2-4)', 'Rohini (4 Padas)', 'Mrigashira (Padas 1-2)'],
      color: 'Ivory White / Pastel Emerald', luckyNumbers: [2, 6],
      traits: 'Steadfast, artistic, sensual, resource-building, loyal, patient yet stubborn',
      sutra: 'Sthirah Prithvi-tatwah Bhargava-adhipatyah — Fixed earthy sign of abundance, arts, and sustenance.'
    },
    {
      index: 2, id: 'Mithuna', english: 'Gemini', devanagari: 'मिथुन', symbol: 'मिथुन',
      ruler: 'Mercury', element: 'Vayu (Air)', modality: 'Dwiswabhava (Dual)', gender: 'Male / Odd',
      direction: 'West', bodyParts: 'Shoulders, Arms, Hands, Lungs, Nervous System',
      nakshatras: ['Mrigashira (Padas 3-4)', 'Ardra (4 Padas)', 'Punarvasu (Padas 1-3)'],
      color: 'Emerald Green / Saffron-Yellow', luckyNumbers: [3, 5],
      traits: 'Articulate, curious, analytical, adaptable, witty, communicative',
      sutra: 'Dwiswabhavo Vayu-tatwah Budha-swami — Dual airy sign of intellect, commerce, and dialogue.'
    },
    {
      index: 3, id: 'Karka', english: 'Cancer', devanagari: 'कर्क', symbol: 'कर्क',
      ruler: 'Moon', element: 'Jala (Water)', modality: 'Chara (Movable)', gender: 'Female / Even',
      direction: 'North', bodyParts: 'Chest, Heart, Breasts, Stomach, Lungs',
      nakshatras: ['Punarvasu (Pada 4)', 'Pushya (4 Padas)', 'Ashlesha (4 Padas)'],
      color: 'Pearl White / Silver', luckyNumbers: [2, 7],
      traits: 'Nurturing, intuitive, protective, emotionally deep, home-centered, perceptive',
      sutra: 'Charah Jala-tatwah Chandra-kshetram — Movable watery sign of Matru-bhava, mind, and nourishment.'
    },
    {
      index: 4, id: 'Simha', english: 'Leo', devanagari: 'सिंह', symbol: 'सिंह',
      ruler: 'Sun', element: 'Agni (Fire)', modality: 'Sthira (Fixed)', gender: 'Male / Odd',
      direction: 'East', bodyParts: 'Upper Abdomen, Spine, Heart, Solar Plexus',
      nakshatras: ['Magha (4 Padas)', 'Purva Phalguni (4 Padas)', 'Uttara Phalguni (Pada 1)'],
      color: 'Saffron Gold / Ruby', luckyNumbers: [1, 4],
      traits: 'Dignified, authoritative, generous, creative, sovereign, proud',
      sutra: 'Sthirah Agni-tatwah Suryasya Moolatrikonam — Fixed royal fire of Dharma, Atma, and leadership.'
    },
    {
      index: 5, id: 'Kanya', english: 'Virgo', devanagari: 'कन्या', symbol: 'कन्या',
      ruler: 'Mercury', element: 'Prithvi (Earth)', modality: 'Dwiswabhava (Dual)', gender: 'Female / Even',
      direction: 'South', bodyParts: 'Intestines, Digestive Tract, Waist, Nervous Detail',
      nakshatras: ['Uttara Phalguni (Padas 2-4)', 'Hasta (4 Padas)', 'Chitra (Padas 1-2)'],
      color: 'Forest Green / Ochre', luckyNumbers: [5, 6],
      traits: 'Discriminating, meticulous, service-oriented, scholarly, healing, practical',
      sutra: 'Dwiswabhava Prithvi Budha-uchcha-kshetram — Dual earth where Budha attains Exaltation and analytical mastery.'
    },
    {
      index: 6, id: 'Tula', english: 'Libra', devanagari: 'तुला', symbol: 'तुला',
      ruler: 'Venus', element: 'Vayu (Air)', modality: 'Chara (Movable)', gender: 'Male / Odd',
      direction: 'West', bodyParts: 'Kidneys, Lower Back, Pelvis, Venous System',
      nakshatras: ['Chitra (Padas 3-4)', 'Swati (4 Padas)', 'Vishakha (Padas 1-3)'],
      color: 'Cream White / Rose Gold', luckyNumbers: [6, 9],
      traits: 'Diplomatic, fair-minded, aesthetic, relationship-oriented, balanced, commercial',
      sutra: 'Charah Vayu-tatwah Shani-uchcha-kshetram — Movable air of trade, justice, and partnership harmony.'
    },
    {
      index: 7, id: 'Vrishchika', english: 'Scorpio', devanagari: 'वृश्चिक', symbol: 'वृश्चिक',
      ruler: 'Mars', element: 'Jala (Water)', modality: 'Sthira (Fixed)', gender: 'Female / Even',
      direction: 'North', bodyParts: 'Reproductive Organs, Excretory Tract, Pelvis',
      nakshatras: ['Vishakha (Pada 4)', 'Anuradha (4 Padas)', 'Jyeshtha (4 Padas)'],
      color: 'Deep Maroon / Vermilion', luckyNumbers: [8, 9],
      traits: 'Intense, investigative, transformative, occult-minded, resilient, private',
      sutra: 'Sthirah Jala-tatwah Rahasya-Bhoomih — Fixed deep water of transformation, research, and Kundalini.'
    },
    {
      index: 8, id: 'Dhanu', english: 'Sagittarius', devanagari: 'धनु', symbol: 'धनु',
      ruler: 'Jupiter', element: 'Agni (Fire)', modality: 'Dwiswabhava (Dual)', gender: 'Male / Odd',
      direction: 'East', bodyParts: 'Thighs, Hips, Liver, Sciatic Nerve',
      nakshatras: ['Mula (4 Padas)', 'Purva Ashadha (4 Padas)', 'Uttara Ashadha (Pada 1)'],
      color: 'Turmeric Yellow / Sacred Saffron', luckyNumbers: [3, 9],
      traits: 'Philosophical, dharmic, optimistic, far-sighted, scholarly, freedom-loving',
      sutra: 'Dwiswabhava Agni-tatwah Guru-kshetram — Dual fire of higher wisdom, Dharma, and sacred teaching.'
    },
    {
      index: 9, id: 'Makara', english: 'Capricorn', devanagari: 'मकर', symbol: 'मकर',
      ruler: 'Saturn', element: 'Prithvi (Earth)', modality: 'Chara (Movable)', gender: 'Female / Even',
      direction: 'South', bodyParts: 'Knees, Joints, Bones, Teeth, Skin',
      nakshatras: ['Uttara Ashadha (Padas 2-4)', 'Shravana (4 Padas)', 'Dhanishta (Padas 1-2)'],
      color: 'Indigo Slate / Charcoal', luckyNumbers: [4, 8],
      traits: 'Disciplined, strategic, enduring, pragmatic, structure-building, patient',
      sutra: 'Charah Prithvi-tatwah Karma-kshetram — Movable earth of Karma, institutional endurance, and Mangala exaltation.'
    },
    {
      index: 10, id: 'Kumbha', english: 'Aquarius', devanagari: 'कुम्भ', symbol: 'कुम्भ',
      ruler: 'Saturn', element: 'Vayu (Air)', modality: 'Sthira (Fixed)', gender: 'Male / Odd',
      direction: 'West', bodyParts: 'Calves, Ankles, Circulatory System',
      nakshatras: ['Dhanishta (Padas 3-4)', 'Shatabhisha (4 Padas)', 'Purva Bhadrapada (Padas 1-3)'],
      color: 'Electric Blue / Violet', luckyNumbers: [4, 7],
      traits: 'Humanitarian, inventive, systemic, detached, non-conformist, scientific',
      sutra: 'Sthirah Vayu-tatwah Shani-Moolatrikonam — Fixed air of collective networks, innovation, and philosophical detachment.'
    },
    {
      index: 11, id: 'Meena', english: 'Pisces', devanagari: 'मीन', symbol: 'मीन',
      ruler: 'Jupiter', element: 'Jala (Water)', modality: 'Dwiswabhava (Dual)', gender: 'Female / Even',
      direction: 'North', bodyParts: 'Feet, Toes, Lymphatic System, Left Eye',
      nakshatras: ['Purva Bhadrapada (Pada 4)', 'Uttara Bhadrapada (4 Padas)', 'Revati (4 Padas)'],
      color: 'Marigold / Seafoam Gold', luckyNumbers: [3, 7],
      traits: 'Compassionate, contemplative, artistic, mystical, forgiving, boundless',
      sutra: 'Dwiswabhava Jala-tatwah Moksha-kshetram — Dual oceanic water of compassion, imagination, and Moksha.'
    }
  ];

  const PLANETS = {
    Sun: {
      id: 'Sun', sanskrit: 'Surya', devanagari: 'सूर्य', abbr: 'Su', symbol: '☉',
      nature: 'Natural Krura (Mild Malefic / Sattvic King)',
      element: 'Agni (Fire)', guna: 'Sattva', gender: 'Male',
      ownSigns: [4], moolatrikona: { sign: 4, start: 0, end: 20 },
      exaltation: { sign: 0, deg: 10 }, debilitation: { sign: 6, deg: 10 },
      digbalaHouse: 10,
      friends: ['Moon', 'Mars', 'Jupiter'], neutrals: ['Mercury'], enemies: ['Venus', 'Saturn'],
      specialAspects: [7],
      maturityAge: 22,
      karakatvas: 'Atma (Soul), Father, Authority, Vitality, Bones, Right Eye, Sovereign Leadership, Government, Fame',
      mantra: 'ॐ घृणि सूर्याय नमः (Om Ghrini Suryaya Namah)',
      gemstone: 'Ruby (Manikya) — Wear ONLY if Sun is functional benefic/Yogakaraka and free from 6/8/12 affliction.',
      gemShort: 'Ruby (Manikya)', metal: 'Gold or Copper', wearDay: 'Sunday morning (Shukla Paksha)', rudraksha: '1-Mukhi or 12-Mukhi Rudraksha',
      upaya: 'Offer water (Arghya) to the rising Sun in a copper vessel; practice truthfulness, honor father/mentors, donate wheat or copper on Sundays.',
      color: 'var(--planet-sun)'
    },
    Moon: {
      id: 'Moon', sanskrit: 'Chandra', devanagari: 'चन्द्र', abbr: 'Mo', symbol: '☽',
      nature: 'Natural Shubha when Waxing (Shukla); Vulnerable/Malefic when Waning near Amavasya',
      element: 'Jala (Water)', guna: 'Sattva', gender: 'Female',
      ownSigns: [3], moolatrikona: { sign: 1, start: 3, end: 30 },
      exaltation: { sign: 1, deg: 3 }, debilitation: { sign: 7, deg: 3 },
      digbalaHouse: 4,
      friends: ['Sun', 'Mercury'], neutrals: ['Mars', 'Jupiter', 'Venus', 'Saturn'], enemies: [],
      specialAspects: [7],
      maturityAge: 24,
      karakatvas: 'Manas (Mind), Mother, Emotions, Public Goodwill, Fluids, Blood, Left Eye, Home Peace, Nourishment, Travel over Water',
      mantra: 'ॐ सों सोमाय नमः (Om Som Somaya Namah)',
      gemstone: 'Natural Pearl (Moti) — Only if Moon is functional benefic; avoid if Moon rules 6th/8th/12th or creates Vish/Kemadruma intensification.',
      gemShort: 'Natural Pearl (Moti)', metal: 'Silver', wearDay: 'Monday morning (Shukla Paksha)', rudraksha: '2-Mukhi Rudraksha',
      upaya: 'Hydrate mindfully, meditate near calm water or moonlight, care for mother/elders, donate rice or milk on Mondays.',
      color: 'var(--planet-moon)'
    },
    Mars: {
      id: 'Mars', sanskrit: 'Mangala / Kuja', devanagari: 'मङ्गल', abbr: 'Ma', symbol: '♂',
      nature: 'Natural Malefic (Tamasic / Kshatriya Commander)',
      element: 'Agni (Fire)', guna: 'Tamas', gender: 'Male',
      ownSigns: [0, 7], moolatrikona: { sign: 0, start: 0, end: 12 },
      exaltation: { sign: 9, deg: 28 }, debilitation: { sign: 3, deg: 28 },
      digbalaHouse: 10,
      friends: ['Sun', 'Moon', 'Jupiter'], neutrals: ['Venus', 'Saturn'], enemies: ['Mercury'],
      specialAspects: [4, 7, 8],
      maturityAge: 28,
      karakatvas: 'Courage (Parakrama), Younger Siblings, Land & Real Estate, Surgery, Engineering, Martial Discipline, Blood Marrow, Willpower',
      mantra: 'ॐ क्रां क्रीं क्रौं सः भौमाय नमः (Om Kram Krim Kraum Sah Bhaumaya Namah)',
      gemstone: 'Red Coral (Moonga) — Recommended primarily for Cancer, Leo, Aries, Scorpio, Sagittarius, Pisces Lagnas after checking 6/8/12.',
      gemShort: 'Red Coral (Moonga)', metal: 'Copper or Gold', wearDay: 'Tuesday morning', rudraksha: '3-Mukhi Rudraksha',
      upaya: 'Channel energy into physical discipline/sports, practice patience before speech, donate red lentils (masoor) on Tuesdays.',
      color: 'var(--planet-mars)'
    },
    Mercury: {
      id: 'Mercury', sanskrit: 'Budha', devanagari: 'बुध', abbr: 'Me', symbol: '☿',
      nature: 'Chameleon Benefic (Benefic alone or with benefics; adopts malefic tone if tightly conjunct malefics)',
      element: 'Prithvi (Earth)', guna: 'Rajas', gender: 'Neutral',
      ownSigns: [2, 5], moolatrikona: { sign: 5, start: 15, end: 20 },
      exaltation: { sign: 5, deg: 15 }, debilitation: { sign: 11, deg: 15 },
      digbalaHouse: 1,
      friends: ['Sun', 'Venus'], neutrals: ['Mars', 'Jupiter', 'Saturn'], enemies: ['Moon'],
      specialAspects: [7],
      maturityAge: 32,
      karakatvas: 'Buddhi (Analytical Intellect), Speech, Writing, Mathematics, Commerce, Skin, Nervous System, Maternal Uncle, Humor',
      mantra: 'ॐ बुं बुधाय नमः (Om Bum Budhaya Namah)',
      gemstone: 'Emerald (Panna) — Suitable for Taurus, Gemini, Virgo, Libra, Capricorn, Aquarius Lagnas when Mercury is well-placed.',
      gemShort: 'Emerald (Panna)', metal: 'Gold or Silver', wearDay: 'Wednesday morning', rudraksha: '4-Mukhi Rudraksha',
      upaya: 'Practice clear honest speech, study scriptures/logic, feed green fodder or support students on Wednesdays.',
      color: 'var(--planet-mercury)'
    },
    Jupiter: {
      id: 'Jupiter', sanskrit: 'Guru / Brihaspati', devanagari: 'बृहस्पति', abbr: 'Ju', symbol: '♃',
      nature: 'Greatest Natural Benefic (Parama Shubha / Deva-Guru)',
      element: 'Akasha (Ether)', guna: 'Sattva', gender: 'Male',
      ownSigns: [8, 11], moolatrikona: { sign: 8, start: 0, end: 10 },
      exaltation: { sign: 3, deg: 5 }, debilitation: { sign: 9, deg: 5 },
      digbalaHouse: 1,
      friends: ['Sun', 'Moon', 'Mars'], neutrals: ['Saturn'], enemies: ['Mercury', 'Venus'],
      specialAspects: [5, 7, 9],
      maturityAge: 16,
      karakatvas: 'Wisdom (Jnana), Dharma, Children (Putra), Wealth (Dhana), Husband (in female charts), Teachers, Liver, Grace & Expansion',
      mantra: 'ॐ बृं बृहस्पतये नमः (Om Brim Brihaspataye Namah)',
      gemstone: 'Yellow Sapphire (Pukhraj) — Generally safe for Aries, Cancer, Leo, Scorpio, Sagittarius, Pisces Lagnas; verify Maraka/Dusthana lordship.',
      gemShort: 'Yellow Sapphire (Pukhraj)', metal: 'Gold', wearDay: 'Thursday morning', rudraksha: '5-Mukhi Rudraksha',
      upaya: 'Respect teachers & elders, study philosophy/ethics, donate turmeric, books, or yellow food on Thursdays.',
      color: 'var(--planet-jupiter)'
    },
    Venus: {
      id: 'Venus', sanskrit: 'Shukra', devanagari: 'शुक्र', abbr: 'Ve', symbol: '♀',
      nature: 'Natural Benefic (Rajasic Guru of Daityas / Arts & Harmony)',
      element: 'Jala (Water)', guna: 'Rajas', gender: 'Female',
      ownSigns: [1, 6], moolatrikona: { sign: 6, start: 0, end: 15 },
      exaltation: { sign: 11, deg: 27 }, debilitation: { sign: 5, deg: 27 },
      digbalaHouse: 4,
      friends: ['Mercury', 'Saturn'], neutrals: ['Mars', 'Jupiter'], enemies: ['Sun', 'Moon'],
      specialAspects: [7],
      maturityAge: 25,
      karakatvas: 'Spouse & Partnership (Kalatra), Love, Fine Arts, Luxury, Vehicles, Reproductive Vitality, Diplomacy, Comfort',
      mantra: 'ॐ शुं शुक्राय नमः (Om Shum Shukraya Namah)',
      gemstone: 'Diamond or White Sapphire (Heera / Safed Pukhraj) — Powerful for Taurus, Gemini, Virgo, Libra, Capricorn, Aquarius Lagnas.',
      gemShort: 'Diamond / White Sapphire (Heera)', metal: 'Silver or Platinum', wearDay: 'Friday morning', rudraksha: '6-Mukhi Rudraksha',
      upaya: 'Cultivate harmony, artistic beauty, clean surroundings, and mutual respect in relationships; donate white sweets or clothes on Fridays.',
      color: 'var(--planet-venus)'
    },
    Saturn: {
      id: 'Saturn', sanskrit: 'Shani', devanagari: 'शनि', abbr: 'Sa', symbol: '♄',
      nature: 'Natural Malefic (Tamasic / Strict Karmic Judge)',
      element: 'Vayu (Air)', guna: 'Tamas', gender: 'Neutral',
      ownSigns: [9, 10], moolatrikona: { sign: 10, start: 0, end: 20 },
      exaltation: { sign: 6, deg: 20 }, debilitation: { sign: 0, deg: 20 },
      digbalaHouse: 7,
      friends: ['Mercury', 'Venus'], neutrals: ['Jupiter'], enemies: ['Sun', 'Moon', 'Mars'],
      specialAspects: [3, 7, 10],
      maturityAge: 36,
      karakatvas: 'Longevity (Ayush), Karma, Discipline, Service, Labor, Delay & Endurance, Chronic Conditions, Bones/Teeth, Renunciation',
      mantra: 'ॐ शं शनैश्चराय नमः (Om Sham Shanaischaraya Namah)',
      gemstone: 'Blue Sapphire (Neelam) — CAUTION: Never wear without trial and verifying Saturn is Yogakaraka (Taurus/Libra) or strong Own-Sign benefic.',
      gemShort: 'Blue Sapphire (Neelam — trial required)', metal: 'Silver or Panchdhatu', wearDay: 'Saturday evening', rudraksha: '7-Mukhi or 14-Mukhi Rudraksha',
      upaya: 'Practice unwavering patience, ethical labor, service to elders and working-class people, donate black sesame or oil on Saturdays.',
      color: 'var(--planet-saturn)'
    },
    Rahu: {
      id: 'Rahu', sanskrit: 'Rahu (North Node)', devanagari: 'राहु', abbr: 'Ra', symbol: '☊',
      nature: 'Shadow Malefic (Chaya Graha — Amplifies desires, foreignness, & unconventional breakthroughs)',
      element: 'Vayu (Air)', guna: 'Tamas', gender: 'Neutral',
      ownSigns: [10], moolatrikona: { sign: 2, start: 0, end: 30 },
      exaltation: { sign: 1, deg: 15 }, debilitation: { sign: 7, deg: 15 },
      digbalaHouse: null,
      friends: ['Mercury', 'Venus', 'Saturn'], neutrals: ['Jupiter'], enemies: ['Sun', 'Moon', 'Mars'],
      specialAspects: [5, 7, 9],
      maturityAge: 42,
      karakatvas: 'Obsession & Ambition, Foreign Lands, Technology, Mass Media, Illusion, Unconventional Mastery, Paternal Grandfather, Toxins',
      mantra: 'ॐ रां राहवे नमः (Om Ram Rahave Namah)',
      gemstone: 'Hessonite (Gomed) — CAUTION: Only under expert guidance when Rahu sits in favorable Kendra/Trikona/Upachaya signs.',
      gemShort: 'Hessonite (Gomed)', metal: 'Silver or Panchdhatu', wearDay: 'Saturday evening', rudraksha: '8-Mukhi Rudraksha',
      upaya: 'Ground scattered desires through meditation, avoid shortcuts/deception, maintain digital/mental hygiene, feed stray dogs or birds.',
      color: 'var(--planet-rahu)'
    },
    Ketu: {
      id: 'Ketu', sanskrit: 'Ketu (South Node)', devanagari: 'केतु', abbr: 'Ke', symbol: '☋',
      nature: 'Shadow Malefic / Moksha-Karaka (Detachment, Past-Life Mastery, Sudden Insight)',
      element: 'Agni (Fire)', guna: 'Tamas', gender: 'Neutral',
      ownSigns: [7], moolatrikona: { sign: 11, start: 0, end: 30 },
      exaltation: { sign: 7, deg: 15 }, debilitation: { sign: 1, deg: 15 },
      digbalaHouse: null,
      friends: ['Mars', 'Venus', 'Saturn'], neutrals: ['Mercury', 'Jupiter'], enemies: ['Sun', 'Moon'],
      specialAspects: [5, 7, 9],
      maturityAge: 48,
      karakatvas: 'Moksha (Liberation), Intuition, Occult & Coding/Precision, Detachment, Maternal Grandfather, Surgeries, Past-Life Samskaras',
      mantra: 'ॐ कें केतवे नमः (Om Kem Ketave Namah)',
      gemstone: "Cat's Eye (Lehsunia) — CAUTION: High potency; consult thoroughly before wearing.",
      gemShort: "Cat's Eye (Lehsunia)", metal: 'Silver or Gold', wearDay: 'Tuesday or Thursday morning', rudraksha: '9-Mukhi Rudraksha',
      upaya: 'Cultivate selfless service, contemplative mindfulness, let go of rigid ego-attachments, honor spiritual teachers.',
      color: 'var(--planet-ketu)'
    }
  };

  const BHAVAS = [
    { house: 1, name: 'Tanu Bhava (Lagna)', devanagari: 'तनु भाव', group: 'Kendra & Trikona', karaka: 'Sun', body: 'Head, Physical Constitution, Brain', significations: 'Self, Vitality, Personality, Appearance, Head, Overall Destiny Direction', bhavat: 'Root of all 12 houses; 10th from 4th (public projection of inner happiness).' },
    { house: 2, name: 'Dhana Bhava', devanagari: 'धन भाव', group: 'Panapara / Maraka', karaka: 'Jupiter', body: 'Face, Eyes, Mouth, Throat, Speech', significations: 'Accumulated Wealth, Family Lineage, Speech, Food Habits, Early Education, Eyesight', bhavat: '2nd from 1st (resources supporting self); 8th from 7th (in-laws / partner longevity).' },
    { house: 3, name: 'Sahaja Bhava', devanagari: 'सहज भाव', group: 'Upachaya / Apoklima', karaka: 'Mars', body: 'Arms, Shoulders, Ears, Collarbone', significations: 'Courage, Effort (Parakrama), Younger Siblings, Short Journeys, Writing, Communication', bhavat: '8th from 8th (vitality & resilience); 11th from 5th (gains from intellect).' },
    { house: 4, name: 'Sukha / Matru Bhava', devanagari: 'सुख भाव', group: 'Kendra', karaka: 'Moon, Mercury', body: 'Chest, Heart, Lungs, Stomach', significations: 'Mother, Home, Land & Property, Vehicles, Emotional Peace, Formal Education, Water Bodies', bhavat: '10th from 7th (home foundation of partnership); 4th from 1st (inner sanctuary).' },
    { house: 5, name: 'Putra / Vidya Bhava', devanagari: 'पुत्र भाव', group: 'Trikona', karaka: 'Jupiter', body: 'Upper Belly, Heart-Mind, Liver', significations: 'Children, Purva Punya (Past-Life Merit), Creativity, Intelligence, Mantra, Romance, Speculation', bhavat: '9th from 9th (essence of Dharma); 5th from 1st (creative self-expression).' },
    { house: 6, name: 'Ari / Roga Bhava', devanagari: 'अरि भाव', group: 'Dusthana & Upachaya', karaka: 'Mars, Saturn', body: 'Intestines, Lower Abdomen, Kidneys', significations: 'Daily Service, Debts, Enemies, Litigation, Acute Health Issues, Pets, Competitive Victory', bhavat: '3rd from 4th (effort at domestic front); 12th from 7th (loss/friction in marriage if afflicted).' },
    { house: 7, name: 'Kalatra / Yuvati Bhava', devanagari: 'कलत्र भाव', group: 'Kendra / Maraka', karaka: 'Venus', body: 'Pelvis, Lower Back, Kidneys, Reproductive', significations: 'Spouse, Long-Term Partnerships, Business Contracts, Public Dealings, Foreign Travel', bhavat: '4th from 4th (happiness through union); 10th from 10th (public counterpart).' },
    { house: 8, name: 'Randhra / Ayur Bhava', devanagari: 'रन्ध्र भाव', group: 'Dusthana', karaka: 'Saturn', body: 'Pelvic Floor, Excretory, Chronic Roots', significations: 'Longevity, Transformation, Inheritance, Joint Finances, Occult/Research, Sudden Events', bhavat: '2nd from 7th (partner resources); 5th from 4th (deep psychological transformation).' },
    { house: 9, name: 'Dharma / Bhagya Bhava', devanagari: 'धर्म भाव', group: 'Trikona', karaka: 'Jupiter, Sun', body: 'Hips, Thighs, Arterial System', significations: 'Fortune (Bhagya), Higher Philosophy, Father, Guru, Long Pilgrimages, Law, Ethics', bhavat: '5th from 5th (higher intelligence & grace); 9th from 1st (soul dharma).' },
    { house: 10, name: 'Karma / Rajya Bhava', devanagari: 'कर्म भाव', group: 'Kendra & Upachaya', karaka: 'Sun, Mercury, Jupiter, Saturn', body: 'Knees, Spine, Joints', significations: 'Career, Public Authority, Karma in the World, Reputation, Rank, Government', bhavat: '7th from 4th (moving from private home into public arena); 11th from 12th (materialization of vision).' },
    { house: 11, name: 'Labha Bhava', devanagari: 'लाभ भाव', group: 'Upachaya / Panapara', karaka: 'Jupiter', body: 'Calves, Ankles, Left Ear', significations: 'Income, Gains, Elder Siblings, Social Networks, Fulfillment of Desires', bhavat: '2nd from 10th (financial fruits of career); 6th from 6th (triumph over obstacles).' },
    { house: 12, name: 'Vyaya / Moksha Bhava', devanagari: 'व्यय भाव', group: 'Dusthana / Apoklima', karaka: 'Saturn, Ketu', body: 'Feet, Left Eye, Sleep & Subconscious', significations: 'Expenses, Charity, Foreign Settlement, Sleep, Solitude, Hospitals/Ashrams, Moksha', bhavat: '9th from 4th (spiritual release from domestic attachment); 4th from 9th (sanctuary of dharma).' }
  ];

  // 27 Nakshatras with 4-Pada Navamsa breakdown (108 Padas)
  // Navamsa sign cycle: Ashwini starts at Mesha (0), Bharani at Simha (4), Krittika at Dhanu (8), etc.
  const NAKSHATRA_RAW = [
    ['Ashwini', 'अश्विनी', 'Ketu', 'Ashwini Kumaras (Divine Physicians)', 'Horse Head', 'Deva', 'Ashwa (Horse)', 'Adi (Vata)', 'Vaishya', 'Prithvi',
     'Swift, pioneering, healing-oriented, youthful vitality, impatient yet deeply compassionate in emergencies.',
     'Medicine, emergency response, physiotherapy, transport, startups, equestrian or athletics',
     ['Courageous initiator with strong physical drive', 'Practical healer; skilled with wealth & craft', 'Communicative, scholarly, witty & adaptable', 'Deeply emotional, nurturing & family-protective']],
    ['Bharani', 'भरणी', 'Venus', 'Yama (Lord of Restraint & Dharma)', 'Yoni (Womb)', 'Manushya', 'Gaja (Elephant)', 'Madhya (Pitta)', 'Mleccha', 'Prithvi',
     'Intense creative endurance, carries heavy responsibilities with dignity, values truth, experiences cycles of renewal.',
     'Law, obstetrics, psychology, hospitality, arts, transformation leadership',
     ['Ambitious, authoritative & commanding presence', 'Grounded, artistic, resilient in finance', 'Curious, diplomatic, loves debate & media', 'Intense, secretive, deeply transformative & perceptive']],
    ['Krittika', 'कृत्तिका', 'Sun', 'Agni (Sacred Fire)', 'Razor / Flame', 'Rakshasa', 'Mesha (Sheep)', 'Antya (Kapha)', 'Brahmin', 'Prithvi',
     'Sharp discernment that cuts away illusion; fiercely protective, dignified, culinary or purifying talent.',
     'Culinary arts, defense, metallurgy, critique, surgery, spiritual purification',
     ['Independent fiery leadership & righteous clarity', 'Patient builder, fond of comfort & steady wealth', 'Analytical, sharp-tongued, versatile in commerce', 'Emotional depth behind a protective exterior']],
    ['Rohini', 'रोहिणी', 'Moon', 'Brahma / Prajapati', 'Ox-Cart / Chariot', 'Manushya', 'Sarpa (Serpent)', 'Antya (Kapha)', 'Shudra', 'Prithvi',
     'Magnetic charm, artistic fertility, deep love of beauty, growth, agriculture, and emotional richness.',
     'Fine arts, cinema, luxury branding, agriculture, hospitality, design',
     ['Dynamic, passionate beauty & energetic drive', 'Peak Vrishabha-Rohini: grounded luxury, voice & artistic mastery', 'Skilled communicator, poetic & commercially savvy', 'Home-loving, intuitive, deeply nurturing heart']],
    ['Mrigashira', 'मृगशिरा', 'Mars', 'Soma (Moon God of Nectar)', 'Deer Head', 'Deva', 'Sarpa (Serpent)', 'Madhya (Pitta)', 'Servant', 'Prithvi',
     'Eternal seeker of truth and beauty; gentle yet restless curiosity, sharp sensory awareness, love of travel.',
     'Research, journalism, travel, textiles, music, spiritual inquiry',
     ['Bold explorer, pioneering intellect & vitality', 'Earthy aesthetic sense, steady speech & craft', 'Quick-minded, scholarly, fluent in many subjects', 'Sensitive, observant, protective of private inner life']],
    ['Ardra', 'आर्द्रा', 'Rahu', 'Rudra (Storm Aspect of Shiva)', 'Teardrop / Diamond', 'Manushya', 'Shwana (Dog)', 'Adi (Vata)', 'Butcher', 'Jala',
     'Brilliantly investigative intellect forged through emotional storms; excels at stripping problems to their core.',
     'Data science, research, pharmaceuticals, crisis management, weather/tech',
     ['Innovative storm-breaker, sharp strategic action', 'Tenacious resourcefulness, steady technical skill', 'Brilliant analytical speech, coding & logic', 'Deep empathy born from personal transformation']],
    ['Punarvasu', 'पुनर्वसु', 'Jupiter', 'Aditi (Mother of the Gods)', 'Quiver of Arrows', 'Deva', 'Marjara (Cat)', 'Adi (Vata)', 'Vaishya', 'Jala',
     'Resilient renewal after setbacks; generous, philosophical, optimistic, loves home and sacred teaching.',
     'Teaching, publishing, architecture, counseling, import-export, hospitality',
     ['Self-motivated pioneer who rebounds fast', 'Steady accumulation, hospitable & generous', 'Eloquent writer, polymath & joyful humor', 'Peak Karka-Punarvasu: maternal grace, intuition & sanctuary']],
    ['Pushya', 'पुष्य', 'Saturn', 'Brihaspati (Deva-Guru)', 'Cow Udder / Lotus', 'Deva', 'Mesha (Sheep)', 'Madhya (Pitta)', 'Kshatriya', 'Jala',
     'Most auspicious nurturing star; dutiful, ethical, protective of community, blends discipline with warmth.',
     'Governance, education, philanthropy, dairy/nutrition, priesthood, counseling',
     ['Dutiful leader, protective & bold in action', 'Wealth-building, reliable, traditional values', 'Wise counselor, articulate & detail-oriented', 'Deeply devotional, compassionate & spiritually steady']],
    ['Ashlesha', 'आश्लेषा', 'Mercury', 'Sarpa / Nagas (Serpent Deities)', 'Coiled Serpent', 'Rakshasa', 'Marjara (Cat)', 'Antya (Kapha)', 'Mleccha', 'Jala',
     'Penetrating psychological insight, hypnotic focus, strategic depth, kundalini energy; needs conscious emotional openness.',
     'Psychology, toxicology/pharma, politics, occult sciences, strategy, law',
     ['Sharp executive instinct & persuasive will', 'Patient strategist, shrewd with resources', 'Piercing intellect, fluent in hidden patterns', 'Mystical depth, intense loyalty & transformative insight']],
    ['Magha', 'मघा', 'Ketu', 'Pitris (Ancestors)', 'Royal Throne', 'Rakshasa', 'Mushaka (Rat)', 'Antya (Kapha)', 'Shudra', 'Jala',
     'Regal bearing, deep reverence for lineage and tradition, natural authority, generous when respected.',
     'Leadership, heritage preservation, history, administration, law, philanthropy',
     ['Noble ambition, courageous ancestral pride', 'Steady dignified steward of family wealth', 'Articulate diplomat, respects scholarship', 'Intuitive heart tied closely to family roots']],
    ['Purva Phalguni', 'पूर्व फाल्गुनी', 'Venus', 'Bhaga (Deity of Marital Bliss & Fortune)', 'Hammock / Couch', 'Manushya', 'Mushaka (Rat)', 'Madhya (Pitta)', 'Brahmin', 'Jala',
     'Warm-hearted, creative, romantic, enjoys celebration and artistic expression, magnetically attracts goodwill.',
     'Performing arts, luxury, wedding/event industry, diplomacy, media',
     ['Charismatic creator, bold artistic flair', 'Loves comfort, fine taste & steady abundance', 'Witty, social, charming conversationalist', 'Warmly affectionate, protective of loved ones']],
    ['Uttara Phalguni', 'उत्तर फाल्गुनी', 'Sun', 'Aryaman (Patronage & Contracts)', 'Bed / Four Legs', 'Manushya', 'Gau (Cow)', 'Adi (Vata)', 'Kshatriya', 'Agni',
     'Honorable, dependable, skilled at building lasting alliances and organizations through service and integrity.',
     'Human resources, corporate leadership, law, social work, public administration',
     ['Dignified organizer, natural ethical authority', 'Reliable planner, practical & steady', 'Analytical scholar, meticulous & fair', 'Compassionate supporter, values sacred partnerships']],
    ['Hasta', 'हस्ता', 'Moon', 'Savitr (Creative Sun)', 'Open Hand / Fist', 'Deva', 'Mahisha (Buffalo)', 'Adi (Vata)', 'Vaishya', 'Agni',
     'Dexterous with hands and mind; witty, healing, craftsman-like precision, thrives through practical skill.',
     'Surgery, handicrafts, music, accounting, healing arts, coding, design',
     ['Energetic craftsperson, fast & decisive', 'Steady artistic touch, good with finance', 'Peak Kanya-Hasta: razor-sharp wit & precision', 'Caring healer, emotionally perceptive']],
    ['Chitra', 'चित्रा', 'Mars', 'Twashtar / Vishwakarma (Cosmic Architect)', 'Bright Jewel / Pearl', 'Rakshasa', 'Vyaghra (Tiger)', 'Madhya (Pitta)', 'Servant', 'Agni',
     'Aesthetic architect with magnetic charisma; seeks perfection in form, design, and radiant self-expression.',
     'Architecture, fashion, graphic design, jewelry, engineering, cinema',
     ['Dynamic creator, fearless visual innovator', 'Solid structural craftsmanship & elegance', 'Charming, balanced, brilliant communicator', 'Deeply passionate, seeks hidden beauty']],
    ['Swati', 'स्वाति', 'Rahu', 'Vayu (Lord of Wind)', 'Young Shoot / Coral', 'Deva', 'Mahisha (Buffalo)', 'Antya (Kapha)', 'Butcher', 'Agni',
     'Independent, flexible like bamboo in wind; entrepreneurial, diplomatic, thrives in trade and autonomous paths.',
     'International trade, aviation, consulting, diplomacy, independent business',
     ['Self-reliant pioneer, bold entrepreneur', 'Pragmatic, builds stable diverse income', 'Articulate networker, curious & fair', 'Sensitive idealist seeking freedom & peace']],
    ['Vishakha', 'विशाखा', 'Jupiter', 'Indragni (Indra + Agni)', 'Triumphal Arch / Potter Wheel', 'Rakshasa', 'Vyaghra (Tiger)', 'Antya (Kapha)', 'Mleccha', 'Agni',
     'Single-pointed determination toward high goals; thrives after mid-life through perseverance and focused ambition.',
     'Politics, research, athletics, advocacy, management, philosophy',
     ['Driven achiever, bold competitive spirit', 'Persistent builder of wealth & status', 'Persuasive speaker, sharp strategic mind', 'Intense spiritual & emotional depth']],
    ['Anuradha', 'अनुराधा', 'Saturn', 'Mitra (Deity of Friendship)', 'Lotus in Mud', 'Deva', 'Mriga (Deer)', 'Madhya (Pitta)', 'Shudra', 'Agni',
     'Devoted friend, resilient organizer, thrives in foreign lands or structured groups; balances discipline with warmth.',
     'Organizational leadership, diplomacy, occult research, international NGOs, finance',
     ['Courageous ally, decisive under pressure', 'Dependable, structured & resourceful', 'Intellectual bridge-builder, collaborative', 'Deeply loyal, spiritual & emotionally attuned']],
    ['Jyeshtha', 'ज्येष्ठा', 'Mercury', 'Indra (King of Devas)', 'Earring / Umbrella', 'Rakshasa', 'Mriga (Deer)', 'Adi (Vata)', 'Servant', 'Vayu',
     'Senior protector with sharp tactical mind; shoulders major responsibility early and commands respect through competence.',
     'Executive leadership, intelligence, defense, journalism, crisis strategy',
     ['Fierce protector, commanding initiative', 'Shrewd financial & institutional guardian', 'Brilliant strategic writer & analyst', 'Deeply intuitive, private & transformative']],
    ['Mula', 'मूल', 'Ketu', 'Nirriti (Goddess of Dissolution)', 'Tied Roots', 'Rakshasa', 'Shwana (Dog)', 'Adi (Vata)', 'Butcher', 'Vayu',
     'Goes straight to the root of every matter; fearless seeker of fundamental truth who dismantles superficiality.',
     'Philosophy, microbiology, surgery, investigative research, spiritual inquiry',
     ['Bold truth-seeker, cuts through illusion', 'Grounded researcher of ancient systems', 'Sharp philosophical debater & teacher', 'Intense inner transformation & compassion']],
    ['Purva Ashadha', 'पूर्वाषाढ़ा', 'Venus', 'Apah (Cosmic Waters)', 'Winnowing Basket / Fan', 'Manushya', 'Vanara (Monkey)', 'Madhya (Pitta)', 'Brahmin', 'Vayu',
     'Invincible enthusiasm and persuasive charm; purifying, philosophical, thrives near water or public speaking.',
     'Law, politics, motivational speaking, shipping, arts, wellness',
     ['Passionate reformer, bold conviction', 'Appreciates beauty, heritage & steady wealth', 'Eloquent, witty, loves debate & media', 'Warm, protective & creatively fertile']],
    ['Uttara Ashadha', 'उत्तराषाढ़ा', 'Sun', 'Vishwadevas (Universal Principles)', 'Elephant Tusk / Planks', 'Manushya', 'Nakula (Mongoose)', 'Antya (Kapha)', 'Kshatriya', 'Vayu',
     'Enduring moral victory; unshakable patience, ethical leadership, achieves lasting respect through steady duty.',
     'Judiciary, civil service, engineering, mentorship, institutional governance',
     ['Righteous leader, dignified initiative', 'Disciplined builder of lasting foundations', 'Thoughtful strategist, respected counsel', 'Compassionate elder, devoted to truth']],
    ['Shravana', 'श्रवण', 'Moon', 'Vishnu (Preserver)', 'Three Footprints / Ear', 'Deva', 'Vanara (Monkey)', 'Antya (Kapha)', 'Mleccha', 'Vayu',
     'Master listener and scholar; absorbs wisdom deeply, preserves traditions, excels in communication and counseling.',
     'Education, linguistics, media/podcasts, counseling, administration, music',
     ['Active learner, bold in sharing knowledge', 'Steady, melodic voice & practical prudence', 'Sharp intellect, organized & diplomatic', 'Deeply empathetic listener & caretaker']],
    ['Dhanishta', 'धनिष्ठा', 'Mars', 'Ashta Vasus (Eight Elemental Deities)', 'Drum (Mridanga)', 'Rakshasa', 'Simha (Lion)', 'Madhya (Pitta)', 'Servant', 'Akasha',
     'Rhythmic, resourceful, music-loving, ambitious achiever; synchronizes timing with wealth and group leadership.',
     'Music, real estate, finance, logistics, technology, athletics',
     ['Dynamic trailblazer, fearless timing', 'Strong material acumen & real-estate luck', 'Articulate coordinator, rhythmic intellect', 'Protective of community, spiritually curious']],
    ['Shatabhisha', 'शतभिषा', 'Rahu', 'Varuna (Lord of Cosmic Waters & Law)', 'Empty Circle / 100 Stars', 'Rakshasa', 'Ashwa (Horse)', 'Adi (Vata)', 'Butcher', 'Akasha',
     'Visionary healer and systems thinker ("100 physicians"); fiercely independent, scientific, mystical and private.',
     'Medicine, astronomy, software systems, alternative healing, aviation, research',
     ['Independent innovator, bold explorer', 'Methodical problem-solver, steady craft', 'Brilliant scientific & abstract thinker', 'Mystical healer with deep compassion']],
    ['Purva Bhadrapada', 'पूर्व भाद्रपद', 'Jupiter', 'Aja Ekapada (One-Footed Rudra)', 'Sword / Two-Faced Man', 'Manushya', 'Simha (Lion)', 'Adi (Vata)', 'Brahmin', 'Akasha',
     'Intense spiritual idealism; transforms inner fire into higher philosophy, sacrifice, and visionary leadership.',
     'Philosophy, writing, psychiatry, reform movements, occult study, tech vision',
     ['Fiery idealist, courageous conviction', 'Steady devotion, grounded values', 'Scholarly communicator, analytical reformer', 'Deeply compassionate, spiritual & selfless']],
    ['Uttara Bhadrapada', 'उत्तर भाद्रपद', 'Saturn', 'Ahir Budhnya (Serpent of the Deep)', 'Twin Back Legs of Cot', 'Manushya', 'Gau (Cow)', 'Madhya (Pitta)', 'Kshatriya', 'Akasha',
     'Serene wisdom of deep waters; patient, charitable, meditative, endures storms with quiet spiritual strength.',
     'Counseling, philanthropy, meditation teaching, research, maritime, finance',
     ['Quietly courageous, disciplined action', 'Steady, humble steward of resources', 'Wise teacher, clear analytical mind', 'Peak Meena compassion, mystical grace & peace']],
    ['Revati', 'रेवती', 'Mercury', 'Pushan (Nurturing Protector of Journeys)', 'Fish / Drum', 'Deva', 'Gaja (Elephant)', 'Antya (Kapha)', 'Shudra', 'Akasha',
     'Gentle, poetic, protective of travelers and animals; brings cycles to graceful, prosperous completion.',
     'Hospitality, travel, counseling, arts, publishing, animal welfare, healing',
     ['Generous pioneer, graceful initiative', 'Practical artist, nourishes community', 'Poetic intellect, diplomatic & humane', 'Deeply spiritual, empathetic & forgiving']]
  ];

  const NAKSHATRAS = NAKSHATRA_RAW.map((row, idx) => {
    const startDeg = idx * (360 / 27);
    const endDeg = (idx + 1) * (360 / 27);
    const fmt = (d) => {
      const sign = RASHIS[Math.floor(d / 30) % 12].id;
      const inSign = d % 30;
      const deg = Math.floor(inSign);
      const min = Math.round((inSign - deg) * 60);
      return `${String(deg).padStart(2, '0')}°${String(min).padStart(2, '0')}' ${sign}`;
    };
    // Navamsa sign for Pada 1..4: (idx * 4 + p) % 12
    const padas = row[12].map((desc, pIdx) => {
      const navSignIdx = (idx * 4 + pIdx) % 12;
      return {
        pada: pIdx + 1,
        navamsaSign: RASHIS[navSignIdx].id,
        navamsaSignIdx: navSignIdx,
        description: desc
      };
    });
    return {
      index: idx,
      id: row[0],
      devanagari: row[1],
      dashaLord: row[2],
      deity: row[3],
      symbol: row[4],
      gana: row[5],
      yoni: row[6],
      nadi: row[7],
      varna: row[8],
      tatva: row[9],
      phal: row[10],
      careers: row[11],
      padas,
      spanLabel: `${fmt(startDeg)} – ${fmt(endDeg)}`
    };
  });

  // Vimshottari Mahadasha sequence & years (total = 120 years)
  const DASHA_SEQUENCE = [
    { planet: 'Ketu', years: 7 },
    { planet: 'Venus', years: 20 },
    { planet: 'Sun', years: 6 },
    { planet: 'Moon', years: 10 },
    { planet: 'Mars', years: 7 },
    { planet: 'Rahu', years: 18 },
    { planet: 'Jupiter', years: 16 },
    { planet: 'Saturn', years: 19 },
    { planet: 'Mercury', years: 17 }
  ];

  // 9 Tarabala groups relative to Janma Nakshatra (1-indexed distance % 9, 0->9)
  const TARABALA_TABLE = [
    { tara: 1, name: 'Janma Tara', quality: 'Mixed / Sensitive', favorable: false, meaning: 'Heightened personal sensitivity; avoid reckless risks, favor self-care.' },
    { tara: 2, name: 'Sampat Tara', quality: 'Highly Auspicious', favorable: true, meaning: 'Wealth, resources, and smooth material support.' },
    { tara: 3, name: 'Vipat Tara', quality: 'Cautionary', favorable: false, meaning: 'Potential friction or delays; double-check travel and contracts.' },
    { tara: 4, name: 'Kshema Tara', quality: 'Auspicious', favorable: true, meaning: 'Well-being, peace of mind, and steady protection.' },
    { tara: 5, name: 'Pratyak Tara', quality: 'Obstacles', favorable: false, meaning: 'Minor resistance or misunderstandings; practice patience.' },
    { tara: 6, name: 'Sadhana Tara', quality: 'Very Auspicious', favorable: true, meaning: 'Achievement, discipline, and breakthrough in efforts.' },
    { tara: 7, name: 'Naidhana / Vadha Tara', quality: 'Inauspicious', favorable: false, meaning: 'Low vitality window; postpone major launches and prioritize rest.' },
    { tara: 8, name: 'Mitra Tara', quality: 'Auspicious', favorable: true, meaning: 'Supportive allies, harmony, and helpful collaboration.' },
    { tara: 9, name: 'Ati-Mitra Tara', quality: 'Supremely Auspicious', favorable: true, meaning: 'Peak grace, auspicious alignment, and joyful success.' }
  ];

  // 108 Classical Avakahada Chakra Namakshar Syllables (27 Nakshatras x 4 Padas)
  const NAMAKSHAR_TABLE = [
    [['Chu', 'चु'], ['Che', 'चे'], ['Cho', 'चो'], ['La', 'ला']],          // 1 Ashwini
    [['Li', 'ली'], ['Lu', 'लू'], ['Le', 'ले'], ['Lo', 'लो']],             // 2 Bharani
    [['A', 'अ'], ['I', 'इ'], ['U', 'उ'], ['E', 'ए']],                      // 3 Krittika
    [['O', 'ओ'], ['Va', 'वा'], ['Vi', 'वी'], ['Vu', 'वू']],               // 4 Rohini
    [['Ve', 'वे'], ['Vo', 'वो'], ['Ka', 'का'], ['Ki', 'की']],             // 5 Mrigashira
    [['Ku', 'कु'], ['Gha', 'घ'], ['Nga', 'ङ'], ['Chha', 'छ']],            // 6 Ardra
    [['Ke', 'के'], ['Ko', 'को'], ['Ha', 'हा'], ['Hi', 'ही']],             // 7 Punarvasu
    [['Hu', 'हु'], ['He', 'हे'], ['Ho', 'हो'], ['Da', 'डा']],             // 8 Pushya
    [['Di', 'डी'], ['Du', 'डू'], ['De', 'डे'], ['Do', 'डो']],             // 9 Ashlesha
    [['Ma', 'मा'], ['Mi', 'मी'], ['Mu', 'मू'], ['Me', 'मे']],             // 10 Magha
    [['Mo', 'मो'], ['Ta', 'टा'], ['Ti', 'टी'], ['Tu', 'टू']],             // 11 Purva Phalguni
    [['Te', 'टे'], ['To', 'टो'], ['Pa', 'पा'], ['Pi', 'पी']],             // 12 Uttara Phalguni
    [['Pu', 'पू'], ['Sha', 'ष'], ['Na', 'ण'], ['Tha', 'ठ']],              // 13 Hasta
    [['Pe', 'पे'], ['Po', 'पो'], ['Ra', 'रा'], ['Ri', 'री']],             // 14 Chitra
    [['Ru', 'रू'], ['Re', 'रे'], ['Ro', 'रो'], ['Ta', 'ता']],             // 15 Swati
    [['Ti', 'ती'], ['Tu', 'तू'], ['Te', 'ते'], ['To', 'तो']],             // 16 Vishakha
    [['Na', 'ना'], ['Ni', 'नी'], ['Nu', 'नू'], ['Ne', 'ने']],             // 17 Anuradha
    [['No', 'नो'], ['Ya', 'या'], ['Yi', 'यी'], ['Yu', 'यू']],             // 18 Jyeshtha
    [['Ye', 'ये'], ['Yo', 'यो'], ['Bha', 'भा'], ['Bhi', 'भी']],           // 19 Mula
    [['Bhu', 'भू'], ['Dha', 'धा'], ['Pha', 'फा'], ['Dha', 'ढा']],         // 20 Purva Ashadha
    [['Bhe', 'भे'], ['Bho', 'भो'], ['Ja', 'जा'], ['Ji', 'जी']],           // 21 Uttara Ashadha
    [['Khi', 'खी'], ['Khu', 'खू'], ['Khe', 'खे'], ['Kho', 'खो']],         // 22 Shravana (alt: Ju/Je/Jo/Gha)
    [['Ga', 'गा'], ['Gi', 'गी'], ['Gu', 'गू'], ['Ge', 'गे']],             // 23 Dhanishta
    [['Go', 'गो'], ['Sa', 'सा'], ['Si', 'सी'], ['Su', 'सू']],             // 24 Shatabhisha
    [['Se', 'से'], ['So', 'सो'], ['Da', 'दा'], ['Di', 'दी']],             // 25 Purva Bhadrapada
    [['Du', 'दू'], ['Tha', 'थ'], ['Jha', 'झ'], ['Na', 'ञ']],              // 26 Uttara Bhadrapada
    [['De', 'दे'], ['Do', 'दो'], ['Cha', 'चा'], ['Chi', 'ची']]            // 27 Revati
  ];

  function getNamakshar(nakIndex, pada) {
    const row = NAMAKSHAR_TABLE[nakIndex % 27];
    const cell = row[Math.max(0, Math.min(3, (pada || 1) - 1))];
    return { latin: cell[0], devanagari: cell[1], label: `${cell[0]} (${cell[1]})` };
  }

  // Rashi Varna (0=Brahmin, 1=Kshatriya, 2=Vaishya, 3=Shudra) — Water: Brahmin, Fire: Kshatriya, Earth: Vaishya, Air: Shudra
  const RASHI_VARNA = [1, 2, 3, 0, 1, 2, 3, 0, 1, 2, 3, 0];
  const VARNA_NAMES = ['Brahmin', 'Kshatriya', 'Vaishya', 'Shudra'];

  // Rashi Vashya group (0=Chatushpada/Quadruped, 1=Dwipada/Human, 2=Jalachara/Water, 3=Vanachara/Wild Leo, 4=Keeta/Insect Scorpio)
  // Note: Dhanu 0-15=Human, 15-30=Quadruped; Makara 0-15=Quadruped, 15-30=Water
  function getVashyaGroup(moonLon) {
    const s = Math.floor(moonLon / 30);
    const d = moonLon % 30;
    if (s === 0 || s === 1) return 0; // Aries, Taurus -> Chatushpada
    if (s === 2 || s === 5 || s === 6 || s === 10) return 1; // Gemini, Virgo, Libra, Aquarius -> Manava (Human)
    if (s === 3 || s === 11) return 2; // Cancer, Pisces -> Jalachara (Water)
    if (s === 4) return 3; // Leo -> Vanachara
    if (s === 7) return 4; // Scorpio -> Keeta
    if (s === 8) return d < 15 ? 1 : 0; // Sagittarius -> 1st half Human, 2nd Quadruped
    return d < 15 ? 0 : 2; // Capricorn -> 1st half Quadruped, 2nd Water
  }
  const VASHYA_NAMES = ['Chatushpada', 'Manava (Human)', 'Jalachara (Water)', 'Vanachara (Wild)', 'Keeta (Insect)'];

  // Nakshatra Yoni Index (0..13): 0=Ashwa,1=Gaja,2=Mesha,3=Sarpa,4=Shwana,5=Marjara,6=Mushaka,7=Gau,8=Mahisha,9=Vyaghra,10=Mriga,11=Vanara,12=Nakula,13=Simha
  const NAK_YONI_IDX = [0, 1, 2, 3, 3, 4, 5, 2, 5, 6, 6, 7, 8, 9, 8, 9, 10, 10, 4, 11, 12, 11, 13, 0, 13, 7, 1];
  // Classical Yoni sworn enemies (0 pts)
  const YONI_ENEMIES = [[0, 8], [1, 13], [2, 11], [3, 12], [4, 10], [5, 6], [7, 9]];
  // Gana index: 0=Deva, 1=Manushya, 2=Rakshasa
  const GANA_IDX = { Deva: 0, Manushya: 1, Rakshasa: 2 };
  // Nadi index: 0=Adi, 1=Madhya, 2=Antya
  const NADI_IDX = { Adi: 0, Madhya: 1, Antya: 2 };

  global.JyotishLore = {
    RASHIS,
    PLANETS,
    BHAVAS,
    NAKSHATRAS,
    DASHA_SEQUENCE,
    TARABALA_TABLE,
    NAMAKSHAR_TABLE,
    getNamakshar,
    RASHI_VARNA,
    VARNA_NAMES,
    getVashyaGroup,
    VASHYA_NAMES,
    NAK_YONI_IDX,
    YONI_ENEMIES,
    GANA_IDX,
    NADI_IDX,
    PLANET_ORDER: ['Sun', 'Moon', 'Mars', 'Mercury', 'Jupiter', 'Venus', 'Saturn', 'Rahu', 'Ketu']
  };
})(window);
