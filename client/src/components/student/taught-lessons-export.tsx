import { useQuery } from "@tanstack/react-query";
import { Download, FileSpreadsheet, Printer } from "lucide-react";
import { Button } from "@/components/ui/button";
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu";

export const TAUGHT_EXPORT_CSV_URL = "/api/teacher/taught-export.csv";
export const TAUGHT_EXPORT_PRINT_URL = "/api/teacher/taught-export/print";

/**
 * "Download lesson list": the lessons marked "We did this" for each student,
 * as a spreadsheet or a printable page. Shown only when the server says the
 * export is switched on for this teacher.
 */
export function TaughtLessonsExport() {
  const { data } = useQuery<{ enabled: boolean }>({
    queryKey: ["/api/teacher/taught-export/enabled"],
    retry: false,
    staleTime: 5 * 60 * 1000,
  });

  if (!data?.enabled) return null;

  return (
    <DropdownMenu>
      <DropdownMenuTrigger asChild>
        <Button variant="outline">
          <Download className="mr-2 h-4 w-4" /> Download lesson list
        </Button>
      </DropdownMenuTrigger>
      <DropdownMenuContent align="end">
        <DropdownMenuItem asChild>
          <a href={TAUGHT_EXPORT_CSV_URL} download>
            <FileSpreadsheet className="mr-2 h-4 w-4" /> Excel (CSV)
          </a>
        </DropdownMenuItem>
        <DropdownMenuItem asChild>
          <a href={TAUGHT_EXPORT_PRINT_URL} target="_blank" rel="noopener noreferrer">
            <Printer className="mr-2 h-4 w-4" /> Printable list
          </a>
        </DropdownMenuItem>
      </DropdownMenuContent>
    </DropdownMenu>
  );
}
