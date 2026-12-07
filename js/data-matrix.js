/**
 * Jyotish Vidya Peeth — Classical Sutra-Level House × Planet Matrix (108 Combinations)
 * & Multi-Planet Conjunction (Yuti) Synthesis Knowledge Base
 * Sources: Brihat Parashara Hora Shastra (BPHS), Phaladeepika, Saravali, Brihat Jataka.
 */
(function (global) {
  'use strict';

  /**
   * 9 Planets × 12 Houses = 108 entries.
   * Each entry contains:
   *   source: Classical treatise citation
   *   spectrum: Full classical positive/core results
   *   warning: Classical affliction/shadow warning when weak or malefic-aspected
   *   simpleSummary: Plain-English 1-2 line summary for Simple Mode
   *   upaya: Practical non-superstitious remedy
   */
  const HOUSE_PLANET_MATRIX = {
    Sun: {
      1: {
        source: 'BPHS / Saravali — Surya in Tanu Bhava',
        spectrum: 'Bestows radiant self-confidence, noble bearing, strong backbone, leadership instinct, and early independence. Grants solar vitality (Tejas) and high aspirations.',
        warning: 'If debilitated (Libra) or aspected by Saturn/Rahu, warns of ego-clashes, headaches, eye heat (Pitta excess), or impatience with subordinates.',
        simpleSummary: 'Natural presence, strong willpower, and an independent leadership aura.',
        upaya: 'Balance pride with humility; morning sunlight exposure and cooling hydration.'
      },
      2: {
        source: 'Phaladeepika Ch. 8 — Surya in Dhana Bhava',
        spectrum: 'Commanding, truthful speech; financial support from government, institutions, or paternal lineage; pride in family honor.',
        warning: 'Under malefic affliction, harsh or blunt speech can strain family harmony; Saravali notes dental/right-eye sensitivity and fluctuating early savings.',
        simpleSummary: 'Authoritative voice and capacity to earn through leadership or institutions.',
        upaya: 'Speak gently during family disagreements; avoid impulsive financial pride.'
      },
      3: {
        source: 'BPHS — Surya in Sahaja Bhava (Upachaya)',
        spectrum: 'Classical Upachaya placement: fearless courage (Parakrama), decisive communication, victorious effort over rivals, and independent siblings.',
        warning: 'If severely afflicted, warns of stubbornness with younger siblings or overexertion of shoulders/nerves.',
        simpleSummary: 'Courageous self-effort, bold communication, and strong resilience against competition.',
        upaya: 'Channel competitive drive into structured creative or physical goals.'
      },
      4: {
        source: 'Saravali — Surya in Sukha Bhava',
        spectrum: 'Grants attachment to heritage, ancestral property, government or institutional housing, and a proud, protective mother.',
        warning: 'Sun lacks Digbala here (nadir): classical texts warn of inner restlessness, friction in domestic peace, or paternal/maternal authority tension if afflicted.',
        simpleSummary: 'Strong pride in home and roots; benefits from creating a calm inner sanctuary.',
        upaya: 'Leave work authority at the door; cultivate quiet mindfulness at home.'
      },
      5: {
        source: 'Brihat Jataka / BPHS — Surya in Putra Bhava',
        spectrum: 'Sharp, luminous creative intelligence, strategic foresight, talent in governance, philosophy, or speculative logic.',
        warning: 'Being a fiery Pittha graha in 5th, Saravali notes fiery digestion/acidity and fewer or fiercely independent children; warns against ego in romance.',
        simpleSummary: 'Sharp creative intelligence, strategic brilliance, and strong personal convictions.',
        upaya: 'Practice playful humility with loved ones and maintain balanced digestion.'
      },
      6: {
        source: 'Phaladeepika — Surya in Ari Bhava (Upachaya)',
        spectrum: 'Prime Upachaya victory: crushes opposition, excels in administration, medicine, law, or competitive arenas; strong immune vitality.',
        warning: 'If debilitated or combusting sensitive lords, warns of inflammatory stress, overwork, or litigation friction with authorities.',
        simpleSummary: 'Strong ability to overcome obstacles, competitors, and workplace challenges.',
        upaya: 'Pace your workload so competitive drive does not turn into burnout.'
      },
      7: {
        source: 'BPHS / Saravali — Surya in Kalatra Bhava',
        spectrum: 'Attracts a dignified, capable, or prominent partner; strong business visibility and public recognition.',
        warning: 'Classical texts warn that Sun in 7th (opposite Lagna, Marana Karaka tendency for ego) can bring pride battles, delayed marriage, or partner dominance if unafflicted benefic support is absent.',
        simpleSummary: 'Draws strong, dignified partnerships; thrives when ego gives way to mutual respect.',
        upaya: 'Share the spotlight consciously in marriage and business partnerships.'
      },
      8: {
        source: 'Saravali — Surya in Randhra Bhava',
        spectrum: 'Deep investigative courage, interest in hidden sciences, medicine, insurance, or inherited institutional wealth.',
        warning: 'Sun in 8th (Dusthana) warns of sudden swings with paternal authority, eye strain, or vitality dips during adverse Dashas if weak.',
        simpleSummary: 'Resilient in crises and gifted at research, transformation, and uncovering hidden truths.',
        upaya: 'Prioritize regular rest, eye care, and transparent financial recordkeeping.'
      },
      9: {
        source: 'BPHS — Surya in Dharma Bhava',
        spectrum: 'Dharmic conviction, philosophical clarity, ethical leadership, recognition through higher learning, law, or long travels.',
        warning: 'If afflicted by Saturn/Rahu, philosophical rigidity or ideological distance from father/mentors can surface.',
        simpleSummary: 'Strong moral compass, higher learning aptitude, and principled leadership.',
        upaya: 'Stay open to diverse wisdom traditions while honoring your mentors.'
      },
      10: {
        source: 'BPHS / Phaladeepika — Surya in Karma Bhava (Digbala)',
        spectrum: 'Supreme Digbala (Directional Strength): pinnacle of career authority, public fame, executive command, government favor, and lasting legacy.',
        warning: 'If heavily afflicted by Rahu/Saturn, warns of intense public scrutiny or power struggles with superiors.',
        simpleSummary: 'Peak career vitality—natural authority, public recognition, and executive leadership.',
        upaya: 'Lead by empowering others; stay grounded during peak recognition.'
      },
      11: {
        source: 'Saravali — Surya in Labha Bhava (Upachaya)',
        spectrum: 'Classical wealth & network giver: gains through influential circles, leadership roles, long-term ambitions realized.',
        warning: 'If afflicted, warns of pride-driven disagreements with elder siblings or elite peers.',
        simpleSummary: 'Strong potential for influential networks, steady income growth, and fulfilled goals.',
        upaya: 'Cultivate generous collaboration within your professional community.'
      },
      12: {
        source: 'Phaladeepika — Surya in Vyaya Bhava',
        spectrum: 'Thrives in behind-the-scenes leadership, foreign institutions, hospitals, research sanctuaries, or contemplative spiritual life.',
        warning: 'Classical texts note Sun in 12th reduces outward ego-recognition, warning of restless sleep, left-eye fatigue, or uncredited expenses unless dignified.',
        simpleSummary: 'Strength shines behind the scenes, in foreign lands, research, or spiritual retreats.',
        upaya: 'Protect sleep hygiene and consciously channel generosity into meaningful causes.'
      }
    },

    Moon: {
      1: {
        source: 'BPHS / Brihat Jataka — Chandra in Tanu Bhava',
        spectrum: 'Empathic, magnetic, imaginative, adaptable personality; strong maternal imprint and intuitive public appeal when Waxing.',
        warning: 'When Waning near Amavasya or afflicted by Saturn/Rahu, Saravali warns of mood fluctuations, indecisiveness, and cold/phlegm sensitivity.',
        simpleSummary: 'Warm, intuitive, and emotionally perceptive presence that connects easily with others.',
        upaya: 'Maintain steady daily routines and calm breathing practices to anchor emotions.'
      },
      2: {
        source: 'Phaladeepika — Chandra in Dhana Bhava',
        spectrum: 'Sweet, persuasive speech, poetic imagination, strong family bond, and flowing liquid wealth (especially in waxing phase).',
        warning: 'If waning and malefic-afflicted, warns of fluctuating bank balances, emotional eating, or oversensitivity to family remarks.',
        simpleSummary: 'Gentle, persuasive voice and natural affinity for nurturing family and steady finances.',
        upaya: 'Automate savings to smooth financial ebb and flow; practice mindful nourishment.'
      },
      3: {
        source: 'Saravali — Chandra in Sahaja Bhava',
        spectrum: 'Artistic communication, curious mind, love of short travels, supportive sisters/community, creative writing talent.',
        warning: 'Under malefic affliction, restless mental chatter or nervous worry can scatter focus.',
        simpleSummary: 'Creative, expressive mind that thrives on learning, writing, and meaningful dialogue.',
        upaya: 'Journaling or focused single-tasking keeps restless curiosity productive.'
      },
      4: {
        source: 'BPHS / Saravali / Phaladeepika — Chandra in Sukha Bhava (Digbala)',
        spectrum: 'Moon attains full Digbala (Directional Strength) in the 4th Bhava: bestows deep maternal love (Matru Sukha), comfortable home, landed property, vehicles, public popularity, and serene emotional roots.',
        warning: 'Classical Caution (Saravali & BPHS): Because the 4th Bhava governs chest/lungs and bodies of water (Jala), an afflicted, severely waning (Krishna Paksha), or malefic-hemmed Moon here warns of chest/fluid/respiratory vulnerability and danger or mortality connected to water (Jalaghat) if protective benefic aspects are absent.',
        simpleSummary: 'Deep love of home, family sanctuary, and comfort; thrives when emotional peace is protected.',
        upaya: 'Cultivate serene home rituals, breathwork for lung vitality, and mindful caution around deep water during stressful transits.'
      },
      5: {
        source: 'BPHS — Chandra in Putra Bhava',
        spectrum: 'Poetic, fertile imagination, deep devotion (Bhakti), affectionate bond with children, intuitive wisdom and advisory skill.',
        warning: 'If afflicted by Saturn/Rahu, emotional over-attachment in romance or anxiety regarding children/creative outcomes.',
        simpleSummary: 'Rich creative imagination, heartfelt intuition, and deep warmth toward loved ones.',
        upaya: 'Channel emotional sensitivity into art, mentoring, or contemplative practice.'
      },
      6: {
        source: 'Phaladeepika — Chandra in Ari Bhava',
        spectrum: 'Empathetic healer, counselor, or service-oriented professional; emotionally resilient when rising to help others.',
        warning: 'Classical texts warn of digestive/stomach sensitivity to stress, sleep worry, and maternal health concerns if waning and unafflicted.',
        simpleSummary: 'Compassionate problem-solver who excels in healing, counseling, and service roles.',
        upaya: 'Protect gut health and set gentle boundaries against absorbing others’ stress.'
      },
      7: {
        source: 'Saravali — Chandra in Kalatra Bhava',
        spectrum: 'Attractive, emotionally responsive, public-facing; draws a caring, adaptable partner and thrives in trade or diplomacy.',
        warning: 'If waning or conjunct Rahu/Saturn, emotional restlessness in partnerships or changeable relationship expectations.',
        simpleSummary: 'Seeks deep emotional resonance in partnership and excels in public-facing roles.',
        upaya: 'Communicate needs clearly rather than expecting partners to intuit every mood.'
      },
      8: {
        source: 'BPHS / Saravali — Chandra in Randhra Bhava (Chandrashtama)',
        spectrum: 'Extraordinary psychological depth, psychic intuition, research talent, and ability to comfort others through crisis.',
        warning: 'Classical texts strongly caution on Moon in 8th (especially waning): emotional turbulence, sudden anxiety, chronic fluid/hormonal sensitivity, and early maternal stress unless Jupiter aspects or Moon is exalted/own-sign.',
        simpleSummary: 'Profoundly intuitive and perceptive beneath the surface; gifted in psychology and research.',
        upaya: 'Prioritize restorative sleep, grounding meditation, and emotional safety nets.'
      },
      9: {
        source: 'BPHS — Chandra in Dharma Bhava',
        spectrum: 'Blessed fortune (Bhagya), philosophical devotion, love of pilgrimage and higher study, virtuous, generous heart.',
        warning: 'If heavily afflicted, restless beliefs or shifting life philosophy during emotional phases.',
        simpleSummary: 'Optimistic, philosophical spirit drawn to travel, learning, and heartfelt ethics.',
        upaya: 'Anchor your ideals in steady daily practice and gratitude.'
      },
      10: {
        source: 'Phaladeepika — Chandra in Karma Bhava',
        spectrum: 'Public popularity, adaptable career success, excels in hospitality, healthcare, media, diplomacy, or public service.',
        warning: 'If waning/afflicted, career shifts tied to mood or public cycles; needs steady long-term anchoring.',
        simpleSummary: 'Public-facing, people-centered career flow where empathy becomes a professional strength.',
        upaya: 'Pair intuitive agility with consistent long-term career milestones.'
      },
      11: {
        source: 'Saravali — Chandra in Labha Bhava',
        spectrum: 'Steady financial flow, wide circle of supportive friends (especially women/allies), fulfillment of heartfelt desires.',
        warning: 'If afflicted, fluctuating income or emotional over-reliance on social approval.',
        simpleSummary: 'Warm social network and supportive friendships that naturally open opportunities.',
        upaya: 'Invest in authentic, reciprocal friendships rather than fleeting popularity.'
      },
      12: {
        source: 'BPHS — Chandra in Vyaya Bhava',
        spectrum: 'Vivid dreams, spiritual contemplation, compassion for the marginalized, thriving in foreign lands or quiet creative retreats.',
        warning: 'Waning/afflicted Moon in 12th warns of insomnia, hidden melancholy, or impulsive emotional spending.',
        simpleSummary: 'Rich inner dreamworld, deep empathy, and natural affinity for retreats or foreign horizons.',
        upaya: 'Keep a soothing wind-down routine before bed and journal vivid insights.'
      }
    },

    Mars: {
      1: {
        source: 'BPHS / Brihat Jataka — Kuja in Tanu Bhava',
        spectrum: 'Fierce vitality, athleticism, direct honesty, protective courage, entrepreneurial drive, and sharp decisive action.',
        warning: 'Classical Kuja Dosha position: warns of impatience, quick temper, head/blood heat injuries, and bluntness in marriage if unafflicted.',
        simpleSummary: 'High physical vitality, fearless initiative, and direct, action-first energy.',
        upaya: 'Channel intensity into regular exercise and pause before reacting in conflict.'
      },
      2: {
        source: 'Saravali — Kuja in Dhana Bhava',
        spectrum: 'Bold, assertive speech, technical or real-estate wealth accumulation, fearless defense of family.',
        warning: 'Classical texts warn of sharp/combative speech, family disputes over property, or mouth/eye heat if afflicted.',
        simpleSummary: 'Decisive communicator with strong drive to build tangible assets and protect family.',
        upaya: 'Soften tone during sensitive talks; verify contracts carefully.'
      },
      3: {
        source: 'BPHS / Phaladeepika — Kuja in Sahaja Bhava (Prime Karaka Upachaya)',
        spectrum: 'Classic stellar placement for Mars: indomitable courage, strategic skill, triumph over rivals, mechanical/engineering mastery.',
        warning: 'If heavily afflicted by Rahu/Saturn, warns of friction with younger siblings or risky overconfidence.',
        simpleSummary: 'Outstanding courage, tactical grit, and ability to turn challenges into momentum.',
        upaya: 'Balance bold action with empathetic listening toward siblings and teammates.'
      },
      4: {
        source: 'Saravali — Kuja in Sukha Bhava',
        spectrum: 'Strong drive for land, real estate, architecture, and vehicles; fiercely protective of home.',
        warning: 'Classical Kuja Dosha position: warns of domestic friction, maternal argument, chest/blood-pressure heat, or restless home life unless dignified or aspected by Jupiter.',
        simpleSummary: 'Strong drive to acquire property and protect home; thrives with calm domestic outlets.',
        upaya: 'Keep home spaces serene and avoid bringing workplace heat into family life.'
      },
      5: {
        source: 'Phaladeepika — Kuja in Putra Bhava',
        spectrum: 'Sharp strategic intellect, athletic or technical talent, bold creative expression, decisive problem-solving.',
        warning: 'Saravali warns of fiery digestion, impatience in romance, and fierce protective tension around children.',
        simpleSummary: 'Quick, tactical mind and passionate creative energy.',
        upaya: 'Cultivate patience in romance and avoid impulsive financial speculation.'
      },
      6: {
        source: 'BPHS — Kuja in Ari Bhava (Prime Upachaya)',
        spectrum: 'Unstoppable competitor: destroys debts, wins litigation, excels in surgery, defense, sports, engineering, and crisis leadership.',
        warning: 'If afflicted, warns of inflammatory flare-ups, cuts/burns, or workplace rivalry.',
        simpleSummary: 'Exceptional resilience—cuts through obstacles, debts, and tough competition.',
        upaya: 'Use physical movement to discharge tension and maintain cooling nutrition.'
      },
      7: {
        source: 'BPHS / Saravali — Kuja in Kalatra Bhava',
        spectrum: 'Passionate, energetic partner; decisive in business negotiations and active partnerships.',
        warning: 'Major Kuja Dosha position: warns of fiery arguments, power struggles, or impulsive breaks in marriage unless cancelled by own/exalted sign or benefic aspects.',
        simpleSummary: 'Passionate and dynamic in partnerships; thrives when shared energy is channeled constructively.',
        upaya: 'Practice collaborative teamwork with your partner and cool-headed conflict resolution.'
      },
      8: {
        source: 'Phaladeepika — Kuja in Randhra Bhava',
        spectrum: 'Fearless researcher, surgeon, crisis responder, or occult investigator; intense transformative stamina.',
        warning: 'Classical Kuja Dosha / Ashtama Kuja: warns of sudden accidents, surgical interventions, joint-asset disputes, or hidden anger unless well-dignified.',
        simpleSummary: 'Deep crisis resilience and investigative nerve; excels in high-stakes research.',
        upaya: 'Drive attentively, avoid reckless physical risks, and release resentment early.'
      },
      9: {
        source: 'Saravali — Kuja in Dharma Bhava',
        spectrum: 'Passionate defender of principles, bold traveler, athletic/law/engineering higher studies.',
        warning: 'If afflicted, warns of dogmatic zeal or sharp ideological clashes with father/mentors.',
        simpleSummary: 'Courageous advocate for beliefs and active explorer of new horizons.',
        upaya: 'Pair strong convictions with openness to opposing viewpoints.'
      },
      10: {
        source: 'BPHS — Kuja in Karma Bhava (Digbala)',
        spectrum: 'Supreme Digbala (Directional Strength): dynamic executive command, brilliant in engineering, military, surgery, real estate, or tech leadership.',
        warning: 'If afflicted, warns of ruthless ambition or friction with senior authority.',
        simpleSummary: 'Peak action energy in career—built for decisive leadership and tangible results.',
        upaya: 'Lead with strategic fairness rather than force.'
      },
      11: {
        source: 'BPHS — Kuja in Labha Bhava (Upachaya)',
        spectrum: 'Strong material gains through land, tech, or bold enterprise; influential, action-oriented friends.',
        warning: 'If afflicted, competitive friction with elder siblings or network allies.',
        simpleSummary: 'Ambitious, results-driven growth in income and impactful goals.',
        upaya: 'Share credit generously with allies and elder peers.'
      },
      12: {
        source: 'Saravali — Kuja in Vyaya Bhava',
        spectrum: 'Thrives in foreign engineering, hospitals, behind-the-scenes strategy, or intense physical yoga/martial discipline.',
        warning: 'Classical Kuja Dosha position: warns of restless sleep, impulsive spending, hidden frustration, or left-eye/foot strain if unafflicted.',
        simpleSummary: 'Strong behind-the-scenes drive; benefits from structured physical and sleep routines.',
        upaya: 'Burn excess energy through daytime exercise for deeper, calmer sleep.'
      }
    },

    Mercury: {
      1: {
        source: 'BPHS — Budha in Tanu Bhava (Digbala)',
        spectrum: 'Full Digbala (Directional Strength): youthful appearance, razor-sharp wit, eloquence, mathematical/analytical brilliance, adaptability.',
        warning: 'If combust or conjunct Rahu/Mars, warns of nervous overthinking, restless speech, or scattered focus.',
        simpleSummary: 'Quick-witted, articulate, and naturally curious with strong analytical charm.',
        upaya: 'Ground mental speed with quiet breathing or structured note-taking.'
      },
      2: {
        source: 'Phaladeepika — Budha in Dhana Bhava',
        spectrum: 'Eloquent, persuasive speaker, skilled in commerce, accounting, languages, and building diverse intellectual income.',
        warning: 'If afflicted by malefics, warns of nervous speech slips or overly transactional family communication.',
        simpleSummary: 'Articulate voice and natural flair for commerce, writing, and financial clarity.',
        upaya: 'Listen as attentively as you speak; keep commitments precise.'
      },
      3: {
        source: 'Saravali — Budha in Sahaja Bhava',
        spectrum: 'Natural domain of Budha: gifted writer, journalist, coder, negotiator, close intellectual bond with siblings/peers.',
        warning: 'If retrograde/afflicted, over-scheduling or scattered projects.',
        simpleSummary: 'Talented communicator, writer, and versatile problem-solver.',
        upaya: 'Finish one creative communication project before launching three more.'
      },
      4: {
        source: 'BPHS — Budha in Sukha Bhava',
        spectrum: 'Scholarly home environment, educated mother, strong academic credentials, talent in design, real-estate commerce, and vehicles.',
        warning: 'If afflicted, restless mind unable to switch off analytical worry at home.',
        simpleSummary: 'Curious, lifelong learner who thrives in a stimulating, book-filled home.',
        upaya: 'Create screen-free evening quiet hours for genuine mental rest.'
      },
      5: {
        source: 'Phaladeepika — Budha in Putra Bhava',
        spectrum: 'Brilliant intellect, strategic thinker, skilled in mathematics, teaching, advisory, humor, and creative logic.',
        warning: 'If afflicted by Rahu/Saturn, warns of over-analyzing emotions or nervous tension around creative ventures.',
        simpleSummary: 'Clever, inventive mind with a gift for teaching, strategy, and creative problem-solving.',
        upaya: 'Balance analytical thinking with heart-centered intuition.'
      },
      6: {
        source: 'Saravali — Budha in Ari Bhava',
        spectrum: 'Diagnostic precision: excels in medicine, law, auditing, debugging, editing, and outsmarting rivals diplomatically.',
        warning: 'If weak/afflicted, warns of nervous exhaustion, skin sensitivity, or nitpicking disputes.',
        simpleSummary: 'Sharp diagnostic thinker who excels at solving complex problems and logistics.',
        upaya: 'Avoid perfectionist worry; take short restorative breaks.'
      },
      7: {
        source: 'BPHS — Budha in Kalatra Bhava',
        spectrum: 'Seeks an intelligent, communicative partner; excels in contracts, consulting, trade, and diplomatic negotiation.',
        warning: 'If afflicted, intellectualizing feelings or indecision in commitments.',
        simpleSummary: 'Values lively conversation and mental partnership in marriage and business.',
        upaya: 'Pair clever dialogue with emotional presence in close relationships.'
      },
      8: {
        source: 'Phaladeepika — Budha in Randhra Bhava',
        spectrum: 'Deep researcher, investigator, coder, or occult scholar; calm logic during crises and skillful with joint assets.',
        warning: 'If afflicted, warns of anxious over-investigation, secretiveness, or nervous speech strain.',
        simpleSummary: 'Penetrating analytical researcher who uncovers hidden patterns and technical truth.',
        upaya: 'Keep communication transparent and avoid spiraling into worst-case analysis.'
      },
      9: {
        source: 'Saravali — Budha in Dharma Bhava',
        spectrum: 'Scholarly philosopher, polyglot, excels in publishing, higher education, law, and cross-cultural wisdom.',
        warning: 'If debilitated/afflicted, skeptical restlessness or jumping between belief systems.',
        simpleSummary: 'Lifelong student of philosophy, languages, and broad-minded wisdom.',
        upaya: 'Go deep into one body of wisdom rather than skimming many.'
      },
      10: {
        source: 'BPHS — Budha in Karma Bhava',
        spectrum: 'Thrives in commerce, communications, technology, advisory, media, and management; respected for versatility and wit.',
        warning: 'If afflicted, juggling too many roles or nervous burnout from constant messaging.',
        simpleSummary: 'Versatile, intellectually agile career path in communication, tech, or trade.',
        upaya: 'Focus on high-impact deliverables instead of busywork.'
      },
      11: {
        source: 'Phaladeepika — Budha in Labha Bhava',
        spectrum: 'Gains through trade, networks, writing, tech, and clever allies; sharp financial calculation.',
        warning: 'If afflicted, superficial acquaintances or over-complicated income plans.',
        simpleSummary: 'Clever networker with strong potential for multiple intellectual income streams.',
        upaya: 'Build deep trust with key collaborators.'
      },
      12: {
        source: 'Saravali — Budha in Vyaya Bhava',
        spectrum: 'Imaginative writer, quiet researcher, thrives in international trade, software architecture, or contemplative study.',
        warning: 'Mercury debilitates in Pisces (12th natural sign): warns of racing thoughts at night or overlooked fine print if unafflicted.',
        simpleSummary: 'Creative, behind-the-scenes thinker suited for research, writing, or global work.',
        upaya: 'Write down nighttime ideas and double-check financial fine print.'
      }
    },

    Jupiter: {
      1: {
        source: 'BPHS / Phaladeepika — Guru in Tanu Bhava (Digbala)',
        spectrum: 'Supreme Digbala (Directional Strength): auspicious protective aura, wisdom, generosity, optimism, dignified stature, and lifelong divine grace.',
        warning: 'If debilitated or with Rahu, warns of over-optimism, weight/liver sluggishness, or self-righteousness.',
        simpleSummary: 'Wise, optimistic, and protective presence that naturally attracts respect and grace.',
        upaya: 'Stay humble and active; balance generosity with practical boundaries.'
      },
      2: {
        source: 'BPHS — Guru in Dhana Bhava (Karaka)',
        spectrum: 'Wealth-producing placement: eloquent, truthful speech, respected family lineage, strong financial stewardship, sweet temperament.',
        warning: 'Classical Karako Bhava Nashaya note: if heavily afflicted/debilitated, over-generosity or rich diet can strain savings or metabolism.',
        simpleSummary: 'Wise, reassuring voice and strong blessings for steady wealth and family harmony.',
        upaya: 'Pair generosity with disciplined long-term saving.'
      },
      3: {
        source: 'Saravali — Guru in Sahaja Bhava',
        spectrum: 'Ethical courage, wise writing/teaching, harmonious mentorship toward siblings and peers.',
        warning: 'Jupiter in 3rd can make one overly cautious or reluctant to engage in gritty competition unless Mars/Sun support.',
        simpleSummary: 'Thoughtful communicator and ethical mentor who inspires through words.',
        upaya: 'Turn great ideas into consistent daily action.'
      },
      4: {
        source: 'BPHS — Guru in Sukha Bhava',
        spectrum: 'Blessed domestic sanctuary, wise nurturing mother, spacious home, vehicles, strong formal education, inner peace.',
        warning: 'If afflicted, complacency or excessive attachment to comfort.',
        simpleSummary: 'Deep blessing for home peace, education, supportive family, and inner contentment.',
        upaya: 'Share your home’s warmth through hospitality and lifelong learning.'
      },
      5: {
        source: 'Phaladeepika — Guru in Putra Bhava (Karaka)',
        spectrum: 'Profound intelligence, ethical counsel, mantra/spiritual merit (Purva Punya), noble children or students.',
        warning: 'Karako Bhava Nashaya caution: if afflicted by Saturn/Rahu, delays or high expectations around children/creativity.',
        simpleSummary: 'Deep wisdom, strong creative ethics, and natural gift for teaching and mentoring.',
        upaya: 'Let loved ones and creative projects unfold at their own organic pace.'
      },
      6: {
        source: 'Saravali — Guru in Ari Bhava',
        spectrum: 'Triumphed enemies through ethics and diplomacy; excels in law, medicine, healing, mediation, and debt resolution.',
        warning: 'If afflicted, warns of liver/sugar imbalance from rich living or taking on others’ burdens.',
        simpleSummary: 'Resolves conflict through fairness, wisdom, and natural healing insight.',
        upaya: 'Keep diet clean and avoid over-promising help you cannot sustain.'
      },
      7: {
        source: 'BPHS — Guru in Kalatra Bhava',
        spectrum: 'Noble, wise, ethical partner; brings grace to marriage, law, counseling, and international partnerships.',
        warning: 'If afflicted or ruling Dusthana, overly idealistic expectations of spouse.',
        simpleSummary: 'Blesses partnerships with loyalty, shared wisdom, and mutual growth.',
        upaya: 'Appreciate human imperfection alongside high shared ideals.'
      },
      8: {
        source: 'Phaladeepika — Guru in Randhra Bhava',
        spectrum: 'Protective longevity shield (Ashtama Guru), deep occult/philosophical wisdom, quiet unearned inheritance or research breakthroughs.',
        warning: 'If debilitated/afflicted, warns of hidden financial over-trust or sluggish metabolism.',
        simpleSummary: 'Quiet resilience in crises and deep insight into life’s hidden mysteries.',
        upaya: 'Practice transparent financial planning and mindful physical vitality.'
      },
      9: {
        source: 'BPHS — Guru in Dharma Bhava (Karaka)',
        spectrum: 'Peak Dharmic blessing: profound faith, higher education, respected teachers, long auspicious travels, enduring good fortune.',
        warning: 'If afflicted by Rahu/Saturn, dogmatic certainty or questioning traditional teachers.',
        simpleSummary: 'Strong inner compass, higher wisdom, and natural alignment with auspicious timing.',
        upaya: 'Pair philosophical vision with humble everyday kindness.'
      },
      10: {
        source: 'Saravali — Guru in Karma Bhava',
        spectrum: 'Respected, ethical career reputation; excels in education, judiciary, leadership, finance, and advisory.',
        warning: 'If afflicted, slow career climb if unwilling to compromise ethics for fast gains.',
        simpleSummary: 'Trusted, principled career path built on wisdom, mentorship, and integrity.',
        upaya: 'Take bold practical steps alongside ethical planning.'
      },
      11: {
        source: 'BPHS — Guru in Labha Bhava (Prime Wealth Placement)',
        spectrum: 'Classical Dhana & Labha Yoga anchor: abundant gains, wise elder allies, noble networks, fulfilled aspirations.',
        warning: 'If afflicted, trusting unreliable acquaintances too readily.',
        simpleSummary: 'Expansive blessings for steady income, noble friendships, and long-term goals.',
        upaya: 'Vet large investments carefully while staying generous.'
      },
      12: {
        source: 'Phaladeepika — Guru in Vyaya Bhava',
        spectrum: 'Spiritual liberation (Moksha) inclination, charitable generosity, serene sleep, success in foreign sanctuaries or institutions.',
        warning: 'If afflicted, excessive generosity draining finances.',
        simpleSummary: 'Compassionate, spiritually inclined nature that finds peace through giving and reflection.',
        upaya: 'Channel generosity within a thoughtful budget.'
      }
    },

    Venus: {
      1: {
        source: 'BPHS — Shukra in Tanu Bhava',
        spectrum: 'Graceful appearance, magnetic charm, artistic refinement, diplomacy, love of beauty and harmonious relationships.',
        warning: 'If afflicted, warns of indulgence, vanity, or boundary softness.',
        simpleSummary: 'Warm, charming, and aesthetically refined presence that naturally attracts harmony.',
        upaya: 'Pair aesthetic ease with clear personal boundaries and discipline.'
      },
      2: {
        source: 'Phaladeepika — Shukra in Dhana Bhava',
        spectrum: 'Melodious speech, love of fine food and arts, strong wealth accumulation, affectionate family life.',
        warning: 'If afflicted, warns of luxury overspending or sugar-rich dietary habits.',
        simpleSummary: 'Graceful speech and natural talent for attracting comfort and financial abundance.',
        upaya: 'Enjoy comfort mindfully while maintaining steady savings.'
      },
      3: {
        source: 'Saravali — Shukra in Sahaja Bhava',
        spectrum: 'Artistic expression through music, design, writing, or media; affectionate rapport with siblings and peers.',
        warning: 'If afflicted, comfort-seeking inertia delaying tough tasks.',
        simpleSummary: 'Creative, graceful communicator with an eye for design and harmonious collaboration.',
        upaya: 'Pair artistic inspiration with consistent daily execution.'
      },
      4: {
        source: 'BPHS — Shukra in Sukha Bhava (Digbala)',
        spectrum: 'Full Digbala (Directional Strength): luxurious beautiful home, fine vehicles, loving mother, artistic sanctuary, emotional contentment.',
        warning: 'If afflicted, over-attachment to material comfort or domestic indulgence.',
        simpleSummary: 'Peak blessing for a beautiful home, comfortable travel, and peaceful heart.',
        upaya: 'Keep your living space uncluttered and share hospitality warmly.'
      },
      5: {
        source: 'Phaladeepika — Shukra in Putra Bhava',
        spectrum: 'Romantic, deeply creative, poetic/musical talent, joyful connection with children and artistic mastery.',
        warning: 'If afflicted by Rahu/Mars, warns of romantic idealization or speculative indulgence.',
        simpleSummary: 'Rich romantic creativity, artistic talent, and joyful heart.',
        upaya: 'Ground romance in real mutual trust and steady commitment.'
      },
      6: {
        source: 'Saravali — Shukra in Ari Bhava',
        spectrum: 'Diplomatic peacemaker in conflict; excels in wellness, aesthetics, hospitality, or resolving disputes gracefully.',
        warning: 'Venus debilitates in Virgo (6th natural sign): classical texts warn of relationship friction, hormonal/kidney sugar sensitivity, or hidden indulgence.',
        simpleSummary: 'Brings diplomacy and care to service roles; thrives when relationship boundaries stay clear.',
        upaya: 'Stay hydrated, care for metabolic health, and communicate openly in love.'
      },
      7: {
        source: 'BPHS — Shukra in Kalatra Bhava (Karaka)',
        spectrum: 'Magnetic partnership charm, artistic/attractive spouse, success in trade, diplomacy, and public collaborations.',
        warning: 'Karako Bhava Nashaya nuance: if afflicted, warns of over-romanticizing partners or shifting desires.',
        simpleSummary: 'Strong longing for love, beauty, and equal partnership in marriage and business.',
        upaya: 'Cultivate deep friendship and honesty beneath romantic chemistry.'
      },
      8: {
        source: 'Phaladeepika — Shukra in Randhra Bhava',
        spectrum: 'Deep sensual/mystical depth, unearned financial/partner resources, artistic transformation, longevity support.',
        warning: 'If afflicted by Rahu/Mars, secret entanglements or reproductive/hormonal sensitivity.',
        simpleSummary: 'Intense emotional depth and quiet blessings through shared resources and transformation.',
        upaya: 'Keep intimacy and shared finances completely transparent.'
      },
      9: {
        source: 'Saravali — Shukra in Dharma Bhava',
        spectrum: 'Refined philosophy, love of sacred art/music, auspicious foreign travel, harmonious ethics and grace.',
        warning: 'If afflicted, preferring pleasant comfort over rigorous discipline.',
        simpleSummary: 'Finds spiritual joy through art, beauty, travel, and compassionate values.',
        upaya: 'Blend appreciation of beauty with purposeful service.'
      },
      10: {
        source: 'BPHS — Shukra in Karma Bhava',
        spectrum: 'Respected public grace; excels in design, luxury, entertainment, diplomacy, fashion, finance, or creative leadership.',
        warning: 'If afflicted, mixing office romance or valuing image over substance.',
        simpleSummary: 'Creative, diplomatic career success where taste and rapport open doors.',
        upaya: 'Maintain crisp professional boundaries alongside natural charm.'
      },
      11: {
        source: 'Phaladeepika — Shukra in Labha Bhava',
        spectrum: 'Abundant gains through arts, alliances, and luxury/tech; warm, joyful social circle.',
        warning: 'If afflicted, spending gains rapidly on social lifestyle.',
        simpleSummary: 'Social grace and supportive allies that bring joyful rewards and steady gains.',
        upaya: 'Invest a portion of social gains into lasting assets.'
      },
      12: {
        source: 'BPHS / Brihat Jataka — Shukra in Vyaya Bhava (Peak Natural Sanctuary)',
        spectrum: 'Exceptionally auspicious placement for Venus (exalted in natural 12th Pisces): blissful sleep, foreign luxury, charitable grace, deep artistic/spiritual fulfillment.',
        warning: 'If heavily afflicted by Rahu/Mars, warns of lavish spending or escapism.',
        simpleSummary: 'Deep appreciation for restful luxury, travel, charity, and quiet creative bliss.',
        upaya: 'Balance indulgence with mindful stewardship of finances.'
      }
    },

    Saturn: {
      1: {
        source: 'BPHS / Saravali — Shani in Tanu Bhava',
        spectrum: 'Mature beyond years, disciplined, enduring, humble yet authoritative in later life; thrives through perseverance (especially in own/exalted sign).',
        warning: 'If debilitated or afflicted, warns of early self-doubt, slow start, joint/bone stiffness, or heavy responsibility in youth.',
        simpleSummary: 'Steady, mature, and deeply resilient—achieves lasting strength through patience.',
        upaya: 'Build consistent physical mobility and treat yourself with gentle patience.'
      },
      2: {
        source: 'Phaladeepika — Shani in Dhana Bhava',
        spectrum: 'Measured, serious, truthful speech; slow but rock-solid long-term wealth built through discipline.',
        warning: 'If afflicted, warns of early family austerity, dry/blunt tone, or dental/bone sensitivity.',
        simpleSummary: 'Careful, realistic speaker who builds durable wealth brick by brick over time.',
        upaya: 'Practice warm expression with family and avoid scarcity anxiety.'
      },
      3: {
        source: 'BPHS — Shani in Sahaja Bhava (Prime Upachaya)',
        spectrum: 'Stellar Saturn placement: unshakable grit, methodical communication, patient courage that outlasts flashy competitors.',
        warning: 'If afflicted, distance from siblings or shoulder/neck stiffness.',
        simpleSummary: 'Remarkable stamina and methodical courage that wins the long race.',
        upaya: 'Keep daily movement gentle on shoulders and stay connected with siblings.'
      },
      4: {
        source: 'Saravali — Shani in Sukha Bhava',
        spectrum: 'Deep commitment to duty, old/ancestral real estate, structural engineering, quiet philosophical maturity.',
        warning: 'Classical caution: Saturn in 4th can bring early emotional seriousness, distant/strict domestic atmosphere, or relocation away from birthplace unless dignified.',
        simpleSummary: 'Values durable foundations and quiet stability; finds deep peace through structured routines.',
        upaya: 'Bring warmth, music, and softness into your living space.'
      },
      5: {
        source: 'Phaladeepika — Shani in Putra Bhava',
        spectrum: 'Serious, structured, scientific or philosophical intellect; deep mastery of complex systems and disciplined creativity.',
        warning: 'If afflicted, warns of worry/over-seriousness in romance or delayed/heavy responsibility toward children.',
        simpleSummary: 'Methodical, deep thinker suited for complex strategy, research, and lasting craft.',
        upaya: 'Make deliberate space for lighthearted play and spontaneous joy.'
      },
      6: {
        source: 'BPHS — Shani in Ari Bhava (Prime Upachaya)',
        spectrum: 'Classic victory over rivals, chronic issues, and debts through relentless work ethic and institutional endurance.',
        warning: 'If afflicted, overwork fatigue or chronic digestive/joint wear.',
        simpleSummary: 'Tireless problem-solver who steadily overcomes debts, obstacles, and rivalry.',
        upaya: 'Schedule regular rest so discipline never becomes exhaustion.'
      },
      7: {
        source: 'BPHS / Phaladeepika — Shani in Kalatra Bhava (Digbala)',
        spectrum: 'Full Digbala (Directional Strength): loyal, mature, enduring marriage and rock-solid long-term business partnerships.',
        warning: 'If afflicted/debilitated, often delays marriage until personal maturity or brings an older/serious partner.',
        simpleSummary: 'Builds deeply loyal, enduring partnerships rooted in shared duty and maturity.',
        upaya: 'Keep warmth and affection active alongside practical responsibility.'
      },
      8: {
        source: 'BPHS — Shani in Randhra Bhava (Ayur Karaka)',
        spectrum: 'Classical longevity shield (Ayushkaraka in Ayush Bhava): extraordinary crisis endurance, research/occult depth, pension/insurance gains.',
        warning: 'If afflicted, warns of chronic fatigue or slow-moving inherited matters.',
        simpleSummary: 'Quietly invincible endurance—handles deep life transitions with calm grit.',
        upaya: 'Maintain preventive health checkups and gentle daily stretching.'
      },
      9: {
        source: 'Saravali — Shani in Dharma Bhava',
        spectrum: 'Pragmatic, ethical philosophy, respect for timeless law and structure, steady growth after age 36.',
        warning: 'If afflicted, skepticism toward rigid dogma or distant relationship with father/mentors.',
        simpleSummary: 'Grounded, ethical realist who earns wisdom through lived experience.',
        upaya: 'Balance healthy skepticism with reverence for true mentors.'
      },
      10: {
        source: 'BPHS / Phaladeepika — Shani in Karma Bhava (Karma Karaka)',
        spectrum: 'Powerful institutional climb: builds enduring empires, governance, engineering, or public administration—peaks after maturity age 36.',
        warning: 'If afflicted, heavy karmic workload, slow early recognition, or friction with inflexible bosses.',
        simpleSummary: 'Built for enduring career mastery—steady climbing leads to lasting authority.',
        upaya: 'Honor every milestone without burning out on relentless perfectionism.'
      },
      11: {
        source: 'BPHS — Shani in Labha Bhava (Prime Upachaya)',
        spectrum: 'Among the strongest wealth/longevity positions: steady compounding income, mature loyal allies, long-term ambitions fulfilled.',
        warning: 'If afflicted, fewer but deeply tested friendships; slow early gains.',
        simpleSummary: 'Compounding long-term rewards, durable alliances, and steady realization of big goals.',
        upaya: 'Stay patient with compounding timelines and mentor younger peers.'
      },
      12: {
        source: 'Saravali — Shani in Vyaya Bhava',
        spectrum: 'Disciplined contemplative, excels in behind-the-scenes systems, foreign institutions, or monastic/research focus.',
        warning: 'If afflicted, warns of sleep tension, isolated overthinking, or unavoidable institutional expenses.',
        simpleSummary: 'Thrives in quiet focused work, research, or structured spiritual practice.',
        upaya: 'Keep a consistent sleep schedule and practice restorative evening detachment.'
      }
    },

    Rahu: {
      1: {
        source: 'BPHS / Brihat Parashara Tradition — Rahu in Tanu Bhava',
        spectrum: 'Magnetic, unconventional charisma, fierce ambition, cross-cultural adaptability, innovative self-reinvention.',
        warning: 'If afflicted, warns of identity restlessness, over-ambition, or hard-to-diagnose stress.',
        simpleSummary: 'Magnetic, unconventional individuality with bold drive to stand out.',
        upaya: 'Stay grounded in honest self-knowledge rather than chasing external validation.'
      },
      2: {
        source: 'Phaladeepika Tradition — Rahu in Dhana Bhava',
        spectrum: 'Persuasive, unconventional voice, fluency in foreign languages, bold sudden financial breakthroughs.',
        warning: 'If afflicted, warns of blunt/exaggerated speech or irregular family/financial swings.',
        simpleSummary: 'Distinctive, compelling speech and potential for unconventional financial gains.',
        upaya: 'Verify financial promises and speak with calm clarity.'
      },
      3: {
        source: 'BPHS — Rahu in Sahaja Bhava (Prime Upachaya)',
        spectrum: 'Stellar Rahu placement: fearless media/tech innovation, bold communication, unconventional courage that breaks barriers.',
        warning: 'If afflicted, restless multitasking or friction with siblings.',
        simpleSummary: 'Bold innovator in media, tech, and communication with fearless self-drive.',
        upaya: 'Focus energy into one breakthrough project at a time.'
      },
      4: {
        source: 'Saravali Tradition — Rahu in Sukha Bhava',
        spectrum: 'Settlement in foreign/modern lands, tech-forward home, massive real-estate or vehicle ambition.',
        warning: 'If unafflicted by benefics, warns of inner restlessness, frequent home moves, or maternal worry.',
        simpleSummary: 'Drawn to modern, global living environments and bold domestic goals.',
        upaya: 'Build calm daily sanctuary rituals so the mind can settle.'
      },
      5: {
        source: 'BPHS Tradition — Rahu in Putra Bhava',
        spectrum: 'Inventive, out-of-the-box intelligence, breakthrough talent in software, cinema, strategy, or mass psychology.',
        warning: 'If afflicted, warns of speculative risk-taking or restless anxiety in romance.',
        simpleSummary: 'Original, disruptive creative mind suited for tech, media, and big ideas.',
        upaya: 'Avoid high-risk speculation and stay grounded in creative patience.'
      },
      6: {
        source: 'BPHS — Rahu in Ari Bhava (Prime Upachaya)',
        spectrum: 'Unstoppable problem-breaker: outmaneuvers rivals, thrives in high-stakes medicine, tech, litigation, and international service.',
        warning: 'If afflicted, warns of unusual allergies or stress-driven immune dips.',
        simpleSummary: 'Fearless challenger who outsmarts obstacles and thrives in complex environments.',
        upaya: 'Maintain clean diet and clear ethical boundaries in competition.'
      },
      7: {
        source: 'Saravali Tradition — Rahu in Kalatra Bhava',
        spectrum: 'Attracts cross-cultural, unconventional, or magnetic partnerships; strong in international trade and public alliances.',
        warning: 'If unafflicted by benefics, warns of projection, restless expectations, or sudden partnership turns.',
        simpleSummary: 'Draws dynamic, cross-cultural, or unconventional partnerships and global collaborations.',
        upaya: 'Seek transparency and shared values beneath initial fascination.'
      },
      8: {
        source: 'BPHS Tradition — Rahu in Randhra Bhava',
        spectrum: 'Extraordinary researcher in hidden tech, psychology, forensics, or occult systems; thrives on deep transformation.',
        warning: 'If afflicted, warns of sudden financial/health shocks or anxious fixation on unknowns.',
        simpleSummary: 'Fearless investigator of hidden truths, psychology, and transformative frontiers.',
        upaya: 'Keep insurance, health habits, and finances transparent and structured.'
      },
      9: {
        source: 'Phaladeepika Tradition — Rahu in Dharma Bhava',
        spectrum: 'Global traveler, cross-cultural thinker, challenges outdated dogma to forge modern universal ethics.',
        warning: 'If afflicted, ideological restlessness or distance from traditional mentors/father.',
        simpleSummary: 'Global, non-conformist seeker drawn to cross-cultural wisdom and travel.',
        upaya: 'Respect enduring truths while exploring new horizons.'
      },
      10: {
        source: 'BPHS — Rahu in Karma Bhava (Prime Upachaya)',
        spectrum: 'Powerhouse for mass visibility, tech, aviation, media, foreign corporations, and unconventional career ascent.',
        warning: 'If afflicted, ruthless overwork or sudden reputation pivots if ethics slip.',
        simpleSummary: 'Fierce career ambition suited for tech, media, global enterprises, and innovation.',
        upaya: 'Build lasting trust and ethical rigor alongside bold visibility.'
      },
      11: {
        source: 'BPHS — Rahu in Labha Bhava (Prime Upachaya)',
        spectrum: 'Among Rahu’s strongest seats: massive social reach, tech/foreign income breakthroughs, ambitious goals realized.',
        warning: 'If afflicted, superficial mega-networks or chasing too many desires simultaneously.',
        simpleSummary: 'High-leverage networks and strong potential for bold, unconventional gains.',
        upaya: 'Choose high-integrity allies and focused aspirations.'
      },
      12: {
        source: 'Saravali Tradition — Rahu in Vyaya Bhava',
        spectrum: 'Thrives in foreign settlement, global tech/research, cinema, or deep subconscious exploration.',
        warning: 'If afflicted, warns of vivid/restless sleep, escapism, or impulsive spending.',
        simpleSummary: 'Drawn to foreign lands, behind-the-scenes innovation, and expansive imagination.',
        upaya: 'Protect sleep hygiene and ground creative vision in daily structure.'
      }
    },

    Ketu: {
      1: {
        source: 'BPHS Tradition — Ketu in Tanu Bhava',
        spectrum: 'Intuitive, perceptive, spiritually independent, naturally detached from superficial validation; sharp inner radar.',
        warning: 'If afflicted, warns of self-effacement, scattered physical energy, or puzzling psychosomatic tension.',
        simpleSummary: 'Quietly perceptive, intuitive, and guided by strong inner authenticity.',
        upaya: 'Stay physically grounded through regular meals, movement, and clear self-expression.'
      },
      2: {
        source: 'Phaladeepika Tradition — Ketu in Dhana Bhava',
        spectrum: 'Incisive, philosophical speech; minimalist financial clarity, intuitive insight into lineage.',
        warning: 'If afflicted, warns of overly blunt speech or detachment from family material expectations.',
        simpleSummary: 'Direct, insightful communicator with minimalist clarity around values.',
        upaya: 'Speak warmly with loved ones and maintain practical financial records.'
      },
      3: {
        source: 'BPHS — Ketu in Sahaja Bhava',
        spectrum: 'Fearless, instinctive courage, precise coding/writing/craft skill, quiet mastery without needing applause.',
        warning: 'If afflicted, distance from younger siblings or abrupt communication.',
        simpleSummary: 'Instinctive, focused craftsperson with quiet courage and razor-sharp precision.',
        upaya: 'Keep communication open with siblings and peers.'
      },
      4: {
        source: 'Saravali Tradition — Ketu in Sukha Bhava',
        spectrum: 'Spiritualized home, minimalist sanctuary, deep inner detachment that handles external change serenely.',
        warning: 'If afflicted, warns of feeling uprooted from birthplace or quiet emotional distance at home.',
        simpleSummary: 'Finds peace in quiet, uncluttered sanctuaries and inner spiritual depth.',
        upaya: 'Invest consciously in nurturing home warmth and maternal connection.'
      },
      5: {
        source: 'BPHS Tradition — Ketu in Putra Bhava',
        spectrum: 'Profound past-life intuitive genius, mantra siddhi, mastery of mathematics, coding, or spiritual philosophy.',
        warning: 'If afflicted, warns of sudden changes in creative/romantic focus or worry around children.',
        simpleSummary: 'Intuitive, razor-sharp intellect with natural depth in meditation, math, or craft.',
        upaya: 'Share your quiet insights patiently with those who move at a slower pace.'
      },
      6: {
        source: 'BPHS — Ketu in Ari Bhava',
        spectrum: 'Classic victory over enemies and hidden ailments through intuition, holistic healing, or precision diagnostics.',
        warning: 'If afflicted, subtle hard-to-pinpoint fatigue or allergies.',
        simpleSummary: 'Quietly resilient against obstacles; gifted in holistic healing and precision analysis.',
        upaya: 'Keep daily health routines simple, clean, and consistent.'
      },
      7: {
        source: 'Saravali Tradition — Ketu in Kalatra Bhava',
        spectrum: 'Seeks soulful, spiritual, or karmically deep partnership rather than superficial display.',
        warning: 'If unafflicted by benefics, warns of feeling detached inside marriage or attracting elusive partners.',
        simpleSummary: 'Values soulful depth and personal space within meaningful partnerships.',
        upaya: 'Express appreciation openly so detachment is not mistaken for indifference.'
      },
      8: {
        source: 'BPHS Tradition — Ketu in Randhra Bhava',
        spectrum: 'Peak Moksha/occult/research insight: fearless in deep crises, intuitive diagnostician, profound metaphysical clarity.',
        warning: 'If afflicted, warns of sudden disruptions or ungrounded escapism.',
        simpleSummary: 'Deep mystical and investigative insight with calm courage in life transitions.',
        upaya: 'Pair deep inner exploration with solid practical routines.'
      },
      9: {
        source: 'Phaladeepika Tradition — Ketu in Dharma Bhava',
        spectrum: 'Born philosopher and pilgrim; pierces past rituals straight to direct spiritual truth.',
        warning: 'If afflicted, unconventional friction with institutionalized religion or father.',
        simpleSummary: 'Independent truth-seeker drawn to direct spiritual wisdom and pilgrimage.',
        upaya: 'Bridge personal intuition with respectful dialogue.'
      },
      10: {
        source: 'BPHS Tradition — Ketu in Karma Bhava',
        spectrum: 'Master craftsperson who works from inner mastery rather than ego; excels in research, healing, tech architecture, or spiritual teaching.',
        warning: 'If afflicted, sudden career pivots when work loses soulful meaning.',
        simpleSummary: 'Thrives in mastery-driven, meaningful work rather than chasing titles alone.',
        upaya: 'Align career milestones with purpose so motivation remains steady.'
      },
      11: {
        source: 'BPHS — Ketu in Labha Bhava',
        spectrum: 'Quiet, unexpected gains from past merit; small circle of deeply authentic spiritual or intellectual allies.',
        warning: 'If afflicted, detachment from conventional networking.',
        simpleSummary: 'Draws unexpected support and selective, deeply authentic friendships.',
        upaya: 'Stay engaged with worthy communities rather than withdrawing completely.'
      },
      12: {
        source: 'BPHS — Ketu in Vyaya Bhava (Moksha Karaka in Moksha Bhava)',
        spectrum: 'Classical Moksha alignment: profound meditative insight, peaceful solitude, intuitive dreams, selfless service.',
        warning: 'If afflicted, escapism or neglecting mundane practical responsibilities.',
        simpleSummary: 'Deeply contemplative soul naturally attuned to meditation, peace, and selfless wisdom.',
        upaya: 'Anchor spiritual serenity inside healthy everyday structure.'
      }
    }
  };

  /**
   * Classical Conjunction (Yuti) Synthesis Knowledge Base
   * Keyed by alphabetically sorted "PlanetA+PlanetB"
   */
  const YUTI_PAIR_DATA = {
    'Rahu+Saturn': {
      name: 'Shrapit Yoga (Karmic Pressure & Endurance Combination)',
      classicalRef: 'Classical Brihat Parashara & Nadi Tradition',
      shadow: 'Intensifies karmic workload, creates delays before recognition, friction with rigid authorities, and periods of self-doubt or heavy responsibility.',
      mastery: 'When disciplined or placed in Upachaya/Dignified signs, produces unstoppable resilience, mastery in technology, engineering, foreign systems, law, and monumental rise after Saturn maturity (age 36+).',
      chemistry: 'Saturn (slow structure, reality, karma) meets Rahu (amplification, obsession, boundary-breaking). Rahu magnifies Saturnian weight, demanding mastery through ethical patience rather than shortcuts.'
    },
    'Jupiter+Moon': {
      name: 'Gajakesari Yoga (Wisdom & Emotional Majesty)',
      classicalRef: 'BPHS / Phaladeepika',
      shadow: 'If severely combust or afflicted, can trigger over-optimism, emotional over-giving, or dietary excess.',
      mastery: 'Unites Manas (Moon) with Jnana (Jupiter): grants magnetic goodwill, emotional wisdom, public respect, ethical leadership, and enduring prosperity.',
      chemistry: 'Jupiter’s expansive Sattva stabilizes and uplifts Moon’s fluctuating water, transforming sensitivity into compassionate counsel and persuasive grace.'
    },
    'Mercury+Sun': {
      name: 'Budhaditya Yoga (Solar-Intellectual Brilliance)',
      classicalRef: 'BPHS / Saravali',
      shadow: 'If Mercury sits within 3–8° of Sun (deep combustion), intellect may become overly ego-identified or impatient with slower thinkers.',
      mastery: 'Fuses Atma/Authority (Sun) with Buddhi (Mercury): sharpens analytical leadership, eloquence, strategic writing, mathematics, and administrative brilliance.',
      chemistry: 'Sun illuminates Mercury’s analytical faculties; when orb exceeds combustion or Mercury is dignified, intellect commands public respect.'
    },
    'Jupiter+Rahu': {
      name: 'Guru-Chandal Yoga (Unconventional Wisdom & Iconoclast)',
      classicalRef: 'Classical Jyotish / Nadi Tradition',
      shadow: 'Can breed skepticism toward traditional mentors, restless beliefs, or over-rationalizing faith; risk of ethical shortcuts if Jupiter is weak.',
      mastery: 'When Jupiter is strong or dignified, creates brilliant reformers, global educators, cross-cultural innovators, and mastery of both ancient & modern systems.',
      chemistry: 'Jupiter (traditional Dharma & expansion) collides with Rahu (disruption & foreign hunger), pushing the native to question dogma and innovate.'
    },
    'Moon+Saturn': {
      name: 'Vish / Punarphoo Yoga (Emotional Depth & Sober Realism)',
      classicalRef: 'Phaladeepika / KP Tradition',
      shadow: 'Creates periods of melancholy, emotional guardedness, over-thinking, or delays in emotional/domestic milestones.',
      mastery: 'Forges extraordinary emotional maturity, poetic depth, psychological realism, meditation endurance, and calm steadiness in crisis.',
      chemistry: 'Moon (fast-flowing water/emotion) meets Saturn (cold stone/discipline). The mind learns to crystallize fleeting feelings into enduring wisdom.'
    },
    'Mars+Rahu': {
      name: 'Angarak Yoga (Volcanic Drive & Fearless Breakthrough)',
      classicalRef: 'Nadi & Classical Jyotish',
      shadow: 'Heightens impulsiveness, anger spikes, impatience, or mechanical/accident risk when unchanneled.',
      mastery: 'Unlocks fearless pioneering energy for surgery, engineering, martial discipline, startups, and breaking impossible barriers.',
      chemistry: 'Mars (focused fire/action) + Rahu (wind/amplification) acts like bellows on fire—destructive if scattered, extraordinary if laser-focused.'
    },
    'Sun+Rahu': {
      name: 'Surya Grahan Yoga (Eclipsed Authority & Unconventional Fame)',
      classicalRef: 'BPHS / Eclipse Tradition',
      shadow: 'Early tension with father/authority figures, imposter feelings, or dramatic ego tests.',
      mastery: 'Once integrated, confers magnetic mass appeal, leadership in modern/foreign/media arenas, and fearless individuality.',
      chemistry: 'Rahu shadows the Sun’s conventional crown, forcing the soul to earn authentic leadership outside inherited norms.'
    },
    'Moon+Rahu': {
      name: 'Chandra Grahan Yoga (Hyper-Perceptive & Restless Mind)',
      classicalRef: 'BPHS / Eclipse Tradition',
      shadow: 'Amplifies anxiety, vivid overactive imagination, and sensitivity to public/maternal moods.',
      mastery: 'Grants extraordinary psychic intuition, psychological insight, media/creative charisma, and resilience across foreign cultures.',
      chemistry: 'Rahu stirs Moon’s reflective waters into tidal waves—demanding steady meditation to turn turbulence into genius.'
    },
    'Mars+Moon': {
      name: 'Chandra-Mangala Yoga (Passionate Enterprise & Wealth Drive)',
      classicalRef: 'BPHS / Saravali',
      shadow: 'Can bring quick emotional reactivity, fiery protectiveness, or domestic arguments.',
      mastery: 'Classic wealth & enterprise yoga: turns emotional conviction into fearless commercial action, real estate, and decisive leadership.',
      chemistry: 'Moon’s fluid intuition fuels Mars’s kinetic fire, creating passionate momentum.'
    },
    'Mercury+Venus': {
      name: 'Lakshmi-Narayana Yoga (Artistic Intellect & Diplomatic Wealth)',
      classicalRef: 'Classical Jyotish',
      shadow: 'If afflicted, can incline toward indecisive people-pleasing or aesthetic overthinking.',
      mastery: 'Unites analytical wit (Mercury) with beauty and harmony (Venus): brilliance in design, music, diplomacy, writing, finance, and refined speech.',
      chemistry: 'Two natural Rajasic/artistic allies reinforce each other seamlessly, blessing both communication and prosperity.'
    },
    'Mars+Saturn': {
      name: 'Shani-Mangal Yuti (Compressed Power & Structural Grit)',
      classicalRef: 'Saravali / Phaladeepika',
      shadow: 'Internal friction between Mars’s urgency ("now!") and Saturn’s caution ("wait!"), causing frustration or mechanical stress.',
      mastery: 'When mastered, yields surgical engineering precision, unstoppable industrial/athletic grit, and controlled power.',
      chemistry: 'Fire meets Ice—brake and accelerator pressed together until disciplined into precision machinery.'
    },
    'Saturn+Sun': {
      name: 'Surya-Shani Yuti (Authority vs. Duty Tension)',
      classicalRef: 'BPHS / Saravali',
      shadow: 'Classical paternal friction, delayed recognition from bosses, or tension between personal pride and heavy duty.',
      mastery: 'Builds incorruptible institutional integrity, legal/administrative mastery, and enduring late-life authority.',
      chemistry: 'Solar king and Saturnian magistrate test each other until ego bows to timeless responsibility.'
    },
    'Jupiter+Venus': {
      name: 'Guru-Shukra Yuti (Dual Wisdom — Sacred & Aesthetic Mastery)',
      classicalRef: 'Phaladeepika',
      shadow: 'Occasional philosophical clash between Jupiter’s austerity and Venus’s luxury, or indulgence.',
      mastery: 'Produces charismatic teachers, counselors, diplomats, prosperous artists, and high cultural refinement.',
      chemistry: 'Deva-Guru and Daitya-Guru unite wisdom with beauty, blessing education, alliances, and abundance.'
    },
    'Ketu+Moon': {
      name: 'Chandra-Ketu Yuti (Mystic Intuition & Past-Life Sensitivity)',
      classicalRef: 'Nadi & Classical Jyotish',
      shadow: 'Tendency toward emotional withdrawal, feeling misunderstood, or sudden mood detachment.',
      mastery: 'Profound spiritual perception, healing intuition, poetic depth, and calm detachment in emotional storms.',
      chemistry: 'Ketu dissolves Moon’s mundane attachments, opening the mind to subtle contemplation.'
    },
    'Ketu+Sun': {
      name: 'Surya-Ketu Yuti (Detached Leadership & Inner Illumination)',
      classicalRef: 'Nadi & Classical Jyotish',
      shadow: 'Ambivalence toward worldly status, self-effacing ego, or distant paternal bond.',
      mastery: 'Wise, ego-free authority, spiritual mentorship, and brilliance in research or selfless leadership.',
      chemistry: 'Ketu turns Sun’s outward radiance inward toward Atma-jnana (self-knowledge).'
    },
    'Jupiter+Saturn': {
      name: 'Brahma / Dharma-Karma Synthesis (Expansion & Structure)',
      classicalRef: 'BPHS / Classical Mundane & Natal Jyotish',
      shadow: 'Internal tug-of-war between hopeful expansion and cautious realism, pacing growth slowly.',
      mastery: 'Architects of lasting institutions: balances visionary wisdom with realistic execution, law, and social leadership.',
      chemistry: 'Jupiter expands the horizon while Saturn builds the stone foundation so ideals survive reality.'
    },
    'Jupiter+Mars': {
      name: 'Guru-Mangala Yoga (Righteous Warrior & Strategic Action)',
      classicalRef: 'Phaladeepika / Saravali',
      shadow: 'Passionate moralizing or impatience when ideals are challenged.',
      mastery: 'Courageous ethical leadership, mastery in law, defense, sports leadership, surgery, or principled entrepreneurship.',
      chemistry: 'Jupiter gives Mars’s courage a higher dharmic compass; Mars gives Jupiter’s wisdom decisive execution.'
    },
    'Saturn+Venus': {
      name: 'Shukra-Shani Yuti (Enduring Craft & Loyal Beauty)',
      classicalRef: 'BPHS / Saravali',
      shadow: 'Cautious or delayed romance, high standards in love, or mixing duty with pleasure.',
      mastery: 'Deeply loyal partnerships, timeless artistic/architectural craft, classical music, and durable luxury wealth.',
      chemistry: 'Venus’s beauty gains Saturn’s longevity and structure—like carved marble or classical symphony.'
    },
    'Mars+Venus': {
      name: 'Mangal-Shukra Yuti (Passionate Magnetism & Creative Fire)',
      classicalRef: 'Saravali / Phaladeepika',
      shadow: 'Intense romantic desire, fiery relationship chemistry, or impulsive aesthetic spending.',
      mastery: 'Dynamic creative charisma, excellence in performing arts, design, entrepreneurship, and passionate partnership vitality.',
      chemistry: 'Agni (Mars) and Jala/Desire (Venus) generate vibrant creative and relational magnetism.'
    }
  };

  global.JyotishMatrix = {
    HOUSE_PLANET_MATRIX,
    YUTI_PAIR_DATA
  };
})(window);
