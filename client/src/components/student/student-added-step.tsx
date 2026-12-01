import { CheckCircle2 } from "lucide-react";
import { Button } from "@/components/ui/button";
import { DialogDescription, DialogHeader, DialogTitle } from "@/components/ui/dialog";
import { SendStudentPageButton } from "@/components/student/send-student-page-button";
import { firstName } from "@/components/student/student-practice-line";

/**
 * Shown in the "Add student" dialog once the student is saved: their page is
 * already on, so the teacher can copy the message with the link and paste it
 * into their own chat with the student. PlanWise sends nothing itself.
 */
export function StudentAddedStep({
  student,
  onDone,
}: {
  student: { id: number; name: string; knownWordsAdded?: number };
  onDone: () => void;
}) {
  const name = firstName(student.name);
  const known = student.knownWordsAdded ?? 0;
  return (
    <div className="flex flex-col gap-4" data-testid="student-added-step">
      <DialogHeader>
        <DialogTitle className="font-nunito text-xl flex items-center gap-2">
          <CheckCircle2 aria-hidden="true" className="h-5 w-5 text-green-700" /> {name} is added
        </DialogTitle>
        <DialogDescription className="text-base text-gray-700">
          {known > 0 && `Saved ${known} ${known === 1 ? "word" : "words"} they already know. `}
          {name} has their own page for lessons, words and flashcards. Send them the link so they can practise between
          lessons. You can switch the page off at any time.
        </DialogDescription>
      </DialogHeader>
      <SendStudentPageButton studentId={student.id} studentName={name} when="before_class" location="student_added" />
      <Button type="button" variant="outline" onClick={onDone}>
        Done
      </Button>
    </div>
  );
}
