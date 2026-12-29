import { db } from "@/lib/db";
import { SwingQuestionnaireManager } from "@/components/admin/SwingQuestionnaireManager";

export const dynamic = "force-dynamic";

export default async function AdminSwingQuestionnairePage() {
  const questions = await db.swingRecommendationQuestion.findMany({
    include: {
      options: { orderBy: { sortOrder: "asc" } },
    },
    orderBy: { sortOrder: "asc" },
  });

  return <SwingQuestionnaireManager initialQuestions={questions} />;
}
