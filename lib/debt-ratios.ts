import type {
  DebtRatioInput,
  DebtRatioProfile,
  DebtRatioResult,
  DebtRatioThresholds,
} from "@/lib/types";
import { normalizeAmountToAnnual, normalizeAmountToMonthly } from "@/lib/calculations";

function normalizeMoney(value: number | undefined, field: string) {
  const normalized = value ?? 0;

  if (!Number.isFinite(normalized)) {
    throw new Error(`La valeur du champ "${field}" doit etre un nombre valide.`);
  }

  if (normalized < 0) {
    throw new Error(`La valeur du champ "${field}" ne peut pas etre negative.`);
  }

  return normalized;
}

export function getDebtRatioThresholds(
  profile: DebtRatioProfile = "default_canada",
  customThresholds?: {
    gdsMax?: number;
    tdsMax?: number;
  },
): DebtRatioThresholds {
  if (profile === "default_canada") {
    return {
      gdsMax: 39,
      tdsMax: 44,
    };
  }

  if (profile === "desjardins_guideline") {
    return {
      gdsMax: 32,
      tdsMax: 40,
    };
  }

  const gdsMax = customThresholds?.gdsMax;
  const tdsMax = customThresholds?.tdsMax;

  if (!Number.isFinite(gdsMax) || !Number.isFinite(tdsMax)) {
    throw new Error(
      'Le profil "custom" exige des seuils personnalises valides pour gdsMax et tdsMax.',
    );
  }

  if ((gdsMax as number) <= 0 || (tdsMax as number) <= 0) {
    throw new Error("Les seuils personnalises doivent etre superieurs a 0.");
  }

  return {
    gdsMax: gdsMax as number,
    tdsMax: tdsMax as number,
  };
}

export function getStressTestRate(contractRate: number): number {
  if (!Number.isFinite(contractRate)) {
    throw new Error("Le taux contractuel doit etre un nombre valide.");
  }

  if (contractRate < 0) {
    throw new Error("Le taux contractuel ne peut pas etre negatif.");
  }

  return Math.max(contractRate + 2, 5.25);
}

export function calculateDebtRatios(input: DebtRatioInput): DebtRatioResult {
  const annualGrossIncome = input.incomes && input.incomes.length > 0
    ? input.incomes.reduce(
        (total, income) =>
          total +
          normalizeAmountToAnnual(
            normalizeMoney(income.montant, income.nom),
            income.frequence,
          ),
        0,
      )
    : normalizeMoney(input.annualGrossIncome, "annualGrossIncome");

  if (annualGrossIncome <= 0) {
    throw new Error("Le revenu brut annuel doit etre superieur a 0.");
  }

  const monthlyMortgagePayment =
    input.housingItems && input.housingItems.length > 0
      ? input.housingItems
          .filter((item) => item.inclus !== false)
          .filter((item) => item.type === "hypotheque")
          .reduce((total, item) => total + normalizeAmountToMonthly(normalizeMoney(item.montant, item.nom), item.frequence), 0)
      : normalizeMoney(input.monthlyMortgagePayment, "monthlyMortgagePayment");
  const monthlyPropertyTaxes =
    input.housingItems && input.housingItems.length > 0
      ? input.housingItems
          .filter((item) => item.inclus !== false)
          .filter((item) => item.type === "taxes_municipales")
          .reduce((total, item) => total + normalizeAmountToMonthly(normalizeMoney(item.montant, item.nom), item.frequence), 0)
      : normalizeMoney(input.monthlyPropertyTaxes, "monthlyPropertyTaxes");
  const monthlySchoolTaxes =
    input.housingItems && input.housingItems.length > 0
      ? input.housingItems
          .filter((item) => item.inclus !== false)
          .filter((item) => item.type === "taxes_scolaires")
          .reduce((total, item) => total + normalizeAmountToMonthly(normalizeMoney(item.montant, item.nom), item.frequence), 0)
      : normalizeMoney(input.monthlySchoolTaxes, "monthlySchoolTaxes");
  const monthlyHeating =
    input.housingItems && input.housingItems.length > 0
      ? input.housingItems
          .filter((item) => item.inclus !== false)
          .filter((item) => item.type === "chauffage")
          .reduce((total, item) => total + normalizeAmountToMonthly(normalizeMoney(item.montant, item.nom), item.frequence), 0)
      : normalizeMoney(input.monthlyHeating, "monthlyHeating");
  const monthlyCondoFees =
    input.housingItems && input.housingItems.length > 0
      ? input.housingItems
          .filter((item) => item.inclus !== false)
          .filter((item) => item.type === "condo")
          .reduce((total, item) => total + normalizeAmountToMonthly(normalizeMoney(item.montant, item.nom), item.frequence), 0)
      : normalizeMoney(input.monthlyCondoFees, "monthlyCondoFees");
  const monthlyCarLoan =
    input.debtItems && input.debtItems.length > 0
      ? input.debtItems
          .filter((item) => item.inclus !== false)
          .filter((item) => item.type === "pret_auto")
          .reduce((total, item) => total + normalizeAmountToMonthly(normalizeMoney(item.montant, item.nom), item.frequence), 0)
      : normalizeMoney(input.monthlyCarLoan, "monthlyCarLoan");
  const monthlyPersonalLoans =
    input.debtItems && input.debtItems.length > 0
      ? input.debtItems
          .filter((item) => item.inclus !== false)
          .filter((item) => item.type === "pret")
          .reduce((total, item) => total + normalizeAmountToMonthly(normalizeMoney(item.montant, item.nom), item.frequence), 0)
      : normalizeMoney(input.monthlyPersonalLoans, "monthlyPersonalLoans");
  const monthlyCreditLines =
    input.debtItems && input.debtItems.length > 0
      ? input.debtItems
          .filter((item) => item.inclus !== false)
          .filter((item) => item.type === "marge_credit")
          .reduce((total, item) => total + normalizeAmountToMonthly(normalizeMoney(item.montant, item.nom), item.frequence), 0)
      : normalizeMoney(input.monthlyCreditLines, "monthlyCreditLines");
  const monthlyCreditCardMinimums =
    input.debtItems && input.debtItems.length > 0
      ? input.debtItems
          .filter((item) => item.inclus !== false)
          .filter((item) => item.type === "carte_credit")
          .reduce((total, item) => total + normalizeAmountToMonthly(normalizeMoney(item.montant, item.nom), item.frequence), 0)
      : normalizeMoney(input.monthlyCreditCardMinimums, "monthlyCreditCardMinimums");
  const monthlyAlimony =
    input.debtItems && input.debtItems.length > 0
      ? input.debtItems
          .filter((item) => item.inclus !== false)
          .filter((item) => item.type === "pension")
          .reduce((total, item) => total + normalizeAmountToMonthly(normalizeMoney(item.montant, item.nom), item.frequence), 0)
      : normalizeMoney(input.monthlyAlimony, "monthlyAlimony");
  const monthlyOtherDebts =
    input.debtItems && input.debtItems.length > 0
      ? input.debtItems
          .filter((item) => item.inclus !== false)
          .filter((item) => item.type === "autre")
          .reduce((total, item) => total + normalizeAmountToMonthly(normalizeMoney(item.montant, item.nom), item.frequence), 0)
      : normalizeMoney(input.monthlyOtherDebts, "monthlyOtherDebts");

  const monthlyGrossIncome = annualGrossIncome / 12;
  const housingCostsMonthly =
    monthlyMortgagePayment +
    monthlyPropertyTaxes +
    monthlySchoolTaxes +
    monthlyHeating +
    monthlyCondoFees * 0.5;
  const otherDebtsMonthly =
    monthlyCarLoan +
    monthlyPersonalLoans +
    monthlyCreditLines +
    monthlyCreditCardMinimums +
    monthlyAlimony +
    monthlyOtherDebts;

  const gdsRatioRaw = (housingCostsMonthly / monthlyGrossIncome) * 100;
  const tdsRatioRaw = ((housingCostsMonthly + otherDebtsMonthly) / monthlyGrossIncome) * 100;
  const thresholds = getDebtRatioThresholds(input.lenderProfile, input.customThresholds);
  const qualification = {
    gdsPass: gdsRatioRaw <= thresholds.gdsMax,
    tdsPass: tdsRatioRaw <= thresholds.tdsMax,
    overallPass: gdsRatioRaw <= thresholds.gdsMax && tdsRatioRaw <= thresholds.tdsMax,
  };

  let level: DebtRatioResult["interpretation"]["level"] = "excellent";
  if (gdsRatioRaw > thresholds.gdsMax || tdsRatioRaw > thresholds.tdsMax) {
    level = "high_risk";
  } else if (
    gdsRatioRaw > thresholds.gdsMax - 2 ||
    tdsRatioRaw > thresholds.tdsMax - 2
  ) {
    level = "warning";
  } else if (
    gdsRatioRaw > thresholds.gdsMax - 7 ||
    tdsRatioRaw > thresholds.tdsMax - 7
  ) {
    level = "good";
  }

  const summaryByLevel: Record<DebtRatioResult["interpretation"]["level"], string> = {
    excellent:
      "Vos ratios sont largement sous les seuils utilises. Votre dossier parait tres confortable.",
    good:
      "Vos ratios demeurent dans une zone acceptable pour une qualification hypothécaire classique.",
    warning:
      "Vos ratios sont proches des seuils. Une variation de taux ou de dettes pourrait fragiliser l'admissibilite.",
    high_risk:
      "Vos ratios depassent les seuils choisis. Le dossier est a risque eleve de refus sans ajustements.",
  };

  return {
    monthlyGrossIncome,
    housingCostsMonthly,
    otherDebtsMonthly,
    gdsRatio: Number(gdsRatioRaw.toFixed(2)),
    tdsRatio: Number(tdsRatioRaw.toFixed(2)),
    thresholds,
    qualification,
    interpretation: {
      level,
      summary: summaryByLevel[level],
    },
  };
}
