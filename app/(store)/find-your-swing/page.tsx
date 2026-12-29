import type { Metadata } from "next";
import { SwingRecommendationService } from "@/services/swing-recommendation.service";
import { SwingFinderWizard, type QuestionItem } from "@/components/store/SwingFinderWizard";

export const metadata: Metadata = {
  title: "Find Your Perfect Swing | South Quality Cane Furniture",
  description:
    "Answer a few simple questions and discover the ideal handcrafted cane swing for your home.",
};

export const dynamic = "force-dynamic";

export default async function FindYourSwingPage() {
  const { isEnabled, questions } = await SwingRecommendationService.getQuestionnaire();

  return (
    <div className="bg-[#FAF6F0] min-h-screen py-10 md:py-14">
      <div className="container-content">
        <div className="text-center max-w-2xl mx-auto mb-8">
          <p className="text-xs uppercase tracking-[0.16em] text-[#8E6538] font-semibold mb-2">
            Guided Swing Recommendation
          </p>
          <h1 className="font-playfair text-3xl sm:text-4xl font-bold text-[#203B29]">
            Not Sure Which Swing Is Right for You?
          </h1>
          <p className="text-sm sm:text-base text-[#6B665D] mt-2">
            Answer a few simple questions and discover the perfect swing for your home.
          </p>
        </div>

        <SwingFinderWizard
          isEnabled={isEnabled}
          questions={questions as QuestionItem[]}
        />
      </div>
    </div>
  );
}
