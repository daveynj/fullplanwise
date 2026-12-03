import { useEffect, useMemo, useRef, useState } from "react";
import { useQuery, useMutation } from "@tanstack/react-query";
import { Link, useLocation, useRoute, useSearch } from "wouter";
import { ArrowLeft, Check, Copy, ExternalLink, Radio } from "lucide-react";
import { Button } from "@/components/ui/button";
import { StudentLessonFinish } from "@/components/lesson/student-lesson-finish";
import { trackEvent } from "@/lib/analytics";
import { apiRequest } from "@/lib/queryClient";
import type { Lesson } from "@shared/schema";
import { isLastStageOfRoute } from "@shared/class-loop";
import {
  CLASS_LENGTHS,
  type ClassLength,
  classLink,
  readClassLengthParam,
  resolveInitialRoute,
  routeMinutes,
  stageById,
  stageMinutes,
  stagesInLesson,
  suggestedRoute,
} from "@shared/teaching-guide";

interface LiveStage {
  id: string;
  label: string;
  index: number;
  total: number;
  at: number;
}

const storageKey = (lessonId: number) => `pw-class-route-${lessonId}`;

function readSaved(lessonId: number): { length: ClassLength; route: string[] } | null {
  try {
    const raw = localStorage.getItem(storageKey(lessonId));
    if (!raw) return null;
    const saved = JSON.parse(raw);
    if (CLASS_LENGTHS.includes(saved?.length) && Array.isArray(saved?.route)) return saved;
  } catch {
    /* no saved route */
  }
  return null;
}

function formatClock(seconds: number) {
  const s = Math.max(0, Math.round(seconds));
  return `${Math.floor(s / 60)}:${String(s % 60).padStart(2, "0")}`;
}

/**
 * The teacher's presenter. The class screen (the lesson link, usually opened
 * by the student, who shares their screen and presses Next) shows only the
 * lesson. This page, open only on the teacher's computer, holds the route for
 * today's class length, how to run each stage, a stage timer and "We did this".
 * At the last stage of the route, a lesson made for a student swaps the timer
 * for "Class finished? We did this", then sending the student their page and
 * making their next lesson.
 */
export default function TeachPage() {
  const [, setLocation] = useLocation();
  const [, params] = useRoute("/teach/:id");
  const lessonId = Number(params?.id);
  const { data: lesson, isLoading, error } = useQuery<Lesson>({ queryKey: [`/api/lessons/${lessonId}`], enabled: !!lessonId });

  const content = useMemo(() => {
    if (!lesson?.content) return null;
    try {
      return typeof lesson.content === "string" ? JSON.parse(lesson.content) : lesson.content;
    } catch {
      return null;
    }
  }, [lesson]);
  const stages = useMemo(() => (content ? stagesInLesson(content, !!lesson?.grammarSpotlight) : []), [content, lesson]);

  const search = useSearch();
  const requestedLength = useMemo(() => readClassLengthParam(search), [search]);

  const [length, setLength] = useState<ClassLength>(() => requestedLength ?? 30);
  const [route, setRoute] = useState<string[] | null>(null);
  useEffect(() => {
    if (!stages.length || route) return;
    const initial = resolveInitialRoute(stages, requestedLength, readSaved(lessonId));
    setLength(initial.length);
    setRoute(initial.route);
  }, [stages, lessonId, route, requestedLength]);
  const activeRoute = route ?? [];
  useEffect(() => {
    if (!route) return;
    try {
      localStorage.setItem(storageKey(lessonId), JSON.stringify({ length, route }));
    } catch {
      /* private browsing: the route just isn't remembered */
    }
  }, [length, route, lessonId]);

  const chooseLength = (l: ClassLength) => {
    setLength(l);
    setRoute(suggestedRoute(stages, l));
    const nextParams = new URLSearchParams(search);
    nextParams.set("length", String(l));
    setLocation(`/teach/${lessonId}?${nextParams.toString()}`, { replace: true });
  };
  const toggleStage = (id: string) => {
    setRoute((r) => {
      const current = r ?? [];
      const next = current.includes(id) ? current.filter((x) => x !== id) : [...current, id];
      // keep lesson order
      return stages.map((s) => s.id).filter((x) => next.includes(x));
    });
  };
  const total = routeMinutes(stages, activeRoute, length);

  // Share by link, then build the class link with today's route.
  const [link, setLink] = useState<string | null>(null);
  const [copied, setCopied] = useState(false);
  const share = useMutation({
    mutationFn: async () => {
      const res = await apiRequest("POST", `/api/lessons/${lessonId}/share`);
      const { shareUrl } = (await res.json()) as { shareUrl: string };
      return `${window.location.origin}${classLink(shareUrl, activeRoute)}`;
    },
  });
  const getLink = async () => {
    const url = await share.mutateAsync();
    setLink(url);
    return url;
  };
  const copyLink = async () => {
    const url = await getLink();
    trackEvent("class_link_copied", { lesson_id: lessonId, class_length: length, stages: activeRoute.length });
    try {
      await navigator.clipboard.writeText(url);
      setCopied(true);
      setTimeout(() => setCopied(false), 2500);
    } catch {
      /* the link is shown below to copy by hand */
    }
  };
  const openClassScreen = async () => {
    const tab = window.open("about:blank", "_blank");
    const url = await getLink();
    trackEvent("class_screen_opened", { lesson_id: lessonId, class_length: length });
    if (tab) tab.location.href = url;
    else window.location.href = url;
  };

  // Follow the class screen.
  const { data: live } = useQuery<{ stage: LiveStage | null }>({
    queryKey: [`/api/class/${lessonId}/stage`],
    enabled: !!lesson,
    refetchInterval: 2000,
    refetchIntervalInBackground: true,
  });
  const stage = live?.stage ?? null;
  const seenAt = useRef<{ key: string; at: number } | null>(null);
  const [now, setNow] = useState(Date.now());
  // Once "We did this" is pressed at the end of class, the end-of-class panel
  // stays, even if the class screen goes back a stage.
  const [classEnded, setClassEnded] = useState(false);
  useEffect(() => {
    const t = setInterval(() => setNow(Date.now()), 1000);
    return () => clearInterval(t);
  }, []);
  if (stage) {
    const key = `${stage.id}:${stage.at}`;
    if (seenAt.current?.key !== key) seenAt.current = { key, at: Date.now() };
  }
  const guideStage = stage ? stageById(stage.id) : undefined;
  const stageSeconds = guideStage ? stageMinutes(guideStage, length) * 60 : 0;
  const elapsed = seenAt.current ? (now - seenAt.current.at) / 1000 : 0;
  const remaining = stageSeconds - elapsed;
  const routeStages = stages.filter((s) => activeRoute.includes(s.id));
  const posInRoute = stage ? routeStages.findIndex((s) => s.id === stage.id) : -1;
  const upNext = posInRoute >= 0 ? routeStages[posInRoute + 1] : routeStages[0];
  const atLastStage = isLastStageOfRoute(stage, routeStages.map((s) => s.id));

  const showClassEnd = !!lesson?.studentId && (atLastStage || classEnded);

  if (isLoading) {
    return <div className="min-h-screen flex items-center justify-center text-lg text-gray-600">Loading the lesson…</div>;
  }
  if (error || !lesson) {
    return (
      <div className="min-h-screen flex flex-col items-center justify-center gap-4 text-gray-700">
        <p className="text-lg">This lesson couldn’t be opened.</p>
        <Link href="/history" className="underline">Back to My Lessons</Link>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-slate-50">
      <header className="bg-brand-navy text-white">
        <div className="max-w-6xl mx-auto px-5 py-4 flex flex-wrap items-center gap-4">
          <Link href={`/lessons/${lesson.id}`} className="inline-flex items-center gap-2 text-white/80 hover:text-white">
            <ArrowLeft className="h-4 w-4" /> Lesson
          </Link>
          <div className="min-w-0 flex-1">
            <p className="text-xs uppercase tracking-wider text-brand-yellow">Your presenter · only you see this page</p>
            <h1 className="text-xl font-bold truncate">{lesson.title}</h1>
          </div>
          <span className="rounded-md bg-white/10 px-3 py-1 text-sm">CEFR {lesson.cefrLevel}</span>
        </div>
      </header>

      <main className="max-w-6xl mx-auto px-5 py-6 grid gap-6 lg:grid-cols-[minmax(0,1fr)_minmax(0,1.1fr)]">
        <section className="space-y-5" aria-labelledby="route-h">
          <div className="rounded-xl bg-white border border-slate-200 p-5">
            <h2 id="route-h" className="text-lg font-bold text-brand-navy">1. Today’s route</h2>
            <p className="text-sm text-gray-600 mt-1">
              The lesson is built for an hour. Pick your class length for a suggested route, then switch any stage on or off.
            </p>
            <div className="mt-3 flex flex-wrap items-center gap-2">
              {CLASS_LENGTHS.map((l) => (
                <button
                  key={l}
                  type="button"
                  onClick={() => chooseLength(l)}
                  aria-pressed={l === length}
                  className={`rounded-lg px-3 py-1.5 text-sm font-semibold border ${l === length ? "bg-brand-navy text-white border-brand-navy" : "bg-white text-brand-navy border-slate-300 hover:bg-slate-50"}`}
                >
                  {l} min
                </button>
              ))}
              <span className={`ml-auto text-sm font-semibold ${total > length ? "text-amber-700" : "text-gray-600"}`}>
                Route: {total} of {length} min
              </span>
            </div>
            <ul className="mt-4 divide-y divide-slate-100">
              {stages.map((s) => {
                const on = activeRoute.includes(s.id);
                return (
                  <li key={s.id}>
                    <label className="flex items-start gap-3 py-2 cursor-pointer">
                      <input type="checkbox" className="mt-1 h-4 w-4 accent-brand-navy" checked={on} onChange={() => toggleStage(s.id)} />
                      <span className="flex-1">
                        <span className={`font-semibold ${on ? "text-brand-navy" : "text-gray-400 line-through"}`}>{s.label}</span>
                        <span className="block text-sm text-gray-500">{s.guide}</span>
                      </span>
                      <span className="text-sm tabular-nums text-gray-500 whitespace-nowrap">{on ? `${stageMinutes(s, length)} min` : "skip"}</span>
                    </label>
                  </li>
                );
              })}
            </ul>
            <p className="mt-2 text-xs text-gray-500">Skipped stages stay in the lesson, so the student can review them after class.</p>
          </div>

          <div className="rounded-xl bg-white border border-slate-200 p-5">
            <h2 className="text-lg font-bold text-brand-navy">2. Start the class</h2>
            <p className="text-sm text-gray-600 mt-1">
              Send the class link before class. The student opens it, shares their screen and presses Next, so they set the pace. It shows only the lesson and today’s route.
            </p>
            <div className="mt-3 flex flex-wrap gap-2">
              <Button onClick={copyLink} disabled={share.isPending || !activeRoute.length} className="bg-brand-yellow text-brand-navy hover:bg-brand-yellow-light">
                {copied ? <Check className="h-4 w-4 mr-2" /> : <Copy className="h-4 w-4 mr-2" />}
                {copied ? "Copied" : "Copy the class link"}
              </Button>
              <Button variant="outline" onClick={openClassScreen} disabled={share.isPending || !activeRoute.length}>
                <ExternalLink className="h-4 w-4 mr-2" /> Open the class screen myself
              </Button>
            </div>
            <p className="mt-2 text-xs text-gray-500">Sharing your own screen instead? Open the class screen in a new tab and share that tab, not this one.</p>
            {link && (
              <input
                readOnly
                value={link}
                onFocus={(e) => e.currentTarget.select()}
                aria-label="Class link"
                className="mt-3 w-full rounded-md border border-slate-300 bg-slate-50 px-3 py-2 font-mono text-xs text-gray-700"
              />
            )}
            {share.isError && <p className="mt-2 text-sm text-red-700">The class link couldn’t be made. Check your connection and try again.</p>}
          </div>
        </section>

        <section className="lg:sticky lg:top-6 self-start rounded-xl bg-brand-navy text-white p-6 space-y-5" aria-live="polite" aria-labelledby="live-h">
          <div className="flex items-center gap-2 text-sm">
            <Radio className={`h-4 w-4 ${stage ? "text-emerald-400" : "text-white/50"}`} aria-hidden="true" />
            <h2 id="live-h" className="text-sm font-semibold">{stage ? "Following the class screen" : "Waiting for the class screen"}</h2>
          </div>
          {showClassEnd && lesson.studentId ? (
            <>
              {stage && (
                <p className="text-xs uppercase tracking-wider text-white/60">
                  Last stage of today’s route · {guideStage?.label ?? stage.label}
                </p>
              )}
              <div className="rounded-lg bg-white text-brand-navy">
                <StudentLessonFinish
                  lessonId={lesson.id}
                  studentId={lesson.studentId}
                  variant="class-end"
                  onDone={() => setClassEnded(true)}
                />
              </div>
            </>
          ) : stage ? (
            <>
              <div className="flex items-end justify-between gap-4">
                <div>
                  <p className="text-xs uppercase tracking-wider text-white/60">Now · stage {stage.index + 1} of {stage.total}</p>
                  <p className="text-3xl font-bold">{guideStage?.label ?? stage.label}</p>
                </div>
                {guideStage && (
                  <p className={`font-mono text-4xl tabular-nums ${remaining < 0 ? "text-amber-300" : ""}`} aria-label="Time left on this stage">
                    {remaining < 0 ? `+${formatClock(-remaining)}` : formatClock(remaining)}
                  </p>
                )}
              </div>
              {guideStage && <p className="rounded-lg bg-white/10 p-4 text-lg leading-relaxed">{guideStage.guide}</p>}
              <p className="text-sm text-white/70">
                {atLastStage ? "Last stage of today’s route." : upNext ? <>Up next: <strong className="text-white">{upNext.label}</strong> · {stageMinutes(upNext, length)} min</> : null}
              </p>
            </>
          ) : (
            <p className="text-white/80 leading-relaxed">
              When the class screen opens (the student’s link, or your own tab), this panel follows it: the stage, how to run it, and a timer.
              {routeStages[0] && <> The class starts with <strong className="text-white">{routeStages[0].label}</strong>.</>}
            </p>
          )}
          {lesson.studentId && !showClassEnd ? (
            <div className="rounded-lg bg-white text-brand-navy p-1">
              <StudentLessonFinish lessonId={lesson.id} studentId={lesson.studentId} />
            </div>
          ) : null}
        </section>
      </main>
    </div>
  );
}
