import type {
  InterviewQuestion,
  PersonaConfig,
  PersonaId,
  RoleConfig,
  RoleId,
} from '../types/interview';

export const ROLES: RoleConfig[] = [
  {
    id: 'frontend-react',
    label: 'Frontend React',
    shortLabel: 'Frontend React',
    levelTag: 'Senior / Staff UI',
    focusSummary: 'Concurrent rendering, state architecture, Core Web Vitals, accessibility',
  },
  {
    id: 'backend-node-go',
    label: 'Backend Node/Go',
    shortLabel: 'Backend Node/Go',
    levelTag: 'Senior Distributed',
    focusSummary: 'Concurrency models, rate limiting, SQL transactions, idempotency, p99 debugging',
  },
  {
    id: 'system-design',
    label: 'System Design',
    shortLabel: 'System Design',
    levelTag: 'Principal Architecture',
    focusSummary: 'Scale estimation, caching strategies, multi-region consistency, event pipelines',
  },
  {
    id: 'ai-engineer',
    label: 'AI Engineer',
    shortLabel: 'AI Engineer',
    levelTag: 'Applied LLM Systems',
    focusSummary: 'Production RAG, token latency, eval guardrails, agentic loops, unit economics',
  },
];

export const PERSONAS: PersonaConfig[] = [
  {
    id: 'chill-cto',
    name: 'Alex Rivera',
    badge: 'Chill Startup CTO 😎',
    emoji: '😎',
    title: 'Co-Founder & CTO · Series B',
    tagline: 'Pragmatic, product-minded, cares about shipping velocity and real trade-offs.',
    avatarUrl: '/src/assets/images/avatar_alex_warm_1796920045411.jpg',
    accentBg: 'bg-amber-200',
    cardAccentClass: 'bg-gradient-to-br from-amber-50/90 via-white to-orange-50/70',
    badgeClass: 'bg-[#FACC15] text-slate-900',
    strictnessMultiplier: 0.94,
    openingGreeting: (roleLabel) =>
      `Hey! Great to meet you. Keep it conversational—we care way more about how you reason through production ${roleLabel} trade-offs than textbook definitions. Let's jump right in.`,
  },
  {
    id: 'strict-faang',
    name: 'Marcus Vance',
    badge: 'Strict FAANG Lead 🔥',
    emoji: '🔥',
    title: 'Staff Software Engineer · BigTech',
    tagline: 'Relentless on edge cases, Big-O complexity, failure modes, and concrete numbers.',
    avatarUrl: '/src/assets/images/avatar_marcus_coral_1796920045176.jpg',
    accentBg: 'bg-rose-200',
    cardAccentClass: 'bg-gradient-to-br from-rose-50/90 via-white to-red-50/60',
    badgeClass: 'bg-[#F43F5E] text-white',
    strictnessMultiplier: 1.08,
    openingGreeting: (roleLabel) =>
      `Welcome. I'm going to hold a high bar for our ${roleLabel} loop today. Be precise—avoid hand-waving, state concrete failure modes, and justify every trade-off you propose.`,
  },
  {
    id: 'system-guru',
    name: 'Dr. Elena Rostova',
    badge: 'System Design Guru 🧠',
    emoji: '🧠',
    title: 'Principal Architect · Distributed Systems',
    tagline: 'Obsessed with invariants, bottlenecks, tail latency, and clean mental models.',
    avatarUrl: '/src/assets/images/avatar_elena_violet_1796920046053.jpg',
    accentBg: 'bg-violet-200',
    cardAccentClass: 'bg-gradient-to-br from-violet-50/90 via-white to-indigo-50/70',
    badgeClass: 'bg-[#4F46E5] text-white',
    strictnessMultiplier: 1.02,
    openingGreeting: (roleLabel) =>
      `Glad you're here. Think out loud from first principles for this ${roleLabel} session. I want to hear your mental model, invariants, and where the design breaks under load.`,
  },
];

export const QUESTION_BANK: Record<RoleId, InterviewQuestion[]> = {
  'frontend-react': [
    {
      id: 'fe-1',
      topic: 'Concurrent Rendering & INP',
      prompt:
        'A React data grid with 5,000 live-updating rows feels sluggish when users type into the filter input (INP > 350ms). How do you diagnose and fix it without breaking live updates?',
      personaPrompts: {
        'chill-cto':
          'Our customers are complaining that typing in our 5,000-row live table feels super laggy (INP over 350ms). How would you fix that fast without losing real-time updates?',
        'strict-faang':
          'Diagnose a React grid with 5,000 streaming rows where filter input INP exceeds 350ms. Walk me through profiling, scheduling priorities, and exact React APIs you would apply.',
        'system-guru':
          'Consider the browser main-thread budget during simultaneous user typing and 5,000-row state mutations. How do you decouple urgent input frames from non-urgent list reconciliation?',
      },
      keyConcepts: [
        {
          label: 'Urgent vs non-urgent updates (useTransition / useDeferredValue)',
          keywords: ['usetransition', 'usedeferredvalue', 'transition', 'concurrent', 'priority'],
          weight: 28,
          redFlagHint: 'Did not separate urgent input state from deferred list filtering via useTransition or useDeferredValue.',
        },
        {
          label: 'DOM virtualization / windowing',
          keywords: ['virtual', 'window', 'tanstack', 'react-window', 'viewport', 'dom nodes'],
          weight: 26,
          redFlagHint: 'Missed DOM virtualization (rendering 5,000 DOM rows instead of only visible viewport rows).',
        },
        {
          label: 'Profiler & INP measurement (React Profiler / Performance tab)',
          keywords: ['profiler', 'flamegraph', 'inp', 'long task', 'devtools', 'measure', 'performance'],
          weight: 22,
          redFlagHint: 'Skipped how to profile main-thread long tasks and identify commit vs render bottlenecks first.',
        },
        {
          label: 'Memoization / stable callbacks / Web Worker offloading',
          keywords: ['memo', 'usememo', 'usecallback', 'worker', 'debounce', 'throttle', 'batch'],
          weight: 24,
          redFlagHint: 'Omitted isolating row re-renders (React.memo / granular selectors) or offloading heavy filtering.',
        },
      ],
      seniorAnswer:
        'First, measure in Chrome Performance + React DevTools Profiler to split time between JS filtering, React render/commit, and browser layout/paint. Keep the controlled input state urgent and wrap the expensive filter state in `startTransition` or `useDeferredValue` so typing stays under 16ms. Pair that with row virtualization (rendering ~30 visible DOM rows via `@tanstack/react-virtual`), batch WebSocket ticks into `requestAnimationFrame` or throttled store commits, and move heavy sorting/filtering into a Web Worker if row transforms exceed ~10ms.',
      seniorCode: `const [query, setQuery] = useState('');
const deferredQuery = useDeferredValue(query);

const filteredRows = useMemo(
  () => filterRows(rows, deferredQuery),
  [rows, deferredQuery]
);`,
      seniorTakeaways: [
        'Measure main-thread Long Tasks (>50ms) before optimizing blindly.',
        'Decouple input responsiveness (useTransition/useDeferredValue) from list work.',
        'Virtualize rows so DOM layout cost stays O(viewport) instead of O(N).',
      ],
      sampleStrongAnswer:
        'First I would profile with React DevTools and Chrome Performance tab to confirm whether the 350ms INP comes from long JS tasks or layout thrashing. To keep typing instant, I would keep the input value urgent and pass a useDeferredValue or startTransition for the expensive filter calculation. Next, I would add DOM virtualization with TanStack Virtual so only 25 visible rows mount instead of 5,000 nodes, memoize row cells with stable callbacks, and batch incoming live updates.',
    },
    {
      id: 'fe-2',
      topic: 'Stale Closures & State Architecture',
      prompt:
        'Why do stale closures happen in React hooks with intervals or WebSocket listeners, and how do you architect subscriptions safely at scale?',
      personaPrompts: {
        'chill-cto':
          'Junior devs keep hitting weird bugs where a WebSocket handler reads old React state. Why does that happen and what pattern do you standardize on?',
        'strict-faang':
          'Explain the exact lexical scoping mechanism behind stale closures in useEffect subscriptions, and contrast ref-based patterns against useEffectEvent or external stores.',
        'system-guru':
          'Analyze subscription lifecycles in React when external push streams intersect with component render snapshots. How do you guarantee fresh reads without thrashing socket connections?',
      },
      keyConcepts: [
        {
          label: 'Lexical capture of render snapshot',
          keywords: ['closure', 'snapshot', 'lexical', 'render', 'dependency', 'deps', 'stale'],
          weight: 28,
          redFlagHint: 'Did not explain that effects capture state values from the specific render closure in which they were created.',
        },
        {
          label: 'Functional state updates (prev => ...)',
          keywords: ['functional update', 'prev', 'callback form', 'reducer', 'usedispatch', 'usereducer'],
          weight: 24,
          redFlagHint: 'Forgot functional updaters (`setState(prev => ...)`) or `useReducer` dispatch to avoid reading stale state.',
        },
        {
          label: 'Ref sync or useEffectEvent without re-subscribing',
          keywords: ['useref', 'ref', 'useeffectevent', 're-subscribe', 'reconnect', 'teardown'],
          weight: 26,
          redFlagHint: 'Did not address avoiding socket teardown/reconnect churn via a latest-callback ref or `useEffectEvent`.',
        },
        {
          label: 'External store / useSyncExternalStore',
          keywords: ['usesyncexternalstore', 'zustand', 'store', 'selector', 'cleanup', 'unsubscribe'],
          weight: 22,
          redFlagHint: 'Missed decoupling high-frequency socket state into an external store (`useSyncExternalStore`) + proper cleanup.',
        },
      ],
      seniorAnswer:
        'Each React render creates a new closure snapshot of state and props. If a `useEffect` registers a listener once (`[]`), that callback forever references render #0 variables. Adding state to the dependency array fixes freshness but tears down and re-opens the WebSocket on every state change. Instead, use functional updates (`setMessages(prev => ...)`) or `useReducer`, keep latest callbacks in a `useRef` (or `useEffectEvent`), or push socket events into an external store subscribed via `useSyncExternalStore`.',
      seniorCode: `const latestHandler = useRef(onMessage);
useLayoutEffect(() => {
  latestHandler.current = onMessage;
});

useEffect(() => {
  const unsub = socket.subscribe((evt) => latestHandler.current(evt));
  return unsub;
}, [socket]);`,
      seniorTakeaways: [
        'Every render has its own immutable lexical closure.',
        'Never tear down expensive sockets on every state tick.',
        'Prefer `useReducer`, latest-ref / `useEffectEvent`, or `useSyncExternalStore`.',
      ],
      sampleStrongAnswer:
        'Stale closures happen because each React render creates a new lexical snapshot of state, so a useEffect with an empty dependency array captures the initial state forever. If we add state to deps, the WebSocket tears down and reconnects on every tick. To fix this cleanly, I use functional state updates like setState(prev => ...) or useReducer, store the latest handler in a useRef updated in layout effect (or useEffectEvent), and for shared streams I move subscription state outside React using useSyncExternalStore with proper cleanup.',
    },
    {
      id: 'fe-3',
      topic: 'Race Conditions & Optimistic UI',
      prompt:
        'A user rapidly toggles a "Star Repository" button and switches search tabs while requests are in flight. How do you prevent out-of-order responses and broken optimistic rollbacks?',
      personaPrompts: {
        'chill-cto':
          'Users spam-click our Star button and switch tabs fast, causing UI state to flip backwards when slow API responses return. How do you make it rock solid?',
        'strict-faang':
          'Design race-condition-free async fetching and optimistic mutations. Cover AbortController, request sequencing, TanStack Query cancellation, and rollback semantics.',
        'system-guru':
          'How do you preserve linearizability in client UI state when network responses arrive out of order during concurrent user mutations?',
      },
      keyConcepts: [
        {
          label: 'Request cancellation (AbortController / ignore flag)',
          keywords: ['abortcontroller', 'abort', 'signal', 'cancel', 'ignore', 'stale request'],
          weight: 28,
          redFlagHint: 'Omitted `AbortController` or a cleanup ignore flag to discard stale in-flight search responses.',
        },
        {
          label: 'Optimistic snapshot & rollback on failure',
          keywords: ['optimistic', 'rollback', 'snapshot', 'previous', 'onmutate', 'onerror', 'revert'],
          weight: 28,
          redFlagHint: 'Did not describe capturing a pre-mutation snapshot to roll back safely when the server rejects.',
        },
        {
          label: 'Mutation serialization / debouncing / idempotency',
          keywords: ['queue', 'serialize', 'sequence', 'version', 'timestamp', 'idempotent', 'debounce', 'tanstack', 'react query'],
          weight: 24,
          redFlagHint: 'Missed serializing rapid toggles or using a request sequence/cache key reconciliation (`cancelQueries`).',
        },
        {
          label: 'Server reconciliation (invalidate / onSettled)',
          keywords: ['reconcile', 'invalidate', 'onsettled', 'refetch', 'source of truth'],
          weight: 20,
          redFlagHint: 'Forgot reconciling client cache with server truth (`invalidateQueries` / `onSettled`) after mutations settle.',
        },
      ],
      seniorAnswer:
        'For search/tab reads, pass an `AbortController` signal to `fetch` and abort on effect cleanup (or track a monotonic request ID so older responses are ignored). For rapid Star toggles, cancel outgoing refetches (`queryClient.cancelQueries`), snapshot the prior cache state, apply the optimistic toggle immediately, and serialize or coalesce concurrent toggles with a per-item mutation queue or server-side idempotency key. Always restore the snapshot in `onError` and reconcile with `invalidateQueries` in `onSettled`.',
      seniorTakeaways: [
        'Use `AbortController` or monotonic sequence IDs for out-of-order reads.',
        'Snapshot previous state before optimistic writes; roll back on error.',
        'Cancel active queries during optimistic mutations so stale fetches cannot overwrite optimistic state.',
      ],
      sampleStrongAnswer:
        'For search tab switches, I pass an AbortController signal into fetch and abort on cleanup so stale responses never overwrite newer tabs. For optimistic Star toggles, I cancel in-flight queries first, save a previous snapshot for rollback on error, serialize rapid clicks or send an idempotent target state, and reconcile with the server via invalidateQueries in onSettled.',
    },
    {
      id: 'fe-4',
      topic: 'Bundle Size, Hydration & Core Web Vitals',
      prompt:
        'Your Next.js / React dashboard has a 4.2s LCP and 900KB initial JS bundle. Walk through your systematic strategy to cut LCP below 1.8s.',
      personaPrompts: {
        'chill-cto':
          'Marketing is mad because our React app takes 4.2s to paint (900KB JS bundle). What are your highest-leverage fixes to get LCP under 1.8s this sprint?',
        'strict-faang':
          'Take a 900KB React bundle with 4.2s LCP down to <1.8s. Detail bundle analysis, code splitting, SSR/streaming, asset priority, and hydration cost.',
        'system-guru':
          'Decompose the critical rendering path of a 4.2s LCP React app. Which bottlenecks sit in network transfer, parse/eval, vs hydration?',
      },
      keyConcepts: [
        {
          label: 'Bundle inspection & route/component code splitting',
          keywords: ['bundle analyzer', 'lazy', 'dynamic import', 'code split', 'tree shaking', 'chunk'],
          weight: 26,
          redFlagHint: 'Did not mention inspecting bundle composition and lazy-loading heavy non-critical routes/charts.',
        },
        {
          label: 'Server Components / SSR / Streaming HTML',
          keywords: ['ssr', 'server component', 'rsc', 'streaming', 'suspense', 'ttfb', 'hydration'],
          weight: 26,
          redFlagHint: 'Missed moving non-interactive work to Server Components/SSR or streaming with Suspense to cut hydration JS.',
        },
        {
          label: 'LCP asset prioritization (preload, fetchpriority, image sizing)',
          keywords: ['preload', 'fetchpriority', 'webp', 'avif', 'srcset', 'font', 'critical css'],
          weight: 26,
          redFlagHint: 'Forgot prioritizing the actual LCP element (`fetchpriority="high"`, modern image formats, no lazy-loading LCP).',
        },
        {
          label: 'Waterfall elimination & caching',
          keywords: ['waterfall', 'cdn', 'cache', 'prefetch', 'parallel', 'barrel'],
          weight: 22,
          redFlagHint: 'Omitted eliminating client data-fetch waterfalls and barrel-file bloat.',
        },
      ],
      seniorAnswer:
        'Run bundle analysis (`rollup-plugin-visualizer` / `@next/bundle-analyzer`) to spot bloated dependencies (e.g., moment, icon barrel imports, heavy chart libs) and split heavy below-the-fold widgets via `React.lazy` / `next/dynamic`. Shift static layout and data-fetching into Server Components or streaming SSR with `<Suspense>` so the browser receives HTML immediately without shipping 900KB of hydration JS. Finally, ensure the LCP hero image/font is preloaded with `fetchpriority="high"` and never `loading="lazy"`, while eliminating sequential client fetch waterfalls.',
      seniorTakeaways: [
        'Inspect the bundle treemap first; barrel imports and heavy editors often hide 40% of weight.',
        'Never lazy-load the LCP image; mark it `fetchpriority="high"`.',
        'Stream SSR HTML and eliminate client-side fetch waterfalls.',
      ],
      sampleStrongAnswer:
        'I would start with bundle analyzer to remove bloated libraries and fix barrel imports, then code-split heavy charts and modals with React.lazy. To fix the 4.2s LCP, I would use SSR streaming with Suspense and Server Components to reduce hydration JavaScript, eliminate client fetch waterfalls by parallelizing data loads, and mark the LCP hero image with fetchpriority high and AVIF/WebP sizing without lazy loading.',
    },
    {
      id: 'fe-5',
      topic: 'Accessible Design Systems & Focus Management',
      prompt:
        'You are building a reusable Command Palette / Modal component from scratch in React. What keyboard, ARIA, and focus invariants must it enforce?',
      personaPrompts: {
        'chill-cto':
          'We are shipping a Cmd+K command palette across the app. What accessibility and keyboard details separate a polished Apple-grade modal from a buggy one?',
        'strict-faang':
          'Specify the complete WAI-ARIA and focus lifecycle requirements for a modal Command Palette—covering focus trapping, portals, inert background, and screen reader announcements.',
        'system-guru':
          'What state and DOM invariants must a composable Modal/Combobox primitive guarantee across portals, nested overlays, and assistive technologies?',
      },
      keyConcepts: [
        {
          label: 'Focus capture, trap, and restore on close',
          keywords: ['focus trap', 'restore', 'trigger', 'tab', 'shift+tab', 'initial focus', 'ref'],
          weight: 30,
          redFlagHint: 'Missed trapping Tab/Shift+Tab inside the dialog and restoring focus to the trigger element on close.',
        },
        {
          label: 'ARIA roles & labeling (role="dialog", aria-modal, aria-activedescendant)',
          keywords: ['role="dialog"', 'aria-modal', 'aria-labelledby', 'aria-activedescendant', 'combobox', 'listbox', 'aria'],
          weight: 26,
          redFlagHint: 'Omitted semantic `role="dialog"`, `aria-modal="true"`, or combobox `aria-activedescendant` navigation.',
        },
        {
          label: 'Escape key, backdrop click, and background inertness',
          keywords: ['escape', 'esc', 'inert', 'scroll lock', 'portal', 'backdrop'],
          weight: 24,
          redFlagHint: 'Forgot Escape dismissal, portal mounting, or marking background content `inert` for screen readers.',
        },
        {
          label: 'Live announcements & reduced motion',
          keywords: ['live', 'aria-live', 'reduced motion', 'prefers-reduced-motion', 'screen reader'],
          weight: 20,
          redFlagHint: 'Did not mention `aria-live` result count announcements or respecting `prefers-reduced-motion`.',
        },
      ],
      seniorAnswer:
        'Render via a React Portal at `document.body`, mark sibling app roots `inert` (and lock body scroll), and enforce `role="dialog"`, `aria-modal="true"`, and `aria-labelledby`. On open, save `document.activeElement` and focus the search input; trap `Tab`/`Shift+Tab` inside focusable children (or use `aria-activedescendant` for arrow-key list navigation in a `role="combobox"` + `role="listbox"`). Handle `Escape` cleanly without breaking IME composition (`e.isComposing`), announce result counts via an `aria-live="polite"` region, and restore focus to the opener on close.',
      seniorTakeaways: [
        'Always restore focus to the exact trigger button upon close.',
        'Keep DOM focus on the input while managing highlighted options via `aria-activedescendant`.',
        'Check `event.isComposing` before handling `Enter` or `Escape`.',
      ],
      sampleStrongAnswer:
        'A production Command Palette should mount in a portal, set role="dialog" and aria-modal="true" with aria-labelledby, and mark the background DOM inert. On open, save the trigger activeElement, move focus into the input, trap Tab and Shift+Tab inside the dialog, support Escape dismissal, use combobox/listbox with aria-activedescendant for arrow keys, announce filtered count with aria-live, and restore focus back to the trigger on close.',
    },
  ],

  'backend-node-go': [
    {
      id: 'be-1',
      topic: 'Concurrency: Node Event Loop vs Go Goroutines',
      prompt:
        'A Node.js API server experiences 2-second event loop lag whenever users export large CSV reports, starving health checks. Why does this happen, and how would you solve it in Node vs Go?',
      personaPrompts: {
        'chill-cto':
          'Every time someone exports a big CSV, our Node API freezes for 2 seconds and Kubernetes restarts the pod because health checks time out! How do we fix this?',
        'strict-faang':
          'Explain why CPU-bound CSV serialization blocks Node health checks, and compare Worker Threads / streaming in Node.js against Go goroutines + GOMAXPROCS scheduler.',
        'system-guru':
          'Contrast single-threaded event-loop cooperative scheduling in Node.js against Go M:N work-stealing scheduling under CPU-bound bursts.',
      },
      keyConcepts: [
        {
          label: 'Single-threaded JS event loop blocking',
          keywords: ['single thread', 'event loop', 'libuv', 'cpu-bound', 'blocking', 'main thread'],
          weight: 28,
          redFlagHint: 'Did not clearly identify that synchronous CPU-bound serialization starves the single JS event loop thread.',
        },
        {
          label: 'Node mitigation (Worker Threads / streams / async job queue)',
          keywords: ['worker thread', 'worker_threads', 'stream', 'chunk', 'pipeline', 'queue', 'bullmq', 'offload'],
          weight: 28,
          redFlagHint: 'Missed offloading CPU work to Worker Threads, streaming chunks, or moving exports to an async background worker.',
        },
        {
          label: 'Go M:N scheduler & preemption',
          keywords: ['goroutine', 'm:n', 'scheduler', 'preempt', 'gomaxprocs', 'os thread', 'parallel'],
          weight: 24,
          redFlagHint: 'Failed to explain how Go multiplexes goroutines across OS threads (M:N scheduler) with asynchronous preemption.',
        },
        {
          label: 'Backpressure & isolation of control plane',
          keywords: ['backpressure', 'health check', 'pool', 'semaphore', 'memory', 'bounded'],
          weight: 20,
          redFlagHint: 'Omitted bounding concurrency (worker pool / semaphore) and handling stream backpressure.',
        },
      ],
      seniorAnswer:
        'In Node.js, JS execution runs on a single main thread; synchronous CPU work (building huge CSV strings or JSON.stringify) starves the `libuv` event loop so `/healthz` timers never fire. Fix it in Node by streaming DB cursors directly through `stream.pipeline` with backpressure, offloading CPU-heavy formatting to a bounded `worker_threads` pool, or returning `202 Accepted` and generating the CSV in an async background job uploaded to S3. In Go, the M:N runtime scheduler multiplexes goroutines across `GOMAXPROCS` OS threads and supports asynchronous preemption—though you still must stream rows and cap concurrent exports with a worker pool to prevent OOM.',
      seniorTakeaways: [
        'Never block the Node.js event loop with large synchronous serialization.',
        'Prefer `stream.pipeline` or async `202 Accepted` background jobs for big exports.',
        'Go preempts CPU-bound goroutines, but memory and DB connection pools still need bounded concurrency.',
      ],
      sampleStrongAnswer:
        'Node runs JavaScript on a single thread, so CPU-bound CSV formatting blocks the event loop and delays health checks. In Node, I would stream database rows using stream.pipeline with backpressure, offload heavy serialization to a bounded worker_threads pool, or move large exports to an async queue returning 202 Accepted. In Go, the M:N scheduler preempts goroutines across GOMAXPROCS OS threads so health endpoints stay responsive, though we still need bounded worker pools to control memory.',
    },
    {
      id: 'be-2',
      topic: 'Distributed Rate Limiting & Graceful Shutdown',
      prompt:
        'Design a distributed rate limiter across 20 API instances using Redis, and explain how you handle graceful shutdown during Kubernetes rolling deploys.',
      personaPrompts: {
        'chill-cto':
          'We scaled to 20 API pods and a single tenant is hammering our endpoints. How do you enforce a clean distributed rate limit in Redis without adding much latency?',
        'strict-faang':
          'Implement an atomic distributed rate limiter in Redis across 20 pods. Choose an algorithm, prevent race conditions, handle Redis failure, and detail Kubernetes SIGTERM graceful draining.',
        'system-guru':
          'Analyze the consistency vs latency trade-off of distributed rate limiting in Redis, and trace every step of connection draining during pod termination.',
      },
      keyConcepts: [
        {
          label: 'Algorithm choice (Token Bucket / Sliding Window)',
          keywords: ['token bucket', 'sliding window', 'leaky bucket', 'fixed window', 'burst'],
          weight: 24,
          redFlagHint: 'Did not choose or justify Token Bucket vs Sliding Window (and Fixed Window boundary burst bugs).',
        },
        {
          label: 'Atomicity via Redis Lua script',
          keywords: ['lua', 'atomic', 'race condition', 'evalsha', 'pipeline', 'incr'],
          weight: 28,
          redFlagHint: 'Missed using a Redis Lua script so check-and-increment executes atomically without race conditions.',
        },
        {
          label: 'Fail-open/closed & local fallback resilience',
          keywords: ['fail open', 'fail-open', 'fallback', 'timeout', 'circuit breaker', '429', 'retry-after'],
          weight: 22,
          redFlagHint: 'Forgot Redis failure behavior (fail-open vs local in-memory fallback) and `429` + `Retry-After` headers.',
        },
        {
          label: 'Graceful shutdown (SIGTERM, readiness probe, in-flight drain)',
          keywords: ['sigterm', 'graceful', 'readiness', 'drain', 'prestop', 'keep-alive', 'in-flight'],
          weight: 26,
          redFlagHint: 'Omitted Kubernetes `SIGTERM` draining: failing readiness probe first, `preStop` propagation delay, and draining in-flight requests.',
        },
      ],
      seniorAnswer:
        'Use a Token Bucket or Sliding Window Counter implemented in an atomic Redis Lua script (`EVALSHA`) to eliminate check-then-set race conditions across all 20 pods, returning `429 Too Many Requests` with `Retry-After` headers. Wrap Redis calls with an aggressive timeout (~5ms) and fail open (or fall back to local per-pod limits) if Redis degrades. For graceful shutdown on `SIGTERM`: mark `/readyz` unhealthy immediately (plus a short `preStop` sleep so kube-proxy/LB removes the pod), stop accepting new HTTP connections (`server.close()`), wait for in-flight requests up to `terminationGracePeriodSeconds`, and then flush/close DB & Redis pools.',
      seniorTakeaways: [
        'Redis Lua scripts guarantee atomic read-modify-write for rate counters.',
        'Always define fail-open vs fail-closed policy when Redis is unreachable.',
        'Wait for endpoint propagation before closing sockets on `SIGTERM`.',
      ],
      sampleStrongAnswer:
        'I would use a Token Bucket or Sliding Window Counter in Redis executed via an atomic Lua script so concurrent requests across 20 pods have no race conditions, returning HTTP 429 with Retry-After. If Redis times out, fail-open with a local per-pod fallback avoids total outages. For Kubernetes graceful shutdown on SIGTERM, mark readiness false, use a preStop sleep for load balancer propagation, stop new connections, drain in-flight requests, and close DB pools cleanly.',
    },
    {
      id: 'be-3',
      topic: 'SQL Indexing, N+1 Queries & Deadlocks',
      prompt:
        'An order-processing endpoint slows down 10x under concurrency and occasionally throws PostgreSQL deadlock errors (`40P01`). How do you diagnose and eliminate both?',
      personaPrompts: {
        'chill-cto':
          'Checkout is slowing down 10x during flash sales and Postgres is throwing deadlock errors. Walk me through how you untangle this.',
        'strict-faang':
          'Debug a 10x slowdown + Postgres 40P01 deadlocks in a high-concurrency order endpoint. Cover EXPLAIN ANALYZE, N+1 removal, lock ordering, and isolation levels.',
        'system-guru':
          'Why do concurrent multi-row updates trigger circular lock wait graphs in Postgres, and how do query plans and lock acquisition order eliminate them?',
      },
      keyConcepts: [
        {
          label: 'EXPLAIN (ANALYZE, BUFFERS) & composite index order',
          keywords: ['explain', 'analyze', 'index', 'composite', 'seq scan', 'covering', 'b-tree'],
          weight: 26,
          redFlagHint: 'Did not mention inspecting `EXPLAIN ANALYZE` or composite index column ordering / missing foreign key indexes.',
        },
        {
          label: 'Eliminating N+1 queries (JOIN / IN batching)',
          keywords: ['n+1', 'batch', 'join', 'dataloader', 'in (', 'eager'],
          weight: 24,
          redFlagHint: 'Missed checking for N+1 query loops adding round-trip latency under load.',
        },
        {
          label: 'Consistent lock ordering to prevent deadlocks',
          keywords: ['lock order', 'sort', 'canonical', 'for update', 'skip locked', 'circular'],
          weight: 28,
          redFlagHint: 'Did not address canonical lock ordering (sorting IDs before `SELECT ... FOR UPDATE`) to break circular waits.',
        },
        {
          label: 'Short transactions & bounded retries',
          keywords: ['short transaction', 'retry', 'backoff', 'isolation', 'connection pool', 'pgbouncer'],
          weight: 22,
          redFlagHint: 'Forgot keeping transactions short (no external HTTP calls inside TX) and retrying transient `40P01` errors.',
        },
      ],
      seniorAnswer:
        'First check `pg_stat_statements` and `EXPLAIN (ANALYZE, BUFFERS)` for sequential scans or missing composite indexes, and eliminate N+1 loops using batched `WHERE id = ANY($1)` or `JOIN`s. Deadlocks (`40P01`) happen when Transaction A locks row 1 then row 2 while Transaction B locks row 2 then row 1. Eliminate them by always sorting entity IDs in a canonical ascending order before issuing `SELECT ... FOR UPDATE`, keeping external API calls strictly outside DB transactions, and adding bounded retry with jitter on serialization/deadlock codes.',
      seniorTakeaways: [
        'Canonical lock ordering prevents circular wait graphs mathematically.',
        'Never hold row locks while awaiting external network I/O.',
        'Use `EXPLAIN (ANALYZE, BUFFERS)` to verify index usage vs sequential scans.',
      ],
      sampleStrongAnswer:
        'I would inspect pg_stat_statements and run EXPLAIN ANALYZE to catch sequential scans, missing composite indexes, and N+1 query loops that I can replace with batched IN queries or joins. For Postgres 40P01 deadlocks, they occur when concurrent transactions acquire row locks in opposite orders, so I sort item IDs canonically before SELECT FOR UPDATE, move external HTTP calls outside the transaction to keep locks short, and add bounded retry with jitter.',
    },
    {
      id: 'be-4',
      topic: 'Idempotent Webhooks & Outbox Pattern',
      prompt:
        'Your billing service charges Stripe and must update Postgres and publish a Kafka event. How do you guarantee no double-charges and no lost events if the process crashes midway?',
      personaPrompts: {
        'chill-cto':
          'We cannot afford double-charging customers or losing billing events when a deploy or crash hits mid-request. How do you wire Stripe + Postgres + Kafka safely?',
        'strict-faang':
          'Design crash-safe, exactly-once business effects across Stripe, Postgres, and Kafka. Explain idempotency keys, transactional outbox, and consumer deduplication.',
        'system-guru':
          'Solve the dual-write problem between Postgres and Kafka alongside external Stripe side effects. Where do you anchor state transitions?',
      },
      keyConcepts: [
        {
          label: 'Idempotency key & unique DB constraint',
          keywords: ['idempotency', 'unique', 'constraint', 'dedup', 'key', 'double'],
          weight: 28,
          redFlagHint: 'Missed enforcing idempotency keys both on the Stripe API call and via a UNIQUE constraint in Postgres.',
        },
        {
          label: 'Dual-write problem & Transactional Outbox pattern',
          keywords: ['outbox', 'dual-write', 'dual write', 'same transaction', 'atomic', 'cdc', 'debezium'],
          weight: 30,
          redFlagHint: 'Did not identify the dual-write hazard or use the Transactional Outbox pattern (DB + outbox row in one TX).',
        },
        {
          label: 'External payment outside DB lock / state machine',
          keywords: ['state machine', 'pending', 'status', 'webhook', 'reconcile', 'external'],
          weight: 22,
          redFlagHint: 'Omitted modeling explicit payment state transitions (`pending` -> `succeeded`) instead of holding DB transactions open across Stripe HTTP.',
        },
        {
          label: 'At-least-once relay + idempotent Kafka consumers',
          keywords: ['at-least-once', 'consumer', 'retry', 'dlq', 'relay', 'poller'],
          weight: 20,
          redFlagHint: 'Forgot that outbox relays deliver at-least-once, requiring idempotent downstream Kafka consumers.',
        },
      ],
      seniorAnswer:
        'Never dual-write directly to Postgres and Kafka or hold a DB transaction open during a Stripe HTTP call. Persist an intent row with `status = PENDING` and a client `idempotency_key` (`UNIQUE` constraint). Call Stripe passing that same `idempotency_key` so retries never double-charge. On confirmation (or Stripe webhook), run a single atomic Postgres transaction that updates `status = PAID` and inserts an event into an `outbox` table. A CDC connector (Debezium) or poller publishes outbox rows to Kafka with at-least-once semantics, and Kafka consumers deduplicate on `event_id`.',
      seniorTakeaways: [
        'Use the Transactional Outbox pattern to solve the Postgres-to-Kafka dual-write problem.',
        'Anchor external Stripe retries with an immutable idempotency key.',
        'Pair at-least-once outbox delivery with idempotent consumers.',
      ],
      sampleStrongAnswer:
        'To avoid dual-write bugs and double charges, I first record a pending payment row with a unique idempotency key in Postgres, then call Stripe using that same idempotency key. Once confirmed or via webhook, a single Postgres transaction updates the order status and writes the event to an outbox table using the Transactional Outbox pattern. A Debezium CDC or relay worker publishes at-least-once to Kafka, where consumers deduplicate by event ID.',
    },
    {
      id: 'be-5',
      topic: 'Observability & p99 Latency Debugging',
      prompt:
        'Average API latency looks fine at 45ms, yet p99 spiked from 180ms to 3.4s after yesterday’s release. How do you isolate the root cause in production?',
      personaPrompts: {
        'chill-cto':
          'Dashboards say average latency is 45ms, so everyone thinks it is fine—except VIP users are hitting 3.4s p99 since yesterday. How do you hunt this down?',
        'strict-faang':
          'p99 regressed from 180ms to 3.4s while p50 stayed 45ms. Walk me through your production investigation using traces, histograms, GC/pool metrics, and tail amplification.',
        'system-guru':
          'Why do averages hide severe tail regressions, and how do you use distributed trace exemplars and saturation metrics to isolate a 3.4s p99 spike?',
      },
      keyConcepts: [
        {
          label: 'Trace exemplars & span waterfall breakdown',
          keywords: ['trace', 'opentelemetry', 'otel', 'span', 'exemplar', 'waterfall', 'correlation'],
          weight: 28,
          redFlagHint: 'Did not mention pulling slow trace exemplars (>3s) in OpenTelemetry to see which exact span stalled.',
        },
        {
          label: 'Connection pool / thread pool queuing saturation',
          keywords: ['connection pool', 'queue', 'saturation', 'pool wait', 'exhaust', 'timeout', 'semaphore'],
          weight: 26,
          redFlagHint: 'Missed checking DB/HTTP connection pool wait time and queuing effects under tail bursts.',
        },
        {
          label: 'GC pauses / cold starts / lock contention / retry storms',
          keywords: ['gc', 'garbage collection', 'cold start', 'lock', 'retry storm', 'fan-out', 'tail amplification'],
          weight: 24,
          redFlagHint: 'Omitted checking GC pauses, mutex/row lock contention, or downstream retry storms.',
        },
        {
          label: 'Release diff, tenant cardinality & continuous profiling',
          keywords: ['diff', 'deploy', 'canary', 'tenant', 'skew', 'hotkey', 'pprof', 'flamegraph'],
          weight: 22,
          redFlagHint: 'Forgot slicing p99 by endpoint/tenant (data skew) and correlating with yesterday’s deploy diff.',
        },
      ],
      seniorAnswer:
        'Averages mask bimodal distributions and tenant skew. I slice the p99 latency histogram by route, status code, and tenant ID to check if one heavy tenant or endpoint drives the spike, then inspect OpenTelemetry trace exemplars for requests >3s to isolate whether the time sits in application CPU, GC pause, downstream RPC, or DB connection pool acquisition (`pool_wait_ms`). Simultaneously diff yesterday’s release for new unpaginated queries, disabled timeouts causing retry storms, or fan-out calls without hedging.',
      seniorTakeaways: [
        'Inspect slow trace exemplars instead of staring at aggregate averages.',
        'Check connection pool wait time—queuing turns minor slowdowns into 3s tails.',
        'Always slice tail latency by route and tenant skew.',
      ],
      sampleStrongAnswer:
        'Averages hide bimodal spikes, so I first slice p99 by route and tenant to check for hot-tenant skew, then pull OpenTelemetry trace exemplars above 3 seconds to inspect the exact span waterfall. I look closely at DB connection pool wait time, garbage collection pauses, lock contention, or retry storms introduced in yesterday’s release diff, and use continuous profiling flamegraphs if CPU time spiked.',
    },
  ],

  'system-design': [
    {
      id: 'sd-1',
      topic: 'Real-Time Notification Fan-Out (10M DAU)',
      prompt:
        'Design a real-time notification and live-feed delivery system supporting 10M DAU and celebrity accounts with 5M followers. How do you handle fan-out without melting the database?',
      personaPrompts: {
        'chill-cto':
          'We are scaling to 10M daily users and a few mega-influencers with 5M followers just broke our feed pipeline. How do you architect fan-out cleanly?',
        'strict-faang':
          'Design a 10M DAU real-time notification + feed system. Do back-of-the-envelope QPS math, compare fan-out-on-write vs fan-out-on-read, and design the WebSocket/SSE gateway.',
        'system-guru':
          'Solve the celebrity fan-out asymmetry at 10M DAU while keeping p99 delivery under 500ms. Where do you draw the hybrid push-pull boundary?',
      },
      keyConcepts: [
        {
          label: 'Back-of-the-envelope capacity & QPS estimation',
          keywords: ['qps', 'rps', 'throughput', 'bandwidth', 'connections', 'memory', 'estimate', '10m'],
          weight: 22,
          redFlagHint: 'Skipped quantitative capacity/QPS and concurrent WebSocket connection sizing.',
        },
        {
          label: 'Hybrid Fan-out (Push for normal users, Pull for celebrities)',
          keywords: ['hybrid', 'fan-out', 'fanout', 'celebrity', 'push', 'pull', 'write', 'read'],
          weight: 30,
          redFlagHint: 'Did not propose Hybrid Fan-out (push-on-write for regular users, pull/merge-on-read for high-follower celebrities).',
        },
        {
          label: 'Async queue + partitioned delivery workers',
          keywords: ['kafka', 'queue', 'worker', 'partition', 'shard', 'redis', 'backpressure'],
          weight: 24,
          redFlagHint: 'Missed decoupling ingestion from fan-out workers via Kafka/SQS and Redis feed caches.',
        },
        {
          label: 'Stateful WebSocket/SSE edge gateways + presence routing',
          keywords: ['websocket', 'sse', 'gateway', 'pub/sub', 'presence', 'heartbeat', 'reconnect'],
          weight: 24,
          redFlagHint: 'Forgot how stateless workers route events to the specific WebSocket/SSE gateway holding a user’s TCP connection.',
        },
      ],
      seniorAnswer:
        'At 10M DAU (~2–3M concurrent sockets), terminate persistent WebSocket/SSE connections at horizontally scaled edge gateways backed by a Redis Pub/Sub or consistent-hashed routing table mapping `user_id -> gateway_id`. For feeds, pure push-on-write explodes on a 5M-follower celebrity (5M Redis writes per post). Use a Hybrid Fan-out: push via Kafka workers into per-user Redis timeline lists for accounts <50K followers, and keep celebrity posts in a separate celebrity store merged at read time. Protect clients on reconnect with jittered exponential backoff and `Last-Event-ID` cursor catch-up.',
      seniorTakeaways: [
        'Hybrid push/pull eliminates the 5M-follower celebrity write amplification cliff.',
        'Keep WebSocket gateways stateful-at-edge while backend services stay stateless via routing registries.',
        'Add jittered reconnect + cursor catch-up to survive gateway restarts.',
      ],
      sampleStrongAnswer:
        'First estimating load, 10M DAU gives around 2 to 3M concurrent WebSocket connections. I would terminate persistent WebSockets or SSE at edge gateways tracked via a Redis connection registry. For fan-out, pure push breaks when a 5M-follower celebrity posts, so I use Hybrid Fan-out: async Kafka workers push normal posts into Redis timelines, while celebrity posts are pulled and merged at read time, with jittered reconnect backoff.',
    },
    {
      id: 'sd-2',
      topic: 'Distributed Cache Invalidation & Thundering Herd',
      prompt:
        'A hot Redis cache key expires during peak traffic, sending 80,000 QPS directly to Postgres and cascading into an outage. How do you prevent cache stampedes and handle consistent hashing?',
      personaPrompts: {
        'chill-cto':
          'One popular cache key expired at noon and 80k req/sec slammed Postgres into a full outage. How do we make sure a cache stampede never happens again?',
        'strict-faang':
          'Eliminate cache stampedes (thundering herd) at 80k QPS, compare write-through vs cache-aside invalidation, and explain consistent hashing with virtual nodes.',
        'system-guru':
          'Design a stampede-proof distributed caching tier with minimal tail latency impact and balanced shard placement across dynamic Redis nodes.',
      },
      keyConcepts: [
        {
          label: 'Request coalescing / Singleflight',
          keywords: ['singleflight', 'coalesc', 'mutex', 'lock', 'one request', 'dedup'],
          weight: 28,
          redFlagHint: 'Missed `singleflight` / distributed lease locking so only 1 caller recomputes the expired key while others wait.',
        },
        {
          label: 'Stale-while-revalidate / Probabilistic early expiration / TTL jitter',
          keywords: ['jitter', 'stale-while-revalidate', 'early expiration', 'logical ttl', 'soft ttl', 'background refresh'],
          weight: 28,
          redFlagHint: 'Did not mention TTL jitter, logical soft-TTL background refresh, or serving stale-while-revalidate.',
        },
        {
          label: 'Consistent hashing + virtual nodes (vnodes)',
          keywords: ['consistent hashing', 'virtual node', 'vnode', 'ring', 'rebalance', 'hotkey'],
          weight: 24,
          redFlagHint: 'Omitted consistent hashing with virtual nodes to minimize key movement on node scaling and mitigate hot shards.',
        },
        {
          label: 'L1 in-process cache / read replicas / circuit breaking',
          keywords: ['l1', 'local cache', 'in-memory', 'negative cache', 'bloom', 'penetration'],
          weight: 20,
          redFlagHint: 'Forgot L1 in-process micro-caching for ultra-hot keys or Bloom filters against cache penetration.',
        },
      ],
      seniorAnswer:
        'Prevent the 80k QPS stampede with three layers: (1) Per-process `singleflight` request coalescing + a short Redis mutex/lease so only one worker queries Postgres on a miss; (2) Logical soft-TTL (`stale-while-revalidate`) with TTL jitter so background workers refresh hot keys *before* hard expiration while callers still get instant stale reads; (3) An L1 in-process micro-cache (1–2s TTL) for extreme hotkeys so Redis itself isn’t saturated. Across Redis shards, use consistent hashing with virtual nodes (100–200 vnodes/node) to keep key redistribution `O(K/N)` during scaling.',
      seniorTakeaways: [
        'Combine `singleflight` coalescing with soft-TTL background refresh.',
        'L1 in-memory micro-caches protect both Redis and Postgres from 80k QPS hotkeys.',
        'Virtual nodes prevent uneven shard load in consistent hashing rings.',
      ],
      sampleStrongAnswer:
        'To stop the 80k QPS thundering herd, I combine per-node singleflight request coalescing with a Redis lease so only one request hits Postgres, plus soft-TTL stale-while-revalidate with TTL jitter so hot keys refresh in the background before expiry. Adding a 1-second L1 in-memory micro-cache absorbs extreme hotkeys, and consistent hashing with virtual nodes keeps Redis shard rebalancing smooth.',
    },
    {
      id: 'sd-3',
      topic: 'Multi-Region Active-Active & Split-Brain',
      prompt:
        'Your fintech platform must survive an entire AWS region outage with RPO < 5 seconds and low latency in both US and EU. How do you design multi-region replication and prevent split-brain?',
      personaPrompts: {
        'chill-cto':
          'Enterprise customers are demanding active-active US + EU resilience with <5s RPO, even if us-east-1 goes down completely. How do we architect this without corrupting ledgers?',
        'strict-faang':
          'Design a US + EU multi-region architecture (RPO < 5s) with CAP theorem rigor. Address data residency, split-brain prevention, quorum/Raft, and conflict resolution.',
        'system-guru':
          'Reason through CAP and PACELC for a multi-region financial system. Where is strong consistency mandatory versus eventual consistency?',
      },
      keyConcepts: [
        {
          label: 'CAP / PACELC & strict vs eventual consistency boundaries',
          keywords: ['cap', 'pacelc', 'consistency', 'availability', 'partition', 'ledger', 'quorum'],
          weight: 26,
          redFlagHint: 'Did not clearly separate strongly consistent ledger writes from eventually consistent read/metadata paths.',
        },
        {
          label: 'Home-region sharding / Raft / Spanner-style consensus',
          keywords: ['home region', 'raft', 'paxos', 'spanner', 'cockroach', 'leader', 'fencing', 'epoch'],
          weight: 28,
          redFlagHint: 'Missed home-region ownership or distributed consensus (Raft/Paxos) with fencing tokens to prevent split-brain writes.',
        },
        {
          label: 'Data residency & geo-routing (Anycast / GeoDNS)',
          keywords: ['gdpr', 'residency', 'geodns', 'anycast', 'route 53', 'health check', 'failover'],
          weight: 22,
          redFlagHint: 'Omitted GeoDNS/Anycast routing and EU data residency constraints.',
        },
        {
          label: 'Conflict resolution & CRDTs / LWW hazards',
          keywords: ['split-brain', 'split brain', 'conflict', 'crdt', 'last write wins', 'idempotent'],
          weight: 24,
          redFlagHint: 'Forgot why naive Last-Write-Wins corrupts financial balances and how conflicts or failover are resolved.',
        },
      ],
      seniorAnswer:
        'For financial ledgers, naive multi-master async replication + Last-Write-Wins causes double-spends during split-brain. Use **home-region sharding** (EU accounts home in `eu-central-1`, US in `us-east-1`, satisfying GDPR residency and local <30ms writes) paired with synchronous cross-AZ Raft consensus within region and <5s async/semi-sync replication to a warm standby region—OR use a globally distributed NewSQL engine (CockroachDB/Spanner) with odd-node multi-region quorum and Raft leader leases. Prevent split-brain during automated DNS failover via strict quorum witnesses and monotonic fencing tokens.',
      seniorTakeaways: [
        'Never use naive async multi-master LWW on monetary balances.',
        'Home-region pinning gives local write latency + GDPR compliance.',
        'Fencing tokens and odd-node quorums prevent dual-leader split-brain.',
      ],
      sampleStrongAnswer:
        'Under CAP, financial balances cannot tolerate naive async multi-master Last-Write-Wins because split-brain causes double spends. I use home-region sharding—pinning EU users to EU and US users to US for GDPR residency and fast local writes—with cross-region Raft consensus or <5s replicated standby plus fencing tokens and odd-node quorum witnesses during GeoDNS failover.',
    },
    {
      id: 'sd-4',
      topic: 'High-Throughput Event Streaming & Exactly-Once',
      prompt:
        'Design an analytics + billing ingestion pipeline handling 200,000 events/sec with burst spikes up to 1M/sec. How do you guarantee ordering per tenant and avoid duplicate billing?',
      personaPrompts: {
        'chill-cto':
          'We are ingesting 200k events/sec (1M/sec spikes) for usage-based billing. How do you keep tenant ordering intact and never double-bill a customer?',
        'strict-faang':
          'Architect a 1M events/sec Kafka/streaming pipeline. Explain partitioning, hot-partition mitigation, backpressure, checkpointing, and end-to-end idempotent processing.',
        'system-guru':
          'Why is true end-to-end "exactly-once" a distributed myth, and how do you achieve effectively-once billing accuracy at 1M events/sec?',
      },
      keyConcepts: [
        {
          label: 'Partition key strategy & hot-tenant salting',
          keywords: ['partition', 'tenant', 'ordering', 'hot partition', 'salt', 'sharding'],
          weight: 26,
          redFlagHint: 'Missed partitioning by `tenant_id` for ordering and handling hot-partition skew (key salting / sub-keys).',
        },
        {
          label: 'Effectively-once (At-least-once + idempotent sink)',
          keywords: ['effectively-once', 'exactly-once', 'at-least-once', 'idempotent', 'dedup', 'event_id', 'upsert'],
          weight: 28,
          redFlagHint: 'Did not explain at-least-once delivery paired with idempotent deduplication (`event_id` / Flink checkpoints).',
        },
        {
          label: 'Burst buffering, batching & backpressure',
          keywords: ['buffer', 'batch', 'compression', 'lz4', 'zstd', 'backpressure', '429', 'autoscal'],
          weight: 24,
          redFlagHint: 'Omitted edge buffering, micro-batching/compression, or load shedding during 5x traffic bursts.',
        },
        {
          label: 'Schema registry, late events & DLQ',
          keywords: ['schema', 'watermark', 'late', 'dlq', 'dead letter', 'replay'],
          weight: 22,
          redFlagHint: 'Forgot schema evolution (Protobuf/Avro), event-time watermarks for late data, and Dead Letter Queues.',
        },
      ],
      seniorAnswer:
        'Ingest at stateless Go/Rust edge collectors using batched zstd-compressed writes into Kafka partitioned by `tenant_id` (adding a bounded sub-shard suffix for mega-tenants so one tenant doesn’t pin a single partition). True end-to-end exactly-once across external sinks is a myth; achieve **effectively-once** via Kafka at-least-once + Flink stateful windowing with RocksDB checkpoints + idempotent `UPSERT` / deduplication by `event_id` in ClickHouse/Postgres. Route malformed payloads to a DLQ and handle late events via event-time watermarks.',
      seniorTakeaways: [
        'Effectively-once = at-least-once transport + idempotent sink deduplication.',
        'Partition by `tenant_id` for ordering, with salted sub-shards for mega-tenants.',
        'Use event-time watermarks and DLQs for late or poison events.',
      ],
      sampleStrongAnswer:
        'Stateless collectors batch and compress events into Kafka partitioned by tenant_id for ordering, with sub-key salting for hot mega-tenants during 1M/sec spikes. Since true distributed exactly-once is brittle, we implement effectively-once: at-least-once Kafka plus Flink checkpoints and idempotent sink deduplication by event_id, alongside Schema Registry, event-time watermarks, and a Dead Letter Queue.',
    },
    {
      id: 'sd-5',
      topic: 'Multi-Tenant SaaS Isolation & Noisy Neighbors',
      prompt:
        'Your B2B SaaS serves 10,000 SMB customers and 20 huge enterprise tenants on shared infrastructure. One enterprise tenant’s heavy queries degrade everyone else. How do you fix noisy neighbors?',
      personaPrompts: {
        'chill-cto':
          'One whale enterprise account runs massive reports and slows down 10,000 other customers on our shared cluster. How do you isolate them cleanly without 10,000 separate databases?',
        'strict-faang':
          'Architect multi-tenant isolation across compute, queues, and storage for 10,000 SMBs + 20 enterprise tenants. Cover bulkhead isolation, fair-share queuing, and sharding tiers.',
        'system-guru':
          'How do you achieve predictable tenant SLOs across shared compute and database pools using bulkheads, weighted fair queuing, and tiered tenancy?',
      },
      keyConcepts: [
        {
          label: 'Tiered tenancy (Silo for whales, Pool for SMBs)',
          keywords: ['silo', 'pool', 'bridge', 'dedicated', 'tier', 'enterprise', 'shard'],
          weight: 28,
          redFlagHint: 'Missed proposing tiered tenancy (pooled multi-tenant for SMBs, dedicated siloed DB/shards for enterprise whales).',
        },
        {
          label: 'Bulkheads & per-tenant rate/concurrency limits',
          keywords: ['bulkhead', 'concurrency', 'semaphore', 'per-tenant', 'quota', 'token bucket', 'circuit'],
          weight: 26,
          redFlagHint: 'Did not include bulkhead worker pools and per-tenant concurrency limits to cap blast radius.',
        },
        {
          label: 'Weighted Fair Queuing / Shuffle Sharding',
          keywords: ['fair queue', 'shuffle shard', 'priority queue', 'starvation', 'weighted', 'scheduler'],
          weight: 24,
          redFlagHint: 'Omitted fair queuing or shuffle sharding to prevent one tenant from saturating shared worker queues.',
        },
        {
          label: 'Statement timeouts, read replicas & RLS security',
          keywords: ['statement_timeout', 'read replica', 'rls', 'row level security', 'tenant_id', 'cost'],
          weight: 22,
          redFlagHint: 'Forgot DB `statement_timeout`, routing heavy analytics to read replicas, or tenant isolation enforcement (RLS).',
        },
      ],
      seniorAnswer:
        'Adopt a **Pool + Silo hybrid model**: keep 10,000 SMBs on sharded pooled databases (enforcing `tenant_id` indexes + Postgres Row-Level Security) and migrate the 20 enterprise whales into dedicated siloed schemas/clusters. At the API and worker layer, enforce per-tenant concurrency bulkheads, **shuffle sharding** across worker pools, and Weighted Fair Queuing so a burst from Tenant A cannot starve Tenant B. Route heavy reporting queries to isolated read replicas with strict `statement_timeout` limits.',
      seniorTakeaways: [
        'Hybrid Pool (SMB) + Silo (Enterprise) balances cost and isolation.',
        'Shuffle sharding dramatically cuts shared-pool blast radius.',
        'Enforce per-tenant concurrency caps and DB `statement_timeout`.',
      ],
      sampleStrongAnswer:
        'I would adopt a tiered Pool plus Silo model: keep 10,000 SMBs on pooled sharded Postgres with Row-Level Security, and give the 20 enterprise tenants siloed dedicated databases. In compute and queues, I apply bulkheads with per-tenant concurrency caps, Weighted Fair Queuing, and shuffle sharding, while routing heavy reporting to dedicated read replicas with strict statement timeouts.',
    },
  ],

  'ai-engineer': [
    {
      id: 'ai-1',
      topic: 'Production RAG: Hybrid Search & Reranking',
      prompt:
        'Users complain your RAG assistant misses exact error codes (like `ERR_SSL_04`) and cites outdated docs despite high cosine similarity. How do you re-architect retrieval?',
      personaPrompts: {
        'chill-cto':
          'Our RAG bot gives confident answers using stale docs and completely misses exact error codes like ERR_SSL_04. How do you upgrade our retrieval pipeline?',
        'strict-faang':
          'Fix semantic-only RAG failure on exact identifiers (`ERR_SSL_04`) and stale documents. Cover hybrid BM25+dense search, RRF, cross-encoder reranking, and metadata filtering.',
        'system-guru':
          'Why do dense embeddings fail on high-entropy alphanumeric tokens, and how do you compose multi-stage retrieval with precision-latency budgets?',
      },
      keyConcepts: [
        {
          label: 'Hybrid Search (Dense Vectors + Sparse BM25/Lexical) + RRF',
          keywords: ['hybrid', 'bm25', 'sparse', 'lexical', 'rrf', 'reciprocal rank', 'keyword'],
          weight: 30,
          redFlagHint: 'Did not combine dense vector search with sparse lexical/BM25 search (e.g., fused with Reciprocal Rank Fusion) for exact error codes.',
        },
        {
          label: 'Two-stage Cross-Encoder Reranking',
          keywords: ['rerank', 'cross-encoder', 'cohere', 'bge', 'two-stage', 'top-k'],
          weight: 26,
          redFlagHint: 'Missed adding a cross-encoder reranker on top-50 candidates before feeding top-5 into the LLM context.',
        },
        {
          label: 'Metadata filtering & temporal/version freshness',
          keywords: ['metadata', 'filter', 'version', 'timestamp', 'freshness', 'ttl', 'incremental', 'acl'],
          weight: 24,
          redFlagHint: 'Forgot metadata pre-filtering (`version`, `updated_at`, `deprecated=false`) and incremental re-indexing for stale docs.',
        },
        {
          label: 'Semantic / structure-aware chunking + citations',
          keywords: ['chunk', 'parent-child', 'small-to-big', 'overlap', 'citation', 'grounding'],
          weight: 20,
          redFlagHint: 'Omitted structure-aware chunking (headers/code blocks intact) or grounded citation verification.',
        },
      ],
      seniorAnswer:
        'Dense embeddings compress semantics and smear exact alphanumeric tokens like `ERR_SSL_04`. Switch to **Hybrid Search**: run dense embeddings in parallel with sparse BM25 (or SPLADE), and merge results using Reciprocal Rank Fusion (RRF). Apply mandatory metadata pre-filters (`status = active`, `version`, ACL permissions) to purge outdated docs before scoring, and pass the top 50 fused chunks through a fast **cross-encoder reranker** to select the top 5–8 chunks. Pair this with structure-aware chunking (preserving Markdown/code blocks) and an incremental CDC indexing pipeline.',
      seniorTakeaways: [
        'Dense vectors alone fail on exact codes, SKUs, and IDs—always pair with BM25.',
        'Retrieve wide (top 50 via RRF), then rerank narrow (top 5 via cross-encoder).',
        'Enforce doc freshness and ACLs via metadata pre-filtering, not post-hoc prompting.',
      ],
      sampleStrongAnswer:
        'Dense embeddings smear exact alphanumeric tokens like ERR_SSL_04, so I would switch to Hybrid Search combining dense vectors with sparse BM25 lexical search fused via Reciprocal Rank Fusion. To eliminate stale docs, I add metadata pre-filters on version and active status plus incremental re-indexing, then run a two-stage cross-encoder reranker over the top 50 candidates with structure-aware chunking.',
    },
    {
      id: 'ai-2',
      topic: 'LLM Latency, Streaming & Model Routing',
      prompt:
        'Your AI copilot takes 6.5s Time-to-First-Token (TTFT) and costs $1,400/day on a frontier model. How do you drop TTFT under 800ms and cut inference spend by 60%?',
      personaPrompts: {
        'chill-cto':
          'Our LLM bill just hit $1,400/day and users wait 6.5 seconds before seeing the first word! How do we make it snappy and slash costs?',
        'strict-faang':
          'Optimize an LLM pipeline from 6.5s TTFT and $1,400/day down to <800ms TTFT and -60% cost. Cover prompt caching, semantic routing, streaming, and KV cache mechanics.',
        'system-guru':
          'Analyze the prefill vs decode bottlenecks behind a 6.5s TTFT and design a tiered model router with prefix caching.',
      },
      keyConcepts: [
        {
          label: 'Tiered Model Routing / Cascading (Lite vs Frontier)',
          keywords: ['routing', 'router', 'tier', 'cascade', 'lightweight', 'flash', 'classifier'],
          weight: 28,
          redFlagHint: 'Missed routing simple/classification tasks to fast lightweight models while reserving frontier models for hard reasoning.',
        },
        {
          label: 'Prompt / Prefix KV Caching',
          keywords: ['prompt cache', 'prompt caching', 'prefix cache', 'prefix caching', 'kv cache', 'kv prompt', 'static prefix', 'system prompt'],
          weight: 26,
          redFlagHint: 'Did not leverage Prefix/Prompt Caching (keeping static instructions/tools at the start of prompts to cut prefill latency & cost).',
        },
        {
          label: 'SSE Streaming & compact context budgets',
          keywords: ['stream', 'sse', 'ttft', 'token', 'compact', 'trim', 'truncat', 'speculative'],
          weight: 24,
          redFlagHint: 'Forgot streaming tokens via SSE, trimming bloated prompt context, or bounding thinking tokens for simple turns.',
        },
        {
          label: 'Semantic response cache & batching',
          keywords: ['semantic cache', 'redis', 'cache', 'batch', 'async', 'eval'],
          weight: 22,
          redFlagHint: 'Omitted semantic caching for recurring FAQ queries or async batch APIs for non-interactive workloads.',
        },
      ],
      seniorAnswer:
        'A 6.5s TTFT screams bloated prefill prompts + uncached frontier calls. First, stream responses via SSE and restructure prompts so static system instructions, schemas, and few-shot examples sit at the very front to hit **Prefix/Prompt Caching** (cutting prefill latency and input token cost dramatically). Second, introduce a **semantic/complexity router** (or lightweight classifier) that sends 70–80% of routine requests to a fast flash-tier model while escalating only complex multi-step reasoning to a frontier model. Third, add an exact + semantic cache in Redis for common queries and trim redundant RAG context.',
      seniorTakeaways: [
        'Place static instructions first and dynamic user data last to maximize KV prefix cache hits.',
        'Route 75%+ of simple turns to fast flash models to slash both TTFT and spend.',
        'Stream via SSE and monitor TTFT separately from total generation time.',
      ],
      sampleStrongAnswer:
        'To get TTFT under 800ms and cut costs by 60%, I first enable SSE streaming and reorder prompts so static system rules sit at the prefix to trigger KV prompt caching. Second, I build a model router that sends 75% of routine queries to a fast lightweight flash model and reserves heavy frontier models for complex reasoning. Finally, I trim bloated RAG context and add a semantic Redis cache for frequent queries.',
    },
    {
      id: 'ai-3',
      topic: 'Evals, Hallucination Guardrails & LLM-as-a-Judge',
      prompt:
        'How do you prevent prompt regressions before shipping changes and detect hallucinations in production without slowing down user responses?',
      personaPrompts: {
        'chill-cto':
          'Last week someone tweaked a system prompt and silently broke JSON formatting for 20% of users. How do you set up bulletproof AI evals?',
        'strict-faang':
          'Design an end-to-end LLM evaluation CI/CD pipeline and async production guardrail system. Cover golden datasets, deterministic assertions, LLM-as-a-Judge bias, and faithfulness metrics.',
        'system-guru':
          'How do you build statistical confidence in non-deterministic LLM outputs across CI gates and live production telemetry?',
      },
      keyConcepts: [
        {
          label: 'Golden dataset + CI regression gate',
          keywords: ['golden', 'dataset', 'ci', 'regression', 'benchmark', 'test suite', 'eval'],
          weight: 28,
          redFlagHint: 'Did not propose a curated golden eval dataset running automatically in CI on every prompt/model change.',
        },
        {
          label: 'Deterministic checks + Structured Schema validation',
          keywords: ['schema', 'json', 'deterministic', 'regex', 'assertion', 'unit test', 'pydantic', 'zod'],
          weight: 24,
          redFlagHint: 'Missed fast deterministic assertions (JSON schema / Zod validation, refusal checks, citation existence) before LLM judges.',
        },
        {
          label: 'LLM-as-a-Judge (Faithfulness / Groundedness) & calibration',
          keywords: ['judge', 'faithfulness', 'grounded', 'hallucination', 'rubric', 'bias', 'human'],
          weight: 26,
          redFlagHint: 'Omitted faithfulness/groundedness scoring against retrieved context or calibrating LLM-as-a-Judge against human labels.',
        },
        {
          label: 'Async / non-blocking production monitoring & shadow evals',
          keywords: ['async', 'shadow', 'sample', 'latency', 'guardrail', 'non-blocking', 'canary'],
          weight: 22,
          redFlagHint: 'Forgot running heavy hallucination judges asynchronously on sampled traffic so user-facing latency stays untouched.',
        },
      ],
      seniorAnswer:
        'Separate fast synchronous structural gates from deeper async quality evals. In CI, block prompt/model merges against a versioned **golden dataset** (100–500 curated edge cases) using: (1) deterministic checks (strict JSON `responseSchema`, citation ID existence, PII/toxicity filters); and (2) rubric-based **LLM-as-a-Judge** scoring *Faithfulness* (claim supported by retrieved context?) and *Relevance*, calibrated against human-labeled ground truth to avoid verbosity/position bias. In production, enforce fast deterministic/regex guardrails inline (<10ms) and run LLM faithfulness judges **asynchronously** on sampled traces.',
      seniorTakeaways: [
        'Use strict `responseSchema` + deterministic assertions first—they cost zero tokens.',
        'Calibrate LLM-as-a-Judge rubrics against human ground truth.',
        'Run heavy production faithfulness evals asynchronously off the critical path.',
      ],
      sampleStrongAnswer:
        'I treat prompts like code with a CI regression gate backed by a versioned golden dataset of real edge cases. First I run fast deterministic assertions and strict JSON schema validation, then an LLM-as-a-Judge calibrated against human labels to score faithfulness against retrieved context and catch hallucinations. In production, cheap guardrails run inline while heavier hallucination judges evaluate sampled traces asynchronously without adding latency.',
    },
    {
      id: 'ai-4',
      topic: 'Agentic Tool Calling & Context Budgets',
      prompt:
        'Your coding/support agent enters infinite tool-calling loops and overflows its context window after 12 turns. How do you harden agent reliability?',
      personaPrompts: {
        'chill-cto':
          'Our AI agent gets stuck calling the same search tool 15 times in a row and blows up its context window. How do you make agents production-safe?',
        'strict-faang':
          'Harden an autonomous tool-calling agent against infinite loops, malformed tool arguments, context bloat, and destructive side-effects.',
        'system-guru':
          'Design bounded state-machine control and context memory compaction for multi-step agentic tool loops.',
      },
      keyConcepts: [
        {
          label: 'Step/budget caps & loop detection',
          keywords: ['max step', 'max turn', 'iteration', 'budget', 'loop detection', 'circuit breaker', 'timeout'],
          weight: 28,
          redFlagHint: 'Missed hard iteration caps, token budgets, and detecting repeated identical tool-call signatures.',
        },
        {
          label: 'Context compaction & tool output summarization',
          keywords: ['compaction', 'summarize', 'sliding window', 'trim', 'scratchpad', 'truncate', 'memory'],
          weight: 26,
          redFlagHint: 'Did not address truncating/summarizing huge tool payloads before appending them to message history.',
        },
        {
          label: 'Self-healing tool error feedback & schema validation',
          keywords: ['schema', 'validation', 'error message', 'retry', 'recoverable', 'zod', 'feedback'],
          weight: 24,
          redFlagHint: 'Omitted returning structured, actionable validation errors back to the model so it can self-correct arguments.',
        },
        {
          label: 'Human-in-the-loop / least-privilege permissions',
          keywords: ['human-in-the-loop', 'approval', 'confirm', 'read-only', 'permission', 'sandbox', 'idempotent'],
          weight: 22,
          redFlagHint: 'Forgot requiring explicit user confirmation or sandboxing before destructive write/mutation tools.',
        },
      ],
      seniorAnswer:
        'Wrap the agent loop in an explicit state machine with strict `maxSteps` (e.g. 8), wall-clock timeout, and **loop detection** (if the model emits the same `(toolName, argsHash)` twice, inject a system hint or abort gracefully). Validate every tool call with strict schemas and feed crisp, actionable error messages back when arguments fail so the LLM self-corrects rather than crashing. Bound context growth by capping raw tool outputs (storing full blobs in an artifact ID and returning summaries) plus rolling history compaction, and require **human-in-the-loop confirmation** for any mutating/destructive action.',
      seniorTakeaways: [
        'Enforce hard `maxSteps`, token budgets, and duplicate-call circuit breakers.',
        'Truncate or summarize verbose tool outputs—never dump raw 50KB logs into chat history.',
        'Gate destructive mutations behind explicit human confirmation.',
      ],
      sampleStrongAnswer:
        'I wrap the agent in a bounded state machine with hard maxSteps, token budgets, and duplicate tool-call hash detection to break infinite loops. To prevent context overflow, I truncate huge tool outputs, save raw blobs externally by reference, and summarize older turns. Tool arguments are schema-validated with actionable error feedback for self-correction, and destructive tools require human-in-the-loop approval.',
    },
    {
      id: 'ai-5',
      topic: 'Fine-Tuning vs LoRA vs Prompting & Unit Economics',
      prompt:
        'Leadership wants to fine-tune an open-weights model to "teach it our company docs" and save money. When should you push back vs actually fine-tune with LoRA?',
      personaPrompts: {
        'chill-cto':
          'The CEO read a blog post and wants us to fine-tune Llama on all our company docs so it stops making mistakes. How do you advise them?',
        'strict-faang':
          'Contrast Prompt Engineering, RAG, and LoRA/full Fine-Tuning across knowledge injection, style/format adherence, latency, and total cost of ownership.',
        'system-guru':
          'Explain why fine-tuning weights is the wrong abstraction for dynamic factual knowledge, and define the exact criteria where LoRA wins.',
      },
      keyConcepts: [
        {
          label: 'Fine-tuning teaches style/format/behavior, NOT dynamic facts',
          keywords: ['style', 'format', 'behavior', 'rag', 'knowledge', 'stale', 'dynamic', 'hallucinat'],
          weight: 30,
          redFlagHint: 'Did not clarify that fine-tuning teaches *form/behavior* while RAG handles mutable *factual knowledge*.',
        },
        {
          label: 'Criteria where LoRA / Fine-Tuning actually wins',
          keywords: ['lora', 'qlora', 'distill', 'domain', 'tool call', 'latency', 'compact prompt', 'consistent'],
          weight: 26,
          redFlagHint: 'Missed valid fine-tuning use cases (distilling frontier behavior into a small fast model, strict domain syntax/JSON, removing huge few-shot prompts).',
        },
        {
          label: 'Data curation & eval baseline before training',
          keywords: ['eval', 'baseline', 'data quality', 'curate', 'synthetic', 'label', 'overfit'],
          weight: 22,
          redFlagHint: 'Forgot proving a prompt+RAG baseline first and curating clean, verified training pairs.',
        },
        {
          label: 'TCO & operational overhead (GPU hosting, drift, retraining)',
          keywords: ['tco', 'gpu', 'hosting', 'serverless', 'throughput', 'retrain', 'maintenance', 'cost'],
          weight: 22,
          redFlagHint: 'Omitted total cost of ownership: dedicated GPU hosting often costs MORE than serverless API tokens below high sustained QPS.',
        },
      ],
      seniorAnswer:
        'Push back firmly on fine-tuning for company docs: weights cannot be easily updated, deleted for permissions/GDPR, or cited, and models still hallucinate memorized facts. Use **RAG** for dynamic knowledge and ACLs. Fine-tuning (specifically **LoRA/QLoRA** distillation) shines only *after* prompt+RAG baselines plateau—when you need a smaller, lower-latency model to internalize a strict domain schema, specialized syntax, or tone without paying for 4,000-token few-shot prompts. Also model TCO honestly: self-hosting dedicated GPUs only beats serverless token APIs once utilization stays high 24/7.',
      seniorTakeaways: [
        'RAG = mutable facts + citations + ACLs; Fine-tuning = behavior, tone, and compressed prompts.',
        'Always establish a Prompt + RAG + Eval baseline before touching training jobs.',
        'Account for 24/7 GPU hosting & MLOps TCO versus pay-per-token APIs.',
      ],
      sampleStrongAnswer:
        'I would push back on fine-tuning for company docs because weights go stale quickly, cannot enforce document ACL permissions, and still hallucinate facts; RAG is the right tool for dynamic knowledge and citations. LoRA fine-tuning makes sense only after prompt and RAG evals plateau—for distilling a smaller model on strict domain formatting or replacing huge few-shot prompts—and only if sustained traffic justifies GPU hosting TCO.',
    },
  ],
};
