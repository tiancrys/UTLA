import type { SheetData, CellObject, Row } from "write-excel-file/browser";
import type { ClassGradebookData } from "../mocks/academicData";
const navy = "#0F2042";
const gold = "#C5A859";
export function gradeSheetData({ meta, rows }: ClassGradebookData): SheetData {
  const merged = (value: string, backgroundColor = navy): Row => [
    {
      value,
      columnSpan: 24,
      fontWeight: "bold",
      fontSize: 13,
      backgroundColor,
      textColor: backgroundColor === gold ? navy : "#FFFFFF",
      height: 28,
    },
    ...Array(23).fill(null),
  ];
  const header = (value: string, columnSpan = 1, color = navy): CellObject => ({
    value,
    columnSpan,
    fontWeight: "bold",
    backgroundColor: color,
    textColor: color === gold ? navy : "#FFFFFF",
    align: "center",
    wrap: true,
    borderColor: "#CBD5E1",
    borderStyle: "thin",
  });
  const data: SheetData = [
    merged("UNIVERSIDAD DE TEOLOGÍA DE LOS ÁNGELES"),
    merged(meta.classCode + " · " + meta.className, gold),
    merged(
      "Profesor: " + meta.professorName + " | Sección: " + meta.sectionKey,
    ),
    merged(
      "Horario: " +
        meta.dayTime +
        " | Inicio: " +
        meta.startDate +
        " | Fin: " +
        meta.endDate,
    ),
    [],
    [
      header("DATOS DEL ESTUDIANTE", 5),
      null,
      null,
      null,
      null,
      header("ASISTENCIA POR SESIÓN", 6),
      null,
      null,
      null,
      null,
      null,
      header("TRABAJOS Y EVALUACIONES", 11),
      ...Array(10).fill(null),
      header("CALIFICACIÓN FINAL", 2, gold),
      null,
    ],
    [
      "#",
      "Código",
      "Nombre del estudiante",
      "Email",
      "Teléfono",
      "D1",
      "D2",
      "D3",
      "D4",
      "D5",
      "Faltas",
      "T1",
      "F1",
      "T2",
      "F2",
      "T3",
      "T4",
      "F5",
      "T6",
      "A (15)",
      "TG (20)",
      "EF (30)",
      "% Final",
      "Grado",
    ].map((s) => header(s)),
  ];
  rows.forEach((r, i) => {
    const values = [
      r.index,
      r.code,
      r.name,
      r.email,
      r.phone,
      ...Object.values(r.attendance),
      r.totalAttendance,
      r.t1,
      r.f1,
      r.t2,
      r.f2,
      r.t3,
      r.t4,
      r.f5,
      r.t6,
      r.aScore,
      r.tgScore,
      r.efScore,
      r.gradePercentage,
      r.letterGrade,
    ];
    data.push(
      values.map((value, j) => ({
        value,
        fontSize: 10,
        borderColor: "#CBD5E1",
        borderStyle: "thin",
        backgroundColor: j >= 22 ? "#FFF5D6" : i % 2 ? "#F1F5F9" : "#FFFFFF",
        align: j > 4 ? "center" : "left",
        wrap: j < 5,
      })),
    );
  });
  data.push(
    [],
    merged("RESUMEN DEL CURSO", gold),
    [
      "Registrados",
      rows.length,
      "Activos",
      meta.activeStudents,
      "Retirados",
      meta.droppedStudents,
      "Oyentes",
      meta.auditorStudents,
    ],
    [
      "Mayor nota",
      Math.max(0, ...rows.map((r) => r.gradePercentage)),
      "Menor nota",
      rows.length ? Math.min(...rows.map((r) => r.gradePercentage)) : 0,
      "Promedio",
      rows.length
        ? Math.round(
            (rows.reduce((n, r) => n + r.gradePercentage, 0) / rows.length) *
              100,
          ) / 100
        : 0,
    ],
    merged(
      "LEYENDA: P = Presente · J = Justificada · A = Ausencia · O = Oyente · - = Sin registro · W = Retirado",
    ),
    merged("Comentarios del profesor: " + (meta.professorComments || "—")),
    merged(
      "Firma: " + meta.professorSignature + " | Fecha: " + meta.signatureDate,
    ),
  );
  return data;
}
export async function downloadGradeSheet(book: ClassGradebookData) {
  const { default: writeExcelFile } = await import("write-excel-file/browser");
  await writeExcelFile(gradeSheetData(book), {
    sheet: "Acta de calificaciones",
    orientation: "landscape",
    stickyRowsCount: 7,
    columns: Array.from({ length: 24 }, (_, i) => ({
      width: i === 2 ? 30 : i === 3 ? 34 : i === 4 ? 18 : i === 1 ? 14 : 9,
    })),
  }).toFile(`UTLA_Acta_${book.meta.classCode}_${book.meta.sectionKey}.xlsx`);
}
