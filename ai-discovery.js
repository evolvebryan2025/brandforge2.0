/* ═══════════════════════════════════════════════════════
   BRANDFORGE — AI DISCOVERY ENGINE
   Progressive questionnaire + intelligent brand generation
   ═══════════════════════════════════════════════════════ */

const aiDiscovery = {
  currentQuestion: 0,
  answers: {},
  generatedBrand: null,
  isTyping: false,

  // ─── Discovery Questions (progressive, intelligent) ───
  questions: [
    {
      id: 'businessName',
      question: "Let's start with the basics. What's the name of your brand or business?",
      placeholder: "e.g., Apex Digital, GreenLeaf Studios, Madeea.ai",
      followUp: (answer) => `Great — **${answer}** has a strong ring to it. Let's discover what it stands for.`
    },
    {
      id: 'whatYouDo',
      question: "In one or two sentences, what does your business actually do? Who do you serve and what problem do you solve?",
      placeholder: "e.g., We build AI-powered revenue systems for service businesses that capture leads, close deals, and run 24/7.",
      followUp: (answer) => "That's clear and focused. Now let's understand the deeper motivation behind it."
    },
    {
      id: 'whyStarted',
      question: "Why did you start this business? What problem made you say 'enough — I'm going to fix this'?",
      placeholder: "e.g., I watched great businesses lose to mediocre ones just because they didn't have the right systems in place.",
      followUp: (answer) => "That's a powerful origin story. That frustration is actually the seed of your brand's identity."
    },
    {
      id: 'dreamOutcome',
      question: "If your business succeeds beyond your wildest dreams, what does the world look like? What changes?",
      placeholder: "e.g., No service business ever loses a customer because they didn't answer fast enough. Every small business has enterprise-level systems.",
      followUp: (answer) => "Beautiful. That's your vision — the future you're building toward."
    },
    {
      id: 'brandPersonality',
      question: "If your brand walked into a room as a person, how would people describe them? Give me 3-5 adjectives.",
      placeholder: "e.g., Confident, sharp, no-BS, approachable, results-driven",
      followUp: (answer) => "I can already see the character forming. Let's dig into how that translates to communication."
    },
    {
      id: 'audienceFeeling',
      question: "When someone finishes working with you, what do you want them to FEEL? What do they say to a friend about you?",
      placeholder: 'e.g., They feel empowered — like they finally have a system they can trust. They say "I wish I found them a year ago."',
      followUp: (answer) => "That emotional response tells us everything about your archetype and voice."
    },
    {
      id: 'competitors',
      question: "Who are your main competitors or alternatives? What makes you fundamentally DIFFERENT from them?",
      placeholder: "e.g., Unlike generic agencies, we only work with service businesses. We don't just consult — we build and deploy the actual systems.",
      followUp: (answer) => "Strong differentiation. Let me ask one more question to complete the picture."
    },
    {
      id: 'visualVibe',
      question: "Last one — describe the visual VIBE you want. Think colors, mood, energy. Dark and premium? Bright and friendly? Minimalist and clean?",
      placeholder: "e.g., Dark, premium, sophisticated. Think Apple meets high-end consulting. Purple/violet accents on black. Clean, modern, trust-building.",
      followUp: (answer) => "Perfect. I have everything I need. Let me analyze your answers and build your complete brand identity..."
    }
  ],

  // ─── Initialize ───
  init() {
    const chatBody = document.getElementById('aiChatBody');
    const input = document.getElementById('aiInput');
    const sendBtn = document.getElementById('aiSendBtn');
    const resetBtn = document.getElementById('aiResetBtn');
    const applyBtn = document.getElementById('aiApplyBtn');
    const redoBtn = document.getElementById('aiRedoBtn');

    if (!chatBody) return;

    sendBtn.addEventListener('click', () => this.handleSend());
    input.addEventListener('keydown', (e) => {
      if (e.key === 'Enter' && !e.shiftKey) {
        e.preventDefault();
        this.handleSend();
      }
    });

    // Auto-resize textarea
    input.addEventListener('input', () => {
      input.style.height = 'auto';
      input.style.height = Math.min(input.scrollHeight, 120) + 'px';
    });

    resetBtn.addEventListener('click', () => this.reset());
    applyBtn.addEventListener('click', () => this.applyToBrandForge());
    redoBtn.addEventListener('click', () => this.reset());

    // Start the conversation
    this.startConversation();
  },

  // ─── Start Conversation ───
  startConversation() {
    const chatBody = document.getElementById('aiChatBody');
    chatBody.innerHTML = '';
    this.currentQuestion = 0;
    this.answers = {};
    this.generatedBrand = null;

    document.getElementById('aiResultsPanel').style.display = 'none';
    document.getElementById('aiInputArea').style.display = 'block';
    document.getElementById('aiStatus').textContent = 'Ready to discover your brand';

    setTimeout(() => {
      this.addMessage('ai', "Welcome to BrandForge AI Discovery. I'm going to ask you 8 strategic questions about your business. From your answers, I'll generate your complete brand identity — mission, vision, tagline, personality, colors, archetype, and voice framework.");
      setTimeout(() => {
        this.addMessage('ai', "Everything I generate will auto-fill into BrandForge's forms, so you can review, tweak, and export as PDF, Doc, or Markdown.");
        setTimeout(() => {
          this.askCurrentQuestion();
        }, 800);
      }, 1200);
    }, 500);
  },

  // ─── Ask Current Question ───
  askCurrentQuestion() {
    if (this.currentQuestion >= this.questions.length) return;
    const q = this.questions[this.currentQuestion];
    const questionNum = this.currentQuestion + 1;
    const total = this.questions.length;

    this.addMessage('ai', `**Question ${questionNum} of ${total}:**\n${q.question}`, q.placeholder);
    this.updateProgress();
  },

  // ─── Handle Send ───
  handleSend() {
    if (this.isTyping) return;
    const input = document.getElementById('aiInput');
    const answer = input.value.trim();
    if (!answer) return;

    input.value = '';
    input.style.height = 'auto';

    // Store answer
    const q = this.questions[this.currentQuestion];
    this.answers[q.id] = answer;

    // Show user message
    this.addMessage('user', answer);

    // Show follow-up and next question
    this.isTyping = true;
    document.getElementById('aiStatus').textContent = 'Thinking...';

    setTimeout(() => {
      if (q.followUp) {
        this.addMessage('ai', q.followUp(answer));
      }
      this.currentQuestion++;

      if (this.currentQuestion < this.questions.length) {
        setTimeout(() => {
          this.isTyping = false;
          this.askCurrentQuestion();
        }, 800);
      } else {
        // All questions answered — generate brand
        setTimeout(() => {
          this.isTyping = false;
          this.generateBrand();
        }, 1500);
      }
    }, 600 + Math.random() * 400);
  },

  // ─── Add Chat Message ───
  addMessage(sender, text, placeholder) {
    const chatBody = document.getElementById('aiChatBody');
    const msg = document.createElement('div');
    msg.className = `ai-message ai-message-${sender}`;

    // Convert **bold** to <strong>
    let html = text
      .replace(/\*\*(.*?)\*\*/g, '<strong>$1</strong>')
      .replace(/\n/g, '<br>');

    if (sender === 'ai') {
      msg.innerHTML = `
        <div class="ai-message-avatar">
          <span class="ai-icon-sm">◆</span>
        </div>
        <div class="ai-message-bubble">${html}</div>
      `;
    } else {
      msg.innerHTML = `
        <div class="ai-message-bubble ai-message-user-bubble">${html}</div>
      `;
    }

    chatBody.appendChild(msg);
    chatBody.scrollTop = chatBody.scrollHeight;

    if (placeholder) {
      document.getElementById('aiInput').placeholder = placeholder;
    }
  },

  // ─── Update Progress ───
  updateProgress() {
    const progress = ((this.currentQuestion) / this.questions.length) * 100;
    document.getElementById('aiStatus').textContent = `Question ${this.currentQuestion + 1} of ${this.questions.length}`;
  },

  // ─── Brand Generation Engine ───
  generateBrand() {
    document.getElementById('aiStatus').textContent = 'Generating your brand identity...';
    document.getElementById('aiInputArea').style.display = 'none';

    this.addMessage('ai', "Analyzing your responses and generating your complete brand identity. This will just take a moment...");

    // Simulate progressive generation with typing indicators
    const steps = [
      { delay: 800, msg: "Crafting your mission & vision statements..." },
      { delay: 1500, msg: "Generating tagline options..." },
      { delay: 2200, msg: "Determining brand archetype..." },
      { delay: 2900, msg: "Building color palette..." },
      { delay: 3500, msg: "Defining voice & personality framework..." },
    ];

    steps.forEach(step => {
      setTimeout(() => {
        document.getElementById('aiStatus').textContent = step.msg;
      }, step.delay);
    });

    setTimeout(() => {
      this.generatedBrand = this.runBrandEngine();
      this.showResults();
    }, 4200);
  },

  // ─── The AI Brand Engine (local, no API needed) ───
  runBrandEngine() {
    const a = this.answers;
    const name = a.businessName || 'Your Brand';
    const whatYouDo = a.whatYouDo || '';
    const whyStarted = a.whyStarted || '';
    const dreamOutcome = a.dreamOutcome || '';
    const personality = a.brandPersonality || '';
    const audienceFeeling = a.audienceFeeling || '';
    const competitors = a.competitors || '';
    const visualVibe = a.visualVibe || '';

    // Parse personality adjectives
    const personalityList = personality.split(/[,;]+/).map(s => s.trim()).filter(Boolean);

    // ── Detect Archetype ──
    const archetypeSignals = {
      'The Magician': ['transform', 'change', 'magic', 'impossible', 'extraordinary', 'vision', 'system', 'automat', 'revolutio', 'innovate', 'breakthrough'],
      'The Hero': ['win', 'fight', 'best', 'champion', 'overcome', 'strong', 'courage', 'brave', 'protect', 'triumph', 'power', 'battle'],
      'The Sage': ['teach', 'know', 'wisdom', 'learn', 'educate', 'truth', 'insight', 'expert', 'guide', 'mentor', 'understand', 'clarity'],
      'The Creator': ['build', 'create', 'design', 'craft', 'art', 'original', 'unique', 'imagine', 'invent', 'make', 'develop'],
      'The Outlaw': ['disrupt', 'break', 'rebel', 'challenge', 'status quo', 'different', 'unconvent', 'shake', 'bold', 'radical'],
      'The Ruler': ['lead', 'control', 'organiz', 'premium', 'elite', 'luxury', 'authorit', 'standard', 'domin', 'command'],
      'The Caregiver': ['care', 'help', 'serve', 'protect', 'nurture', 'support', 'empathy', 'compassion', 'safe', 'trust'],
      'The Explorer': ['discover', 'explor', 'freedom', 'adventur', 'pioneer', 'journey', 'boundar', 'frontier', 'path', 'new'],
      'The Everyman': ['relat', 'connect', 'community', 'belong', 'honest', 'down-to-earth', 'real', 'authentic', 'access', 'every'],
      'The Lover': ['passion', 'beauti', 'elegant', 'desire', 'intima', 'sensual', 'experience', 'pleasure', 'love', 'attract'],
      'The Jester': ['fun', 'humor', 'laugh', 'play', 'joy', 'entertain', 'light', 'happy', 'enjoy', 'clever'],
      'The Innocent': ['simple', 'pure', 'hope', 'optimis', 'clean', 'fresh', 'honest', 'wholesome', 'good', 'trust'],
    };

    const allText = `${whatYouDo} ${whyStarted} ${dreamOutcome} ${personality} ${audienceFeeling} ${competitors}`.toLowerCase();
    const archetypeScores = {};

    for (const [archetype, signals] of Object.entries(archetypeSignals)) {
      archetypeScores[archetype] = signals.reduce((score, signal) => {
        const regex = new RegExp(signal, 'gi');
        const matches = allText.match(regex);
        return score + (matches ? matches.length : 0);
      }, 0);
    }

    const sortedArchetypes = Object.entries(archetypeScores).sort((a, b) => b[1] - a[1]);
    const primaryArchetype = sortedArchetypes[0][0];
    const secondaryArchetype = sortedArchetypes[1][0];

    // ── Generate Mission ──
    const actionVerbs = this.extractKeyAction(whatYouDo);
    const mission = this.generateMission(name, whatYouDo, whyStarted);

    // ── Generate Vision ──
    const vision = this.generateVision(name, dreamOutcome);

    // ── Generate Tagline ──
    const taglines = this.generateTaglines(name, whatYouDo, personality, primaryArchetype);

    // ── Generate Voice Summary ──
    const voiceSummary = this.generateVoiceSummary(personalityList, primaryArchetype, audienceFeeling);

    // ── Detect Color Palette ──
    const colorPalette = this.detectColorPalette(visualVibe, primaryArchetype);

    // ── Generate Brand Personality Traits ──
    const brandTraits = personalityList.length >= 3
      ? personalityList.slice(0, 5)
      : this.generatePersonalityTraits(primaryArchetype, personality);

    // ── Core Values ──
    const coreValues = this.generateCoreValues(whatYouDo, whyStarted, personalityList, primaryArchetype);

    // ── Voice Pillars ──
    const voicePillars = this.generateVoicePillars(personalityList, primaryArchetype);

    // ── Target Audience ──
    const targetAudience = this.extractTargetAudience(whatYouDo, competitors);

    // ── Brand Promise ──
    const brandPromise = this.generateBrandPromise(name, whatYouDo, audienceFeeling);

    return {
      name,
      mission,
      vision,
      taglines,
      primaryTagline: taglines[0],
      brandTraits,
      coreValues,
      voiceSummary,
      voicePillars,
      primaryArchetype,
      secondaryArchetype,
      colorPalette,
      targetAudience,
      brandPromise,
      audienceFeeling,
      whatYouDo,
      whyStarted,
      dreamOutcome,
      competitors,
      visualVibe,
      personalityList,
    };
  },

  // ─── Generation Helpers ───

  extractKeyAction(whatYouDo) {
    const verbs = ['build', 'create', 'design', 'develop', 'deliver', 'transform', 'help', 'empower', 'provide', 'enable', 'drive', 'automate', 'scale', 'grow', 'launch', 'connect', 'simplify', 'streamline'];
    const lower = whatYouDo.toLowerCase();
    return verbs.filter(v => lower.includes(v));
  },

  generateMission(name, whatYouDo, whyStarted) {
    const doClean = whatYouDo.replace(/^(we|i|our company|our team)\s+/i, '').trim();
    const firstSentence = doClean.split(/[.!?]/)[0].trim();

    if (firstSentence.length > 20) {
      return `${name} exists to ${firstSentence.charAt(0).toLowerCase() + firstSentence.slice(1)}${firstSentence.endsWith('.') ? '' : '.'}`;
    }
    return `${name} is on a mission to ${doClean.charAt(0).toLowerCase() + doClean.slice(1)}`;
  },

  generateVision(name, dreamOutcome) {
    if (dreamOutcome.length > 20) {
      const clean = dreamOutcome.replace(/^(a world where|a future where|i want|we want|i see|we see)\s*/i, '').trim();
      const hasPeriod = clean.endsWith('.');
      return `A world where ${clean.charAt(0).toLowerCase() + clean.slice(1)}${hasPeriod ? '' : '.'}`;
    }
    return `To be the defining force behind how brands are built and expressed in the modern era.`;
  },

  generateTaglines(name, whatYouDo, personality, archetype) {
    const lower = whatYouDo.toLowerCase();
    const taglines = [];

    // Extract key benefit words
    const benefitWords = ['leads', 'revenue', 'sales', 'growth', 'results', 'system', 'automat', 'fast', 'scale', 'convert', 'brand', 'design', 'digital', 'AI', 'smart', 'modern', 'premium', 'trust'];
    const foundBenefits = benefitWords.filter(w => lower.includes(w));

    // Archetype-driven tagline patterns
    const patterns = {
      'The Magician': [`${name}. Transformation, delivered.`, `Where chaos becomes clarity.`, `The system behind the magic.`],
      'The Hero': [`${name}. Built to win.`, `Your unfair advantage.`, `Victory by design.`],
      'The Sage': [`${name}. Know more. Grow more.`, `Clarity in every decision.`, `Intelligence, applied.`],
      'The Creator': [`${name}. Crafted, not copied.`, `Where ideas become identity.`, `Built different.`],
      'The Outlaw': [`${name}. Rules were meant to be rewritten.`, `Break the mold. Build the future.`, `Not your average brand.`],
      'The Ruler': [`${name}. The standard, redefined.`, `Lead. Command. Dominate.`, `Where excellence is the baseline.`],
      'The Caregiver': [`${name}. We've got you.`, `Built with care. Delivered with heart.`, `Your success is our mission.`],
      'The Explorer': [`${name}. Beyond boundaries.`, `Discover what's possible.`, `The path less followed.`],
      'The Everyman': [`${name}. Built for everyone.`, `Real results. Real people.`, `No gatekeeping. Just growth.`],
      'The Lover': [`${name}. Beautifully built.`, `Where form meets feeling.`, `Experience the difference.`],
      'The Jester': [`${name}. Serious results. Zero boredom.`, `Work smarter, not harder.`, `Let's make it happen.`],
      'The Innocent': [`${name}. Simplicity wins.`, `Clear. Clean. Effective.`, `Good things, made simple.`],
    };

    taglines.push(...(patterns[archetype] || patterns['The Creator']));

    // Add a benefit-based tagline if possible
    if (foundBenefits.length > 0) {
      const firstDo = whatYouDo.split(/[.!?]/)[0].trim();
      if (firstDo.length < 80 && firstDo.length > 10) {
        taglines.push(firstDo + (firstDo.endsWith('.') ? '' : '.'));
      }
    }

    return taglines.slice(0, 4);
  },

  generateVoiceSummary(personalityList, archetype, audienceFeeling) {
    const traits = personalityList.length >= 2
      ? personalityList.slice(0, 3)
      : ['clear', 'confident', 'focused'];

    const archetypeVoice = {
      'The Magician': 'the vision of a strategist who sees what others miss',
      'The Hero': 'the conviction of a champion who backs every word with proof',
      'The Sage': 'the wisdom of a mentor who earns trust through knowledge',
      'The Creator': 'the imagination of a builder who turns ideas into reality',
      'The Outlaw': 'the boldness of a challenger who refuses to play it safe',
      'The Ruler': 'the authority of a leader who sets the standard',
      'The Caregiver': 'the warmth of someone who genuinely cares about your success',
      'The Explorer': 'the curiosity of a pioneer who sees opportunity everywhere',
      'The Everyman': 'the honesty of a friend who tells it like it is',
      'The Lover': 'the passion of a craftsman who obsesses over every detail',
      'The Jester': 'the wit of someone who makes complex things feel effortless',
      'The Innocent': 'the clarity of someone who cuts through noise to reveal truth',
    };

    const voiceNote = archetypeVoice[archetype] || 'the clarity of a trusted advisor';

    return `We speak with ${voiceNote}, the ${traits[0] || 'direct'}ness that respects people's time, and the ${traits[1] || 'genuine'} energy that makes people lean in. Every word earns its place.`;
  },

  detectColorPalette(visualVibe, archetype) {
    const vibe = visualVibe.toLowerCase();

    // Detect dark/light preference
    const isDark = vibe.match(/dark|black|midnight|deep|moody|premium|luxury|sophisticated|night|elegant/);
    const isLight = vibe.match(/bright|light|white|clean|fresh|minimal|airy|soft/);
    const isWarm = vibe.match(/warm|earth|orange|red|gold|rust|terracotta|cozy/);
    const isCool = vibe.match(/cool|blue|ice|steel|silver|gray|slate/);

    // Detect specific color mentions
    const colorMap = {
      purple: { hex: '#a855f7', name: 'Purple' },
      violet: { hex: '#8b5cf6', name: 'Violet' },
      blue: { hex: '#3b82f6', name: 'Blue' },
      indigo: { hex: '#6366f1', name: 'Indigo' },
      red: { hex: '#ef4444', name: 'Red' },
      pink: { hex: '#ec4899', name: 'Pink' },
      green: { hex: '#22c55e', name: 'Green' },
      emerald: { hex: '#10b981', name: 'Emerald' },
      teal: { hex: '#14b8a6', name: 'Teal' },
      orange: { hex: '#f97316', name: 'Orange' },
      amber: { hex: '#f59e0b', name: 'Amber' },
      gold: { hex: '#eab308', name: 'Gold' },
      cyan: { hex: '#06b6d4', name: 'Cyan' },
    };

    let accentColor = null;
    for (const [keyword, color] of Object.entries(colorMap)) {
      if (vibe.includes(keyword)) {
        accentColor = color;
        break;
      }
    }

    // Archetype-based color fallback
    if (!accentColor) {
      const archetypeColors = {
        'The Magician': { hex: '#a855f7', name: 'Mystic Purple' },
        'The Hero': { hex: '#ef4444', name: 'Hero Red' },
        'The Sage': { hex: '#3b82f6', name: 'Wisdom Blue' },
        'The Creator': { hex: '#f97316', name: 'Creative Orange' },
        'The Outlaw': { hex: '#dc2626', name: 'Rebel Red' },
        'The Ruler': { hex: '#eab308', name: 'Royal Gold' },
        'The Caregiver': { hex: '#10b981', name: 'Care Green' },
        'The Explorer': { hex: '#14b8a6', name: 'Explorer Teal' },
        'The Everyman': { hex: '#3b82f6', name: 'Honest Blue' },
        'The Lover': { hex: '#ec4899', name: 'Passion Pink' },
        'The Jester': { hex: '#f97316', name: 'Playful Orange' },
        'The Innocent': { hex: '#06b6d4', name: 'Pure Cyan' },
      };
      accentColor = archetypeColors[archetype] || { hex: '#a855f7', name: 'Accent Purple' };
    }

    const bgColor = isDark ? '#0a0a0a' : (isLight ? '#ffffff' : '#0a0a0a');
    const textColor = isDark || !isLight ? '#ffffff' : '#1a1a1a';

    return {
      background: { name: 'Background', hex: bgColor, role: 'Primary backgrounds and surfaces' },
      accent: { name: accentColor.name, hex: accentColor.hex, role: 'CTAs, highlights, and brand moments' },
      text: { name: 'Text', hex: textColor, role: 'Body text, headings, and UI' },
      isDark: !!isDark || !isLight,
    };
  },

  generatePersonalityTraits(archetype, raw) {
    const archetypeTraits = {
      'The Magician': ['Visionary', 'Transformative', 'Confident', 'Innovative', 'Sharp'],
      'The Hero': ['Bold', 'Determined', 'Courageous', 'Results-driven', 'Powerful'],
      'The Sage': ['Wise', 'Clear', 'Thoughtful', 'Analytical', 'Trustworthy'],
      'The Creator': ['Creative', 'Original', 'Expressive', 'Inventive', 'Passionate'],
      'The Outlaw': ['Disruptive', 'Bold', 'Unconventional', 'Fierce', 'Authentic'],
      'The Ruler': ['Authoritative', 'Premium', 'Refined', 'Commanding', 'Elegant'],
      'The Caregiver': ['Warm', 'Supportive', 'Reliable', 'Compassionate', 'Genuine'],
      'The Explorer': ['Adventurous', 'Independent', 'Curious', 'Bold', 'Free-spirited'],
      'The Everyman': ['Relatable', 'Honest', 'Approachable', 'Friendly', 'Grounded'],
      'The Lover': ['Passionate', 'Elegant', 'Sensual', 'Intimate', 'Beautiful'],
      'The Jester': ['Playful', 'Witty', 'Energetic', 'Fun', 'Clever'],
      'The Innocent': ['Optimistic', 'Simple', 'Honest', 'Pure', 'Hopeful'],
    };
    return archetypeTraits[archetype] || ['Professional', 'Clear', 'Focused', 'Trustworthy', 'Driven'];
  },

  generateCoreValues(whatYouDo, whyStarted, personalityList, archetype) {
    const allText = `${whatYouDo} ${whyStarted} ${personalityList.join(' ')}`.toLowerCase();

    const valueSignals = {
      'Innovation': ['innovate', 'new', 'cutting-edge', 'technology', 'AI', 'modern', 'forward', 'future'],
      'Excellence': ['best', 'quality', 'premium', 'standard', 'exceptional', 'top', 'outstanding'],
      'Integrity': ['honest', 'trust', 'transparent', 'authentic', 'real', 'genuine', 'ethical'],
      'Results': ['result', 'outcome', 'roi', 'revenue', 'growth', 'performance', 'deliver', 'proven'],
      'Simplicity': ['simple', 'clean', 'easy', 'clear', 'streamline', 'efficient', 'minimal'],
      'Empowerment': ['empower', 'enable', 'help', 'support', 'grow', 'transform', 'uplift'],
      'Speed': ['fast', 'quick', 'rapid', 'agile', 'responsive', 'immediate', 'instant'],
      'Creativity': ['create', 'design', 'build', 'craft', 'original', 'unique', 'art'],
      'Courage': ['bold', 'brave', 'challenge', 'disrupt', 'risk', 'dare', 'fearless'],
      'Community': ['community', 'together', 'belong', 'connect', 'team', 'family', 'relationship'],
    };

    const valueScores = {};
    for (const [value, signals] of Object.entries(valueSignals)) {
      valueScores[value] = signals.reduce((score, signal) => {
        return score + (allText.includes(signal) ? 1 : 0);
      }, 0);
    }

    const sorted = Object.entries(valueScores).sort((a, b) => b[1] - a[1]);
    const topValues = sorted.slice(0, 5).map(v => v[0]);

    // Ensure at least 3 values
    if (topValues.length < 3) {
      const defaults = ['Excellence', 'Innovation', 'Results', 'Integrity', 'Empowerment'];
      defaults.forEach(d => {
        if (!topValues.includes(d) && topValues.length < 5) topValues.push(d);
      });
    }

    return topValues;
  },

  generateVoicePillars(personalityList, archetype) {
    const archetypePillars = {
      'The Magician': [
        { name: 'Visionary', means: 'We paint the before and after. We show what\'s possible.', soundsLike: 'Your broken process becomes a revenue machine.', doesntSound: 'We might be able to help improve things a bit.' },
        { name: 'Confident', means: 'We state facts, not hopes. We lead with proof.', soundsLike: 'Our systems captured 30+ leads in the first week.', doesntSound: 'We believe our approach could potentially work.' },
        { name: 'Clear', means: 'Short sentences. No jargon. A 12-year-old could understand it.', soundsLike: 'Your leads get answered in 5 minutes. Not 5 hours.', doesntSound: 'Our optimized response latency framework reduces time-to-engagement.' },
      ],
      'The Hero': [
        { name: 'Bold', means: 'We make strong claims and back them up. No hedging.', soundsLike: 'We don\'t just compete. We dominate.', doesntSound: 'We try our best to deliver good results.' },
        { name: 'Direct', means: 'We get to the point. Every word counts.', soundsLike: 'Book your audit. See what you\'re missing.', doesntSound: 'If you\'re interested, feel free to reach out whenever is convenient.' },
        { name: 'Empowering', means: 'We make people feel capable and ready to win.', soundsLike: 'You have the talent. We bring the system.', doesntSound: 'Without us, you probably can\'t do this.' },
      ],
      'The Sage': [
        { name: 'Insightful', means: 'We share knowledge generously and back it with data.', soundsLike: 'Here\'s the exact framework we use with every client.', doesntSound: 'Trust us, we know what we\'re doing.' },
        { name: 'Clear', means: 'Complex ideas, simple language. Always accessible.', soundsLike: 'Three steps. That\'s all it takes.', doesntSound: 'Our multifaceted approach leverages synergistic methodologies.' },
        { name: 'Trustworthy', means: 'We earn trust through transparency, not claims.', soundsLike: 'Here are the numbers. Judge for yourself.', doesntSound: 'We\'re the best in the industry.' },
      ],
    };

    // Default pillars based on personality
    const defaultPillars = [
      { name: personalityList[0] || 'Confident', means: 'We speak with authority backed by proof.', soundsLike: 'Here\'s exactly what we deliver and why it works.', doesntSound: 'We think this might work for some people.' },
      { name: personalityList[1] || 'Clear', means: 'Simple, direct, jargon-free communication.', soundsLike: 'You get results. Period.', doesntSound: 'Our innovative paradigm shifts enable transformational outcomes.' },
      { name: personalityList[2] || 'Direct', means: 'We respect people\'s time. We get to the point.', soundsLike: 'Here\'s what you need. Let\'s go.', doesntSound: 'Perhaps you might consider exploring the possibility of...' },
    ];

    return archetypePillars[archetype] || defaultPillars;
  },

  extractTargetAudience(whatYouDo, competitors) {
    const combined = `${whatYouDo} ${competitors}`.toLowerCase();

    // Try to detect audience type
    if (combined.match(/service business|hvac|plumb|clean|trades|contractor/)) {
      return 'Service business owners (1-50 employees) who are losing leads, missing follow-ups, and leaving revenue on the table due to manual processes.';
    }
    if (combined.match(/startup|saas|tech|software/)) {
      return 'Tech founders and startup teams who need a professional brand identity to stand out in crowded markets and build trust with investors and customers.';
    }
    if (combined.match(/agency|freelanc|creative|designer/)) {
      return 'Creative professionals and agency owners who want to elevate their brand presence and attract higher-value clients.';
    }
    if (combined.match(/coach|consult|expert|speaker/)) {
      return 'Coaches, consultants, and industry experts who need a brand that positions them as the go-to authority in their field.';
    }
    if (combined.match(/ecommerce|retail|shop|product|store/)) {
      return 'E-commerce and retail brands looking to create a distinctive identity that drives customer loyalty and repeat purchases.';
    }

    // Generic but smart
    return 'Business owners and entrepreneurs who know they need a stronger brand but don\'t have the time or expertise to build one from scratch.';
  },

  generateBrandPromise(name, whatYouDo, audienceFeeling) {
    const doClean = whatYouDo.replace(/^(we|i|our company|our team)\s+/i, '').trim();
    const firstBenefit = doClean.split(/[.!?]/)[0].trim();

    if (firstBenefit.length > 15) {
      return `${name} promises to ${firstBenefit.charAt(0).toLowerCase() + firstBenefit.slice(1)}${firstBenefit.endsWith('.') ? '' : '.'} Every time.`;
    }
    return `${name} delivers results you can see, feel, and measure — so you never wonder if it's working.`;
  },

  // ─── Show Results ───
  showResults() {
    const b = this.generatedBrand;
    this.addMessage('ai', "Your brand identity is ready. Here's what I've generated based on your discovery answers:");

    document.getElementById('aiStatus').textContent = 'Brand identity generated!';

    setTimeout(() => {
      const panel = document.getElementById('aiResultsPanel');
      const grid = document.getElementById('aiResultsGrid');

      grid.innerHTML = `
        <div class="ai-result-card">
          <div class="ai-result-label">Mission</div>
          <div class="ai-result-value">${this.esc(b.mission)}</div>
        </div>
        <div class="ai-result-card">
          <div class="ai-result-label">Vision</div>
          <div class="ai-result-value">${this.esc(b.vision)}</div>
        </div>
        <div class="ai-result-card ai-result-card-full">
          <div class="ai-result-label">Tagline Options</div>
          <div class="ai-result-value">
            ${b.taglines.map((t, i) => `<div class="ai-tagline-option ${i === 0 ? 'selected' : ''}" data-tagline-index="${i}" onclick="aiDiscovery.selectTagline(${i})">${this.esc(t)}</div>`).join('')}
          </div>
        </div>
        <div class="ai-result-card">
          <div class="ai-result-label">Primary Archetype</div>
          <div class="ai-result-value ai-result-archetype">${this.esc(b.primaryArchetype)}</div>
        </div>
        <div class="ai-result-card">
          <div class="ai-result-label">Secondary Archetype</div>
          <div class="ai-result-value ai-result-archetype">${this.esc(b.secondaryArchetype)}</div>
        </div>
        <div class="ai-result-card">
          <div class="ai-result-label">Brand Personality</div>
          <div class="ai-result-value ai-result-tags">${b.brandTraits.map(t => `<span class="ai-tag">${this.esc(t)}</span>`).join('')}</div>
        </div>
        <div class="ai-result-card">
          <div class="ai-result-label">Core Values</div>
          <div class="ai-result-value ai-result-tags">${b.coreValues.map(v => `<span class="ai-tag">${this.esc(v)}</span>`).join('')}</div>
        </div>
        <div class="ai-result-card ai-result-card-full">
          <div class="ai-result-label">Color Palette</div>
          <div class="ai-result-colors">
            <div class="ai-color-swatch" style="background:${b.colorPalette.background.hex}; color:${b.colorPalette.isDark ? '#fff' : '#000'}; border: 1px solid rgba(255,255,255,0.15);">
              <span class="ai-color-name">${this.esc(b.colorPalette.background.name)}</span>
              <span class="ai-color-hex">${b.colorPalette.background.hex}</span>
            </div>
            <div class="ai-color-swatch" style="background:${b.colorPalette.accent.hex}; color:#fff;">
              <span class="ai-color-name">${this.esc(b.colorPalette.accent.name)}</span>
              <span class="ai-color-hex">${b.colorPalette.accent.hex}</span>
            </div>
            <div class="ai-color-swatch" style="background:${b.colorPalette.text.hex}; color:${b.colorPalette.isDark ? '#000' : '#fff'}; border: 1px solid rgba(255,255,255,0.15);">
              <span class="ai-color-name">${this.esc(b.colorPalette.text.name)}</span>
              <span class="ai-color-hex">${b.colorPalette.text.hex}</span>
            </div>
          </div>
        </div>
        <div class="ai-result-card ai-result-card-full">
          <div class="ai-result-label">Voice Summary</div>
          <div class="ai-result-value ai-result-quote">${this.esc(b.voiceSummary)}</div>
        </div>
        <div class="ai-result-card ai-result-card-full">
          <div class="ai-result-label">Target Audience</div>
          <div class="ai-result-value">${this.esc(b.targetAudience)}</div>
        </div>
        <div class="ai-result-card ai-result-card-full">
          <div class="ai-result-label">Brand Promise</div>
          <div class="ai-result-value ai-result-quote">${this.esc(b.brandPromise)}</div>
        </div>
      `;

      panel.style.display = 'block';
      panel.scrollIntoView({ behavior: 'smooth', block: 'start' });
    }, 800);
  },

  selectTagline(index) {
    this.generatedBrand.primaryTagline = this.generatedBrand.taglines[index];
    document.querySelectorAll('.ai-tagline-option').forEach((el, i) => {
      el.classList.toggle('selected', i === index);
    });
  },

  // ─── Apply to BrandForge ───
  applyToBrandForge() {
    const b = this.generatedBrand;
    if (!b) return;

    const isDark = b.colorPalette.isDark;
    const accentName = b.colorPalette.accent.name.toLowerCase();
    const accentHex = b.colorPalette.accent.hex;
    const bgHex = b.colorPalette.background.hex;
    const archShort = b.primaryArchetype.replace('The ', '');
    const personalityLower = b.personalityList.join(' ').toLowerCase();

    // ════════════════════════════════════════════
    // GUIDELINES — Brand Foundation (Step 1)
    // ════════════════════════════════════════════
    state.guidelines.data.brandName = b.name;
    state.guidelines.data.tagline = b.primaryTagline;
    state.guidelines.data.mission = b.mission;
    state.guidelines.data.vision = b.vision;
    state.guidelines.data.coreValues = b.coreValues;
    state.guidelines.data.targetAudience = b.targetAudience;
    state.guidelines.data.brandPersonality = b.brandTraits;

    // ════════════════════════════════════════════
    // GUIDELINES — Colors & Typography (Step 2)
    // ════════════════════════════════════════════
    state.guidelines.data.colorPhilosophy = `A ${isDark ? 'dark, premium' : 'clean, modern'} palette anchored by ${accentName} as the signature accent color. Designed to evoke ${archShort.toLowerCase()} energy — ${isDark ? 'depth, mystery, and authority' : 'clarity, trust, and openness'}.`;
    state.guidelines.data.primaryColors = [
      { name: b.colorPalette.background.name, hex: bgHex, role: b.colorPalette.background.role },
      { name: b.colorPalette.accent.name, hex: accentHex, role: b.colorPalette.accent.role },
      { name: b.colorPalette.text.name, hex: b.colorPalette.text.hex, role: b.colorPalette.text.role },
    ];
    state.guidelines.data.colorRatioBackground = 80;
    state.guidelines.data.colorRatioText = 15;
    state.guidelines.data.colorRatioAccent = 5;
    state.guidelines.data.colorPrinciple = `Three colors create infinite expressions through opacity. ${b.colorPalette.accent.name} is reserved for high-impact moments — CTAs, highlights, and brand accents. Never exceed 5% usage.`;

    // Typography — suggest based on visual vibe
    const vibeL = b.visualVibe.toLowerCase();
    if (vibeL.match(/modern|clean|minimal|tech|sleek/)) {
      state.guidelines.data.primaryFont = 'Syne';
      state.guidelines.data.primaryFontDesc = 'Clean, geometric display typeface for headlines and brand moments';
      state.guidelines.data.primaryFontWeight = 'Bold 700, SemiBold 600';
      state.guidelines.data.secondaryFont = 'Inter';
      state.guidelines.data.secondaryFontDesc = 'Variable font for body copy, navigation, and UI elements';
      state.guidelines.data.secondaryFontWeight = 'Regular 400, Medium 500, SemiBold 600';
    } else if (vibeL.match(/premium|luxury|elegant|sophisticat/)) {
      state.guidelines.data.primaryFont = 'Playfair Display';
      state.guidelines.data.primaryFontDesc = 'Elegant serif typeface for headlines and premium brand moments';
      state.guidelines.data.primaryFontWeight = 'Bold 700, Black 900';
      state.guidelines.data.secondaryFont = 'Inter';
      state.guidelines.data.secondaryFontDesc = 'Clean sans-serif for body copy and interface elements';
      state.guidelines.data.secondaryFontWeight = 'Regular 400, Medium 500';
    } else if (vibeL.match(/friendly|warm|playful|fun/)) {
      state.guidelines.data.primaryFont = 'Plus Jakarta Sans';
      state.guidelines.data.primaryFontDesc = 'Friendly, rounded display font for headlines and key messages';
      state.guidelines.data.primaryFontWeight = 'Bold 700, ExtraBold 800';
      state.guidelines.data.secondaryFont = 'DM Sans';
      state.guidelines.data.secondaryFontDesc = 'Approachable geometric sans-serif for body text and UI';
      state.guidelines.data.secondaryFontWeight = 'Regular 400, Medium 500';
    } else {
      state.guidelines.data.primaryFont = 'Syne';
      state.guidelines.data.primaryFontDesc = 'Bold display typeface for headlines and hero sections';
      state.guidelines.data.primaryFontWeight = 'Bold 700, SemiBold 600';
      state.guidelines.data.secondaryFont = 'Inter';
      state.guidelines.data.secondaryFontDesc = 'Versatile sans-serif for body copy and UI components';
      state.guidelines.data.secondaryFontWeight = 'Regular 400, Medium 500, SemiBold 600';
    }
    state.guidelines.data.fontPairingNotes = `Never use the display font below 18px. Always pair ${state.guidelines.data.primaryFont} headlines with ${state.guidelines.data.secondaryFont} body text. Use font weight for hierarchy, not font size alone.`;

    // ════════════════════════════════════════════
    // GUIDELINES — Logo & Visual Elements (Step 3)
    // ════════════════════════════════════════════
    state.guidelines.data.logoClearSpace = 'Maintain minimum clear space equal to the height of the logo icon on all sides.';
    state.guidelines.data.logoMinDigital = '120px width';
    state.guidelines.data.logoMinPrint = '1 inch / 25mm';
    state.guidelines.data.logoDonts = [
      "Don't stretch or distort the logo",
      "Don't rotate the logo",
      "Don't change logo colors outside approved variants",
      "Don't place logo on busy/clashing backgrounds",
      "Don't add shadows, outlines, or effects",
    ];
    state.guidelines.data.photoMood = isDark
      ? `Dark, moody, professional. High contrast with deep shadows. ${archShort} energy — ${vibeL.match(/premium/) ? 'refined and exclusive' : 'powerful and focused'}.`
      : `Bright, clean, professional. Natural lighting with soft shadows. ${archShort} energy — approachable and trustworthy.`;
    state.guidelines.data.photoColorTreatment = isDark
      ? `Desaturated with brand accent (${accentName}) used sparingly as overlay tint on key imagery`
      : `Natural tones with subtle brand accent (${accentName}) highlights on key imagery`;
    state.guidelines.data.iconStyle = 'Outline, 1.5px stroke, rounded caps and joins';
    state.guidelines.data.iconLibrary = 'Lucide Icons (primary), custom icons for key brand moments';

    // ════════════════════════════════════════════
    // GUIDELINES — UI Components & Layout (Step 4)
    // ════════════════════════════════════════════
    state.guidelines.data.primaryCTALabel = b.primaryTagline.length < 30 ? 'Get Started' : 'Book Your Audit';
    state.guidelines.data.primaryCTAStyle = isDark
      ? `Background: ${accentHex}, Border: 1px solid ${accentHex}80, Glow: box-shadow 0 0 40px ${accentHex}35, Hover: lighter shade + increased glow`
      : `Background: ${accentHex}, Border: none, Shadow: 0 2px 8px ${accentHex}30, Hover: darker shade + lift`;
    state.guidelines.data.secondaryCTALabel = 'Learn More';
    state.guidelines.data.secondaryCTAStyle = isDark
      ? 'Glass effect — bg-white/5, border-white/20, backdrop-blur, hover: border-accent/30'
      : 'Outlined — border 1px solid accent, transparent bg, hover: light accent fill';
    state.guidelines.data.cardStyle = isDark
      ? `bg-white/5, border-white/10, backdrop-blur-md, rounded-2xl, hover: border-${accentName}/30 + subtle glow`
      : `bg-white, border-gray/15, shadow-sm, rounded-xl, hover: shadow-md + border-${accentName}/20`;
    state.guidelines.data.navStyle = isDark
      ? 'Glassmorphic pill navigation — floating, backdrop-blur-xl, bg-black/75, border-white/8, rounded-full'
      : 'Clean floating nav — bg-white/90, backdrop-blur, shadow-sm, border-gray/10, rounded-full';
    state.guidelines.data.mobileNavStyle = isDark
      ? 'Hamburger menu → fullscreen overlay with glass effect and backdrop blur'
      : 'Hamburger menu → slide-down panel with white background and soft shadow';
    state.guidelines.data.gridColumns = '12-column grid (4 equal at large, 2 at medium, 1 at mobile)';
    state.guidelines.data.gridGutter = '1.5rem (24px)';
    state.guidelines.data.gridMaxWidth = '1120px';

    // ════════════════════════════════════════════
    // GUIDELINES — Visual Effects & Rules (Step 5)
    // ════════════════════════════════════════════
    if (isDark) {
      state.guidelines.data.glassSubtle = 'bg-white/5, backdrop-blur — for cards & containers';
      state.guidelines.data.glassMedium = 'bg-white/10, backdrop-blur-md — for modals & overlays';
      state.guidelines.data.glassStrong = 'bg-white/15, backdrop-blur-lg — for navigation & premium elements';
      state.guidelines.data.gradients = `Background: linear-gradient(135deg, ${bgHex}, #1a1a1a)\nGlow: radial-gradient(circle, ${accentHex}20, transparent)\nText accent: linear-gradient(135deg, ${accentHex}, ${accentHex}80)`;
      state.guidelines.data.animations = `Shimmer: rotating gradient on border for primary CTAs\nHover Glow: increased box-shadow opacity\nFade In: opacity 0→1, translateY 20→0, 0.3s ease`;
    } else {
      state.guidelines.data.glassSubtle = 'bg-white/80, backdrop-blur-sm — for cards & containers';
      state.guidelines.data.glassMedium = 'bg-white/90, backdrop-blur-md, shadow — for modals & overlays';
      state.guidelines.data.glassStrong = 'bg-white/95, backdrop-blur-lg, shadow-md — for navigation';
      state.guidelines.data.gradients = `Background: linear-gradient(135deg, #f8f9fa, #ffffff)\nAccent: linear-gradient(135deg, ${accentHex}, ${accentHex}cc)\nSubtle: linear-gradient(180deg, transparent, ${accentHex}05)`;
      state.guidelines.data.animations = 'Hover Lift: translateY(-2px) + shadow-md\nFade In: opacity 0→1, translateY 16→0, 0.3s ease\nScale: transform scale 0.98→1 on interaction';
    }
    state.guidelines.data.brandDos = [
      `Use ${bgHex} as primary background`,
      `Apply ${accentName} accent only for CTAs & highlights`,
      'Keep accent usage under 5% of total visual space',
      'Use text color at varying opacities for hierarchy (100%, 60%, 35%)',
      isDark ? 'Use glass containers for depth and layering' : 'Use subtle shadows for depth and layering',
      isDark ? 'Apply shimmer effect on primary CTAs' : 'Apply hover lift + shadow on primary CTAs',
    ];
    state.guidelines.data.brandDonts = [
      isDark ? 'Use light/white backgrounds' : 'Use dark/black backgrounds',
      `Overuse ${accentName} accent color`,
      'Mix more than the defined 3-color palette',
      'Use solid borders without opacity',
      'Use low-contrast text combinations',
    ];
    state.guidelines.data.corePrinciple = `Three colors create infinite possibilities through opacity. This constraint is the source of ${b.name}'s visual power and brand recognition. ${b.colorPalette.accent.name} is not decoration — it's signal.`;

    // ════════════════════════════════════════════
    // VOICE — Voice DNA & Attributes (Step 1)
    // ════════════════════════════════════════════
    state.voice.data.brandPersona = `If ${b.name} were a person, they'd be ${b.brandTraits.slice(0, 3).join(', ').toLowerCase()} — someone who ${b.audienceFeeling ? 'makes people feel ' + b.audienceFeeling.split(/[.!?]/)[0].toLowerCase().substring(0, 80) : 'earns trust through results, not words'}. They don't brag — they show receipts.`;
    state.voice.data.voiceSummary = b.voiceSummary;

    if (b.voicePillars[0]) {
      state.voice.data.pillar1Name = b.voicePillars[0].name;
      state.voice.data.pillar1Means = b.voicePillars[0].means;
      state.voice.data.pillar1SoundsLike = b.voicePillars[0].soundsLike;
      state.voice.data.pillar1DoesntSound = b.voicePillars[0].doesntSound;
    }
    if (b.voicePillars[1]) {
      state.voice.data.pillar2Name = b.voicePillars[1].name;
      state.voice.data.pillar2Means = b.voicePillars[1].means;
      state.voice.data.pillar2SoundsLike = b.voicePillars[1].soundsLike;
      state.voice.data.pillar2DoesntSound = b.voicePillars[1].doesntSound;
    }
    if (b.voicePillars[2]) {
      state.voice.data.pillar3Name = b.voicePillars[2].name;
      state.voice.data.pillar3Means = b.voicePillars[2].means;
      state.voice.data.pillar3SoundsLike = b.voicePillars[2].soundsLike;
      state.voice.data.pillar3DoesntSound = b.voicePillars[2].doesntSound;
    }

    // Voice meter
    state.voice.data.meterFormal = personalityLower.match(/casual|friendly|relax/) ? 4 : personalityLower.match(/formal|professional|polished/) ? 2 : 3;
    state.voice.data.meterSerious = personalityLower.match(/playful|fun|light/) ? 4 : personalityLower.match(/serious|grave|stern/) ? 2 : 3;
    state.voice.data.meterReserved = personalityLower.match(/bold|loud|strong|confident/) ? 5 : personalityLower.match(/quiet|subtle|reserved/) ? 2 : 3;
    state.voice.data.meterTechnical = personalityLower.match(/simple|clear|plain/) ? 5 : personalityLower.match(/technical|complex|detailed/) ? 2 : 3;
    state.voice.data.meterCorporate = personalityLower.match(/conversational|casual|friendly/) ? 5 : personalityLower.match(/corporate|formal|official/) ? 2 : 3;

    // Emotional signature
    state.voice.data.emotionPrimary = `Trust — "These people know what they're doing."`;
    state.voice.data.emotionSecondary = `Urgency — "I need to act on this now."`;
    state.voice.data.emotionUnderlying = `Relief — "Finally, someone who gets it and can actually fix it."`;

    // ════════════════════════════════════════════
    // VOICE — Tone & Messaging (Step 2)
    // ════════════════════════════════════════════
    state.voice.data.toneLanding = `Bold, high-conviction — lead with the outcome, back it with proof. ${archShort} energy.`;
    state.voice.data.toneFeatures = `Clear, benefit-driven — every feature framed as a result the reader gets.`;
    state.voice.data.toneBlog = `Insightful, generous — share real frameworks and processes. Teach, don't tease.`;
    state.voice.data.toneEmail = `Warm, professional, personal — like a smart colleague who's looking out for you.`;
    state.voice.data.toneSocial = `Punchy, relatable — short-form authority. Lead with insight or a stat.`;
    state.voice.data.toneSupport = `Patient, clear, encouraging — "You're all set. Here's what happens next."`;
    state.voice.data.brandPromise = b.brandPromise;
    state.voice.data.valueProp1 = `${b.whatYouDo.split(/[.!?]/)[0].trim()}`;
    state.voice.data.differentiators = b.competitors ? [b.competitors.split(/[.!?]/)[0].trim()] : [];

    // ════════════════════════════════════════════
    // VOICE — Audience & Channels (Step 3)
    // ════════════════════════════════════════════
    state.voice.data.segment1Name = 'Primary Audience';
    state.voice.data.segment1Who = b.targetAudience;
    state.voice.data.segment1Pain = b.whyStarted.split(/[.!?]/)[0].trim();
    state.voice.data.segment1Message = `"${b.primaryTagline}"`;
    state.voice.data.channelWebsite = `Hero headline formula: Outcome + Timeframe + Qualifier.\nMax 30 words per paragraph. CTA above fold and after each section.\nTone: ${archShort} energy — confident, clear, compelling.`;
    state.voice.data.channelEmail = `Subject lines: lowercase, curiosity-driven, under 6 words.\nMax 150 words for cold outreach. One CTA per email.\nSign off with a personal touch.`;
    state.voice.data.channelSocial = `Short-form authority — under 200 chars for X/Twitter, 150-300 words for LinkedIn.\nContent pillars: Results 40%, Education 30%, Behind the scenes 15%, CTA 15%.`;
    state.voice.data.channelAds = `Lead with the problem or the result, never the feature.\nUnder 90 words. One benefit, one proof point, one CTA.`;

    // ════════════════════════════════════════════
    // VOICE — Language & CTAs (Step 4)
    // ════════════════════════════════════════════
    state.voice.data.headlineFormulas = [
      '[Outcome] + [Timeframe]: e.g., "Results in your first 30 days."',
      '[Pain point] + [Resolution]: e.g., "Tired of X? Not anymore."',
      '[Question that stings]: e.g., "How much are you leaving on the table?"',
      '[Simple promise]: e.g., "' + b.primaryTagline + '"',
    ];
    state.voice.data.primaryCTAs = ['Get Started', 'Book Your Audit', 'See How It Works'];
    state.voice.data.secondaryCTAs = ['Learn More', 'See Pricing', 'Watch Demo'];
    state.voice.data.ctaRules = [
      'Always start with a verb',
      'Never use "Submit" or "Click Here"',
      'One primary CTA per page/email',
      'CTA should promise an outcome, not describe an action',
    ];
    state.voice.data.powerWords = [
      `${b.name} — always capitalize, never abbreviate`,
      'Results — concrete, not vague',
      'System — implies reliability and structure',
      'Built — active, tangible',
    ];
    state.voice.data.bannedWords = [
      'Synergy — corporate buzzword, means nothing',
      'Utilize — just say "use"',
      'Leverage — overused, say "use" or "apply"',
      'Revolutionary — overblown, show don\'t tell',
    ];

    // ════════════════════════════════════════════
    // VOICE — Storytelling & Rules (Step 5)
    // ════════════════════════════════════════════
    state.voice.data.storyProblem = b.whyStarted;
    state.voice.data.storyTurning = `The gap wasn't talent or effort — it was the right approach. So ${b.name} was born.`;
    state.voice.data.storySolution = b.whatYouDo;
    state.voice.data.storyProof = `Results speak louder than promises. Every client engagement is measured by outcomes, not activity.`;
    state.voice.data.storyVision = b.dreamOutcome;
    state.voice.data.voiceDos = [
      'Lead with outcomes, not features',
      'Use specific numbers over vague claims',
      'Write like you talk — read it out loud',
      'Use active voice',
      'Keep sentences under 20 words when possible',
      'Address the reader as "you"',
      'End with a clear next step',
    ];
    state.voice.data.voiceDonts = [
      'Use jargon your customer wouldn\'t use',
      'Write paragraphs longer than 3 lines',
      'Use passive voice unless intentional',
      'Say "click here" or "submit" as a CTA',
      'Over-promise or guarantee without proof',
      'Hedge when you should be direct',
    ];
    state.voice.data.coreVoicePrinciple = `${b.name} speaks with the confidence of proof, the clarity of simplicity, and the urgency of opportunity. Every word earns its place. If it doesn't move the reader forward, cut it.`;

    // ════════════════════════════════════════════
    // ARCHETYPE — Discovery (Step 1)
    // ════════════════════════════════════════════
    const archetypeDesires = {
      'The Magician': 'Transform the broken into the extraordinary',
      'The Hero': 'Prove mastery and win through courageous action',
      'The Sage': 'Discover truth and share wisdom that empowers',
      'The Creator': 'Build something new that expresses a unique vision',
      'The Outlaw': 'Destroy what isn\'t working and rebuild it better',
      'The Ruler': 'Create order and lead through authority',
      'The Caregiver': 'Protect and serve those who need it most',
      'The Explorer': 'Push boundaries and discover what\'s possible',
      'The Everyman': 'Connect authentically and build belonging',
      'The Lover': 'Create beauty and meaningful connection',
      'The Jester': 'Bring lightness and joy to everything',
      'The Innocent': 'Restore simplicity and hope',
    };
    const archetypeFears = {
      'The Magician': 'Being seen as smoke and mirrors; causing unintended negative consequences',
      'The Hero': 'Weakness, vulnerability, or losing when it matters most',
      'The Sage': 'Being wrong, ignorant, or misleading others',
      'The Creator': 'Mediocrity, conformity, or having a stale vision',
      'The Outlaw': 'Becoming the establishment; selling out',
      'The Ruler': 'Chaos, being overthrown, or losing control',
      'The Caregiver': 'Selfishness; being unable to help when needed',
      'The Explorer': 'Being trapped, confined, or forced to conform',
      'The Everyman': 'Standing out too much; being seen as elitist',
      'The Lover': 'Being unwanted, ignored, or creating something ugly',
      'The Jester': 'Being boring; being seen as frivolous when it matters',
      'The Innocent': 'Corruption; complexity that overwhelms good intentions',
    };
    const archetypeStrategies = {
      'The Magician': 'Develop a vision, then build the system to make it real',
      'The Hero': 'Be the best. Train, prove, and inspire others to act',
      'The Sage': 'Seek truth, share knowledge, and guide with evidence',
      'The Creator': 'Envision something new, then craft it into existence',
      'The Outlaw': 'Challenge the status quo and offer a radical alternative',
      'The Ruler': 'Set the standard and organize others around it',
      'The Caregiver': 'Anticipate needs and serve before being asked',
      'The Explorer': 'Push past boundaries and chart new territory',
      'The Everyman': 'Be real, relatable, and inclusive in everything',
      'The Lover': 'Make every interaction feel personal and beautiful',
      'The Jester': 'Reframe serious things with humor and lightness',
      'The Innocent': 'Simplify, clarify, and create safe spaces',
    };

    state.archetype.data.coreDrive = b.primaryArchetype + ' — ' + (archetypeDesires[b.primaryArchetype] || '');
    state.archetype.data.customerEmotion = b.audienceFeeling;
    state.archetype.data.customerEmotionArchetype = b.primaryArchetype;
    state.archetype.data.worldLoses = b.dreamOutcome;
    state.archetype.data.worldLosesArchetype = `${b.primaryArchetype} / ${b.secondaryArchetype}`;
    state.archetype.data.proudestFeedback = b.audienceFeeling;
    state.archetype.data.proudestArchetype = `${b.primaryArchetype} — the emotion confirms the archetype`;
    state.archetype.data.brandAnger = b.whyStarted;
    state.archetype.data.angerArchetype = `${b.primaryArchetype} — this anger is the origin of your brand drive`;
    state.archetype.data.primaryArchetype = b.primaryArchetype;
    state.archetype.data.secondaryArchetype = b.secondaryArchetype;

    // ════════════════════════════════════════════
    // ARCHETYPE — Primary & Secondary (Step 2)
    // ════════════════════════════════════════════
    state.archetype.data.primaryCoreDesire = archetypeDesires[b.primaryArchetype] || '';
    state.archetype.data.primaryBrandPromise = `"${b.brandPromise.replace(/^.*?promises to /i, '').replace(/\. Every time\.$/, '')}"`;
    state.archetype.data.primaryGreatestFear = archetypeFears[b.primaryArchetype] || '';
    state.archetype.data.primaryStrategy = archetypeStrategies[b.primaryArchetype] || '';
    state.archetype.data.primaryGift = `Turning ${b.whyStarted.split(/[.!?]/)[0].toLowerCase().substring(0, 60)} into ${b.dreamOutcome.split(/[.!?]/)[0].toLowerCase().substring(0, 60)}`;
    state.archetype.data.primaryInBuild = `Our work transforms the problem (${b.whyStarted.split(/[.!?]/)[0].trim().substring(0, 80)}) into the outcome (${b.dreamOutcome.split(/[.!?]/)[0].trim().substring(0, 80)}).`;
    state.archetype.data.primaryInSell = `We show the gap between where they are and where they could be — then prove we close it.`;
    state.archetype.data.primaryInComms = `We speak with quiet confidence. We let the transformation speak for itself. ${archShort} energy in every word.`;
    state.archetype.data.primaryMaturity = 'Level 2 — Practitioner: Delivering consistent results, building a track record';
    state.archetype.data.maturityNextLevel = 'More public case studies, thought leadership content, signature frameworks, and bigger client wins on display.';
    state.archetype.data.secondaryWhyNot = `We lead with ${b.primaryArchetype} energy — that's the dominant force. But ${b.secondaryArchetype} shows up as a supporting layer, especially when we need to ${b.secondaryArchetype === 'The Hero' ? 'fight for our clients\' results' : b.secondaryArchetype === 'The Sage' ? 'teach and guide' : b.secondaryArchetype === 'The Caregiver' ? 'show we genuinely care' : 'add depth to our approach'}.`;
    state.archetype.data.blendRatioPrimary = 70;
    state.archetype.data.blendDescription = `Most of the time we're ${b.primaryArchetype} — the primary energy in everything we do. But ${b.secondaryArchetype} emerges in moments that require its specific strength.`;

    // ════════════════════════════════════════════
    // ARCHETYPE — Personality Spectrum (Step 4)
    // ════════════════════════════════════════════
    state.archetype.data.specFormalCasual = state.voice.data.meterFormal;
    state.archetype.data.specSeriousPlayful = state.voice.data.meterSerious;
    state.archetype.data.specReservedBold = state.voice.data.meterReserved;
    state.archetype.data.specHumbleProud = personalityLower.match(/humble|modest/) ? 2 : personalityLower.match(/proud|confident|bold/) ? 4 : 3;
    state.archetype.data.specUnderstatedDramatic = personalityLower.match(/subtle|understated|quiet/) ? 2 : personalityLower.match(/dramatic|bold|loud|intense/) ? 4 : 3;
    state.archetype.data.specTechnicalSimple = state.voice.data.meterTechnical;
    state.archetype.data.specAbstractConcrete = personalityLower.match(/visionary|abstract|creative/) ? 2 : 3;
    state.archetype.data.specDataStory = personalityLower.match(/data|analytical|logical/) ? 2 : 4;
    state.archetype.data.specCalmIntense = personalityLower.match(/calm|peaceful|gentle/) ? 2 : personalityLower.match(/intense|fierce|passionate/) ? 5 : 4;
    state.archetype.data.specPatientUrgent = personalityLower.match(/patient|steady/) ? 2 : 3;
    state.archetype.data.specWarmCool = personalityLower.match(/warm|friendly|caring/) ? 2 : personalityLower.match(/cool|sleek|sharp/) ? 4 : 3;

    // Character Profile
    state.archetype.data.charName = `"The ${archShort}" — ${b.name}'s brand character`;
    state.archetype.data.charAge = '30-42 — experienced enough to have proof, young enough to move fast';
    state.archetype.data.charEnergy = `${b.brandTraits[0] || 'Focused'} intensity. ${b.brandTraits.length > 1 ? b.brandTraits[1] : 'Calm'} on the surface, relentless underneath.`;
    state.archetype.data.charPresence = `Not the loudest person in the room. But when they speak, everyone listens. ${archShort} energy — ${b.brandTraits.slice(0, 2).join(', ').toLowerCase()}.`;
    state.archetype.data.charStrength = `Seeing the path from problem to solution — and executing it with ${b.brandTraits[0] ? b.brandTraits[0].toLowerCase() : 'precision'}.`;
    state.archetype.data.charFlaw = `Can come across as too direct. Impatient with inefficiency.`;
    state.archetype.data.charValues = `Results. ${b.coreValues.slice(0, 3).join('. ')}. People who do what they say.`;
    state.archetype.data.charCantStand = `Excuses. Overcomplicated solutions. Wasted potential.`;
    state.archetype.data.charTrust = `By delivering results before asking for more commitment. Proof first, promises second.`;

    // ════════════════════════════════════════════
    // ARCHETYPE — Expression & Rules (Step 5)
    // ════════════════════════════════════════════
    state.archetype.data.emotionAwareness = `Frustrated: "I know something's broken." → Brand names the pain they can't articulate (${archShort} energy).`;
    state.archetype.data.emotionConsideration = `Skeptical: "Prove it." → Stack proof: numbers, testimonials, case studies.`;
    state.archetype.data.emotionOnboarding = `Anxious: "Did I choose right?" → Fast first win. Clear next steps. Immediate value.`;
    state.archetype.data.emotionOngoing = `Confident: "I made the right call." → Become invisible. Let the results prove themselves.`;
    state.archetype.data.definingEmotion = `"Inevitability." When someone encounters ${b.name}, they should feel like the result is inevitable — not hopeful, certain. That's ${archShort} energy.`;
    state.archetype.data.archetypeDos = [
      'Let your archetype guide decisions when unsure',
      'Use the character profile as a gut-check: "Would they say this?"',
      'Stay in the productive tension between primary and secondary',
      'Express the archetype differently per channel but never abandon it',
      'Revisit and recalibrate annually as the brand matures',
      'Check for shadow behavior quarterly',
    ];
    state.archetype.data.archetypeDonts = [
      'Switch archetypes per campaign — the archetype is stable, the tone flexes',
      'Confuse archetype with aesthetic — archetype is behavior and belief, not just visuals',
      'Let the shadow side go unchecked',
      'Use more than two archetypes — it dilutes the identity',
      'Copy another brand\'s archetype expression — find your own flavor',
      'Treat this as a one-time exercise',
    ];
    state.archetype.data.coreArchetypePrinciple = `${b.name} is ${b.primaryArchetype} with ${b.secondaryArchetype}'s heart. We ${archetypeDesires[b.primaryArchetype] ? archetypeDesires[b.primaryArchetype].toLowerCase() : 'transform'} — not with shortcuts, but with ${b.brandTraits.slice(0, 2).join(', ').toLowerCase()}, proof, and commitment to results.`;

    // ════════════════════════════════════════════
    // SAVE & RE-RENDER
    // ════════════════════════════════════════════
    saveState();
    renderWizard(guidelinesSchema, 'guidelines');
    renderWizard(voiceSchema, 'voice');
    renderWizard(archetypeSchema, 'archetype');

    showToast('Brand identity applied to all fields! Review below.', 'success');

    // Show the manual guide
    setTimeout(() => {
      this.showManualGuide();
      state.activePreview = 'guidelines';
      updatePreview();
    }, 300);
  },

  // ─── Manual Completion Guide ───
  showManualGuide() {
    const b = this.generatedBrand;
    const guideEl = document.getElementById('manualGuide');
    if (!guideEl) return;

    const manualFields = [
      {
        section: 'Brand Guidelines',
        anchor: '#guidelines',
        step: 'Step 3 — Logo & Visual Elements',
        fields: [
          { name: 'Logo Variants', why: 'You need your actual logo files and their use cases (primary, icon-only, wordmark, etc.).' },
          { name: 'Photography Subjects', why: `List specific subject matter for your brand shoots — e.g., "${b.whatYouDo.split(/[.!?]/)[0].substring(0, 40)}..." related imagery.` },
        ]
      },
      {
        section: 'Brand Guidelines',
        anchor: '#guidelines',
        step: 'Step 2 — Colors & Typography',
        fields: [
          { name: 'Secondary Colors', why: 'If you have additional supporting palette colors beyond the 3 AI generated, add them here.' },
          { name: 'Monospace/Technical Font', why: 'Only needed if you display code or technical data — e.g., JetBrains Mono.' },
        ]
      },
      {
        section: 'Brand Voice',
        anchor: '#voice',
        step: 'Step 2 — Messaging',
        fields: [
          { name: 'Value Propositions 2 & 3', why: 'AI filled #1 from your description. Add 2 more specific benefit statements.' },
          { name: 'Proof Points', why: 'Add real numbers — revenue generated, clients served, response times, uptime stats, etc.' },
        ]
      },
      {
        section: 'Brand Voice',
        anchor: '#voice',
        step: 'Step 3 — Audience',
        fields: [
          { name: 'Audience Segment 2', why: 'AI created your primary segment. If you serve a second distinct audience, define them here.' },
        ]
      },
      {
        section: 'Brand Voice',
        anchor: '#voice',
        step: 'Step 4 — Language',
        fields: [
          { name: 'Product Naming Convention', why: `How you name your products/services — e.g., "${b.name} Engine", "The ${b.name} Method".` },
          { name: 'Service Naming Convention', why: 'Action-based names for your services — e.g., "The Audit", "The Build", "The Launch".' },
        ]
      },
      {
        section: 'Brand Archetype',
        anchor: '#archetype',
        step: 'Step 3 — Shadow & Tension',
        fields: [
          { name: 'Shadow Side Details', why: `Every archetype has a dark side. For ${b.primaryArchetype}, define the specific warning signs and corrections for YOUR brand.` },
          { name: 'Archetypes We Are NOT', why: 'List 2-3 archetypes you explicitly avoid and explain why — this sharpens your identity.' },
        ]
      },
      {
        section: 'Brand Archetype',
        anchor: '#archetype',
        step: 'Step 2 — Primary & Secondary',
        fields: [
          { name: 'Marketing & Sales Blend', why: 'Describe how your primary and secondary archetypes show up differently in marketing vs. sales conversations.' },
        ]
      },
    ];

    let html = `
      <div class="manual-guide-header">
        <div class="manual-guide-icon">
          <svg width="24" height="24" viewBox="0 0 24 24" fill="none"><path d="M9 5H7a2 2 0 00-2 2v12a2 2 0 002 2h10a2 2 0 002-2V7a2 2 0 00-2-2h-2M9 5a2 2 0 002 2h2a2 2 0 002-2M9 5a2 2 0 012-2h2a2 2 0 012 2m-6 9l2 2 4-4" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"/></svg>
        </div>
        <div>
          <h3>Manual Completion Guide</h3>
          <p>AI auto-filled most fields. These ${manualFields.reduce((n, s) => n + s.fields.length, 0)} items need your specific input — only you know these details.</p>
        </div>
      </div>
    `;

    manualFields.forEach(section => {
      html += `
        <div class="manual-guide-section">
          <div class="manual-guide-section-header">
            <a href="${section.anchor}" class="manual-guide-section-link">${section.section}</a>
            <span class="manual-guide-step">${section.step}</span>
          </div>
          ${section.fields.map(f => `
            <div class="manual-guide-field">
              <div class="manual-guide-field-name">${f.name}</div>
              <div class="manual-guide-field-why">${f.why}</div>
            </div>
          `).join('')}
        </div>
      `;
    });

    html += `
      <div class="manual-guide-footer">
        <p>Everything else is auto-filled and ready to export. You can review and tweak any field in the forms above, then export as PDF, Google Doc, or Markdown.</p>
        <a href="#export" class="btn btn-primary btn-sm" style="margin-top:12px;">
          <span class="btn-text">Go to Export</span>
          <svg class="btn-arrow" width="16" height="16" viewBox="0 0 20 20" fill="none"><path d="M4 10h12m0 0l-4-4m4 4l-4 4" stroke="currentColor" stroke-width="1.5" stroke-linecap="round" stroke-linejoin="round"/></svg>
        </a>
      </div>
    `;

    guideEl.innerHTML = html;
    guideEl.style.display = 'block';
    guideEl.scrollIntoView({ behavior: 'smooth', block: 'start' });
  },

  // ─── Reset ───
  reset() {
    this.startConversation();
  },

  // ─── Escape HTML ───
  esc(str) {
    return String(str).replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;').replace(/"/g, '&quot;');
  },
};

// Initialize when DOM is ready
document.addEventListener('DOMContentLoaded', () => {
  aiDiscovery.init();
});
