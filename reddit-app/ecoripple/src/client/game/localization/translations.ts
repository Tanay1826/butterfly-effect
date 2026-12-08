import type { ActionType, EnvironmentalCondition, TileType } from '../game/engine/types';

export type Language = 'en' | 'hi';

export interface HowToPlayContent {
  tabLabel: string;
  title: string;
  whatIsTitle: string;
  whatIsBody: string;
  objectiveTitle: string;
  objectiveBody: string;
  howToPlayTitle: string;
  howToPlaySteps: string[];
  availableActionsTitle: string;
  availableActions: Array<{ action: ActionType; name: string; desc: string }>;
  understandingTitle: string;
  understandingLines: string[];
  chainDiagram: {
    flower: string;
    bees: string;
    pollination: string;
    food: string;
  };
  importantRulesTitle: string;
  importantRules: string[];
  scoringTitle: string;
  scoringBody: string;
  scoringFormulas: string[];
  dailyRankingTitle: string;
  dailyRankingLines: string[];
  dailyResetTitle: string;
  dailyResetLines: string[];
  communityForestTitle: string;
  communityForestLines: string[];
  communityVotingTitle: string;
  communityVotingBody: string;
  rememberTitle: string;
  rememberQuote: string;
  replayTutorial: string;
}

export interface TranslationBundle {
  appName: string;
  tagline: string;
  howToPlayBtn: string;
  dailyRankLabel: string;
  notRankedYet: string;
  completeChallengePrompt: string;
  outOfPlayers: (n: number) => string;
  viewLeaderboard: string;
  movesRemaining: string;
  nextChallengeIn: string;
  foodProduction: string;
  waterSupply: string;
  biodiversity: string;
  overallScore: string;
  undo: string;
  reset: string;
  finishChallenge: string;
  practiceModeLabel: string;
  backToDaily: string;
  statistics: string;
  communityForest: string;
  settings: string;
  soundOn: string;
  soundOff: string;
  cancelAction: string;
  selectTileHint: (actionName: string) => string;
  selectActionHint: string;
  confirmSubmitTitle: string;
  confirmSubmitBody: string;
  confirmSubmitBtn: string;
  cancel: string;
  butterflyEffectActivated: string;
  newDayTitle: string;
  newDayBody: string;
  switchTodayBtn: string;
  continuePracticeBtn: string;
  tiles: Record<TileType, { name: string; role: string }>;
  actions: Record<ActionType, { name: string; shortDesc: string; ruleHint: string }>;
  weather: Record<EnvironmentalCondition, { name: string; desc: string }>;
  welcome: {
    title: string;
    description: string;
    startTutorial: string;
    skipTutorial: string;
    languageLabel: string;
  };
  tutorial: {
    badge: string;
    stepOf: (step: number, total: number) => string;
    step1Title: string;
    step1Body: string;
    step1Hint: string;
    nextStep: string;
    step2Title: string;
    step2Body: string;
    step2Diagram: [string, string, string, string];
    step3Title: string;
    step3Body: string;
    step4Title: string;
    step4Body: string;
    step5Title: string;
    step5Summary: string[];
    playTodaysChallenge: string;
    skip: string;
  };
  howToPlay: HowToPlayContent;
}

export const TRANSLATIONS: Record<Language, TranslationBundle> = {
  en: {
    appName: 'Butterfly Effect',
    tagline: 'One small decision. A completely different world.',
    howToPlayBtn: 'How to Play',
    dailyRankLabel: 'DAILY RANK',
    notRankedYet: 'Not Ranked Yet',
    completeChallengePrompt: "Complete today's challenge",
    outOfPlayers: (n) => `Out of ${n} ${n === 1 ? 'player' : 'players'}`,
    viewLeaderboard: 'View Leaderboard →',
    movesRemaining: 'Moves Remaining',
    nextChallengeIn: 'Next Challenge In',
    foodProduction: 'Food Production',
    waterSupply: 'Water Supply',
    biodiversity: 'Biodiversity',
    overallScore: 'Overall Score',
    undo: 'Undo',
    reset: 'Reset',
    finishChallenge: 'Finish Challenge',
    practiceModeLabel: 'Practice Mode (Unranked)',
    backToDaily: 'Return to Official Summary',
    statistics: 'Statistics',
    communityForest: 'Community Forest',
    settings: 'Settings',
    soundOn: 'Sound On',
    soundOff: 'Muted',
    cancelAction: 'Cancel',
    selectTileHint: (actionName) =>
      `Choose a highlighted legal tile for ${actionName}, or click Cancel.`,
    selectActionHint: 'Select an action card below, then tap a highlighted tile on the board.',
    confirmSubmitTitle: 'Submit Official Daily Result?',
    confirmSubmitBody:
      'Only one official submission is allowed per day. Once submitted, your moves cannot be undone for today’s ranking.',
    confirmSubmitBtn: 'Submit Official Result',
    cancel: 'Keep Playing',
    butterflyEffectActivated: 'Butterfly Effect Activated!',
    newDayTitle: 'A New Day Begins!',
    newDayBody:
      "Yesterday's challenge has ended at 00:00 IST. You can finish this board as an unranked practice game or switch to today's new challenge.",
    switchTodayBtn: "Load Today's Challenge",
    continuePracticeBtn: 'Continue as Practice',
    tiles: {
      G: { name: 'Grassland', role: 'Open fertile meadow. Suitable for trees, flowers, reservoirs, or farmland.' },
      T: { name: 'Tree', role: 'Provides +6 Biodiversity and shelter for wildlife. Cannot be replaced.' },
      H: { name: 'Cottage', role: 'Gains +5 Water Supply once when directly adjacent to a river or reservoir.' },
      B: { name: 'Bee Habitat', role: 'Activates next to flowers (+8 Biodiversity) and pollinates farmland within distance 2.' },
      F: { name: 'Flowers', role: 'Adds +6 Biodiversity and activates directly adjacent bee habitats.' },
      C: { name: 'Farmland', role: 'Base +10 Food, +8 if watered, +8 if pollinated by an active bee.' },
      W: { name: 'Flowing River', role: 'Adds +10 Water Supply and waters adjacent farmland and cottages.' },
      D: { name: 'Dry Land', role: 'Parched soil. Can be restored into a river or transformed by any action.' },
      R: { name: 'Water Reservoir', role: 'Adds +14 Water Supply and supplies adjacent farmland and cottages.' },
    },
    actions: {
      PLANT_TREE: {
        name: 'Plant Tree',
        shortDesc: '+6 Biodiversity',
        ruleHint: 'Allowed on Grassland or Dry Land',
      },
      ADD_FLOWERS: {
        name: 'Add Flowers',
        shortDesc: '+6 Bio & wakes Bees',
        ruleHint: 'Allowed on Grassland or Dry Land',
      },
      RESTORE_RIVER: {
        name: 'Restore River',
        shortDesc: '+10 Water & irrigates',
        ruleHint: 'Allowed only on Dry Land',
      },
      BUILD_RESERVOIR: {
        name: 'Build Reservoir',
        shortDesc: '+14 Water & irrigates',
        ruleHint: 'Allowed on Grassland or Dry Land',
      },
      RESTORE_FARMLAND: {
        name: 'Restore Farmland',
        shortDesc: '+10 Food (+bonuses)',
        ruleHint: 'Allowed on Grassland or Dry Land',
      },
    },
    weather: {
      CLEAR_SKIES: {
        name: 'Clear Skies',
        desc: 'Normal game rules.',
      },
      GENTLE_RAIN: {
        name: 'Gentle Rain',
        desc: 'Every watered farmland tile receives +2 extra Food Production.',
      },
      WILDFLOWER_BLOOM: {
        name: 'Wildflower Bloom',
        desc: 'Every active bee habitat receives +2 extra Biodiversity.',
      },
    },
    welcome: {
      title: 'Welcome to Butterfly Effect',
      description:
        'Small actions can create extraordinary changes. Restore a miniature world in just three moves.',
      startTutorial: 'Start Tutorial',
      skipTutorial: 'Skip Tutorial',
      languageLabel: 'Language / भाषा',
    },
    tutorial: {
      badge: 'Interactive Tutorial',
      stepOf: (step, total) => `Step ${step} of ${total}`,
      step1Title: 'Understand Your World',
      step1Body:
        'This is your miniature world. Every plant, animal and water source is connected.',
      step1Hint:
        'Watch the three meters above: Food Production (target 26), Water Supply (target 19), and Biodiversity (target 20).',
      nextStep: 'Continue →',
      step2Title: 'Plant Flowers to Wake the Bees',
      step2Body:
        'Select Add Flowers and place it at Row 2, Column 3 — right beside the Bee Habitat!',
      step2Diagram: ['Flowers', 'Active Bees', 'Pollination', 'More Food'],
      step3Title: 'Build a Reservoir',
      step3Body:
        'Select Build Reservoir and place it at Row 3, Column 4 to water the farmland and supply the nearby cottage.',
      step4Title: 'Plant a Tree',
      step4Body:
        'Select Plant Tree and place it at Row 4, Column 2 to complete your biodiversity target.',
      step5Title: 'Wonderful! You have restored your first ecosystem.',
      step5Summary: [
        'Maximum three moves per challenge.',
        'Reach all three environmental targets to win.',
        'Compete on the live daily leaderboard.',
        'Help grow the shared Community Forest.',
        'Automatic midnight reset every day at 00:00 IST.',
      ],
      playTodaysChallenge: "Play Today's Challenge",
      skip: 'Skip Tutorial',
    },
    howToPlay: {
      tabLabel: 'English',
      title: 'How to Play Butterfly Effect',
      whatIsTitle: 'What is Butterfly Effect?',
      whatIsBody:
        'Butterfly Effect is a daily environmental puzzle game in which small actions create meaningful changes in a miniature ecosystem.',
      objectiveTitle: 'Your Objective',
      objectiveBody:
        'Achieve the required Food Production, Water Supply and Biodiversity targets using a maximum of three moves.',
      howToPlayTitle: 'How to Play',
      howToPlaySteps: [
        "Read today's mission and environmental targets.",
        'Observe the environmental elements on the board.',
        'Select an action from the action toolbar.',
        'Choose a highlighted legal tile.',
        'Observe the environmental chain reaction.',
        'Use your remaining moves carefully.',
        'Achieve all three environmental targets.',
        'Submit your result and view your daily rank.',
      ],
      availableActionsTitle: 'Available Actions',
      availableActions: [
        {
          action: 'PLANT_TREE',
          name: 'Plant Tree',
          desc: 'Plant a tree to improve biodiversity.',
        },
        {
          action: 'ADD_FLOWERS',
          name: 'Add Flowers',
          desc: 'Activate nearby bees, improve pollination and increase biodiversity.',
        },
        {
          action: 'RESTORE_RIVER',
          name: 'Restore River',
          desc: 'Convert dry land into a water source.',
        },
        {
          action: 'BUILD_RESERVOIR',
          name: 'Build Reservoir',
          desc: 'Improve water availability and supply nearby farmland and houses.',
        },
        {
          action: 'RESTORE_FARMLAND',
          name: 'Restore Farmland',
          desc: 'Create farmland that benefits from nearby water and active bees.',
        },
      ],
      understandingTitle: 'Understanding the Butterfly Effect',
      understandingLines: [
        'Flowers activate nearby bees.',
        'Active bees pollinate nearby crops.',
        'Water helps crops grow and supplies nearby houses.',
        'Trees and flowers improve biodiversity.',
        'One small action can benefit several parts of the ecosystem.',
      ],
      chainDiagram: {
        flower: 'Flowers',
        bees: 'Active Bees',
        pollination: 'Pollination',
        food: 'More Food',
      },
      importantRulesTitle: 'Important Rules',
      importantRules: [
        'You have a maximum of three moves.',
        'Existing trees, houses, flowers, bee habitats, farmland and water sources cannot be replaced.',
        'Rivers can only be restored on dry land.',
        'Other actions are allowed on grassland or dry land.',
        'Adjacent means directly above, below, left or right.',
        'Active bees can pollinate crops within two grid spaces using horizontal and vertical distance.',
        'Undo and Reset are available before submission.',
        'Achieve all three targets to win.',
        'Only one official result is allowed per day.',
        'Practice games do not affect official rankings.',
      ],
      scoringTitle: 'Scoring',
      scoringBody:
        'Your overall score is the rounded average of Food Production, Water Supply and Biodiversity.',
      scoringFormulas: [
        'Food Production: Farmland +10, +8 if adjacent to water/reservoir, +8 if within 2 spaces of an active bee (max 100).',
        'Water Supply: River +10, Reservoir +14, +5 per cottage adjacent to water/reservoir (max 100).',
        'Biodiversity: Tree +6, Flowers +6, Active Bee Habitat +8 (max 100).',
      ],
      dailyRankingTitle: 'Daily Ranking',
      dailyRankingLines: [
        'Players completing all three targets rank above players who do not.',
        'Higher overall scores receive better ranks.',
        'If scores are equal, fewer moves receive a better position.',
        'If these values are also equal, earlier official submission receives priority.',
        'Your rank appears in the top-right corner. Click the rank card to view the complete leaderboard.',
      ],
      dailyResetTitle: 'Daily Reset',
      dailyResetLines: [
        'Every day at 00:00 IST, a new challenge and leaderboard begin.',
        'Previous results and rankings remain saved.',
      ],
      communityForestTitle: 'Community Forest',
      communityForestLines: [
        'Every official contribution helps restore a shared miniature forest.',
        'As more players contribute, trees grow, flowers bloom, rivers appear and butterflies return.',
      ],
      communityVotingTitle: 'Community Voting',
      communityVotingBody:
        "Vote for tomorrow's environmental condition after submitting your result.",
      rememberTitle: 'Remember',
      rememberQuote: 'One small decision can change an entire world.',
      replayTutorial: 'Replay Tutorial',
    },
  },
  hi: {
    appName: 'बटरफ्लाई इफेक्ट',
    tagline: 'एक छोटा निर्णय। एक बिल्कुल नई दुनिया।',
    howToPlayBtn: 'कैसे खेलें',
    dailyRankLabel: 'दैनिक रैंक',
    notRankedYet: 'अभी रैंक नहीं',
    completeChallengePrompt: 'आज की चुनौती पूरी करें',
    outOfPlayers: (n) => `${n} खिलाड़ियों में से`,
    viewLeaderboard: 'लीडरबोर्ड देखें →',
    movesRemaining: 'बची हुई चालें',
    nextChallengeIn: 'अगली चुनौती में समय',
    foodProduction: 'खाद्य उत्पादन',
    waterSupply: 'जल उपलब्धता',
    biodiversity: 'जैव विविधता',
    overallScore: 'कुल स्कोर',
    undo: 'चाल वापस लें',
    reset: 'रीसेट करें',
    finishChallenge: 'चुनौती समाप्त करें',
    practiceModeLabel: 'अभ्यास मोड (गैर-आधिकारिक)',
    backToDaily: 'आधिकारिक परिणाम पर लौटें',
    statistics: 'आँकड़े',
    communityForest: 'सामुदायिक वन',
    settings: 'सेटिंग्स',
    soundOn: 'ध्वनि चालू',
    soundOff: 'ध्वनि बंद',
    cancelAction: 'रद्द करें',
    selectTileHint: (actionName) =>
      `${actionName} के लिए हाइलाइट किया गया स्थान चुनें, या रद्द करें दबाएँ।`,
    selectActionHint: 'नीचे से कोई एक क्रिया चुनें और बोर्ड पर हाइलाइट किए गए स्थान पर टैप करें।',
    confirmSubmitTitle: 'आधिकारिक परिणाम जमा करें?',
    confirmSubmitBody:
      'प्रत्येक दिन केवल एक आधिकारिक परिणाम जमा किया जा सकता है। जमा करने के बाद आज की रैंक के लिए चालें बदली नहीं जा सकेंगी।',
    confirmSubmitBtn: 'परिणाम जमा करें',
    cancel: 'खेलना जारी रखें',
    butterflyEffectActivated: 'बटरफ्लाई इफेक्ट सक्रिय!',
    newDayTitle: 'एक नए दिन की शुरुआत!',
    newDayBody:
      'कल की चुनौती 00:00 IST पर समाप्त हो गई। आप इसे अभ्यास के रूप में जारी रख सकते हैं या आज की नई चुनौती शुरू कर सकते हैं।',
    switchTodayBtn: 'आज की चुनौती लोड करें',
    continuePracticeBtn: 'अभ्यास जारी रखें',
    tiles: {
      G: { name: 'घास का मैदान', role: 'उपजाऊ खुला मैदान। पेड़, फूल, जलाशय या खेती के लिए उपयुक्त।' },
      T: { name: 'पेड़', role: '+6 जैव विविधता प्रदान करता है। इसे बदला नहीं जा सकता।' },
      H: { name: 'घर', role: 'नदी या जलाशय के पास होने पर एक बार +5 जल उपलब्धता जोड़ता है।' },
      B: { name: 'मधुमक्खी आवास', role: 'फूल के पास सक्रिय होकर +8 जैव विविधता और 2 खानों तक परागण देता है।' },
      F: { name: 'फूल', role: '+6 जैव विविधता देता है और आसपास की मधुमक्खियों को सक्रिय करता है।' },
      C: { name: 'खेती की जमीन', role: 'आधार +10 खाद्य, पानी से +8 और सक्रिय मधुमक्खी से +8।' },
      W: { name: 'बहती नदी', role: '+10 जल उपलब्धता और आसपास के खेतों व घरों को पानी देता है।' },
      D: { name: 'सूखी जमीन', role: 'प्यासी मिट्टी। यहाँ नदी या अन्य कोई भी क्रिया की जा सकती है।' },
      R: { name: 'जलाशय', role: '+14 जल उपलब्धता और आसपास के खेतों व घरों को पानी देता है।' },
    },
    actions: {
      PLANT_TREE: {
        name: 'पेड़ लगाएँ',
        shortDesc: '+6 जैव विविधता',
        ruleHint: 'घास या सूखी जमीन पर अनुमत',
      },
      ADD_FLOWERS: {
        name: 'फूल लगाएँ',
        shortDesc: '+6 जैव व मधुमक्खी सक्रिय',
        ruleHint: 'घास या सूखी जमीन पर अनुमत',
      },
      RESTORE_RIVER: {
        name: 'नदी पुनर्स्थापित करें',
        shortDesc: '+10 जल व सिंचाई',
        ruleHint: 'केवल सूखी जमीन पर अनुमत',
      },
      BUILD_RESERVOIR: {
        name: 'जलाशय बनाएँ',
        shortDesc: '+14 जल व सिंचाई',
        ruleHint: 'घास या सूखी जमीन पर अनुमत',
      },
      RESTORE_FARMLAND: {
        name: 'खेती की जमीन बनाएँ',
        shortDesc: '+10 खाद्य (+बोनस)',
        ruleHint: 'घास या सूखी जमीन पर अनुमत',
      },
    },
    weather: {
      CLEAR_SKIES: {
        name: 'साफ आसमान',
        desc: 'सामान्य खेल नियम।',
      },
      GENTLE_RAIN: {
        name: 'हल्की बारिश',
        desc: 'पानी से जुड़े प्रत्येक खेत को +2 अतिरिक्त खाद्य उत्पादन मिलता है।',
      },
      WILDFLOWER_BLOOM: {
        name: 'जंगली फूलों की बहार',
        desc: 'प्रत्येक सक्रिय मधुमक्खी आवास को +2 अतिरिक्त जैव विविधता मिलती है।',
      },
    },
    welcome: {
      title: 'बटरफ्लाई इफेक्ट में आपका स्वागत है',
      description:
        'छोटे निर्णय असाधारण बदलाव ला सकते हैं। केवल तीन चालों में एक छोटे पारिस्थितिकी तंत्र को पुनर्स्थापित करें।',
      startTutorial: 'ट्यूटोरियल शुरू करें',
      skipTutorial: 'ट्यूटोरियल छोड़ें',
      languageLabel: 'Language / भाषा',
    },
    tutorial: {
      badge: 'इंटरैक्टिव ट्यूटोरियल',
      stepOf: (step, total) => `चरण ${step} / ${total}`,
      step1Title: 'अपनी दुनिया को समझें',
      step1Body:
        'यह आपकी छोटी सी दुनिया है। हर पौधा, जीव और जल स्रोत एक-दूसरे से जुड़ा है।',
      step1Hint:
        'ऊपर दिए तीनों लक्ष्यों को देखें: खाद्य उत्पादन (26), जल उपलब्धता (19), और जैव विविधता (20)।',
      nextStep: 'आगे बढ़ें →',
      step2Title: 'फूल लगाएँ और मधुमक्खियों को जगाएँ',
      step2Body:
        'फूल लगाएँ चुनें और पंक्ति 2, स्तंभ 3 पर रखें — मधुमक्खी आवास के ठीक बगल में!',
      step2Diagram: ['फूल', 'सक्रिय मधुमक्खियाँ', 'परागण', 'अधिक खाद्य'],
      step3Title: 'जलाशय बनाएँ',
      step3Body:
        'जलाशय बनाएँ चुनें और पंक्ति 3, स्तंभ 4 पर रखें ताकि खेत को पानी मिले और घर को जल प्राप्त हो।',
      step4Title: 'पेड़ लगाएँ',
      step4Body:
        'पेड़ लगाएँ चुनें और पंक्ति 4, स्तंभ 2 पर रखें ताकि जैव विविधता का लक्ष्य पूरा हो।',
      step5Title: 'शानदार! आपने अपना पहला पारिस्थितिकी तंत्र पुनर्स्थापित कर लिया है।',
      step5Summary: [
        'प्रत्येक चुनौती में अधिकतम तीन चालें मिलती हैं।',
        'जीतने के लिए तीनों पर्यावरणीय लक्ष्य पूरे करें।',
        'लाइव दैनिक लीडरबोर्ड पर प्रतिस्पर्धा करें।',
        'साझा सामुदायिक वन को बढ़ाने में मदद करें।',
        'हर दिन 00:00 IST पर स्वचालित रीसेट।',
      ],
      playTodaysChallenge: 'आज की चुनौती खेलें',
      skip: 'ट्यूटोरियल छोड़ें',
    },
    howToPlay: {
      tabLabel: 'हिंदी (Hindi)',
      title: 'बटरफ्लाई इफेक्ट कैसे खेलें',
      whatIsTitle: 'बटरफ्लाई इफेक्ट क्या है?',
      whatIsBody:
        'बटरफ्लाई इफेक्ट एक दैनिक पर्यावरण आधारित पहेली गेम है, जिसमें आपके छोटे-छोटे निर्णय एक छोटे पारिस्थितिकी तंत्र में महत्वपूर्ण बदलाव लाते हैं।',
      objectiveTitle: 'आपका उद्देश्य',
      objectiveBody:
        'अधिकतम तीन चालों का उपयोग करके खाद्य उत्पादन, जल उपलब्धता और जैव विविधता के निर्धारित लक्ष्यों को पूरा करें।',
      howToPlayTitle: 'गेम कैसे खेलें?',
      howToPlaySteps: [
        'आज के मिशन और पर्यावरणीय लक्ष्यों को ध्यान से पढ़ें।',
        'गेम बोर्ड पर मौजूद पर्यावरणीय तत्वों को देखें।',
        'नीचे दिए गए विकल्पों में से कोई एक क्रिया चुनें।',
        'बोर्ड पर हाइलाइट किए गए स्थान को चुनें।',
        'देखें कि आपके निर्णय से पर्यावरण में क्या बदलाव आता है।',
        'बाकी चालों का समझदारी से उपयोग करें।',
        'तीनों पर्यावरणीय लक्ष्यों को पूरा करें।',
        'अपना परिणाम जमा करके दैनिक रैंक देखें।',
      ],
      availableActionsTitle: 'उपलब्ध क्रियाएँ',
      availableActions: [
        {
          action: 'PLANT_TREE',
          name: 'पेड़ लगाएँ',
          desc: 'पेड़ लगाकर जैव विविधता बढ़ाएँ।',
        },
        {
          action: 'ADD_FLOWERS',
          name: 'फूल लगाएँ',
          desc: 'आसपास की मधुमक्खियों को सक्रिय करें, परागण बढ़ाएँ और जैव विविधता में सुधार करें।',
        },
        {
          action: 'RESTORE_RIVER',
          name: 'नदी पुनर्स्थापित करें',
          desc: 'सूखी जमीन को जल स्रोत में बदलें।',
        },
        {
          action: 'BUILD_RESERVOIR',
          name: 'जलाशय बनाएँ',
          desc: 'आसपास के खेतों और घरों के लिए जल उपलब्धता बढ़ाएँ।',
        },
        {
          action: 'RESTORE_FARMLAND',
          name: 'खेती की जमीन बनाएँ',
          desc: 'ऐसी खेती की जमीन बनाएँ जिसे आसपास के पानी और सक्रिय मधुमक्खियों से लाभ मिले।',
        },
      ],
      understandingTitle: 'बटरफ्लाई इफेक्ट को समझें',
      understandingLines: [
        'फूल आसपास की मधुमक्खियों को सक्रिय करते हैं।',
        'सक्रिय मधुमक्खियाँ आसपास की फसलों का परागण करती हैं।',
        'पानी फसलों को बढ़ने में मदद करता है और आसपास के घरों को जल उपलब्ध कराता है।',
        'पेड़ और फूल जैव विविधता बढ़ाते हैं।',
        'आपके एक छोटे निर्णय से पर्यावरण के कई हिस्सों को लाभ मिल सकता है।',
      ],
      chainDiagram: {
        flower: 'फूल',
        bees: 'सक्रिय मधुमक्खियाँ',
        pollination: 'परागण',
        food: 'अधिक खाद्य',
      },
      importantRulesTitle: 'महत्वपूर्ण नियम',
      importantRules: [
        'प्रत्येक चुनौती में अधिकतम तीन चालें मिलती हैं।',
        'पहले से मौजूद पेड़ों, घरों, फूलों, मधुमक्खियों के आवास, खेतों और जल स्रोतों को बदल नहीं सकते।',
        'नदी केवल सूखी जमीन पर बनाई जा सकती है।',
        'अन्य क्रियाएँ घास वाली या सूखी जमीन पर की जा सकती हैं।',
        'आसपास का मतलब सीधे ऊपर, नीचे, बाएँ या दाएँ स्थित स्थान है।',
        'सक्रिय मधुमक्खियाँ क्षैतिज और लंबवत दूरी के आधार पर दो खानों तक फसलों का परागण कर सकती हैं।',
        'परिणाम जमा करने से पहले चाल वापस ले सकते हैं या गेम रीसेट कर सकते हैं।',
        'जीतने के लिए तीनों लक्ष्यों को पूरा करें।',
        'प्रत्येक दिन केवल एक आधिकारिक परिणाम जमा कर सकते हैं।',
        'अभ्यास के परिणाम आधिकारिक रैंक को प्रभावित नहीं करेंगे।',
      ],
      scoringTitle: 'स्कोर कैसे मिलता है?',
      scoringBody:
        'आपका कुल स्कोर खाद्य उत्पादन, जल उपलब्धता और जैव विविधता के मूल्यों का औसत है, जिसे निकटतम पूर्णांक में बदला जाता है।',
      scoringFormulas: [
        'खाद्य उत्पादन: प्रत्येक खेत +10, पानी के पास +8, सक्रिय मधुमक्खी के 2 खानों में +8 (अधिकतम 100)।',
        'जल उपलब्धता: नदी +10, जलाशय +14, पानी के पास प्रत्येक घर +5 (अधिकतम 100)।',
        'जैव विविधता: पेड़ +6, फूल +6, सक्रिय मधुमक्खी आवास +8 (अधिकतम 100)।',
      ],
      dailyRankingTitle: 'दैनिक रैंकिंग',
      dailyRankingLines: [
        'तीनों लक्ष्यों को पूरा करने वाले खिलाड़ियों को प्राथमिकता मिलेगी।',
        'अधिक स्कोर वाले खिलाड़ी को बेहतर रैंक मिलेगी।',
        'यदि स्कोर समान है, तो कम चालों का उपयोग करने वाले खिलाड़ी को बेहतर रैंक मिलेगी।',
        'यदि ये मान भी समान हैं, तो पहले आधिकारिक परिणाम जमा करने वाले खिलाड़ी को प्राथमिकता मिलेगी।',
        'आपकी वर्तमान रैंक स्क्रीन के ऊपर दाएँ कोने में दिखाई देगी। रैंक वाले बॉक्स पर क्लिक करके सभी खिलाड़ियों की रैंक देख सकते हैं।',
      ],
      dailyResetTitle: 'नई दैनिक चुनौती',
      dailyResetLines: [
        'हर दिन भारतीय मानक समय के अनुसार रात 12 बजे अर्थात 00:00 IST पर नई चुनौती और नई रैंकिंग शुरू होगी।',
        'आपके पिछले परिणाम और रैंक सुरक्षित रहेंगे।',
      ],
      communityForestTitle: 'सामुदायिक वन',
      communityForestLines: [
        'प्रत्येक आधिकारिक योगदान एक साझा छोटे वन को पुनर्स्थापित करने में मदद करता है।',
        'जैसे-जैसे खिलाड़ी योगदान देते हैं, पेड़ बढ़ते हैं, फूल खिलते हैं, नदियाँ दिखाई देती हैं और तितलियाँ लौट आती हैं।',
      ],
      communityVotingTitle: 'सामुदायिक मतदान',
      communityVotingBody:
        'अपना परिणाम जमा करने के बाद अगले दिन की पर्यावरणीय परिस्थिति के लिए वोट करें।',
      rememberTitle: 'याद रखें',
      rememberQuote: 'आपका एक छोटा निर्णय पूरी दुनिया बदल सकता है।',
      replayTutorial: 'ट्यूटोरियल फिर से देखें',
    },
  },
};
