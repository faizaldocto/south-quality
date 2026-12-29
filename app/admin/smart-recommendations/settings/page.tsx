import { SwingRecommendationService } from "@/services/swing-recommendation.service";
import { SwingSettingsManager } from "@/components/admin/SwingSettingsManager";

export const dynamic = "force-dynamic";

export default async function AdminSwingSettingsPage() {
  const cfg = await SwingRecommendationService.getConfiguration();

  return (
    <SwingSettingsManager
      initialConfig={{
        isEnabled: cfg.isEnabled,
        minResults: cfg.minResults,
        maxResults: cfg.maxResults,
        defaultResults: cfg.defaultResults,
        weightBudget: cfg.weightBudget,
        weightStyle: cfg.weightStyle,
        weightLocation: cfg.weightLocation,
        weightSeating: cfg.weightSeating,
        weightSpace: cfg.weightSpace,
        weightComfort: cfg.weightComfort,
        weightOther: cfg.weightOther,
        includeMadeToOrder: cfg.includeMadeToOrder,
        includeOutOfStock: cfg.includeOutOfStock,
        showMatchPercentage: cfg.showMatchPercentage,
        showExplanation: cfg.showExplanation,
      }}
    />
  );
}
