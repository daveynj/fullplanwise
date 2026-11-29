import { useQuery } from "@tanstack/react-query";
import { Target } from "lucide-react";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";

interface ActivationStep {
  key: string;
  label: string;
  count: number;
  percent: number;
}

interface ActivationReport {
  cohorts: Array<{ key: string; label: string; steps: ActivationStep[] }>;
  signupDatesEstimated: boolean;
}

interface ScoreboardSummary {
  signups: { last7Days: number; bySourceLast7Days: Array<{ source: string; signups: number }> };
  teaching: {
    weeklyTeachingTeachers: number;
    teachersTaught3PlusWeeks: number;
    thirdLessonSameStudent: { studentsAllTime: number; studentsNewThisWeek: number };
  };
}

/**
 * How far teachers get towards PlanWise's main benefit: a second lesson for
 * the same student that builds on their word list. Counts only.
 */
export function ActivationFunnelCard() {
  const { data, isLoading, isError } = useQuery<ActivationReport>({ queryKey: ["/api/admin/activation"] });
  const { data: board } = useQuery<ScoreboardSummary>({ queryKey: ["/api/admin/scoreboard"] });

  return (
    <Card>
      <CardHeader>
        <CardTitle className="flex items-center gap-2">
          <Target className="h-5 w-5" />
          Activation: do teachers reach a second lesson for the same student?
        </CardTitle>
      </CardHeader>
      <CardContent>
        {isLoading ? (
          <div className="h-40 animate-pulse rounded bg-gray-100" />
        ) : isError || !data ? (
          <p className="text-sm text-red-700">The activation report could not be loaded.</p>
        ) : (
          <>
            <div className="overflow-x-auto">
              <table className="w-full text-sm">
                <thead>
                  <tr className="border-b text-left">
                    <th className="py-2 pr-4 font-semibold">Step</th>
                    {data.cohorts.map((c) => (
                      <th key={c.key} className="py-2 pr-4 font-semibold">{c.label}</th>
                    ))}
                  </tr>
                </thead>
                <tbody>
                  {data.cohorts[0]?.steps.map((step, i) => (
                    <tr key={step.key} className="border-b last:border-0">
                      <td className="py-2 pr-4">{step.label}</td>
                      {data.cohorts.map((c) => {
                        const s = c.steps[i];
                        return (
                          <td key={c.key} className="py-2 pr-4 tabular-nums">
                            {s.count}
                            {i > 0 && <span className="ml-1 text-gray-500">({s.percent}%)</span>}
                          </td>
                        );
                      })}
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
            {board && (
              <div className="mt-4 grid gap-3 border-t pt-4 text-sm sm:grid-cols-2">
                <ul className="space-y-1">
                  <li>
                    Teachers who marked a lesson done in the last 7 days:{" "}
                    <strong className="tabular-nums">{board.teaching.weeklyTeachingTeachers}</strong>
                  </li>
                  <li>
                    Teachers who marked lessons done in 3 or more different weeks:{" "}
                    <strong className="tabular-nums">{board.teaching.teachersTaught3PlusWeeks}</strong>
                  </li>
                  <li>
                    Students with a 3rd lesson:{" "}
                    <strong className="tabular-nums">{board.teaching.thirdLessonSameStudent.studentsAllTime}</strong>
                    <span className="ml-1 text-gray-500">
                      ({board.teaching.thirdLessonSameStudent.studentsNewThisWeek} new this week)
                    </span>
                  </li>
                </ul>
                <div>
                  <p className="font-semibold">
                    New sign-ups in the last 7 days by source ({board.signups.last7Days})
                  </p>
                  {board.signups.bySourceLast7Days.length === 0 ? (
                    <p className="text-gray-500">No sign-ups yet this week.</p>
                  ) : (
                    <ul className="space-y-1">
                      {board.signups.bySourceLast7Days.map((s) => (
                        <li key={s.source}>
                          {s.source}: <strong className="tabular-nums">{s.signups}</strong>
                        </li>
                      ))}
                    </ul>
                  )}
                </div>
              </div>
            )}
            <p className="mt-3 text-xs text-gray-500">
              Percentages are of teachers who signed up in that group. Admin accounts are excluded.
              {data.signupDatesEstimated &&
                " Sign-up dates for accounts created before 28 Nov 2026 are estimated from their trial end date."}
            </p>
          </>
        )}
      </CardContent>
    </Card>
  );
}
