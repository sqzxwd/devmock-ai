import type { AppLocale, HireVerdict, PersonaId, RoleId } from '../types/interview';

export interface RoleLocaleData {
  label: string;
  shortLabel: string;
  levelTag: string;
  focusSummary: string;
}

export interface PersonaLocaleData {
  name: string;
  badge: string;
  title: string;
  tagline: string;
  openingGreeting: (roleLabel: string) => string;
}

export interface QuestionRuData {
  topic: string;
  personaPrompts: Record<PersonaId, string>;
  concepts: Array<{
    label: string;
    redFlagHint: string;
    ruKeywords: string[];
  }>;
  seniorAnswer: string;
  seniorTakeaways: string[];
  sampleStrongAnswer: string;
}

export const VERDICT_LABELS: Record<AppLocale, Record<HireVerdict, string>> = {
  en: {
    'Strong Hire': 'Strong Hire',
    Hire: 'Hire',
    'Lean Hire': 'Lean Hire',
    'Needs Work': 'Needs Work',
  },
  ru: {
    'Strong Hire': 'Уверенный наём',
    Hire: 'Нанять',
    'Lean Hire': 'Скорее нанять',
    'Needs Work': 'Нужна доработка',
  },
};

export const UI_COPY = {
  en: {
    header: {
      starGithub: 'Star on GitHub ★',
      githubPrefix: 'GitHub ★',
      upgradePro: 'Upgrade to Pro ✨',
      roleLabel: 'Role:',
      roleAria: 'Target engineering role',
      interviewerLabel: 'Interviewer:',
      interviewerAria: 'Interviewer personality',
      langAria: 'Interface language',
    },
    card: {
      ready: 'Ready for Answer',
      complete: 'Interview Complete',
      listening: 'Listening...',
      thinking: 'Thinking...',
      completedOf: (total: number) => `${total}/${total} Completed`,
      questionOf: (cur: number, total: number) => `Question ${cur} of ${total}`,
      smartSim: 'Smart Sim',
      geminiLive: 'Live Gemini AI',
      missingKey: 'API key missing on server',
      restart: 'Restart Session',
    },
    chat: {
      youCandidate: 'You (Candidate)',
      analyzing: 'Analyzing response...',
      evaluatingDetail: 'Evaluating technical depth, trade-offs, and red flags...',
      finalVerdict: 'Final Interview Verdict',
      startNew: 'Start New Interview',
      completeSummary:
        'All 5 rounds completed. Review your aggregate 4-axis breakdown, top Red Flags, and Senior reference answers on the right scorecard, or launch a fresh session on another role or interviewer persona.',
    },
    composer: {
      label: 'Your interview answer',
      hearing: 'Hearing:',
      placeholderComplete:
        'Interview complete! Click "Start New Interview" to practice another round.',
      placeholderActive:
        'Explain your architecture, trade-offs, and edge cases... (Ctrl/Cmd + Enter to send)',
      voiceStart: 'Voice Answer',
      voiceStop: 'Stop Listening',
      sampleAnswer: 'Sample Answer',
      sendAnswer: 'Send Answer',
      noSpeechApi:
        'Voice input requires Chrome, Edge, or Safari Web Speech API. Type your answer below or click Sample Answer.',
      micDenied:
        'Microphone permission was denied. Allow mic access or type your response.',
      micError: (err: string) =>
        `Voice capture stopped (${err}). You can continue typing.`,
      micActive:
        'Voice input is active. Audio is processed by your browser vendor speech service.',
      micStartFailed: 'Could not start voice recognition in this browser context.',
    },
    scorecard: {
      title: 'Live Candidate Scorecard',
      awaiting: 'Awaiting Q1',
      answered: (done: number, total: number) => `${done} / ${total} answered`,
      axes: {
        technicalDepth: 'Technical Depth',
        communication: 'Communication',
        problemSolving: 'Problem Solving',
        confidence: 'Confidence',
      },
      redFlagsTitle: '🚩 Red Flags & Missed Points',
      flaggedCount: (n: number) => `${n} flagged`,
      zeroRedFlags: 'Zero major red flags detected on your last answer!',
      strongSignals: 'Strong Signals Detected',
      emptyHint:
        'Submit your first response on the left to unlock real-time Red Flag detection, missed architectural concepts, and communication calibration.',
      revealSenior: '✨ Reveal Senior Answer',
      currentTab: (n: number) => `Current (Q${n})`,
      lastTurnTab: (n: number) => `Just Answered (Q${n})`,
      benchmark: 'Reference Benchmark',
      seniorBar: 'Staff / Senior Bar',
      takeawaysTitle: 'Key Takeaways:',
    },
    pro: {
      title: 'Upgrade to DevMock AI Pro ✨',
      subtitle: 'Server-verified pricing, seat licensing, and 14-day trial activation.',
      monthlySummary: 'Flexible month-to-month access',
      annualSummary: 'Only $8/mo per seat · Best for active job loops',
      perMonthSeat: '/mo per seat',
      perYearSeat: '/yr per seat',
      saveBadge: 'Save 33%',
      seatsTitle: (min: number, max: number) => `Team Seats (${min}–${max})`,
      promoLabel: 'Promo Code (e.g. EARLY20)',
      promoPlaceholder: 'EARLY20 or TEAM30',
      applyPromo: 'Apply',
      includedTitle: 'Included in Pro',
      features: [
        'Unlimited AI Mock Interviews',
        'Real-time Voice Mode',
        'Custom Job Description Upload',
        'Detailed PDF Report',
      ],
      subtotal: (qty: number, unit: number) =>
        `Subtotal (${qty} ${qty === 1 ? 'seat' : 'seats'} × $${unit})`,
      promoDiscount: (code: string) => `Promo discount (${code})`,
      serverTotal: 'Server-verified total (after 14-day free trial)',
      workEmail: 'Work email',
      emailPlaceholder: 'Enter your email for early Pro access',
      submitBtn: 'Start 14-Day Free Trial',
      privacyNote:
        'Pricing, promo limits, and order validation run strictly on our server with zero API keys in your browser.',
      invalidEmail: 'Please enter a valid work email address.',
      confirmedTitle: (email: string) =>
        `You're in! Confirmed 14-day Pro trial for ${email}`,
      ownerVerified: 'Owner session verified on server',
    },
  },
  ru: {
    header: {
      starGithub: 'Звезда на GitHub ★',
      githubPrefix: 'GitHub ★',
      upgradePro: 'Перейти на Pro ✨',
      roleLabel: 'Роль:',
      roleAria: 'Целевая инженерная роль',
      interviewerLabel: 'Интервьюер:',
      interviewerAria: 'Характер интервьюера',
      langAria: 'Язык интерфейса',
    },
    card: {
      ready: 'Готов к ответу',
      complete: 'Интервью завершено',
      listening: 'Слушаю вас...',
      thinking: 'Анализирую...',
      completedOf: (total: number) => `${total}/${total} пройдено`,
      questionOf: (cur: number, total: number) => `Вопрос ${cur} из ${total}`,
      smartSim: 'Smart Sim',
      geminiLive: 'Live Gemini AI',
      missingKey: 'Ключ API не задан на сервере',
      restart: 'Начать заново',
    },
    chat: {
      youCandidate: 'Вы (Кандидат)',
      analyzing: 'Разбираю ваш ответ...',
      evaluatingDetail: 'Оцениваю техническую глубину, компромиссы и красные флаги...',
      finalVerdict: 'Итоговый вердикт интервью',
      startNew: 'Новое интервью',
      completeSummary:
        'Все 5 раундов пройдены. Изучите итоговый профиль по 4 осям, главные красные флаги и эталонные ответы Senior справа — или запустите новую сессию с другой ролью или интервьюером.',
    },
    composer: {
      label: 'Ваш ответ на собеседовании',
      hearing: 'Распознаётся:',
      placeholderComplete:
        'Интервью завершено! Нажмите «Новое интервью», чтобы пройти ещё один раунд.',
      placeholderActive:
        'Опишите архитектуру, компромиссы и крайние случаи... (Ctrl/Cmd + Enter для отправки)',
      voiceStart: 'Голосовой ответ',
      voiceStop: 'Остановить запись',
      sampleAnswer: 'Пример ответа',
      sendAnswer: 'Отправить ответ',
      noSpeechApi:
        'Голосовой ввод работает в Chrome, Edge или Safari через Web Speech API. Напишите ответ ниже или нажмите «Пример ответа».',
      micDenied:
        'Доступ к микрофону запрещён. Разрешите микрофон в браузере или введите ответ текстом.',
      micError: (err: string) =>
        `Запись голоса остановлена (${err}). Вы можете продолжить текстом.`,
      micActive:
        'Микрофон включён (русский язык). Речь распознаётся сервисом вашего браузера.',
      micStartFailed: 'Не удалось запустить распознавание речи в этом браузере.',
    },
    scorecard: {
      title: 'Оценка кандидата',
      awaiting: 'Ожидание Q1',
      answered: (done: number, total: number) => `${done} / ${total} ответов`,
      axes: {
        technicalDepth: 'Глубина знаний',
        communication: 'Коммуникация',
        problemSolving: 'Решение задач',
        confidence: 'Уверенность',
      },
      redFlagsTitle: '🚩 Красные флаги и пробелы',
      flaggedCount: (n: number) => `замечаний: ${n}`,
      zeroRedFlags: 'Серьёзных красных флагов в последнем ответе не найдено!',
      strongSignals: 'Сильные стороны ответа',
      emptyHint:
        'Отправьте первый ответ слева, чтобы увидеть разбор красных флагов, упущенных концепций и оценку уверенности.',
      revealSenior: '✨ Показать эталон Senior',
      currentTab: (n: number) => `Текущий (Q${n})`,
      lastTurnTab: (n: number) => `Прошлый (Q${n})`,
      benchmark: 'Эталонный разбор',
      seniorBar: 'Уровень Senior / Staff',
      takeawaysTitle: 'Ключевые выводы:',
    },
    pro: {
      title: 'Перейти на DevMock AI Pro ✨',
      subtitle: 'Серверный расчёт цены, лицензии на команду и 14 дней триала.',
      monthlySummary: 'Гибкая помесячная подписка',
      annualSummary: 'Всего $8/мес за место · Оптимально для поиска работы',
      perMonthSeat: '/мес за место',
      perYearSeat: '/год за место',
      saveBadge: 'Скидка 33%',
      seatsTitle: (min: number, max: number) => `Места для команды (${min}–${max})`,
      promoLabel: 'Промокод (напр. EARLY20)',
      promoPlaceholder: 'EARLY20 или TEAM30',
      applyPromo: 'Применить',
      includedTitle: 'Включено в Pro',
      features: [
        'Безлимитные ИИ-интервью',
        'Голосовой режим в реальном времени',
        'Загрузка своего описания вакансии',
        'Подробный PDF-отчёт',
      ],
      subtotal: (qty: number, unit: number) =>
        `Подытог (${qty} ${qty === 1 ? 'место' : qty < 5 ? 'места' : 'мест'} × $${unit})`,
      promoDiscount: (code: string) => `Скидка по промокоду (${code})`,
      serverTotal: 'Итого с сервера (после 14 дней триала)',
      workEmail: 'Рабочий email',
      emailPlaceholder: 'Введите рабочий email для доступа к Pro',
      submitBtn: 'Начать 14-дневный триал',
      privacyNote:
        'Цены, лимиты промокодов и валидация заказа выполняются строго на сервере без ключей в браузере.',
      invalidEmail: 'Пожалуйста, введите корректный рабочий email.',
      confirmedTitle: (email: string) =>
        `Готово! 14-дневный Pro-триал подтверждён для ${email}`,
      ownerVerified: 'Сессия владельца подтверждена на сервере',
    },
  },
} as const;

export const ROLE_I18N_RU: Record<RoleId, RoleLocaleData> = {
  'frontend-react': {
    label: 'Frontend React',
    shortLabel: 'Frontend React',
    levelTag: 'Senior / Staff UI',
    focusSummary: 'Конкурентный рендеринг, архитектура стейта, Core Web Vitals, доступность',
  },
  'backend-node-go': {
    label: 'Backend Node/Go',
    shortLabel: 'Backend Node/Go',
    levelTag: 'Senior Distributed',
    focusSummary: 'Модели конкурентности, rate limiting, SQL-транзакции, идемпотентность, p99',
  },
  'system-design': {
    label: 'System Design',
    shortLabel: 'System Design',
    levelTag: 'Principal Architecture',
    focusSummary: 'Оценка нагрузки, стратегии кэширования, мульти-регион, очереди событий',
  },
  'ai-engineer': {
    label: 'AI Engineer',
    shortLabel: 'AI Engineer',
    levelTag: 'Applied LLM Systems',
    focusSummary: 'Продакшн RAG, латентность токенов, eval-проверки, агентские циклы',
  },
};

export const PERSONA_I18N_RU: Record<PersonaId, PersonaLocaleData> = {
  'chill-cto': {
    name: 'Alex Rivera',
    badge: 'Спокойный CTO стартапа 😎',
    title: 'Сооснователь и CTO · Series B',
    tagline: 'Ценит скорость поставки, продакшн-интуицию и реалистичные компромиссы.',
    openingGreeting: (roleLabel) =>
      `Привет! Рад познакомиться. Отвечай свободно и по делу — нам важнее твоё понимание продакшн-компромиссов для роли ${roleLabel}, чем сухая теория из учебника. Поехали!`,
  },
  'strict-faang': {
    name: 'Marcus Vance',
    badge: 'Жёсткий техлид FAANG 🔥',
    title: 'Staff Software Engineer · BigTech',
    tagline: 'Беспощаден к размытым ответам, требует edge cases, Big-O и конкретные цифры.',
    openingGreeting: (roleLabel) =>
      `Добро пожаловать. На нашем интервью на позицию ${roleLabel} планка высокая. Будь точен: избегай общих слов, называй сценарии сбоев и обосновывай каждый компромисс.`,
  },
  'system-guru': {
    name: 'Dr. Elena Rostova',
    badge: 'Гуру System Design 🧠',
    title: 'Principal Architect · Распределённые системы',
    tagline: 'Фокус на инвариантах, узких местах, хвостовой латентности и границах отказов.',
    openingGreeting: (roleLabel) =>
      `Рада видеть тебя на сессии по направлению ${roleLabel}. Рассуждай вслух от первых принципов: мне важна твоя ментальная модель, инварианты и точки отказа под нагрузкой.`,
  },
};

export const QUESTION_RU: Record<string, QuestionRuData> = {
  'fe-1': {
    topic: 'Конкурентный рендеринг и INP',
    personaPrompts: {
      'chill-cto':
        'Пользователи жалуются, что ввод текста в живую таблицу на 5 000 строк тормозит (INP > 350 мс). Как быстро это починить, не ломая live-обновления?',
      'strict-faang':
        'Диагностируй React-таблицу с 5 000 потоковых строк, где INP поля фильтрации превышает 350 мс. Проведи меня через профилирование, приоритеты планирования и конкретные API React.',
      'system-guru':
        'Оцени бюджет главного потока браузера при одновременном вводе пользователя и мутации 5 000 строк. Как разделить срочные кадры ввода и фоновую реконсиляцию списка?',
    },
    concepts: [
      {
        label: 'Разделение срочных и фоновых обновлений (useTransition / useDeferredValue)',
        redFlagHint:
          'Не разделены срочный ввод и отложенная фильтрация списка через useTransition или useDeferredValue.',
        ruKeywords: ['переход', 'отложен', 'приоритет', 'конкурент', 'срочн'],
      },
      {
        label: 'Виртуализация DOM (windowing)',
        redFlagHint:
          'Упущена виртуализация DOM (рендер всех 5 000 строк вместо видимого окна).',
        ruKeywords: ['виртуал', 'окно', 'видим', 'дом-узл', 'скролл'],
      },
      {
        label: 'Профилирование и замер INP (React Profiler / Performance)',
        redFlagHint:
          'Не упомянуто профилирование длинных задач в главном потоке до оптимизаций.',
        ruKeywords: ['профил', 'замер', 'флеймграф', 'длинн', 'главн', 'поток'],
      },
      {
        label: 'Мемоизация, стабильные коллбэки и Web Worker',
        redFlagHint:
          'Не учтены мемоизация строк, батчинг обновлений или вынос фильтрации в Web Worker.',
        ruKeywords: ['мемоиз', 'воркер', 'батч', 'стабильн', 'коллбэк'],
      },
    ],
    seniorAnswer:
      'Сначала снимаем профиль в React DevTools и вкладке Performance, чтобы отделить долгие JS-задачи от пересчёта layout. Затем разделяем приоритеты: состояние инпута обновляется мгновенно, а фильтрация оборачивается в useTransition или useDeferredValue. Для списка на 5 000 строк включаем DOM-виртуализацию (например, TanStack Virtual), чтобы в DOM жили только 25–40 видимых строк, выносим тяжёлую сортировку в Web Worker и батчим входящие WebSocket-пакеты по requestAnimationFrame.',
    seniorTakeaways: [
      'Сначала замер (Performance + React Profiler), потом оптимизация.',
      'Срочный ввод отделяется от тяжелого рендера списка через useTransition/useDeferredValue.',
      'Виртуализация DOM удерживает сложность рендера O(видимых строк), а не O(5000).',
    ],
    sampleStrongAnswer:
      'Сначала я бы измерил профилирование в React DevTools и Performance, чтобы найти длинные задачи. Чтобы ввод текста оставался мгновенным, я разделю срочный стейт инпута и отложенную фильтрацию через useTransition или useDeferredValue. Затем добавлю виртуализацию DOM через TanStack Virtual для рендера только видимых строк, мемоизирую ячейки, а тяжёлую фильтрацию и батчинг сокетов вынесу в Web Worker.',
  },
  'fe-2': {
    topic: 'Устаревшие замыкания (Stale Closures) и стейт',
    personaPrompts: {
      'chill-cto':
        'Джуны постоянно ловят баги, когда обработчик WebSocket читает старый стейт React. Почему так происходит и какой паттерн лучше стандартизировать?',
      'strict-faang':
        'Объясни природу stale closures в хуках React на уровне рендер-снимков. Сравни функциональные обновления, ref-синхронизацию, useEffectEvent и useSyncExternalStore.',
      'system-guru':
        'Почему подписки из эффектов рассинхронизируются с иммутабельными кадрами рендера? Назови инварианты, исключающие устаревшее чтение без пересоздания сокета.',
    },
    concepts: [
      {
        label: 'Лексический захват снимка рендера',
        redFlagHint:
          'Не объяснено, что замыкания захватывают значения конкретного рендера.',
        ruKeywords: ['замыкан', 'снимок', 'рендер', 'лексическ', 'зависимост'],
      },
      {
        label: 'Функциональное обновление стейта (prev => ...)',
        redFlagHint:
          'Не назван переход на функциональный апдейтер setState(prev => ...).',
        ruKeywords: ['функциональн', 'предыдущ', 'редьюсер', 'апдейт'],
      },
      {
        label: 'Синхронизация через ref или useEffectEvent без переподписки',
        redFlagHint:
          'Не показано, как читать актуальное состояние через useRef или useEffectEvent без разрыва сокета.',
        ruKeywords: ['реф', 'переподпис', 'стабильн', 'сокет'],
      },
      {
        label: 'Внешнее хранилище / useSyncExternalStore',
        redFlagHint:
          'Упущен вариант выноса сокет-потока во внешний стор с useSyncExternalStore.',
        ruKeywords: ['внешн', 'стор', 'хранилищ', 'подписк'],
      },
    ],
    seniorAnswer:
      'Каждый рендер в React создаёт свой иммутабельный снимок переменных. Если useEffect с пустым массивом зависимостей [] вешает WebSocket-слушатель, коллбэк навсегда замыкается на значениях первого рендера. Базовое решение — функциональное обновление setState(prev => ...) или useReducer. Если нужно читать актуальные пропсы без переподключения сокета, актуальный обработчик кладут в ref (или используют useEffectEvent), а при высоком потоке данных выносят сокет во внешний стор через useSyncExternalStore.',
    seniorTakeaways: [
      'Замыкания эффектов фиксируют переменные одного рендера.',
      'Функциональные апдейтеры и useReducer убирают зависимость от текущего стейта.',
      'Ref-паттерн или внешний стор спасают от лишних переподключений WebSocket.',
    ],
    sampleStrongAnswer:
      'Замыкание захватывает снимок переменных конкретного рендера, поэтому эффект с пустыми зависимостями читает старый стейт. Для записи я стандартизирую функциональное обновление prev => ... или useReducer, а для чтения свежих пропсов без переподключения сокета — хранение коллбэка в ref или useEffectEvent. Для частых потоковых данных лучше вынести соединение во внешний стор с useSyncExternalStore.',
  },
  'fe-3': {
    topic: 'Гонки запросов (Race Conditions) и Optimistic UI',
    personaPrompts: {
      'chill-cto':
        'Когда пользователи быстро переключают фильтры или кликают лайк дважды, старые ответы перетирают новые и всё мигает. Как сделать интерфейс надёжным?',
      'strict-faang':
        'Спроектируй отмену асинхронных запросов и оптимистичный UI с откатом для быстро переключаемых фильтров и мутаций. Опиши состояние гонки и идемпотентность.',
      'system-guru':
        'Проанализируй нарушение порядка асинхронных ответов сети. Как гарантировать согласованность UI при произвольных задержках и частичных сбоях мутаций?',
    },
    concepts: [
      {
        label: 'Отмена устаревших запросов (AbortController / флаг ignore)',
        redFlagHint:
          'Нет отмены предыдущего запроса или игнорирования устаревшего ответа.',
        ruKeywords: ['отмен', 'прерыв', 'аборт', 'устаревш', 'игнор'],
      },
      {
        label: 'Оптимистичный снимок и откат (rollback) при ошибке',
        redFlagHint:
          'Нет сохранения предыдущего снимка и отката UI при падении мутации.',
        ruKeywords: ['откат', 'оптимист', 'снимок', 'восстанов'],
      },
      {
        label: 'Сериализация мутаций, дебаунс и идемпотентность',
        redFlagHint:
          'Не учтена защита от двойных кликов через очередь или ключ идемпотентности.',
        ruKeywords: ['дебаунс', 'идемпотент', 'очеред', 'двойн', 'сериализ'],
      },
      {
        label: 'Сверка с сервером (reconciliation / invalidate)',
        redFlagHint:
          'Не описана финальная синхронизация с источником правды на сервере.',
        ruKeywords: ['инвалид', 'синхрониз', 'сверк', 'кеш', 'кэш'],
      },
    ],
    seniorAnswer:
      'Для чтения в useEffect создаём AbortController и в cleanup вызываем controller.abort() либо проверяем флаг ignore, чтобы опоздавший ответ не перетёр свежий. Для записи (лайки, переключатели) применяем Optimistic UI: сохраняем снимок кэша, сразу обновляем UI, ставим мутации по одной сущности в очередь с ключом идемпотентности, при ошибке делаем откат к снимку, а в onSettled инвалидируем кэш для сверки с сервером.',
    seniorTakeaways: [
      'Сетевые ответы не гарантируют порядок — отменяйте или отбрасывайте устаревшие.',
      'Optimistic UI всегда требует снимка до изменения и явного отката.',
      'Очередь мутаций или блокировка предотвращает рассинхрон при двойных кликах.',
    ],
    sampleStrongAnswer:
      'Для фильтров я использую AbortController в cleanup эффекта, чтобы отменять предыдущие запросы и не допускать гонок. Для мутаций делаю оптимистичное обновление со снимком состояния и откатом при ошибке, сериализую клики с ключом идемпотентности и в конце делаю инвалидацию кэша для полной сверки с сервером.',
  },
  'fe-4': {
    topic: 'Размер бандла, гидрация и Core Web Vitals',
    personaPrompts: {
      'chill-cto':
        'Наш лендинг и дашборд весят 1.4 МБ JS, а LCP на мобильном — 4.8 с. Что урезать в первую очередь ради быстрого эффекта?',
      'strict-faang':
        'Разбери план оптимизации приложения с бандлом 1.4 МБ JS и LCP 4.8 с. Как сократить main-thread blocking, гидрацию и сетевой водопад?',
      'system-guru':
        'Сформулируй бюджет критического пути рендеринга от TTFB до LCP и INP. Какие механизмы устраняют лишний JS и каскад запросов?',
    },
    concepts: [
      {
        label: 'Аудит бандла и code splitting по маршрутам/компонентам',
        redFlagHint:
          'Нет анализа бандла и ленивой подгрузки тяжёлых чанков.',
        ruKeywords: ['бандл', 'сплит', 'разбиен', 'ленив', 'чанк', 'анализ'],
      },
      {
        label: 'SSR, потоковый HTML и Server Components',
        redFlagHint:
          'Упущена серверная отрисовка или уменьшение стоимости гидрации.',
        ruKeywords: ['гидрац', 'серверн', 'поток', 'стриминг'],
      },
      {
        label: 'Приоритизация LCP-ресурса (preload, fetchpriority, размеры)',
        redFlagHint:
          'Не оптимизирована загрузка главного изображения/шрифта LCP и CLS.',
        ruKeywords: ['приоритет', 'картинк', 'изображ', 'шрифт', 'предзагруз'],
      },
      {
        label: 'Устранение сетевого водопада и кэширование',
        redFlagHint:
          'Не учтены параллельная загрузка данных и CDN-кэширование.',
        ruKeywords: ['водопад', 'параллель', 'кэш', 'кеш'],
      },
    ],
    seniorAnswer:
      'Сначала анализируем бандл (bundle analyzer), чтобы найти тяжёлые библиотеки, и включаем code splitting через React.lazy для маршрутов и редких модалок. Переводим критичный экран на SSR или потоковый рендеринг, убирая лишний JS с гидрации. Для LCP ниже 2.5 с вешаем fetchpriority="high" и preload на главный баннер, задаём размеры изображений от CLS, и выносим запросы данных на уровень роутера, чтобы убрать последовательный водопад.',
    seniorTakeaways: [
      'Сокращайте JS на критическом пути через анализ бандла и lazy loading.',
      'Убирайте клиентские водопады запросов с помощью параллельной загрузки или SSR.',
      'Явно приоритизируйте LCP-ресурс и фиксируйте размеры для нулевого CLS.',
    ],
    sampleStrongAnswer:
      'Я начну с анализа бандла и разобью тяжёлые графики и маршруты через code splitting и lazy loading. Включу SSR или потоковый HTML для снижения стоимости гидрации, уберу сетевой водопад за счёт параллельной предзагрузки данных и поставлю fetchpriority high и preload на главный LCP-элемент с корректным кэшированием.',
  },
  'fe-5': {
    topic: 'Доступность (A11y) и управление фокусом',
    personaPrompts: {
      'chill-cto':
        'Корпоративный клиент требует полное соответствие WCAG для наших модалок и комбобоксов. Что нужно учесть, чтобы с клавиатуры всё работало идеально?',
      'strict-faang':
        'Спроектируй доступное модальное окно и комбобокс уровня WCAG AA. Опиши управление фокусом, ARIA-атрибуты, инертность фона и обработку Escape.',
      'system-guru':
        'Какие инварианты цикла фокуса и дерева доступности должны сохраняться при открытии, навигации и закрытии составного диалогового компонента?',
    },
    concepts: [
      {
        label: 'Захват, удержание (focus trap) и возврат фокуса при закрытии',
        redFlagHint:
          'Пропущено удержание фокуса внутри модалки и возврат на кнопку-триггер.',
        ruKeywords: ['фокус', 'ловушк', 'возврат', 'таб', 'клавиатур'],
      },
      {
        label: 'ARIA-роли и подписи (role="dialog", aria-modal, aria-activedescendant)',
        redFlagHint:
          'Не указаны семантические роли и связи для скринридера.',
        ruKeywords: ['скринридер', 'роли', 'атрибут', 'подпис', 'метк'],
      },
      {
        label: 'Закрытие по Escape, клик по фону и инертность (inert)',
        redFlagHint:
          'Не предусмотрены закрытие по Escape и блокировка фонового дерева.',
        ruKeywords: ['инерт', 'фон', 'закрыт', 'эскейп'],
      },
      {
        label: 'Живые объявления (aria-live) и prefers-reduced-motion',
        redFlagHint:
          'Упущены aria-live уведомления и уважение к настройке reduced-motion.',
        ruKeywords: ['анимац', 'движен', 'уведомл', 'озвуч'],
      },
    ],
    seniorAnswer:
      'При открытии диалога запоминаем activeElement и переносим фокус внутрь, замыкая Tab/Shift+Tab (focus trap), а фоновому контенту ставим inert и aria-hidden. Диалогу задаём role="dialog", aria-modal="true" и aria-labelledby. Закрытие по Escape и клику по подложке обязаны возвращать фокус ровно на исходную кнопку. В комбобоксе используем aria-expanded, aria-controls и aria-activedescendant, озвучиваем число результатов через aria-live="polite" и учитываем prefers-reduced-motion.',
    seniorTakeaways: [
      'Любой оверлей обязан захватывать фокус и возвращать его на триггер.',
      'Фон под модалкой делайте inert, чтобы скринридер и Tab не уходили наружу.',
      'Соблюдайте контраст, навигацию стрелками и prefers-reduced-motion.',
    ],
    sampleStrongAnswer:
      'Для доступной модалки я сохраню триггер, включу focus trap и верну фокус при закрытии, а фон помечу атрибутом inert. Поставлю role="dialog", aria-modal, заголовок через aria-labelledby и закрытие по Escape. Для комбобокса добавлю aria-activedescendant, объявления в aria-live и отключение анимаций при prefers-reduced-motion.',
  },
  'be-1': {
    topic: 'Конкурентность: Event Loop в Node.js vs Goroutines в Go',
    personaPrompts: {
      'chill-cto':
        'На Node.js API падают health-чеки, когда клиент запускает тяжёлый экспорт CSV на 100k строк. Почему так вышло, как починить, и чем Go вёл бы себя иначе?',
      'strict-faang':
        'Сравни однопоточный event loop в Node.js и планировщик горутин M:N в Go на примере CPU-bound экспорта CSV. Как изолировать health-чеки и ввести backpressure?',
      'system-guru':
        'Опиши механику голодания event loop в Node против вытесняющего планирования в Go. Какие границы изоляции спасут control plane под всплеском CPU?',
    },
    concepts: [
      {
        label: 'Блокировка однопоточного JS event loop',
        redFlagHint:
          'Не объяснено, почему синхронный CPU/парсинг блокирует весь event loop Node.js.',
        ruKeywords: ['однопоточ', 'блокиру', 'цикл событий', 'голодан'],
      },
      {
        label: 'Решение в Node (Worker Threads / стримы / очередь задач)',
        redFlagHint:
          'Не предложена разгрузка в Worker Threads, чанкование или фоновую очередь.',
        ruKeywords: ['воркер', 'поток', 'стрим', 'очеред', 'фон'],
      },
      {
        label: 'Планировщик M:N и вытеснение в Go',
        redFlagHint:
          'Неверно или неполно описана работа горутин по ядрам в Go (GOMAXPROCS).',
        ruKeywords: ['горутин', 'планировщ', 'ядр', 'вытесн', 'многопоточ'],
      },
      {
        label: 'Backpressure и изоляция health-чеков (control plane)',
        redFlagHint:
          'Упущена защита через ограничение конкурентности и изоляцию health-проб.',
        ruKeywords: ['изоляц', 'огранич', 'бэкпреш', 'семафор', 'давлен'],
      },
    ],
    seniorAnswer:
      'В Node.js пользовательский JS выполняется в одном потоке, поэтому синхронный цикл формирования CSV на 100k строк полностью блокирует event loop: сервер перестаёт принимать новые запросы и отвечать на health-чеки. Быстрое решение — потоковая генерация с паузами (streams), перенос расчётов в пул Worker Threads или вынос экспорта в асинхронную фоновую очередь (202 Accepted). В Go планировщик M:N распределяет горутины по системным потокам на всех ядрах CPU с асинхронным вытеснением, поэтому один экспорт не положит health-чеки, но всё равно нужен семафор (worker pool) и backpressure против исчерпания памяти.',
    seniorTakeaways: [
      'CPU-нагрузка в основном потоке Node.js замораживает весь сервис.',
      'Тяжёлые экспорты выносятся в Worker Threads или фоновую очередь.',
      'Даже в Go требуются лимиты конкурентности (worker pool) и backpressure.',
    ],
    sampleStrongAnswer:
      'В Node.js однопоточный event loop блокируется синхронной генерацией CSV, из-за чего падают health-чеки. Я бы вынес экспорт в Worker Threads, стриминг или фоновую очередь задач и добавил backpressure с изоляцией контрольного трафика. В Go планировщик M:N с вытеснением распределит горутины по всем ядрам, но лимит воркеров всё равно нужен.',
  },
  'be-2': {
    topic: 'Распределённый Rate Limiting и Graceful Shutdown',
    personaPrompts: {
      'chill-cto':
        'Нам нужен распределённый rate limiter на 20 инстансах за балансировщиком, плюс плавная перезагрузка без обрыва текущих запросов. Как бы ты это собрал?',
      'strict-faang':
        'Спроектируй атомарный распределённый rate limiter и цикл graceful shutdown при получении SIGTERM. Обоснуй алгоритм, fail-open/fail-closed и drain соединений.',
      'system-guru':
        'Как гарантировать атомарность лимитов при гонках между 20 подами, деградацию при падении Redis и нулевые 502 при деплое в Kubernetes?',
    },
    concepts: [
      {
        label: 'Алгоритм лимитирования (Token Bucket / Sliding Window)',
        redFlagHint:
          'Не выбран и не обоснован алгоритм лимитера и защита от всплесков.',
        ruKeywords: ['ведро', 'скользящ', 'окно', 'алгоритм', 'лимит'],
      },
      {
        label: 'Атомарность через Redis Lua-скрипт',
        redFlagHint:
          'Операция чтения-инкремента не атомарна (возможны гонки между подами).',
        ruKeywords: ['редис', 'атомар', 'скрипт', 'гонк'],
      },
      {
        label: 'Политика отказов (Fail-open/closed и локальный fallback)',
        redFlagHint:
          'Не описано поведение сервиса при недоступности Redis.',
        ruKeywords: ['отказ', 'деградац', 'резерв', 'недоступ'],
      },
      {
        label: 'Graceful shutdown (SIGTERM, readiness-проба, drain запросов)',
        redFlagHint:
          'Пропущено снятие с балансировщика и завершение активных запросов по SIGTERM.',
        ruKeywords: ['завершен', 'сигнал', 'проба', 'балансир', 'соединен'],
      },
    ],
    seniorAnswer:
      'Для лимитирования выбираем Token Bucket или Sliding Window Counter в Redis через один атомарный Lua-скрипт, чтобы исключить race conditions между 20 подами. При падении Redis критичные auth-ручки работают по fail-closed, а обычный API переключается на локальный in-memory лимитер (fail-open). При деплое по SIGTERM сначала переводим readiness-пробу в false, ждём исключения из балансировщика, останавливаем приём новых соединений, дожидаемся завершения активных запросов (drain) с таймаутом и закрываем пулы БД/Redis.',
    seniorTakeaways: [
      'Счётчики в Redis обязаны быть атомарными через Lua-скрипт.',
      'Всегда определяйте поведение при отказе Redis (fail-open vs локальный fallback).',
      'SIGTERM сначала снимает под с балансировщика (readiness), затем дренит запросы.',
    ],
    sampleStrongAnswer:
      'Я использую алгоритм Token Bucket или скользящего окна в Redis через атомарный Lua-скрипт для защиты от гонок. Если Redis недоступен, включаю локальный fallback или fail-open в зависимости от маршрута. Для graceful shutdown по SIGTERM сначала роняю readiness-пробу на балансировщике, затем дрену текущие запросы и закрываю пулы соединений.',
  },
  'be-3': {
    topic: 'SQL-индексы, N+1 запросы и Deadlocks',
    personaPrompts: {
      'chill-cto':
        'В Postgres зависает страница заказов (задержка 4 секунды) и сыплются deadlocks при массовом обновлении. Как расследовать и починить без простоя?',
      'strict-faang':
        'Продиагностируй Postgres с запросами по 4 с и частыми deadlocks. Как использовать EXPLAIN ANALYZE, порядок столбцов составного индекса и порядок блокировок?',
      'system-guru':
        'Разбери причину графа ожидания блокировок и промахов по составному B-Tree индексу. Какие правила транзакций и индексирования вернут предсказуемый p99?',
    },
    concepts: [
      {
        label: 'EXPLAIN (ANALYZE, BUFFERS) и порядок колонок составного индекса',
        redFlagHint:
          'Нет диагностики через EXPLAIN ANALYZE и правил построения составного индекса.',
        ruKeywords: ['индекс', 'план', 'скан', 'составн', 'буфер'],
      },
      {
        label: 'Устранение N+1 запросов (JOIN / IN батчинг)',
        redFlagHint:
          'Упущена проверка ORM на проблему N+1 отдельных запросов.',
        ruKeywords: ['батч', 'джоин', 'подзапрос'],
      },
      {
        label: 'Единый канонический порядок блокировки строк',
        redFlagHint:
          'Не указано, что deadlocks лечатся строгим порядком сортировки ID при FOR UPDATE.',
        ruKeywords: ['блокиров', 'порядок', 'дедлок', 'сортир', 'взаимн'],
      },
      {
        label: 'Короткие транзакции и ретраи с backoff',
        redFlagHint:
          'Не упомянуто сокращение времени удержания транзакции и ограниченные ретраи.',
        ruKeywords: ['транзакц', 'ретра', 'повтор', 'коротк'],
      },
    ],
    seniorAnswer:
      'Снимаем EXPLAIN (ANALYZE, BUFFERS) на медленном запросе и ловим Seq Scan или лишние чтения с диска. Строим составной индекс по правилу равенство -> сортировка -> диапазон и создаём его через CREATE INDEX CONCURRENTLY без блокировки таблицы. Проверяем логи ORM на N+1 и заменяем цикл запросов на JOIN или батчинг через ANY($1). Для устранения deadlocks все транзакции обязаны блокировать строки в едином порядке (например, SELECT ... ORDER BY id FOR UPDATE), не держать сетевые вызовы внутри транзакции и делать ограниченные ретраи при SQLSTATE 40P01.',
    seniorTakeaways: [
      'EXPLAIN (ANALYZE, BUFFERS) показывает реальное узкое место и I/O.',
      'В продакшне индексы создавайте только через CONCURRENTLY.',
      'Единый порядок блокировок по ID убирает взаимные блокировки (deadlocks).',
    ],
    sampleStrongAnswer:
      'Я проверю план через EXPLAIN ANALYZE и BUFFERS, уберу N+1 через JOIN или батчинг и добавлю составной индекс по правилу равенство-сортировка-диапазон через CONCURRENTLY. Чтобы убрать deadlocks, введу единый порядок блокировки строк по возрастанию id, вынесу всё лишнее из транзакции чтобы она была короткой и добавлю ретраи с джиттером.',
  },
  'be-4': {
    topic: 'Идемпотентные вебхуки и Outbox Pattern',
    personaPrompts: {
      'chill-cto':
        'Платежный провайдер шлёт вебхуки с ретраями, а нам нужно списать деньги, обновить заказ в БД и кинуть событие в Kafka без дублей. Как выстроишь поток?',
      'strict-faang':
        'Реши проблему dual-write и дублирующихся вебхуков при списании оплаты, обновлении Postgres и публикации в Kafka. Опиши Transactional Outbox и конечный автомат.',
      'system-guru':
        'Как гарантировать согласованность состояния между внешним провайдером оплаты, базой и брокером событий без распределённых 2PC-транзакций?',
    },
    concepts: [
      {
        label: 'Ключ идемпотентности и уникальный индекс в БД',
        redFlagHint:
          'Нет сохранения ключа идемпотентности или уникального ограничения от дублей вебхука.',
        ruKeywords: ['идемпотент', 'уникальн', 'дубл', 'повтор', 'ключ'],
      },
      {
        label: 'Проблема Dual-Write и Transactional Outbox',
        redFlagHint:
          'Не решена проблема расхождения записи в БД и отправки в Kafka (нужен Outbox).',
        ruKeywords: ['двойн', 'запис', 'транзакц', 'таблиц', 'событ'],
      },
      {
        label: 'Вынос внешнего платежа за пределы блокировки БД и State Machine',
        redFlagHint:
          'Внешний HTTP-вызов делается внутри открытой транзакции БД.',
        ruKeywords: ['состоян', 'автомат', 'внешн', 'платёж', 'платеж'],
      },
      {
        label: 'At-least-once релей и идемпотентные консьюмеры Kafka',
        redFlagHint:
          'Не учтена повторная доставка событий из Outbox в консьюмеры.',
        ruKeywords: ['доставк', 'консьюмер', 'обработчик', 'кафк'],
      },
    ],
    seniorAnswer:
      'Для входящих вебхуков проверяем подпись и в транзакции записываем event_id в таблицу с UNIQUE-ограничением: дубликаты отсекаются мгновенно и возвращают 200 OK. Чтобы не удерживать блокировку БД на время внешнего запроса к платёжному шлюзу, переводим заказ по state machine (PENDING -> PROCESSING) и передаём внешний ключ идемпотентности. Для надёжной отправки в Kafka вместо прямого dual-write пишем заказ и событие в одну локальную транзакцию (таблица Outbox), а отдельный релей или CDC (Debezium) с гарантией at-least-once отправляет их идемпотентным консьюмерам.',
    seniorTakeaways: [
      'Уникальный индекс по event_id надёжно гасит дубли вебхуков.',
      'Никогда не держите DB-транзакцию открытой на время внешнего HTTP-запроса.',
      'Transactional Outbox решает проблему dual-write между БД и Kafka.',
    ],
    sampleStrongAnswer:
      'Вебхуки защищаю через ключ идемпотентности и уникальное ограничение в БД для защиты от дублей. Внешний вызов оплаты выношу за пределы транзакции с конечным автоматом состояний, а для исключения проблемы dual-write с Kafka использую паттерн Transactional Outbox и CDC-релей с доставкой at-least-once в идемпотентные консьюмеры.',
  },
  'be-5': {
    topic: 'Наблюдаемость и отладка p99-латентности',
    personaPrompts: {
      'chill-cto':
        'Средняя задержка (p50) отличная — 40 мс, а p99 внезапно улетела в 3.2 секунды. Как быстро найти причину по метрикам, трейсам и профилям?',
      'strict-faang':
        'p50 держится на 40 мс, но p99 вырос до 3.2 с. Построй пошаговую методологию поиска: от trace exemplars и очередей пулов до retry storm и профилирования.',
      'system-guru':
        'Почему среднее значение маскирует катастрофу хвостовой латентности? Какие сигналы отличают насыщение очередей пула, паузы GC и каскад ретраев?',
    },
    concepts: [
      {
        label: 'Trace exemplars и декомпозиция span waterfall',
        redFlagHint:
          'Нет привязки спайка p99 к конкретным трейсам через exemplars.',
        ruKeywords: ['трейс', 'спан', 'водопад', 'хвост', 'задержк'],
      },
      {
        label: 'Насыщение очередей пула соединений / потоков',
        redFlagHint:
          'Не проверено время ожидания в очередях connection pool или thread pool.',
        ruKeywords: ['пул', 'очеред', 'соединен', 'ожидан', 'насыщ'],
      },
      {
        label: 'Паузы GC, холодный старт, блокировки и шторм ретраев',
        redFlagHint:
          'Упущены паузы сборщика мусора, lock contention или retry storm.',
        ruKeywords: ['сборщик', 'шторм', 'ретра', 'блокиров', 'холодн'],
      },
      {
        label: 'Сравнение релизов, кардинальность тенантов и профилирование',
        redFlagHint:
          'Нет сопоставления с деплоем, перекосом по тенантам и continuous profiling.',
        ruKeywords: ['релиз', 'профил', 'тенант', 'клиент', 'депло'],
      },
    ],
    seniorAnswer:
      'Сначала сверяем таймлайн всплеска p99 с последними деплоями и фильтрацией по клиенту/эндпоинту, чтобы отсечь «шумного соседа». Затем через trace exemplars открываем медленные трейсы > 3 с и смотрим waterfall спанов: если время пропадает до начала SQL или HTTP — исчерпан пул соединений/воркеров или идёт очередь. Если внутри процесса видны общие паузы — включаем continuous profiling и проверяем стоп-паузы GC, lock contention или каскадный retry storm без backoff.',
    seniorTakeaways: [
      'Trace exemplars соединяют агрегированные гистограммы p99 с живыми трейсами.',
      'Сравнивайте время выполнения работы со временем ожидания в пуле.',
      'Continuous profiling и разбивка по тенантам выявляют GC и перекос нагрузки.',
    ],
    sampleStrongAnswer:
      'Я сопоставлю время скачка с релизом и проверю перекос по тенантам, затем открою trace exemplars для медленных запросов > 3 секунд и посмотрю span waterfall. Разделю время ожидания в пуле соединений и саму работу, проверю паузы сборщика мусора, lock contention и retry storm через continuous profiling.',
  },
  'sd-1': {
    topic: 'Система уведомлений в реальном времени (10M DAU)',
    personaPrompts: {
      'chill-cto':
        'Нам нужно доставлять живые уведомления для 10M DAU с пиками при постах знаменитостей с 5M подписчиков. С чего начнёшь архитектуру?',
      'strict-faang':
        'Спроектируй систему real-time уведомлений на 10M DAU с поддержкой celebrity fan-out (5M фолловеров). Приведи прикидку QPS, гибридный fan-out и шлюзы.',
      'system-guru':
        'Смоделируй асимметричный граф подписок в задаче доставки уведомлений. Где возникнет взрыв записи при push-модели и как стабилизировать хвостовую задержку?',
    },
    concepts: [
      {
        label: 'Оценка нагрузки и пропускной способности (QPS)',
        redFlagHint:
          'Пропущена оценка объёма трафика (DAU, пиковый QPS, fan-out объем).',
        ruKeywords: ['нагрузк', 'оценк', 'пиков', 'трафик', 'миллион', 'тысяч'],
      },
      {
        label: 'Гибридный Fan-out (Push для обычных, Pull/гибрид для знаменитостей)',
        redFlagHint:
          'Чистый Push сломается на миллионах подписчиков одной звезды (нужен гибридный fan-out).',
        ruKeywords: ['гибрид', 'знаменит', 'подписчик', 'пуш', 'пулл'],
      },
      {
        label: 'Асинхронная очередь и партиционированные воркеры',
        redFlagHint:
          'Не использовано буферизирование через брокер сообщений и батчинг.',
        ruKeywords: ['очеред', 'воркер', 'партиц', 'асинхрон', 'батчинг'],
      },
      {
        label: 'Шлюзы WebSocket/SSE и таблица присутствия (presence)',
        redFlagHint:
          'Не описан маршрутный слой для доставки в активные WebSocket/SSE соединения.',
        ruKeywords: ['сокет', 'шлюз', 'присутств', 'соединен', 'пуш-уведомл'],
      },
    ],
    seniorAnswer:
      'Начнём с цифр: 10M DAU дают ~50–100k RPS уведомлений в пике, но один пост знаменитости с 5M подписчиков при наивном Push создаст взрыв записи. Поэтому строим гибридный fan-out: для обычных авторов пишем в inbox подписчиков сразу (fan-out-on-write), а для селебрити (порог, например, >10k подписчиков) событие хранится один раз и подмешивается при чтении или рассылается батчами. События буферизуются в партиционированном Kafka, воркеры проверяют настройки пользователя и presence-реестр в Redis, а шлюзы WebSocket/SSE доставляют онлайн-пользователям или шлют в APNs/FCM.',
    seniorTakeaways: [
      'Всегда начинайте с оценки QPS и сценария пикового fan-out.',
      'Гибридный push/pull защищает очереди от «эффекта знаменитости».',
      'Разделяйте хранение соединений (stateful edge gateways) и воркеры логики.',
    ],
    sampleStrongAnswer:
      'Начну с оценки QPS для 10M DAU: в пике это десятки тысяч событий в секунду. Чтобы пост знаменитости на 5M подписчиков не положил базу, применю гибридный fan-out (push для обычных авторов, pull/батчи для селебрити). События идут в партиционированную очередь Kafka, откуда воркеры через реестр присутствия в Redis доставляют их в stateful WebSocket/SSE шлюзы или мобильные пуши.',
  },
  'sd-2': {
    topic: 'Инвалидация распределённого кэша и Thundering Herd',
    personaPrompts: {
      'chill-cto':
        'Когда истекает популярный ключ в Redis, 50 000 запросов в секунду одновременно пробивают кэш и роняют Postgres. Как быстро это остановить?',
      'strict-faang':
        'Останови cache stampede (thundering herd) при 50k RPS на протухшем горячем ключе. Объясни singleflight, TTL-джиттер, консистентное хеширование и L1-кэш.',
      'system-guru':
        'Какой инвариант предотвращает лавинообразный пробой кэша при TTL expiration и ребалансировке шардов? Сравни singleflight и вероятностное перевычисление.',
    },
    concepts: [
      {
        label: 'Схлопывание запросов (Singleflight / Request Coalescing)',
        redFlagHint:
          '50k параллельных промахов всё равно пойдут в БД без singleflight.',
        ruKeywords: ['схлоп', 'один запрос', 'блокировк', 'синхрон'],
      },
      {
        label: 'Stale-while-revalidate, раннее обновление и TTL jitter',
        redFlagHint:
          'Не использованы jitter или отдача слегка устаревшего кэша при обновлении.',
        ruKeywords: ['джиттер', 'разброс', 'устаревш', 'фонов', 'вероятност'],
      },
      {
        label: 'Консистентное хеширование и виртуальные узлы (vnodes)',
        redFlagHint:
          'Не описано шардирование кэша с минимальной потерей ключей при добавлении нод.',
        ruKeywords: ['консистент', 'хеш', 'виртуальн', 'шард'],
      },
      {
        label: 'Локальный L1-кэш в процессе, реплики и circuit breaker',
        redFlagHint:
          'Горячий ключ может перегрузить даже одну ноду Redis без L1 или предохранителя.',
        ruKeywords: ['локальн', 'реплик', 'предохранител', 'в памяти'],
      },
    ],
    seniorAnswer:
      'Для защиты БД от cache stampede внедряем singleflight (request coalescing): тысячи одновременных промахов по одному ключу на узле ждут одного-единственного запроса в Postgres (или распределённой блокировки в Redis). Дополнительно добавляем случайный TTL jitter, чтобы ключи не истекали толпой, и паттерн stale-while-revalidate (или вероятностное раннее перевычисление), отдавая слегка устаревшее значение на время фонового обновления. Кластер Redis строим на консистентном хешировании с vnodes, а для сверхгорячих ключей держим короткий L1 in-process кэш и circuit breaker перед БД.',
    seniorTakeaways: [
      'Singleflight гарантирует 1 запрос к БД на 50k одновременных промахов.',
      'Stale-while-revalidate + TTL jitter убирают пиковые всплески.',
      'Короткий L1-кэш спасает от перегрева одной ноды Redis горячим ключом.',
    ],
    sampleStrongAnswer:
      'Чтобы остановить thundering herd, добавлю singleflight для схлопывания параллельных запросов к БД, случайный TTL jitter и stale-while-revalidate с фоновым или вероятностным ранним перевычислением. Кластер шардирую через консистентное хеширование с виртуальными узлами, а для защиты от горячего ключа добавлю L1 кэш в памяти процесса и circuit breaker.',
  },
  'sd-3': {
    topic: 'Мульти-региональный Active-Active и Split-Brain',
    personaPrompts: {
      'chill-cto':
        'Мы выходим в US и EU и хотим active-active базы в обоих регионах для скорости и соблюдения GDPR. Какие подводные камни нас ждут и как их разрулить?',
      'strict-faang':
        'Спроектируй active-active архитектуру US+EU с требованиями низкой латентности, GDPR data residency и защитой от split-brain. Обоснуй CAP/PACELC.',
      'system-guru':
        'Где проходит граница между строгой согласованностью и доступностью при разрыве трансатлантического канала? Как предотвратить конфликт списаний и утечку данных EU?',
    },
    concepts: [
      {
        label: 'CAP / PACELC и границы строгой vs итоговой согласованности',
        redFlagHint:
          'Не разделены операции, требующие строгой согласованности, и eventual consistency.',
        ruKeywords: ['согласован', 'доступност', 'строг', 'итогов', 'разрыв'],
      },
      {
        label: 'Домашнее шардирование (Home-region) / Raft / Spanner-консенсус',
        redFlagHint:
          'Не объяснено, как избежать двойной записи и split-brain в разных регионах.',
        ruKeywords: ['домашн', 'консенсус', 'кворум', 'мастер', 'регион'],
      },
      {
        label: 'Резидентность данных (GDPR) и гео-маршрутизация',
        redFlagHint:
          'Не гарантировано физическое хранение и маршрутизация данных EU внутри Европы.',
        ruKeywords: ['резидент', 'гео', 'европ', 'маршрутиз', 'закон'],
      },
      {
        label: 'Разрешение конфликтов, CRDT и риски Last-Write-Wins',
        redFlagHint:
          'Наивный LWW теряет данные при рассинхроне часов (нужны версионные векторы/CRDT).',
        ruKeywords: ['конфликт', 'потер', 'часы', 'вектор', 'слиян'],
      },
    ],
    seniorAnswer:
      'По теореме PACELC трансатлантический RTT ~80 мс заставляет разделить данные на два класса: локальный/итоговый контур и строго согласованный (биллинг, инвентарь). Пользовательские записи закрепляем за домашним регионом (home-region sharding) через GeoDNS/Anycast: данные EU-пользователей физически живут и пишутся только в EU, что соблюдает GDPR и исключает split-brain при разрыве канала. Глобальные критичные сущности используют Raft/Paxos кворум или распределённые часы, а для совместного редактирования вместо опасного Last-Write-Wins (который теряет данные из-за дрейфа часов) применяют CRDT или версионные векторы.',
    seniorTakeaways: [
      'Home-region sharding одновременно решает GDPR и проблему split-brain.',
      'Разделяйте строго согласованный (кворум) и асинхронный (eventual) контуры.',
      'Избегайте слепого Last-Write-Wins — физические часы в регионах расходятся.',
    ],
    sampleStrongAnswer:
      'По PACELC нельзя иметь одновременно локальную скорость записи и строгую глобальную согласованность при обрыве связи. Поэтому критичные данные разделим через домашнее шардирование (home-region): EU-данные через GeoDNS живут строго в Европе для GDPR и избегают split-brain, а глобальный консенсус используем только для биллинга. Вместо опасного Last-Write-Wins для слияния применяем CRDT.',
  },
  'sd-4': {
    topic: 'Высоконагруженный стриминг событий и Exactly-Once',
    personaPrompts: {
      'chill-cto':
        'Нам нужно принимать до 1M событий биллинга в секунду с буферизацией в Kafka и писать итоги в ClickHouse без двойных списаний. Как это спроектировать?',
      'strict-faang':
        'Спроектируй пайплайн на 1M событий/с с защитой от горячего тенанта, эффективно-однократной записью (effectively-once) и обработкой опоздавших событий.',
      'system-guru':
        'Разбери физику партиционирования при 1M событий/с: перекос ключей, backpressure, эволюция схем и инварианты дедупликации на уровне sink.',
    },
    concepts: [
      {
        label: 'Ключ партиционирования и «соление» (salting) горячего тенанта',
        redFlagHint:
          'Один крупный тенант положит одну партицию Kafka без salting или суб-шардирования.',
        ruKeywords: ['партиц', 'соль', 'перекос', 'горяч', 'ключ'],
      },
      {
        label: 'Effectively-once (At-least-once + идемпотентный приёмник)',
        redFlagHint:
          'Транзакции Kafka дороги — нужна связка at-least-once и идемпотентной дедупликации.',
        ruKeywords: ['идемпотент', 'дедуплик', 'однократ', 'дубл'],
      },
      {
        label: 'Буферизация всплесков, батчинг и backpressure',
        redFlagHint:
          'ClickHouse не любит частые мелкие вставки (нужен батчинг и backpressure).',
        ruKeywords: ['батчинг', 'пачк', 'буфер', 'всплеск', 'давлен'],
      },
      {
        label: 'Реестр схем, опоздавшие события (watermark) и DLQ',
        redFlagHint:
          'Упущены битые сообщения (DLQ), версионирование схем и late events.',
        ruKeywords: ['схем', 'опозд', 'ошиб', 'очеред', 'окн'],
      },
    ],
    seniorAnswer:
      'Для 1M событий/с без лишней задержки ставим кластер ingestion-шлюзов, валидирующих схемы по Schema Registry (Protobuf/Avro), которые сжимают и батчами пишут в Kafka. Чтобы один крупный клиент не перегрузил отдельную партицию, применяем salting ключа (tenant_id + hash(event_id) % K). Реальная семантика без дублей в биллинге строится как effectively-once: продюсер с idempotence=true -> доставка at-least-once -> батчевые вставки в ClickHouse с дедупликацией по event_id (ReplacingMergeTree или агрегаты). Для опоздавших событий настраиваем watermarks, а невалидные пакеты отправляем в DLQ.',
    seniorTakeaways: [
      'Схема + salting ключей спасают партиции от «горячего тенанта».',
      'В распределённых пайплайнах effectively-once = at-least-once + идемпотентный sink.',
      'Вставки в ClickHouse обязаны идти крупными батчами, а не по одному событию.',
    ],
    sampleStrongAnswer:
      'Шлюзы валидируют данные через Schema Registry и батчами пишут в Kafka, применяя salting ключа партиционирования от перекоса горячих тенантов. Вместо тяжёлого сквозного 2PC делаем effectively-once: доставка at-least-once плюс батчевая вставка и дедупликация по уникальному ключу в ClickHouse, backpressure на буфере, watermark для опоздавших событий и DLQ для сбойных пакетов.',
  },
  'sd-5': {
    topic: 'Мультитенантная изоляция SaaS и «шумные соседи»',
    personaPrompts: {
      'chill-cto':
        'Когда один крупный клиент запускает массовый импорт в нашем общем SaaS, тормозит вся платформа у остальных. Как изолировать тенантов?',
      'strict-faang':
        'Спроектируй защиту от noisy neighbors в B2B SaaS: модели изоляции (Silo/Pool), квоты, bulkheads, Fair Queuing и защиту БД (RLS + таймауты).',
      'system-guru':
        'Где заканчиваются лимиты API-шлюза и начинаются риски общего планировщика, очередей воркеров и пула БД в мультитенантной системе?',
    },
    concepts: [
      {
        label: 'Уровневая изоляция (Silo для крупных, Pool для остальных)',
        redFlagHint:
          'Все клиенты сидят в одном общем пуле без выделения ресурсов под крупных.',
        ruKeywords: ['выделен', 'пул', 'уровн', 'изоляц', 'крупн'],
      },
      {
        label: 'Bulkheads (переборки) и лимиты конкурентности на тенанта',
        redFlagHint:
          'Один клиент может занять все потоки воркеров и пул БД без bulkhead.',
        ruKeywords: ['лимит', 'квот', 'переборк', 'конкурент'],
      },
      {
        label: 'Справедливые очереди (Weighted Fair Queuing / Shuffle Sharding)',
        redFlagHint:
          'Общая FIFO-очередь забивается импортом одного клиента (head-of-line blocking).',
        ruKeywords: ['справедлив', 'очеред', 'перемеш', 'блокировк'],
      },
      {
        label: 'Statement timeouts, реплики чтения и RLS в БД',
        redFlagHint:
          'Тяжёлые отчёты блокируют основную БД и нет изоляции данных на уровне RLS.',
        ruKeywords: ['таймаут', 'реплик', 'строк', 'безопасност', 'доступ'],
      },
    ],
    seniorAnswer:
      'Разделяем уровни тенантов: SMB-клиенты работают в общем пуле с жёсткими квотами (Pool), а enterprise-клиенты получают выделенные схемы или БД (Silo). На входе и воркерах ставим bulkheads — каждый тенант может занять не более N% пула воркеров, а общая очередь заменяется на Weighted Fair Queuing или Shuffle Sharding, чтобы массовый импорт одного клиента не стопорил чужие короткие задачи. В Postgres включаем Row-Level Security (RLS) с tenant_id из сессии, ставим строгий statement_timeout и отправляем тяжёлые аналитические выборки на отдельные read-реплики.',
    seniorTakeaways: [
      'От одной общей FIFO-очереди к Fair Queuing или Shuffle Sharding.',
      'Лимитируйте не только RPS, но и число одновременно выполняемых тяжёлых задач на тенанта.',
      'RLS + statement_timeout + read replicas защищают базу данных от шумных соседей.',
    ],
    sampleStrongAnswer:
      'Я разделю тенантов на общий пул для малых клиентов и выделенные ресурсы Silo для крупных. Введу переборки (bulkheads) и лимиты конкурентности на одного тенанта, заменю общую очередь на Weighted Fair Queuing или Shuffle Sharding, а в базе включу RLS, жёсткий statement_timeout и вынесу импорты на отдельные воркеры и реплики чтения.',
  },
  'ai-1': {
    topic: 'Продакшн RAG: гибридный поиск и реранкинг',
    personaPrompts: {
      'chill-cto':
        'Наш RAG находит похожие по смыслу документы, но мажет мимо точных кодов ошибок и SKU, а также подсовывает устаревшие спеки. Как исправить качество?',
      'strict-faang':
        'Объясни, почему чистый dense vector search проваливается на точных кодах. Спроектируй Hybrid Search (BM25 + RRF), Cross-Encoder Reranking и метаданные.',
      'system-guru':
        'Проанализируй баланс полноты и точности (recall vs precision) на этапах поиска и переранжирования, а также инварианты нарезки чанков и цитирования.',
    },
    concepts: [
      {
        label: 'Гибридный поиск (Dense-векторы + BM25) + слияние RRF',
        redFlagHint:
          'Чистые эмбеддинги плохо ищут точные идентификаторы — нужен гибридный поиск + BM25.',
        ruKeywords: ['гибрид', 'лексическ', 'вектор', 'эмбеддинг', 'слиян'],
      },
      {
        label: 'Двухэтапное переранжирование (Cross-Encoder Reranking)',
        redFlagHint:
          'Без reranker модель получает зашумлённый топ-K и теряет нужный фрагмент в середине.',
        ruKeywords: ['реранк', 'переранж', 'двухэтап', 'точн'],
      },
      {
        label: 'Фильтрация по метаданным, правам ACL и свежести версий',
        redFlagHint:
          'Устаревшие документы попадают в контекст без фильтрации по версии/дате.',
        ruKeywords: ['метадан', 'верси', 'свежест', 'фильтр', 'правам'],
      },
      {
        label: 'Структурное чанкование и проверяемые цитаты',
        redFlagHint:
          'Глупое разрезание по фиксированным токенам рвёт таблицы и контекст.',
        ruKeywords: ['чанк', 'разбивк', 'цитат', 'источник', 'ссылк'],
      },
    ],
    seniorAnswer:
      'Векторные эмбеддинги усредняют смысл, поэтому теряют точные коды ошибок и артикулы. Решаем это через Hybrid Search: параллельно запускаем dense-векторный поиск и лексический BM25, объединяя кандидатов через Reciprocal Rank Fusion (RRF). Предварительно применяем жёсткие фильтры по метаданным (статус актуальности, версия, права доступа ACL), чтобы устаревшие спеки не попадали в выборку. Топ-50 кандидатов прогоняем через быстрый Cross-Encoder Reranker и отдаём в LLM только топ-5 лучших чанков, нарезанных по смысловой структуре документа (заголовки, таблицы) с привязкой ID источника для цитат.',
    seniorTakeaways: [
      'Dense-векторы + BM25 + RRF закрывают и смысл, и точные совпадения кодов.',
      'Фильтры актуальности и прав ACL ставятся ДО или ВНУТРИ поиска.',
      'Cross-Encoder Reranking радикально повышает точность топ-5 фрагментов для LLM.',
    ],
    sampleStrongAnswer:
      'Я заменю чистый векторный поиск на Hybrid Search — плотные эмбеддинги плюс лексический BM25 со слиянием через RRF, чтобы находить точные коды ошибок и SKU. До ранжирования поставлю фильтрацию по метаданным свежести и версиям, затем сделаю двухэтапный Cross-Encoder reranking, структурное чанкование и обязательные цитаты на источники.',
  },
  'ai-2': {
    topic: 'Латентность LLM, стриминг и маршрутизация моделей',
    personaPrompts: {
      'chill-cto':
        'Ответы нашего ИИ-ассистента ждут по 6 секунд, а счета за API сжигают маржу. Как ускорить TTFT и снизить стоимость в 3–5 раз?',
      'strict-faang':
        'Снизь TTFT и стоимость токенов в 3–5 раз без деградации качества. Разбери роутинг моделей, prefix KV-кэширование, SSE-стриминг и семантический кэш.',
      'system-guru':
        'Как устроена экономика prefill vs decode в трансформерах? Какие механизмы сокращают повторное вычисление промптов и лишние вызовы тяжёлых моделей?',
    },
    concepts: [
      {
        label: 'Уровневый роутинг моделей / каскадирование (Lite vs Frontier)',
        redFlagHint:
          'Все простые запросы гоняются через самую дорогую frontier-модель.',
        ruKeywords: ['роутинг', 'маршрутиз', 'каскад', 'лёгк', 'легк', 'модел'],
      },
      {
        label: 'Кэширование префикса промпта (Prefix / KV Caching)',
        redFlagHint:
          'Повторяющийся system prompt каждый раз пересчитывается за полную цену.',
        ruKeywords: ['префикс', 'кэш', 'кеш', 'промпт', 'повторя'],
      },
      {
        label: 'SSE-стриминг и жёсткий бюджет контекста',
        redFlagHint:
          'Без стриминга пользователь ждёт конца всей генерации (высокий TTFT).',
        ruKeywords: ['стрим', 'токен', 'бюджет', 'контекст', 'сжати'],
      },
      {
        label: 'Семантический кэш ответов и батчинг',
        redFlagHint:
          'Повторяющиеся частые вопросы заново дергают LLM вместо семантического кэша.',
        ruKeywords: ['семантич', 'батчинг', 'офлайн', 'повторн'],
      },
    ],
    seniorAnswer:
      'Для ускорения восприятия (TTFT) сразу включаем SSE-стриминг токенов, а длинные промпты проектируем так, чтобы статичная системная инструкция и примеры стояли в самом начале — это активирует Prefix KV Caching со скидкой 50–90% на prefill. Для снижения стоимости внедряем роутер запросов: лёгкие задачи (классификация, FAQ) идут на быструю дешёвую модель (Lite/Flash), и только сложный анализ — на крупную модель. Плюс ставим семантический кэш по эмбеддингам для частых типовых вопросов и жёстко режем размер контекста истории.',
    seniorTakeaways: [
      'Стриминг снижает воспринимаемую задержку (TTFT), а компактный контекст — prefill.',
      'Prefix KV Caching требует неизменного начала промпта.',
      'Роутинг простых запросов на лёгкие модели даёт основную экономию бюджета.',
    ],
    sampleStrongAnswer:
      'Для снижения задержки и цены я включу SSE-стриминг и переставлю статичные инструкции в начало промпта ради Prefix KV Caching. Внедрю уровневый роутинг моделей (каскад), чтобы простые запросы шли на быструю лёгкую модель, добавлю семантический кэш частых ответов, сожму бюджет контекста и вынесу фоновые задачи в батчинг.',
  },
  'ai-3': {
    topic: 'Evals, защита от галлюцинаций и LLM-as-a-Judge',
    personaPrompts: {
      'chill-cto':
        'На прошлой неделе правка промпта незаметно сломала JSON-парсер и породила галлюцинации в проде. Как построить evals и защиту от регрессий?',
      'strict-faang':
        'Спроектируй CI eval-пайплайн и продакшн-ограничители для LLM: golden dataset, детерминированные схемы, калиброванный LLM-as-a-Judge и асинхронный аудит.',
      'system-guru':
        'Как отделить быстрые детерминированные инварианты ответа от вероятностной оценки качества, не добавляя секунды задержки в живой трафик?',
    },
    concepts: [
      {
        label: 'Golden dataset и регрессионный гейт в CI',
        redFlagHint:
          'Промпты меняются без автоматического прогона по контрольному набору кейсов.',
        ruKeywords: ['датасет', 'набор', 'тест', 'регресс', 'пайплайн'],
      },
      {
        label: 'Детерминированные проверки и строгая JSON Schema валидация',
        redFlagHint:
          'Нет строгой схемы ответа (Structured Outputs) и кодовых проверок перед пользователем.',
        ruKeywords: ['схем', 'валидац', 'детермин', 'парсер', 'регуляр'],
      },
      {
        label: 'LLM-as-a-Judge (верность источнику / groundedness) и калибровка',
        redFlagHint:
          'Не проверяется, подтверждены ли факты ответа найденным контекстом.',
        ruKeywords: ['судь', 'галлюцинац', 'опор', 'контекст', 'калибров'],
      },
      {
        label: 'Асинхронный неблокирующий мониторинг в продакшне',
        redFlagHint:
          'Тяжёлый судья на синхронном пути удваивает задержку ответа пользователю.',
        ruKeywords: ['асинхрон', 'монитор', 'фонов', 'тенев', 'логир'],
      },
    ],
    seniorAnswer:
      'Синтаксические сбои исключаем через Structured Outputs (жёсткая JSON Schema) плюс детерминированные проверки кода (валидация сумм, цитат, запрещённых слов) прямо перед отправкой. Перед любым мержем промпта или сменой модели в CI автоматически гоняется golden dataset из сотен реальных и крайних кейсов. Для выявления галлюцинаций (groundedness / faithfulness) запускаем калиброванного LLM-судью в CI и асинхронно в фоне на выборке живого трафика, чтобы не тормозить ответ пользователю.',
    seniorTakeaways: [
      'Формат и инварианты гарантируйте кодом и JSON Schema, а не уговорами в промпте.',
      'Golden dataset в CI ловит деградации до выкладки в прод.',
      'LLM-as-a-Judge калибруется людьми и запускается асинхронно.',
    ],
    sampleStrongAnswer:
      'Чтобы исключить поломки парсера, я включу строгую JSON Schema и детерминированные проверки на сервере. В CI добавлю регрессионный прогон по golden dataset для каждого изменения промпта, а галлюцинации и опору на источники буду проверять через калиброванного LLM-as-a-Judge в CI и асинхронно в фоне на продакшн-трафике без блокировки пользователя.',
  },
  'ai-4': {
    topic: 'Агентский Tool Calling и бюджет контекста',
    personaPrompts: {
      'chill-cto':
        'Наш ИИ-агент зацикливается на вызовах инструментов, раздувает контекст логами и тратит по $2 за один запрос. Как сделать его надёжным и безопасным?',
      'strict-faang':
        'Почини ИИ-агента с бесконечными циклами, раздуванием контекста и $2 за запуск. Введи лимиты шагов/бюджета, сжатие контекста, self-healing ошибок и права.',
      'system-guru':
        'Определи границы безопасности и управления состоянием для автономного агента: защита от зацикливания, переполнения окна и небезопасных side-effects.',
    },
    concepts: [
      {
        label: 'Жёсткий лимит шагов/бюджета и детектор зацикливания',
        redFlagHint:
          'У цикла агента нет максимума итераций, бюджета токенов и защиты от повтора.',
        ruKeywords: ['лимит', 'шаг', 'бюджет', 'цикл', 'зацикл', 'огранич'],
      },
      {
        label: 'Сжатие контекста и суммаризация выводов инструментов',
        redFlagHint:
          'Сырые мегабайты ответов от API заливаются в историю без обрезки.',
        ruKeywords: ['сжат', 'суммар', 'обрез', 'контекст', 'истори'],
      },
      {
        label: 'Самовосстановление (self-healing) и строгая валидация схем',
        redFlagHint:
          'Ошибки параметров инструмента роняют агента вместо возврата подсказки модели.',
        ruKeywords: ['ошибк', 'восстанов', 'схем', 'инструмент', 'подсказ'],
      },
      {
        label: 'Подтверждение человеком (HITL) и минимальные права',
        redFlagHint:
          'Агент может выполнять опасные изменения без подтверждения и изоляции прав.',
        ruKeywords: ['подтвержд', 'человек', 'права', 'минимальн', 'привилег', 'песочниц'],
      },
    ],
    seniorAnswer:
      'Любой агентский цикл оборачивается в жёсткие лимиты: максимум 6–10 шагов, потолок бюджета токенов/долларов и детектор повторяющихся вызовов (один и тот же tool + args подряд -> принудительный выход или переключение стратегии). Вывод каждого инструмента обрезается и суммаризуется до компактной структуры, чтобы не раздувать контекст на 100k токенов. Валидация параметров идёт строго по схеме на сервере, а понятный текст ошибки возвращается модели для самоисправления. Опасные действия (удаление, оплата, мутации) требуют минимальных прав (least privilege) и обязательного подтверждения человеком (human-in-the-loop).',
    seniorTakeaways: [
      'Всегда ограничивайте число шагов, бюджет токенов и повторяющиеся вызовы.',
      'Сырые ответы инструментов очищайте и сжимайте до записи в контекст.',
      'Мутации и чувствительные действия защищайте принципом минимальных прав и HITL.',
    ],
    sampleStrongAnswer:
      'Я ограничу цикл агента жёстким лимитом шагов, бюджетом токенов и детектором зацикливания при одинаковых вызовах. Сырые ответы инструментов буду сжимать и суммаризовать, параметры проверять по строгой схеме с возвратом понятных ошибок для self-healing, а любые опасные действия закрою минимальными правами и подтверждением человеком (HITL).',
  },
  'ai-5': {
    topic: 'Fine-Tuning vs LoRA vs Prompting и экономика',
    personaPrompts: {
      'chill-cto':
        'Продакт хочет сразу дообучить (fine-tune) открытую модель на нашей базе знаний вместо промптов и RAG. Как аргументировать выбор и посчитать экономику?',
      'strict-faang':
        'Разбери компромиссы между Prompting+RAG и Fine-Tuning/LoRA. В каких задачах дообучение выигрывает, как готовить данные и считать полную стоимость (TCO)?',
      'system-guru':
        'Почему дообучение весов плохо подходит для динамических фактов? Сравни параметрическую память с непараметрическим поиском и операционные затраты.',
    },
    concepts: [
      {
        label: 'Fine-tuning учит стилю/формату, а НЕ динамическим фактам',
        redFlagHint:
          'Спутано обучение поведению с хранением актуальных фактов (для фактов нужен RAG).',
        ruKeywords: ['факт', 'стил', 'формат', 'поведен', 'знани'],
      },
      {
        label: 'Случаи, где LoRA / Fine-Tuning реально выигрывает',
        redFlagHint:
          'Не названы сценарии победы дообучения (доменный формат, сжатие промпта, классификация).',
        ruKeywords: ['дообуч', 'специфич', 'классифик', 'сжат', 'лора'],
      },
      {
        label: 'Подготовка чистого датасета и бейзлайн evals до обучения',
        redFlagHint:
          'Дообучение начинают без замера базового качества prompting+RAG и курирования данных.',
        ruKeywords: ['датасет', 'бейзлайн', 'замер', 'чист', 'подготов'],
      },
      {
        label: 'TCO и эксплуатация (GPU-хостинг, дрифт, переобучение)',
        redFlagHint:
          'Забыты затраты на выделенные GPU, мониторинг дрифта и переобучение при обновлениях.',
        ruKeywords: ['стоимост', 'хостинг', 'эксплуатац', 'дрифт', 'переобуч'],
      },
    ],
    seniorAnswer:
      'Сначала фиксируем ключевой принцип: fine-tuning (включая LoRA) учит модель стилю, строгому формату вывода или доменной логике, но плохо заменяет базу фактов — знания быстро устаревают, а модель всё равно галлюцинирует; для свежих фактов нужен RAG. Дообучение оправдано, когда у нас есть тысячи проверенных примеров, нужно убрать громоздкий few-shot промпт ради снижения латентности, или обучить компактную модель под узкий классификатор/парсер. Но до запуска обучения обязательно измеряем бейзлайн через Prompting+RAG и считаем полную стоимость владения (TCO): выделенный GPU-хостинг, инженерная поддержка, деградация при смене данных и регулярное переобучение.',
    seniorTakeaways: [
      'Сначала бейзлайн на Prompting + RAG, затем дообучение только под узкие пробелы.',
      'RAG — для динамических фактов и цитат; LoRA/FT — для стиля, скорости и компактных моделей.',
      'Считайте полную стоимость (GPU, поддержка, дрифт), а не только цену запуска обучения.',
    ],
    sampleStrongAnswer:
      'Fine-tuning и LoRA учат модель стилю и формату, но не заменяют базу знаний — для актуальных фактов нужен RAG. Сначала я построю бейзлайн через prompting + RAG и оценю его метриками. Дообучение имеет смысл для узких задач классификации, сжатия огромных промптов и экономии на больших объёмах, но обязательно с учётом TCO: курирования чистого датасета, GPU-хостинга, дрифта и переобучения.',
  },
};
