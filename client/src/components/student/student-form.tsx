import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { z } from "zod";
import { Button } from "@/components/ui/button";
import { 
  Form, 
  FormControl, 
  FormField, 
  FormItem, 
  FormLabel, 
  FormMessage,
  FormDescription,
} from "@/components/ui/form";
import { Input } from "@/components/ui/input";
import { Textarea } from "@/components/ui/textarea";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { Loader2 } from "lucide-react";

// CEFR levels
const cefrLevels = [
  { value: "A1", label: "A1 - Beginner" },
  { value: "A2", label: "A2 - Elementary" },
  { value: "B1", label: "B1 - Intermediate" },
  { value: "B2", label: "B2 - Upper Intermediate" },
  { value: "C1", label: "C1 - Advanced" },
  { value: "C2", label: "C2 - Proficiency" },
];

// Form schema
const studentFormSchema = z.object({
  name: z.string().min(2, "Name must be at least 2 characters"),
  cefrLevel: z.string().min(1, "Please select a CEFR level"),
  email: z.string().email("Invalid email address").or(z.string().length(0)),
  notes: z.string(),
  // Words the student already knows, before PlanWise (server/student-known-words.ts).
  knownWords: z.string().optional(),
});

type StudentFormValues = z.infer<typeof studentFormSchema>;

interface StudentFormProps {
  onSubmit: (data: StudentFormValues) => void;
  isSubmitting?: boolean;
  defaultValues?: Partial<StudentFormValues>;
}

export function StudentForm({ 
  onSubmit, 
  isSubmitting = false, 
  defaultValues 
}: StudentFormProps) {
  // Editing a student: pasted words are added to their list, never replacing it.
  const editing = Boolean(defaultValues);
  const form = useForm<StudentFormValues>({
    resolver: zodResolver(studentFormSchema),
    defaultValues: {
      name: "",
      cefrLevel: "",
      email: "",
      notes: "",
      knownWords: "",
      ...defaultValues,
    },
  });

  return (
    <Form {...form}>
      <form onSubmit={form.handleSubmit(onSubmit)} className="space-y-4">
        <FormField
          control={form.control}
          name="name"
          render={({ field }) => (
            <FormItem>
              <FormLabel>Full Name</FormLabel>
              <FormControl>
                <Input placeholder="John Doe" {...field} />
              </FormControl>
              <FormMessage />
            </FormItem>
          )}
        />
        
        <FormField
          control={form.control}
          name="cefrLevel"
          render={({ field }) => (
            <FormItem>
              <FormLabel>CEFR Level</FormLabel>
              <Select onValueChange={field.onChange} value={field.value}>
                <FormControl>
                  <SelectTrigger className="w-full">
                    <SelectValue placeholder="Select a level" />
                  </SelectTrigger>
                </FormControl>
                <SelectContent>
                  {cefrLevels.map((level) => (
                    <SelectItem key={level.value} value={level.value}>
                      {level.label}
                    </SelectItem>
                  ))}
                </SelectContent>
              </Select>
              <FormMessage />
            </FormItem>
          )}
        />
        
        <FormField
          control={form.control}
          name="email"
          render={({ field }) => (
            <FormItem>
              <FormLabel>Email (Optional)</FormLabel>
              <FormControl>
                <Input type="email" placeholder="student@example.com" {...field} />
              </FormControl>
              <FormMessage />
            </FormItem>
          )}
        />
        
        <FormField
          control={form.control}
          name="notes"
          render={({ field }) => (
            <FormItem>
              <FormLabel>About this student (optional)</FormLabel>
              <FormControl>
                <Textarea 
                  placeholder="Anything that helps fit lessons to them: age, where they are from, job, interests, goals. PlanWise uses this when it writes their lessons." 
                  className="resize-none" 
                  rows={3} 
                  {...field} 
                />
              </FormControl>
              <FormDescription>
                First names and learning notes only. Please don't add health, family or contact details.
              </FormDescription>
              <FormMessage />
            </FormItem>
          )}
        />
        
        <FormField
          control={form.control}
          name="knownWords"
          render={({ field }) => (
            <FormItem>
              <FormLabel>{editing ? "Add words they already know (optional)" : "Words they already know (optional)"}</FormLabel>
              <FormControl>
                <Textarea
                  placeholder="Paste words or phrases, separated by commas or new lines: negotiate, look forward to, deadline"
                  className="resize-none"
                  rows={3}
                  {...field}
                />
              </FormControl>
              <FormDescription>
                From your own notes or earlier lessons. Their lessons avoid teaching these as new words, and may reuse them where they fit.
              </FormDescription>
              <FormMessage />
            </FormItem>
          )}
        />

        <div className="flex justify-end">
          <Button 
            type="submit" 
            className="bg-primary hover:bg-primary/90"
            disabled={isSubmitting}
          >
            {isSubmitting ? (
              <>
                <Loader2 className="mr-2 h-4 w-4 animate-spin" />
                Saving...
              </>
            ) : "Save Student"}
          </Button>
        </div>
      </form>
    </Form>
  );
}
