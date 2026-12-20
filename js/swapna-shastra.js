/**
 * Jyotish Vidya Peeth — Dream Analysis (Swapna Shastra) Engine
 * 45+ traditional Vedic dream symbols & keyword stems, Prahar fruition timing,
 * Simple Mode (warm plain-English) vs. Pandit Mode (classical Swapna Shastra & Upay),
 * and natal Kundali Dasha / Moon Rashi context linking.
 */
(function (global) {
  'use strict';

  const QUICK_CHIPS = [
    'Snake / Naga',
    'Water / River / Ocean',
    'Flying',
    'Falling',
    'Temple / Deity',
    'Fire / Lamp',
    'Deceased Relative / Pitru',
    'Teeth',
    'Cow / Elephant / Dog',
    'Gold / Money',
    'Being Chased',
    'Exam / Late',
    'Intimacy / Ex-Partner',
    'Nudity / Public Exposure',
    'Death / Dying / Funeral',
    'Blood / Injury',
    'Ghosts / Sleep Paralysis',
    'Pregnancy / Birth',
    'Bathroom / Filth',
    'Theft / Arrest / Crime',
    'Alcohol / Loss of Control'
  ];

  const PRAHAR_OPTIONS = [
    {
      value: 'Brahma Muhurta (3 AM – Sunrise)',
      simpleLabel: 'Early Morning (3 AM – Sunrise · Before waking)',
      timing: 'Highest significance — near-term fruition (days to ~1 month)',
      simpleNote: 'Early-morning dreams happen right before waking, so they feel extra clear and usually reflect thoughts or shifts playing out over the next few days to weeks.',
      classical: 'According to Swapna Shastra, dreams seen during Brahma Muhurta carry the clearest sattvic signal and tend to manifest swiftly.'
    },
    {
      value: 'Third Prahar (12 AM – 3 AM)',
      simpleLabel: 'Late Night (12 AM – 3 AM · Deep sleep)',
      timing: 'Result within ~1–3 months',
      simpleNote: 'Late-night dreams come from deeper feelings you have been holding onto—they often connect to themes unfolding gradually over the next 1 to 3 months.',
      classical: 'Third Prahar dreams reflect deep subconscious currents and classically unfold within one to three lunar cycles.'
    },
    {
      value: 'Second Prahar (9 PM – 12 AM)',
      simpleLabel: 'Night (9 PM – 12 AM · Early deep sleep)',
      timing: 'Result within ~6–8 months',
      simpleNote: 'Nighttime dreams blend everyday emotions with bigger background goals that tend to take shape over several months.',
      classical: 'Second Prahar dreams blend emotional processing with longer-term karmic themes maturing over half a year.'
    },
    {
      value: 'First Prahar (6 PM – 9 PM)',
      simpleLabel: 'Evening / Early Sleep (6 PM – 9 PM)',
      timing: 'Result within ~1 year (or daytime impression)',
      simpleNote: 'Early-sleep dreams are usually echoes of conversations, screens, or events from your day rather than a major long-term sign.',
      classical: 'First Prahar dreams are often echoes of waking thoughts and daily Vata/Pitta activity, with slower or symbolic fruition.'
    },
    {
      value: 'Not Sure',
      simpleLabel: 'Not Sure / Don’t Remember Time',
      timing: 'Timing open — read as a present-moment mirror',
      simpleNote: 'When you are not sure of the time, focus on how the dream made you feel—it acts as an honest mirror of your current mindset.',
      classical: 'When the exact Prahar is unknown, Swapna Shastra prioritizes the emotional tone and dominant planetary archetype.'
    }
  ];

  const PLANET_LAYMAN_THEMES = {
    Sun: 'confidence, personal identity, and direction',
    Moon: 'emotions, comfort, family feelings, and rest',
    Mars: 'energy, courage, stress release, and boundaries',
    Mercury: 'thoughts, overthinking, communication, and decisions',
    Jupiter: 'wisdom, hope, growth, and finding guidance',
    Venus: 'relationships, love, creativity, and comfort',
    Saturn: 'work pressure, responsibility, and patience',
    Rahu: 'big ambitions, curiosity, and adapting to sudden change',
    Ketu: 'deep intuition, reflection, and letting go of old baggage'
  };

  function toPlainTitle(title) {
    return String(title || '')
      .replace(/\s*\([^)]*\)/g, '')
      .replace(/\s*\/\s*/g, ', ')
      .trim();
  }

  function toLaymanStep(upay) {
    return String(upay || '')
      .replace(/offer milk or water calmly at a Shiva temple on Mondays\/Saturdays, or chant "Om Namah Shivaya" 11 times/i, 'take 5 quiet minutes to breathe deeply and clear clutter around your desk or bed')
      .replace(/offer morning Arghya to the Sun or practice cooling pranayama/i, 'step outside for 5 minutes of morning fresh air and slow breathing')
      .replace(/Offer morning Arghya to the Sun\.?/i, 'Get a little natural morning light and take a slow breath.')
      .replace(/Step into gentle morning sunlight and offer Surya Arghya\./i, 'Get a few minutes of morning sunlight to reset your energy.')
      .replace(/Offer clean water with gratitude in memory of ancestors, donate food or sesame\/grains to elders or birds/i, 'Take a moment to appreciate loved ones or elders, share a kind gesture')
      .replace(/donate white rice or milk gently if uneasy/i, 'share something warm or kind with someone close to you')
      .replace(/simple charity of sesame oil calms Shani/i, 'slow down and handle chores steadily without rushing')
      .replace(/washes away Swapna-dosha and restores vitality/i, 'helps you feel refreshed and calm');
  }

  const TONE_OPTIONS = [
    'Peaceful / Auspicious',
    'Anxious / Scary',
    'Confusing / Neutral'
  ];

  // 45+ Traditional Swapna Shastra Symbols & Keyword Stems
  const SYMBOL_DICT = [
    {
      id: 'snake', chip: 'Snake / Naga', title: 'Snake / Naga (Serpent)',
      stems: ['snake', 'serpent', 'cobra', 'naga', 'python', 'viper', 'slither'],
      grahas: ['Rahu', 'Ketu'], dosha: 'Naga / Rahu-Ketu Activation',
      simplePeaceful: 'Seeing a calm or radiant snake often symbolizes deep intuition awakening, hidden potential, or shedding an old chapter of your life.',
      simpleAnxious: 'An intimidating or chasing snake usually mirrors unspoken stress, a boundary issue, or fear of a sudden change you have been avoiding.',
      pandit: 'Classical Swapna Shastra treats a peaceful white/golden serpent or being bitten peacefully as wealth, Kundalini awakening, and Naga grace; an attacking dark serpent signals Rahu restlessness or suppressed anxiety.',
      upay: 'Keep living spaces uncluttered, offer milk or water calmly at a Shiva temple on Mondays/Saturdays, or chant "Om Namah Shivaya" 11 times.'
    },
    {
      id: 'water', chip: 'Water / River / Ocean', title: 'Water / River / Ocean (Jala)',
      stems: ['water', 'river', 'ocean', 'sea', 'lake', 'pond', 'stream', 'swim', 'flood', 'drown', 'wave', 'waterfall'],
      grahas: ['Moon', 'Venus'], dosha: 'Chandra (Emotional Flow)',
      simplePeaceful: 'Clear, flowing water reflects emotional clarity, healing, and a period where feelings and relationships begin moving smoothly again.',
      simpleAnxious: 'Turbulent waves, floods, or struggling in water point to feeling emotionally overwhelmed—your mind is asking for rest and steadier boundaries.',
      pandit: 'In Swapna Shastra, crossing clear rivers or bathing in clean water indicates auspicious Chandra strength and removal of mental worry; muddy or overflowing waters reflect Moon/4th-house turbulence.',
      upay: 'Drink clean water mindfully upon waking, spend a few quiet minutes breathing deeply, and offer water to a sacred plant or Tulsi.'
    },
    {
      id: 'flying', chip: 'Flying', title: 'Flying / Soaring in Sky (Akasha Gamana)',
      stems: ['fly', 'flying', 'flew', 'soar', 'float', 'levitat', 'wings', 'sky'],
      grahas: ['Jupiter', 'Rahu'], dosha: 'Guru / Vayu Elevation',
      simplePeaceful: 'Flying effortlessly signifies rising confidence, breaking free from self-imposed limits, and gaining fresh perspective on your goals.',
      simpleAnxious: 'Struggling to stay airborne or flying too close to wires suggests ambition paired with fear of losing control.',
      pandit: 'Swapna Shastra associates soaring above the earth with upward fortune, travel, spiritual expansion (Jupiter), and victory over narrow obstacles.',
      upay: 'Ground big visions into one concrete action step today and express gratitude to mentors or teachers.'
    },
    {
      id: 'falling', chip: 'Falling', title: 'Falling / Slipping (Patana)',
      stems: ['fall', 'falling', 'fell', 'drop', 'slip', 'cliff', 'abyss', 'trip'],
      grahas: ['Saturn', 'Rahu'], dosha: 'Vata / Grounding Check',
      simplePeaceful: 'A gentle landing after falling signals letting go of perfectionism and trusting that you will land on your feet.',
      simpleAnxious: 'Falling dreams are one of the brain’s classic stress signals—pointing to insecurity around work, exams, or a transition where footing feels uncertain.',
      pandit: 'Falling in Swapna Shastra cautions against overconfidence or hurried decisions, inviting Saturnian patience and careful verification before major leaps.',
      upay: 'Avoid major impulsive commitments for a day or two; ground yourself physically with a morning walk and balanced warm meals.'
    },
    {
      id: 'temple', chip: 'Temple / Deity', title: 'Temple / Deity / Sacred Shrine (Deva Darshan)',
      stems: ['temple', 'deity', 'god', 'goddess', 'shiva', 'vishnu', 'krishna', 'devi', 'durga', 'ganesh', 'shrine', 'mandir', 'idol', 'puja', 'prayer', 'bell'],
      grahas: ['Jupiter', 'Sun'], dosha: 'Guru / Daiva Anugraha (Auspicious)',
      simplePeaceful: 'Dreaming of a peaceful temple or sacred presence reflects inner alignment, moral clarity, and quiet reassurance during life decisions.',
      simpleAnxious: 'Searching for a temple or seeing a locked shrine mirrors a longing for direction or answers when you feel disconnected from purpose.',
      pandit: 'Deva-darshan and temple dreams are among the highest auspicious omens in Matsya Purana Swapna Adhyaya—signifying Guru grace, protection, and auspicious outcomes.',
      upay: 'Light a small diya or incense with quiet gratitude and extend kindness or charity to someone in need today.'
    },
    {
      id: 'fire', chip: 'Fire / Lamp', title: 'Fire / Lamp / Diya (Agni)',
      stems: ['fire', 'flame', 'lamp', 'diya', 'candle', 'burn', 'bonfire', 'torch', 'smoke'],
      grahas: ['Sun', 'Mars'], dosha: 'Agni / Pitta Transformation',
      simplePeaceful: 'A warm lamp or steady flame symbolizes creative passion, inner illumination, and burning away confusion.',
      simpleAnxious: 'Wildfires or burning objects reflect built-up frustration, anger, or burnout needing a safe, constructive outlet.',
      pandit: 'Swapna Shastra views a bright oil lamp (Deepa) or sacred fire without smoke as purification, vitality, and success through Surya/Agni energy; smoky flames warn of Pitta irritability.',
      upay: 'Offer morning Arghya to the Sun or practice cooling pranayama; speak calmly if tensions arise today.'
    },
    {
      id: 'pitru', chip: 'Deceased Relative / Pitru', title: 'Deceased Relative / Ancestors (Pitru Darshan)',
      stems: ['ancestor', 'pitru', 'deceased', 'late father', 'late mother', 'late grandfather', 'late grandmother', 'late relative', 'grandfather', 'grandmother', 'grandpa', 'grandma', 'dead relative', 'passed away', 'ghost', 'spirit'],
      grahas: ['Sun', 'Ketu', 'Saturn'], dosha: 'Pitru Smarana (Ancestral Memory)',
      simplePeaceful: 'Seeing a departed loved one looking calm or smiling brings comfort, emotional closure, and a gentle reminder of the values they shared with you.',
      simpleAnxious: 'An uneasy dream of departed elders often surfaces when you are carrying family guilt, unfinished grief, or major life crossroads.',
      pandit: 'In Vedic Swapna Shastra, serene Pitru dreams signify ancestral blessings and lineage protection; restless ancestral dreams invite Pitru Tarpana, remembrance, and charity.',
      upay: 'Offer clean water with gratitude in memory of ancestors, donate food or sesame/grains to elders or birds, and call/check in on living family.'
    },
    {
      id: 'teeth', chip: 'Teeth', title: 'Teeth Falling / Loose (Danta Patana)',
      stems: ['tooth', 'teeth', 'dental', 'molar', 'gum'],
      grahas: ['Saturn', 'Mercury'], dosha: 'Asthi / Speech & Change Signal',
      simplePeaceful: 'Noticeably shifting teeth without pain often reflects outgrowing an old self-image or preparing for a fresh communication style.',
      simpleAnxious: 'Dreams of losing teeth are closely tied to self-consciousness, worry about how others perceive you, or biting back words you want to say.',
      pandit: 'Classical Swapna Shastra associates loose teeth with temporary anxiety over family elders, speech restraint, or financial caution—calling for steady health care and calm dialogue.',
      upay: 'Practice mindful oral/physical care, avoid harsh arguments, and donate white rice or milk gently if uneasy.'
    },
    {
      id: 'animals', chip: 'Cow / Elephant / Dog', title: 'Cow / Elephant / Dog (Sacred Animal)',
      stems: ['cow', 'calf', 'bull', 'elephant', 'dog', 'puppy', 'horse', 'lion', 'tiger', 'bird', 'owl', 'crow', 'cat', 'fish'],
      grahas: ['Jupiter', 'Ketu', 'Saturn'], dosha: 'Pashu / Prana Symbolism',
      simplePeaceful: 'Friendly sacred animals—like a calm cow, majestic elephant, or loyal dog—symbolize loyalty, grounded support, abundance, and trustworthy allies.',
      simpleAnxious: 'Being barked at or confronted by an agitated animal mirrors external pressure, rivalry, or an instinct warning you to stay alert.',
      pandit: 'Swapna Shastra hails elephants (Gaja) and cows (Gau) as royal prosperity and Dharma; loyal dogs align with Bhairava/Ketu protection, while horses signify swift travel and momentum.',
      upay: 'Feed fresh green fodder to cows, bread/biscuits to stray dogs, or grains to birds with a calm heart.'
    },
    {
      id: 'gold', chip: 'Gold / Money', title: 'Gold / Money / Treasure (Suvarna / Dhan)',
      stems: ['gold', 'money', 'cash', 'coin', 'rupee', 'dollar', 'jewel', 'diamond', 'treasure', 'wealth', 'ring', 'necklace'],
      grahas: ['Jupiter', 'Venus'], dosha: 'Lakshmi / Guru-Shukra Sign',
      simplePeaceful: 'Discovering or holding gold cleanly reflects growing self-worth, recognition of your talents, and upcoming financial clarity.',
      simpleAnxious: 'Losing money or frantic counting highlights money stress or fear of missing an opportunity.',
      pandit: 'Note a classic Swapna Shastra nuance: while receiving radiant jewels or fruit brings prosperity, finding raw unclaimed gold can invite temporary financial vigilance—stay prudent with contracts.',
      upay: 'Review your budget thoughtfully, donate a small portion sincerely, and avoid impulsive get-rich-quick risks.'
    },
    {
      id: 'chased', chip: 'Being Chased', title: 'Being Chased / Pursued (Anudhavana)',
      stems: ['chase', 'chased', 'chasing', 'pursue', 'run away', 'running from', 'escape', 'hiding', 'stalk'],
      grahas: ['Mars', 'Rahu'], dosha: 'Fight-or-Flight / Unfaced Task',
      simplePeaceful: 'Outrunning a pursuer and reaching safety shows resilience and your ability to protect your peace.',
      simpleAnxious: 'Being chased is the classic sign of procrastinating on a tough conversation, deadline, or inner fear that feels bigger because you haven’t faced it yet.',
      pandit: 'Swapna Shastra links pursuit dreams to Mars-Rahu restlessness; turning to face the pursuer symbolically restores courage (Parakrama) and dissolves shadow fear.',
      upay: 'Pick the one avoided task or conversation today and take a small, calm step toward resolving it.'
    },
    {
      id: 'exam', chip: 'Exam / Late', title: 'Exam / Unprepared / Running Late',
      stems: ['exam', 'test', 'school', 'college', 'late', 'missed', 'train', 'flight', 'bus', 'unprepared', 'homework', 'class'],
      grahas: ['Mercury', 'Saturn'], dosha: 'Budha-Shani Performance Check',
      simplePeaceful: 'Finishing an exam or catching transport at the last second shows resourcefulness under pressure.',
      simpleAnxious: 'Exam and "running late" dreams almost always reflect high self-standards, imposter syndrome, or feeling evaluated at work or school.',
      pandit: 'Reflects Mercury (intellect/evaluation) tested by Saturn (time & duty); invites structured preparation and releasing unnecessary perfectionist worry.',
      upay: 'Organize tomorrow’s priorities in writing before bed so your mind can rest without mental checklists.'
    },
    // Additional 30+ traditional keyword-stem entries for rich free-text matching
    {
      id: 'sun', title: 'Rising Sun / Sunlight (Surya Darshan)',
      stems: ['sun', 'sunrise', 'sunlight', 'dawn', 'solar'],
      grahas: ['Sun'], dosha: 'Surya Tejas (Highly Auspicious)',
      simplePeaceful: 'Sunlight or sunrise symbolizes renewal, leadership, and vibrant clarity entering your life.',
      simpleAnxious: 'Blinding heat or an eclipsed sun points to ego fatigue or needing a break from public pressure.',
      pandit: 'Seeing the rising Sun in Swapna Shastra foretells health recovery, honor, and paternal/authority support.',
      upay: 'Step into gentle morning sunlight and offer Surya Arghya.'
    },
    {
      id: 'moon', title: 'Full Moon / Moonlight (Chandra)',
      stems: ['moon', 'moonlight', 'full moon', 'crescent'],
      grahas: ['Moon'], dosha: 'Chandra Prasad',
      simplePeaceful: 'A glowing Moon brings emotional calm, romantic warmth, and clear intuition.',
      simpleAnxious: 'A shadowed or red Moon reflects mood swings or unsettled family feelings.',
      pandit: 'Shukla Chandra in dreams signifies peace of mind, maternal blessing, and social goodwill.',
      upay: 'Prioritize early sleep and soothing hydration.'
    },
    {
      id: 'rain', title: 'Rain / Storm / Clouds (Varsha)',
      stems: ['rain', 'storm', 'thunder', 'lightning', 'cloud', 'shower'],
      grahas: ['Moon', 'Rahu'], dosha: 'Varuna / Emotional Release',
      simplePeaceful: 'Gentle rain represents emotional cleansing, relief after tension, and fresh growth.',
      simpleAnxious: 'Heavy storms or lightning mirror sudden inner stress or dramatic external shifts.',
      pandit: 'Pleasant rain in Swapna Shastra brings abundance and cooling relief; violent storms call for steady patience.',
      upay: 'Let go of pent-up worry through journaling or a quiet walk.'
    },
    {
      id: 'mountain', title: 'Mountain / Climbing (Parvata Arohana)',
      stems: ['mountain', 'hill', 'climb', 'peak', 'summit', 'stair', 'ladder'],
      grahas: ['Saturn', 'Mars'], dosha: 'Uchcha Ascent',
      simplePeaceful: 'Climbing toward a peak reflects steady ambition, resilience, and reaching a major milestone.',
      simpleAnxious: 'Steep exhausting climbs show you may be carrying too much alone—pace yourself.',
      pandit: 'Ascending a mountain or staircase in classical Swapna Shastra promises promotion, status rise, and earned victory.',
      upay: 'Break big goals into steady daily steps.'
    },
    {
      id: 'lotus', title: 'Lotus / Blooming Flowers (Kamala / Pushpa)',
      stems: ['lotus', 'flower', 'rose', 'garland', 'garden', 'bloom', 'blossom'],
      grahas: ['Venus', 'Jupiter'], dosha: 'Shubha Lakshmi Yoga',
      simplePeaceful: 'Blooming flowers or a lotus signal joy, affection, creativity, and gentle good news.',
      simpleAnxious: 'Wilted flowers invite refreshing neglected creative or relationship routines.',
      pandit: 'Lotus and garlands of white/yellow flowers are classic signs of auspicious grace and harmony.',
      upay: 'Bring fresh flowers or clean beauty into your room.'
    },
    {
      id: 'marriage', title: 'Wedding / Marriage / Partner (Vivaha)',
      stems: ['wedding', 'marriage', 'bride', 'groom', 'marry', 'spouse', 'kiss', 'love'],
      grahas: ['Venus', 'Jupiter'], dosha: 'Kalatra Synthesis',
      simplePeaceful: 'Wedding or romantic dreams often symbolize integrating two parts of yourself or deepening commitment.',
      simpleAnxious: 'Chaotic weddings reflect cold feet, unspoken expectations, or fear of losing independence.',
      pandit: 'Note traditional nuance: joyful celebration signals union of goals, while overly noisy rituals advise patience in partnerships.',
      upay: 'Communicate honestly and warmly with close loved ones.'
    },
    {
      id: 'baby', title: 'Baby / Child (Shishu)',
      stems: ['baby', 'infant', 'newborn', 'child', 'pregnant', 'birth'],
      grahas: ['Jupiter', 'Moon'], dosha: 'Putra / Creative Seed',
      simplePeaceful: 'A happy baby represents a fresh project, innocent joy, or a promising new beginning.',
      simpleAnxious: 'Forgetting or worrying about a baby reflects anxiety over nurturing a delicate new responsibility.',
      pandit: 'Indicates Purva Punya flowering, new creative ventures, and nurturing domestic energy.',
      upay: 'Protect time for your newest creative or personal seed.'
    },
    {
      id: 'tree', title: 'Tree / Forest / Fruit (Vriksha / Phala)',
      stems: ['tree', 'forest', 'woods', 'fruit', 'mango', 'apple', 'branch', 'leaf', 'green'],
      grahas: ['Mercury', 'Jupiter'], dosha: 'Prithvi Growth',
      simplePeaceful: 'Lush trees and ripe fruit signify steady nourishment, health, and rewards for patient effort.',
      simpleAnxious: 'Lost in a dark forest suggests uncertainty—step back to see the bigger map.',
      pandit: 'Fruit-laden trees in Swapna Shastra signify prosperity, learning, and family continuity.',
      upay: 'Water a plant or spend 10 minutes outdoors under trees.'
    },
    {
      id: 'house', title: 'House / Home / Room / Key (Griha)',
      stems: ['house', 'home', 'room', 'door', 'key', 'roof', 'wall', 'window', 'building'],
      grahas: ['Moon', 'Saturn'], dosha: 'Sukha Bhava (Inner Self)',
      simplePeaceful: 'Discovering new bright rooms in a house reflects expanding self-knowledge and security.',
      simpleAnxious: 'Locked doors or crumbling rooms point to feeling boxed in or needing emotional repairs.',
      pandit: 'A house in Swapna Shastra mirrors the 4th Bhava (mind & shelter); open doors herald fresh opportunity.',
      upay: 'Tidy one corner of your bedroom or workspace today.'
    },
    {
      id: 'blood', chip: 'Blood / Injury', title: 'Blood / Wound / Injury (Rakta)',
      stems: ['blood', 'bleed', 'wound', 'cut', 'injury', 'hurt', 'scar'],
      grahas: ['Mars'], dosha: 'Mangala / Vitality Alert',
      simplePeaceful: 'Healing wounds symbolize recovering strength after an emotionally draining period.',
      simpleAnxious: 'Seeing blood or injury reflects feeling emotionally drained, hurt by harsh words, or physically overtired.',
      pandit: 'Swapna Shastra advises avoiding risky haste, calming Mars-driven anger, and prioritizing physical rest.',
      upay: 'Rest well, hydrate, and avoid heated confrontations today.'
    },
    {
      id: 'hair', title: 'Hair / Cutting / Mirror (Kesha / Darpana)',
      stems: ['hair', 'haircut', 'shave', 'bald', 'mirror', 'reflection'],
      grahas: ['Saturn', 'Venus'], dosha: 'Self-Image & Release',
      simplePeaceful: 'Looking into a clear mirror or trimming hair cleanly marks self-renewal and releasing old stress.',
      simpleAnxious: 'Sudden unwanted hair loss or cracked mirrors reflect vulnerability around confidence or identity.',
      pandit: 'Invites grounding self-care and avoiding vanity-driven decisions; clear mirrors reflect self-awareness.',
      upay: 'Speak kindly to yourself and keep routines steady.'
    },
    {
      id: 'food', title: 'Milk / Sweets / Feast (Payasa / Anna)',
      stems: ['milk', 'sweet', 'feast', 'eat', 'food', 'rice', 'honey', 'ghee', 'mango', 'coconut'],
      grahas: ['Moon', 'Jupiter', 'Venus'], dosha: 'Annapurna / Nourishment',
      simplePeaceful: 'Enjoying sweet food, milk, or a warm meal reflects contentment, support, and good news.',
      simpleAnxious: 'Spoiled food or inability to eat suggests unmet emotional needs or digestive stress.',
      pandit: 'Drinking milk or eating kheer/sweets in classical texts is an auspicious sign of health and prosperity.',
      upay: 'Share a simple meal or sweet with family or someone needy.'
    },
    {
      id: 'vehicle', title: 'Car / Boat / Journey / Bridge (Yana / Setu)',
      stems: ['car', 'drive', 'driving', 'boat', 'ship', 'bridge', 'road', 'train', 'plane', 'travel', 'journey'],
      grahas: ['Venus', 'Moon', 'Rahu'], dosha: 'Chara Momentum',
      simplePeaceful: 'Smooth driving or crossing a bridge marks smooth transition from one life phase to the next.',
      simpleAnxious: 'Brake failure or losing control of a car points to feeling out of the driver’s seat in waking life.',
      pandit: 'Crossing a bridge or riding steadily reflects directional progress; erratic vehicles counsel slowing down.',
      upay: 'Slow down schedules and drive/travel mindfully today.'
    },
    {
      id: 'book', title: 'Books / Guru / Teacher (Veda / Pustaka)',
      stems: ['book', 'read', 'write', 'pen', 'guru', 'teacher', 'monk', 'saint', 'sage', 'scripture'],
      grahas: ['Jupiter', 'Mercury'], dosha: 'Jnana / Budha-Guru Yoga',
      simplePeaceful: 'Reading books or meeting a wise mentor points to insight, clarity, and upcoming breakthroughs in learning.',
      simpleAnxious: 'Unreadable text means you need clearer information before deciding.',
      pandit: 'Seeing a Guru, sage, or sacred book brings intellectual illumination and righteous counsel.',
      upay: 'Read something uplifting or seek advice from a trusted mentor.'
    },
    {
      id: 'dark', title: 'Darkness / Shadow / Lost (Tamas)',
      stems: ['dark', 'night', 'shadow', 'lost', 'maze', 'trapped', 'cave'],
      grahas: ['Saturn', 'Rahu', 'Ketu'], dosha: 'Tamas / Uncertainty',
      simplePeaceful: 'Finding a light inside darkness represents resilient hope and emerging clarity.',
      simpleAnxious: 'Being lost in the dark mirrors temporary uncertainty about your next step—you don’t need all answers tonight.',
      pandit: 'Indicates temporary mental clouding; lighting a lamp and seeking structured counsel clears Rahu/Saturn fog.',
      upay: 'Light a lamp/candle in the evening and break decisions into small steps.'
    },
    {
      id: 'death', chip: 'Death / Dying / Funeral', title: 'Funeral / Death / Rebirth (Mrityu / Mukti)',
      stems: ['death', 'dying', 'died', 'dead', 'funeral', 'coffin', 'cremat', 'grave', 'corpse'],
      grahas: ['Saturn', 'Ketu'], dosha: '8th-Bhava Transformation',
      simplePeaceful: 'In dream psychology and Swapna Shastra, death almost never means literal harm—it symbolizes ending an old habit and starting fresh.',
      simpleAnxious: 'Seeing death or dying can feel scary, yet classically it marks the closure of a stressful chapter and renewed vitality—never a literal omen.',
      pandit: 'Paradoxically, classical Swapna Shastra interprets seeing one’s own death or a peaceful funeral as longevity (Ayur Vriddhi) and shedding old karma.',
      upay: 'Take a refreshing morning bath, thank life for renewal, and release an old grudge.'
    },
    {
      id: 'eclipse', title: 'Stars / Sky / Eclipse (Nakshatra / Grahana)',
      stems: ['star', 'stars', 'planet', 'galaxy', 'eclipse', 'comet', 'rainbow'],
      grahas: ['Jupiter', 'Rahu', 'Ketu'], dosha: 'Cosmic Alignment',
      simplePeaceful: 'Stars, rainbows, or clear night skies spark awe, big-picture vision, and spiritual encouragement.',
      simpleAnxious: 'An eclipse or falling star invites pausing major leaps until the dust settles.',
      pandit: 'Seeing bright stars or a rainbow signals Dharma alignment; eclipses advise quiet meditation and charity.',
      upay: 'Spend a quiet moment stargazing or meditating.'
    },
    {
      id: 'lion', title: 'Lion / Tiger (Simha / Vyaghra)',
      stems: ['lion', 'tiger', 'panther', 'leopard'],
      grahas: ['Sun', 'Mars'], dosha: 'Raja / Kshatriya Power',
      simplePeaceful: 'A calm lion or tiger symbolizes quiet courage, personal authority, and stepping into leadership.',
      simpleAnxious: 'Facing a roaring big cat mirrors intimidation by a strong authority figure or intense competitive pressure.',
      pandit: 'Swapna Shastra associates a serene lion with royal favor and victory; overcoming a fierce tiger marks triumph over rivals.',
      upay: 'Stand tall in integrity without unnecessary aggression.'
    },
    {
      id: 'horse', title: 'White Horse / Chariot (Ashwa / Ratha)',
      stems: ['horse', 'stallion', 'mare', 'chariot'],
      grahas: ['Sun', 'Mars'], dosha: 'Ashwini Momentum',
      simplePeaceful: 'A galloping or white horse signifies swift progress, energy returning, and successful travel.',
      simpleAnxious: 'A runaway horse points to momentum moving faster than your current plan—regain steady reins.',
      pandit: 'Riding a white horse in Swapna Shastra foretells fast positive news, fame, and career advancement.',
      upay: 'Channel high energy into focused morning exercise.'
    },
    {
      id: 'peacock', title: 'Peacock / Swan / Dove (Mayura / Hamsa)',
      stems: ['peacock', 'swan', 'dove', 'pigeon', 'parrot', 'eagle', 'hawk'],
      grahas: ['Mercury', 'Venus', 'Jupiter'], dosha: 'Saraswati / Shubha Pakshi',
      simplePeaceful: 'Graceful birds symbolize good news, creative inspiration, and uplifting conversations.',
      simpleAnxious: 'Startled flocks mirror scattered thoughts seeking calm focus.',
      pandit: 'Swans (Hamsa) and peacocks signify Saraswati grace, wisdom, and joyful household news.',
      upay: 'Feed grains or clean water to neighborhood birds.'
    },
    {
      id: 'crow', title: 'Crow / Owl (Kaka / Uluka)',
      stems: ['crow', 'raven', 'owl', 'vulture'],
      grahas: ['Saturn', 'Rahu'], dosha: 'Shani / Ancestral Signal',
      simplePeaceful: 'A quiet crow or owl invites sharper discernment, noticing details others miss.',
      simpleAnxious: 'Cawing crows or circling birds warn against gossip, hasty trust, or overlooking small fine print.',
      pandit: 'Crows connect to Shani and Pitru remembrance; owls carry Lakshmi/discernment symbolism yet advise alert prudence.',
      upay: 'Offer rice/crumbs to birds and double-check commitments today.'
    },
    {
      id: 'silver', title: 'Silver / Pearl (Rajata / Mukta)',
      stems: ['silver', 'pearl', 'pearls', 'crystal', 'gem', 'emerald', 'ruby'],
      grahas: ['Moon', 'Venus'], dosha: 'Chandra-Shukra Grace',
      simplePeaceful: 'Pearls or silver signify emotional healing, gentle abundance, and quiet dignity.',
      simpleAnxious: 'Broken jewelry reflects minor disappointment—remember your true worth isn’t fragile.',
      pandit: 'Receiving pearls or silver in dreams indicates Chandra-Shukra harmony and domestic peace.',
      upay: 'Cultivate gentle speech and gratitude.'
    },
    {
      id: 'cloth', title: 'White or Saffron Robes (Shweta / Kashaya Vastra)',
      stems: ['white cloth', 'white dress', 'saffron', 'yellow', 'silk', 'robe', 'clothes', 'dress'],
      grahas: ['Venus', 'Jupiter'], dosha: 'Shubha Vastra',
      simplePeaceful: 'Clean white or bright clothing symbolizes a fresh start, clarity, and positive social impression.',
      simpleAnxious: 'Torn or stained clothes reflect feeling self-conscious or unprepared—take time to refresh.',
      pandit: 'Wearing clean white or yellow garments in Swapna Shastra foretells respect, health, and auspicious ceremonies.',
      upay: 'Wear clean, comfortable attire and declutter your wardrobe.'
    },
    {
      id: 'shoes', title: 'Shoes / Walking Barefoot (Paduka)',
      stems: ['shoe', 'shoes', 'sandal', 'boot', 'barefoot', 'slipper'],
      grahas: ['Saturn'], dosha: '12th-Bhava Journey Check',
      simplePeaceful: 'New or comfortable shoes signal readiness for a new path or upcoming journey.',
      simpleAnxious: 'Losing shoes mirrors feeling ungrounded or delayed in a plan—pause to re-center.',
      pandit: 'Missing footwear in traditional lore reflects Shani-linked travel delays; gifting footwear eases obstacles.',
      upay: 'Keep footwear tidy at the door and step deliberately today.'
    },
    {
      id: 'bridge', title: 'Bridge / Crossing Over (Setu)',
      stems: ['bridge', 'cross', 'crossing', 'ferry', 'harbor'],
      grahas: ['Jupiter', 'Saturn'], dosha: 'Transition Passage',
      simplePeaceful: 'Crossing a bridge cleanly marks moving safely from an old chapter into a stronger phase.',
      simpleAnxious: 'An unfinished or swaying bridge shows hesitation before a big life decision.',
      pandit: 'Crossing water via bridge or boat heralds overcoming major hurdles through wise timing.',
      upay: 'Focus on the next solid step rather than the whole distance.'
    },
    {
      id: 'salt', title: 'Salt / Oil / Bitter Taste (Lavana / Taila)',
      stems: ['salt', 'oil', 'grease', 'bitter', 'sour', 'ash'],
      grahas: ['Saturn', 'Rahu'], dosha: 'Shani-Rahu Cleansing',
      simplePeaceful: 'Handling salt or oil calmly reflects practical realism and purifying old clutter.',
      simpleAnxious: 'Spilling oil or tasting bitterness warns against lingering resentment or careless words.',
      pandit: 'Classical texts note spilling oil advises caution with health/labor; simple charity of sesame oil calms Shani.',
      upay: 'Keep kitchen spaces clean and avoid sharp words.'
    },
    {
      id: 'police', title: 'Court / Judge / Authority (Rajadanda / Nyaya)',
      stems: ['police', 'court', 'judge', 'arrest', 'prison', 'jail', 'boss', 'king', 'queen'],
      grahas: ['Sun', 'Saturn'], dosha: 'Surya-Shani Accountability',
      simplePeaceful: 'Fair authority figures reflect gaining recognition, clearance, or structured support.',
      simpleAnxious: 'Being judged or pursued by authority points to guilt, deadline anxiety, or fear of criticism.',
      pandit: 'Tests Dharma and accountability under Sun and Saturn; honesty and transparent records bring relief.',
      upay: 'Settle one overdue administrative or work obligation cleanly.'
    },
    {
      id: 'well', title: 'Well / Spring / Fountain (Kupa / Udaka)',
      stems: ['well', 'fountain', 'spring', 'bucket', 'bath', 'shower'],
      grahas: ['Moon', 'Jupiter'], dosha: 'Inner Reservoir',
      simplePeaceful: 'Drawing clear water or taking a refreshing bath marks emotional renewal and relief from stress.',
      simpleAnxious: 'A dry well signals burnout—schedule genuine rest before giving more to others.',
      pandit: 'Bathing in clean water or drawing from a clear well washes away Swapna-dosha and restores vitality.',
      upay: 'Hydrate well and take a peaceful bath/shower.'
    },
    {
      id: 'weapon', title: 'Sword / Bow / Shield (Astra / Dhanush)',
      stems: ['sword', 'knife', 'bow', 'arrow', 'shield', 'armor', 'battle', 'fight'],
      grahas: ['Mars'], dosha: 'Mangala Parakrama',
      simplePeaceful: 'Holding a shield or cutting cleanly through brush shows decisive boundaries and confidence.',
      simpleAnxious: 'Dreaming of fights reflects bottled-up frustration seeking healthy physical or verbal expression.',
      pandit: 'Classical texts treat wielding weapons cleanly as victory over opposition; reckless fighting advises calming Mars.',
      upay: 'Channel restlessness into exercise rather than arguments.'
    },
    {
      id: 'bell', title: 'Music / Conch / Temple Bell (Shankha / Nada)',
      stems: ['music', 'song', 'sing', 'flute', 'drum', 'conch', 'chant', 'mantra'],
      grahas: ['Mercury', 'Jupiter', 'Venus'], dosha: 'Nada Brahma (Auspicious)',
      simplePeaceful: 'Hearing music, chanting, or a conch brings upliftment, emotional resonance, and creative flow.',
      simpleAnxious: 'Discordant noise points to overstimulation—give your senses quiet time.',
      pandit: 'Hearing conch (Shankha), flute, or temple bells in Swapna Shastra is deeply auspicious for peace and good news.',
      upay: 'Listen to calming devotional or instrumental music.'
    },
    {
      id: 'honey', title: 'Bees / Honey / Ant Colony (Madhu)',
      stems: ['bee', 'bees', 'honey', 'hive', 'ant', 'ants', 'butterfly'],
      grahas: ['Venus', 'Saturn'], dosha: 'Collective Effort & Sweetness',
      simplePeaceful: 'Butterflies or honey signify sweet rewards from patient teamwork and personal growth.',
      simpleAnxious: 'Swarming insects mirror tiny daily annoyances piling up—tackle small clutter one piece at a time.',
      pandit: 'Tasting honey or seeing busy hives signals steady earned sweetness; swarms advise patience with petty friction.',
      upay: 'Clear small nagging chores today for instant mental relief.'
    },
    {
      id: 'intimacy', chip: 'Intimacy / Ex-Partner', title: 'Intimacy, Romance, Ex-Partner or Cheating (Kama / Rati)',
      stems: ['sex', 'kiss', 'intimacy', 'intimate', 'lover', 'ex', 'cheat', 'cheating', 'affair', 'romance', 'bed'],
      grahas: ['Venus', 'Mars', 'Rahu'], dosha: 'Shukra-Kama & Unspoken Desire',
      simplePeaceful: 'Dreams about intimacy or an old partner reflect your emotional desire for deeper connection, closeness, or integrating a quality you admired in someone.',
      simpleAnxious: 'Dreaming of cheating or an ex usually mirrors insecurity, fear of losing trust, or an unresolved emotional loose end—not a literal prophecy.',
      pandit: 'Swapna Shastra links Kama dreams to Venusian vitality, unmet creative/emotional longing, or Rahu-Moon sensory restlessness when inner boundaries seek clarity.',
      upay: 'Journal honestly about what emotional need feels unmet, and practice open communication without guilt.'
    },
    {
      id: 'nudity', chip: 'Nudity / Public Exposure', title: 'Nudity / Being Exposed in Public (Vastra-Heena)',
      stems: ['naked', 'nude', 'nudity', 'undress', 'exposed', 'embarrassed', 'no clothes'],
      grahas: ['Saturn', 'Mercury'], dosha: 'Lajja / Vulnerability Signal',
      simplePeaceful: 'Feeling unbothered while bare in a dream symbolizes honesty, authenticity, and dropping a social mask you no longer need.',
      simpleAnxious: 'Suddenly realizing you are undressed in public is one of the most common stress dreams—it simply reflects vulnerability or imposter syndrome before a big step.',
      pandit: 'Classical texts associate loss of garments in public with fear of social scrutiny (Lajja Bhava) or needing stronger preparation before speaking/leading.',
      upay: 'Remind yourself no one watches you as harshly as your own inner critic, and prepare calmly for upcoming tasks.'
    },
    {
      id: 'ghosts', chip: 'Ghosts / Sleep Paralysis', title: 'Ghosts, Shadow Figures & Sleep Paralysis (Bhuta / Tamas)',
      stems: ['ghost', 'spirit', 'demon', 'monster', 'witch', 'haunted', 'paralysis', 'paralyzed', 'cant move', 'possessed'],
      grahas: ['Saturn', 'Rahu', 'Ketu'], dosha: 'Tamas / Nervous System Fatigue',
      simplePeaceful: 'Facing a spooky shadow calmly means you are outgrowing an old irrational fear or inherited superstition.',
      simpleAnxious: 'Sleep paralysis or shadow figures feel intense because your mind wakes faster than your muscles during deep REM fatigue or heavy stress—they cannot harm you.',
      pandit: 'Swapna Shastra relates dark apparitions to aggravated Rahu-Moon Tamas or erratic sleep schedules; morning light and sattvic routine dissolve it swiftly.',
      upay: 'Avoid heavy late-night meals or doomscrolling, wash hands/face with cool water, and sleep slightly earlier tonight.'
    },
    {
      id: 'pregnancy', chip: 'Pregnancy / Birth', title: 'Pregnancy, Labor or Miscarriage (Garbha / Srijana)',
      stems: ['pregnant', 'pregnancy', 'miscarriage', 'labor', 'giving birth', 'womb', 'newborn'],
      grahas: ['Jupiter', 'Venus', 'Moon'], dosha: 'Srijana (Creative Incubation)',
      simplePeaceful: 'Dreaming of pregnancy or birth—for anyone, any gender—usually symbolizes a big new project, business idea, or personal chapter growing inside you.',
      simpleAnxious: 'Fear around pregnancy or losing a pregnancy often mirrors anxiety over a delayed plan, creative self-doubt, or fear of big new responsibility.',
      pandit: 'In classical symbolism, Garbha represents Guru-Chandra creative fruition taking shape slowly in the 5th Bhava before visible worldly birth.',
      upay: 'Give your new plans patient breathing room instead of rushing immediate perfection.'
    },
    {
      id: 'filth', chip: 'Bathroom / Filth', title: 'Bathroom, Excrement, Vomit or Filth (Mala / Shuddhi)',
      stems: ['toilet', 'bathroom', 'poop', 'feces', 'urine', 'pee', 'dirty', 'filth', 'sewage', 'vomit', 'puke', 'mud'],
      grahas: ['Saturn', 'Rahu'], dosha: 'Shuddhi & Paradoxical Gain',
      simplePeaceful: 'Ironically, using a bathroom or clearing filth in dreams often marks healthy emotional detox—letting go of awkward guilt or toxic stress.',
      simpleAnxious: 'Overflowing or dirty bathrooms reflect feeling embarrassed, overwhelmed by someone else’s mess, or needing private personal space.',
      pandit: 'Surprisingly, classical Swapna Shastra reads stepping in filth or purging cleanly as unexpected wealth inflow (Dhana-prapti) and clearing stubborn 6th/8th-house negativity.',
      upay: 'Declutter one neglected drawer or space and let go of stale self-blame.'
    },
    {
      id: 'crime', chip: 'Theft / Arrest / Crime', title: 'Theft, Crime, Jail or Being Arrested (Chora / Bandhana)',
      stems: ['steal', 'stole', 'theft', 'thief', 'rob', 'jail', 'prison', 'arrest', 'crime', 'kill', 'murder', 'weapon'],
      grahas: ['Mars', 'Saturn', 'Rahu'], dosha: 'Bandhana / Boundary Tension',
      simplePeaceful: 'Stopping a thief or escaping confinement signals reclaiming your time, confidence, or healthy boundaries.',
      simpleAnxious: 'Being robbed, falsely arrested, or acting out anger in a dream reflects suppressed frustration, guilt, or feeling drained by unfair obligations.',
      pandit: 'Texts connect theft or Bandhana dreams with Mars-Saturn friction in 6th/12th themes—urging guarded finances, legal clarity, and calm self-restraint.',
      upay: 'Review passwords/budgets calmly and say no to one commitment that drains you.'
    },
    {
      id: 'intoxication', chip: 'Alcohol / Loss of Control', title: 'Alcohol, Intoxication or Losing Control (Mada / Rahu)',
      stems: ['alcohol', 'drunk', 'wine', 'beer', 'liquor', 'smoke', 'smoking', 'drug', 'hangover', 'dizzy'],
      grahas: ['Rahu', 'Venus'], dosha: 'Rahu Sensory Clouding',
      simplePeaceful: 'Refusing a drink or feeling sober inside chaos indicates growing emotional discipline and clear self-control.',
      simpleAnxious: 'Feeling dizzy or intoxicated in a dream mirrors mental burnout or wanting an escape from heavy responsibilities right now.',
      pandit: 'Mada (intoxication) in Swapna Shastra signals Rahu clouding Mercury clarity—calling for grounding habits, hydration, and honest rest.',
      upay: 'Take a break from excess caffeine/screens today and get solid sleep.'
    }
  ];

  function analyzeDream(input, kundali, activeChain) {
    const dreamText = String(input.dreamText || '').trim();
    const textLower = dreamText.toLowerCase();
    const selectedChips = Array.isArray(input.selectedSymbols) ? input.selectedSymbols : [];
    const prahar = input.prahar || 'Not Sure';
    const tone = input.tone || 'Confusing / Neutral';

    const matchedEntries = [];
    const matchedKeywords = new Set();

    SYMBOL_DICT.forEach((entry) => {
      const chipHit = entry.chip && selectedChips.includes(entry.chip);
      const stemHits = entry.stems.filter((st) => textLower.includes(st));
      if (chipHit || stemHits.length > 0) {
        matchedEntries.push(entry);
        stemHits.forEach((s) => matchedKeywords.add(s));
        if (chipHit && !stemHits.length) matchedKeywords.add(entry.chip.split(' /')[0].toLowerCase());
      }
    });

    // Fallback entry if user wrote free text without hitting specific stems
    if (matchedEntries.length === 0) {
      matchedEntries.push({
        id: 'manas-reflection',
        title: 'Subconscious Reflection (Manas Taranga)',
        grahas: ['Moon', 'Mercury'],
        dosha: 'Everyday Mental Processing',
        simplePeaceful: 'Even without stark symbols, a calm dream shows your mind peacefully sorting memories, feelings, and creative thoughts.',
        simpleAnxious: 'An unsettled dream without clear imagery usually reflects mental fatigue, sensory overload, or subtle stress needing rest.',
        pandit: 'Swapna Shastra classifies unstructured dreams as Manas-taranga (waves of the Moon-mind and Mercury nerves) reflecting daily impressions.',
        upay: 'Unplug from screens 30 minutes before sleep, drink warm water or milk, and write down lingering worries.'
      });
    }

    // Collect ruling Grahas cleanly
    const grahaCounts = {};
    matchedEntries.forEach((e) => {
      e.grahas.forEach((g) => { grahaCounts[g] = (grahaCounts[g] || 0) + 1; });
    });
    const rulingGrahas = Object.keys(grahaCounts).sort((a, b) => grahaCounts[b] - grahaCounts[a]);

    const praharObj = PRAHAR_OPTIONS.find((p) => p.value === prahar) || PRAHAR_OPTIONS[4];
    const isAnxious = tone === 'Anxious / Scary';

    // Chart Context Link (both layman Simple Mode and classical Pandit Mode)
    let chartContextNote = '';
    let simpleChartNote = '';
    if (kundali) {
      const moonP = kundali.planets.Moon;
      const md = activeChain && activeChain[0] ? activeChain[0].planet : null;
      const ad = activeChain && activeChain[1] ? activeChain[1].planet : null;
      const activeOverlap = rulingGrahas.filter((g) => g === md || g === ad);

      const parts = [];
      if (activeOverlap.length) {
        parts.push(`Direct Dasha Link: Your dream activates ${activeOverlap.join(' & ')}, which matches your currently active ${md}–${ad} Dasha chapter.`);
      }
      if (rulingGrahas.includes('Moon') || moonP.d1House === 4 || moonP.d1House === 8 || moonP.d1House === 12) {
        parts.push(`Lunar Resonance: With your natal Moon in ${moonP.rashi.id} (${moonP.nakshatra.id}, House ${moonP.d1House}), emotional intuition is strongly mirrored in your dream life.`);
      }
      if (!parts.length) {
        const primaryG = rulingGrahas[0];
        const gp = kundali.planets[primaryG];
        parts.push(`Chart Link: The dream's primary planet ${primaryG} sits in House ${gp.d1House} (${gp.rashi.id}, ${gp.dignity}) in your Kundali, coloring themes of ${kundali.houses[gp.d1House - 1].plainDomain.split(',')[0]}.`);
      }
      chartContextNote = parts.join(' ');

      const mdTheme = PLANET_LAYMAN_THEMES[md] || 'personal growth';
      const adTheme = PLANET_LAYMAN_THEMES[ad] || 'daily focus';
      const chapterLine = md
        ? `Right now in your life cycle, your main focus is around ${mdTheme}${ad && ad !== md ? ` mixed with ${adTheme}` : ''}. `
        : '';
      simpleChartNote = `${chapterLine}With your birth Moon in ${moonP.rashi.english} (your emotional side naturally reacts strongly to life changes), your dream is simply helping your mind process what matters most to you right now.`;
    }

    const formatPlainList = (arr) => {
      if (arr.length <= 1) return arr[0] || '';
      if (arr.length === 2) return `${arr[0]} and ${arr[1]}`;
      return `${arr.slice(0, -1).join(', ')}, and ${arr[arr.length - 1]}`;
    };
    const leadTitles = matchedEntries.slice(0, 3).map((e) => e.title.split(' (')[0]).join(', ');
    const plainLeadTitles = formatPlainList(matchedEntries.slice(0, 3).map((e) => toPlainTitle(e.title)));
    const themePhrases = formatPlainList(rulingGrahas.slice(0, 2).map((g) => PLANET_LAYMAN_THEMES[g] || 'personal balance'));

    const verdictSummary = isAnxious
      ? `Your dream highlights ${leadTitles} with an anxious tone—signaling inner tension asking for calm grounding, guided by ${rulingGrahas.slice(0, 2).join(' & ')}.`
      : `Your dream weaves ${leadTitles} under ${rulingGrahas.slice(0, 2).join(' & ')} energy—pointing toward inner clarity, transition, and mindful growth.`;

    const simpleVerdict = isAnxious
      ? `Dreams about ${plainLeadTitles} happen to almost everyone when your mind is tired, stressed, or adjusting to a change. In everyday terms, this is NOT a bad omen—it is your brain letting off steam around ${themePhrases} and nudging you to take things calmly.`
      : `Seeing ${plainLeadTitles} in a dream is a healthy sign of your mind sorting out feelings, new ideas, and personal growth—especially around ${themePhrases}.`;

    const primaryEntry = matchedEntries[0];
    const primaryGraha = rulingGrahas[0] || 'Moon';
    const secondaryGraha = rulingGrahas[1] || primaryGraha;
    const primaryTheme = PLANET_LAYMAN_THEMES[primaryGraha] || 'inner clarity and balance';
    const secondaryTheme = PLANET_LAYMAN_THEMES[secondaryGraha] || 'everyday peace of mind';

    const deepPsychology = isAnxious
      ? `Your subconscious uses vivid imagery like ${plainLeadTitles} as a pressure-relief valve. When waking life puts quiet strain on ${primaryTheme}, the sleeping mind turns abstract worry into concrete stories so you wake up noticing what actually needs care. Treat the emotional tension inside the dream as a helpful dashboard light—not a prediction of harm.`
      : `Dreaming of ${plainLeadTitles} with a calm or neutral tone signals quiet integration beneath the surface. Your mind is connecting memories and desires around ${primaryTheme} with ${secondaryTheme}, often preceding a clearer decision, fresh creative spark, or emotional relief in waking life.`;

    const contrastNote = `Same symbol, opposite tone: If ${toPlainTitle(primaryEntry.title).toLowerCase()} appeared calm, bright, or non-threatening, classical Swapna Shastra reads it positively (${primaryEntry.simplePeaceful}). If it felt chaotic, frightening, or exhausting, psychology and Shastra read it as an alert to pause and restore balance (${primaryEntry.simpleAnxious}).`;

    const lifeAreaSignals = [
      {
        area: 'Work, Decisions & Direction',
        icon: '💼',
        text: `Look closely at where you may be over-extending energy or postponing one clear choice around ${primaryTheme}. ${praharObj.value === 'Brahma Muhurta (3 AM – Sunrise)' ? 'Because early-morning dreams stay sharpest, act calmly on any clear insight today.' : 'Notice what keeps repeating in your thoughts over the next few days.'}`
      },
      {
        area: 'Relationships & Unspoken Feelings',
        icon: '🤝',
        text: `${rulingGrahas.includes('Moon') || rulingGrahas.includes('Venus') || rulingGrahas.includes('Jupiter') ? 'This dream leans strongly toward close bonds, trust, and family dynamics—an honest, gentle check-in with someone you care about clears subtle air.' : `Reflect on whether ${secondaryTheme} has left unspoken tension or a boundary you want to set calmly with someone close.`}`
      },
      {
        area: 'Sleep Quality, Stress & Energy',
        icon: '🧘',
        text: `${isAnxious ? 'Anxious imagery often peaks after late screen time, heavy late dinners, or unresolved daytime stress. Tonight, prioritize hydration, quiet wind-down time, and steady rest.' : 'Your emotional antenna is observant right now—protect 15 minutes of quiet breathing or morning sunlight so your intuition stays clear.'}`
      }
    ];

    const reflectionPrompts = [
      `Where in waking life right now am I experiencing feelings similar to the dream's ${isAnxious ? 'tension or urgency' : 'calm or curiosity'}?`,
      `What is one small unfinished conversation, task, or boundary around ${primaryTheme.split(',')[0]} that I have been putting off?`,
      `If the main symbol (${toPlainTitle(primaryEntry.title)}) were giving me one friendly piece of advice this morning, what would it be?`
    ];

    const simpleReadings = matchedEntries.map((e) => ({
      title: e.title,
      plainTitle: toPlainTitle(e.title),
      text: isAnxious ? e.simpleAnxious : e.simplePeaceful,
      peacefulMeaning: e.simplePeaceful,
      anxiousMeaning: e.simpleAnxious,
      classicalNote: e.pandit,
      simpleStep: toLaymanStep(e.upay),
      simpleTheme: (e.grahas || []).map((g) => (PLANET_LAYMAN_THEMES[g] || '').split(',')[0]).filter(Boolean).slice(0, 2).join(' · '),
      grahas: e.grahas
    }));

    const panditReadings = matchedEntries.map((e) => ({
      title: e.title,
      dosha: e.dosha,
      grahas: e.grahas,
      text: e.pandit,
      peacefulMeaning: e.simplePeaceful,
      anxiousMeaning: e.simpleAnxious,
      upay: e.upay
    }));

    const uniqueRemedies = [...new Set(matchedEntries.map((e) => e.upay))];
    const simpleRemedies = [...new Set(matchedEntries.map((e) => toLaymanStep(e.upay)))];
    if (isAnxious) {
      uniqueRemedies.unshift('Upon waking from an unsettling dream, wash your face with cool water, take 5 slow breaths, and remind yourself a dream is a mirror, not a fixed sentence.');
      simpleRemedies.unshift('First, take a breath—an unsettling dream does not predict bad luck. Drink a glass of water, stretch, and focus on one simple thing you can control today.');
    }

    return {
      matchedEntries,
      matchedKeywords: Array.from(matchedKeywords),
      rulingGrahas,
      prahar,
      praharTiming: praharObj.timing,
      simplePraharNote: praharObj.simpleNote,
      praharClassical: praharObj.classical,
      tone,
      verdictSummary,
      simpleVerdict,
      deepPsychology,
      contrastNote,
      lifeAreaSignals,
      reflectionPrompts,
      simpleReadings,
      panditReadings,
      chartContextNote,
      simpleChartNote,
      remedies: uniqueRemedies.slice(0, 5),
      simpleRemedies: simpleRemedies.slice(0, 4)
    };
  }

  global.JyotishSwapnaShastra = {
    QUICK_CHIPS,
    PRAHAR_OPTIONS,
    TONE_OPTIONS,
    SYMBOL_DICT,
    analyzeDream
  };
})(window);
