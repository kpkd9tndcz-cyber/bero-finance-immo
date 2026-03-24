import { demoData } from "@/lib/demo-data";
import type {
  AppData,
  BudgetData,
  DebtLiability,
  Frequency,
  MortgageBlock,
  NetWorthData,
  ResidenceAsset,
  SettingsData,
} from "@/lib/types";

const STORAGE_KEY = "bero-finance-immo-data";

function buildPeriodicAmount(montant = 0, frequence: Frequency = "mensuel") {
  return {
    montant: Number.isFinite(montant) ? montant : 0,
    frequence,
  };
}

function migrateBudget(budget: Partial<BudgetData> | undefined): BudgetData {
  const current = {
    ...demoData.budget,
    ...budget,
  };

  const revenus =
    budget?.revenus && budget.revenus.length > 0
      ? budget.revenus
      : [
          { id: "inc-legacy-1", nom: "Salaire principal", montant: current.salairePrincipal, frequence: "mensuel" as const },
          { id: "inc-legacy-2", nom: "Salaire conjoint", montant: current.salaireConjoint, frequence: "mensuel" as const },
          { id: "inc-legacy-3", nom: "Revenus locatifs", montant: current.revenusLocatifs, frequence: "mensuel" as const },
          { id: "inc-legacy-4", nom: "Autres revenus", montant: current.autresRevenus, frequence: "mensuel" as const },
        ].filter((item) => item.montant > 0);

  const proprietesPersonnelles =
    budget?.proprietesPersonnelles && budget.proprietesPersonnelles.length > 0
      ? budget.proprietesPersonnelles
      : [
          {
            id: "pp-legacy-1",
            nom: "Maison principale",
            hypothequePersonnelle: buildPeriodicAmount(current.hypothequeMaison),
            taxesMunicipales: buildPeriodicAmount(current.taxes),
            hydro: buildPeriodicAmount(current.hydro),
            taxesScolaires: buildPeriodicAmount(0),
            assuranceHabitation: buildPeriodicAmount(current.assurances),
          },
          {
            id: "pp-legacy-2",
            nom: "Chalet",
            hypothequePersonnelle: buildPeriodicAmount(current.hypothequeChalet),
            taxesMunicipales: buildPeriodicAmount(0),
            hydro: buildPeriodicAmount(0),
            taxesScolaires: buildPeriodicAmount(0),
            assuranceHabitation: buildPeriodicAmount(0),
          },
        ].filter((item) =>
          item.hypothequePersonnelle.montant > 0 ||
          item.taxesMunicipales.montant > 0 ||
          item.hydro.montant > 0 ||
          item.taxesScolaires.montant > 0 ||
          item.assuranceHabitation.montant > 0,
        );

  const chargesPersonnelles =
    budget?.chargesPersonnelles && budget.chargesPersonnelles.length > 0
      ? budget.chargesPersonnelles
      : [
          { id: "exp-legacy-1", nom: "Internet/TV", montant: current.internet, frequence: "mensuel" as const },
          { id: "exp-legacy-2", nom: "Pret auto", montant: current.vehicule, frequence: "mensuel" as const },
          { id: "exp-legacy-3", nom: "Essence", montant: current.essence, frequence: "mensuel" as const },
          { id: "exp-legacy-4", nom: "Cellulaire", montant: current.telephone, frequence: "mensuel" as const },
          { id: "exp-legacy-5", nom: "Entretien", montant: current.entretien, frequence: "mensuel" as const },
          { id: "exp-legacy-6", nom: "Epicerie", montant: current.epicerie, frequence: "mensuel" as const },
          { id: "exp-legacy-7", nom: "Garderie", montant: current.garderie, frequence: "mensuel" as const },
          { id: "exp-legacy-8", nom: "Loisirs", montant: current.loisirs, frequence: "mensuel" as const },
          { id: "exp-legacy-9", nom: "Abonnements", montant: current.abonnements, frequence: "mensuel" as const },
          { id: "exp-legacy-10", nom: "Placement", montant: current.placements + current.celi + current.reer, frequence: "mensuel" as const },
        ].filter((item) => item.montant > 0);

  return {
    ...current,
    revenus,
    chargesPersonnelles,
    proprietesPersonnelles,
  };
}

function buildResidenceLegacyBlock(residence: Partial<ResidenceAsset>): MortgageBlock[] {
  if (residence.blocsHypothecaires && residence.blocsHypothecaires.length > 0) {
    return residence.blocsHypothecaires;
  }

  if ((residence.soldeHypothecaireActuel ?? 0) <= 0) {
    return [];
  }

  return [
    {
      id: `${residence.id ?? "res"}-legacy-block`,
      nom: "Hypotheque principale",
      soldeActuel: residence.soldeHypothecaireActuel ?? 0,
      tauxInteret: residence.tauxInteret ?? 0,
      paiement: residence.paiementMensuel ?? 0,
      frequence: "mensuel",
      amortissement: residence.amortissementRestant ?? 25,
    },
  ];
}

function migrateResidences(
  residences: ResidenceAsset[] | undefined,
  valeurNette: Partial<NetWorthData> | undefined,
  settings: SettingsData,
): ResidenceAsset[] {
  if (residences && residences.length > 0) {
    return residences.map((residence) => ({
      ...residence,
      tauxAppreciation: residence.tauxAppreciation ?? settings.tauxAppreciationImmobiliere,
      blocsHypothecaires: buildResidenceLegacyBlock(residence),
    }));
  }

  const legacyNetWorth = {
    ...demoData.valeurNette,
    ...valeurNette,
  };

  const inferred: ResidenceAsset[] = [
    { id: "res-migrate-maison", nom: "Maison", categorie: "maison", valeurActuelle: legacyNetWorth.maison, soldeHypothecaireActuel: 0, paiementMensuel: 0, tauxInteret: 0, amortissementRestant: 25, tauxAppreciation: settings.tauxAppreciationImmobiliere, blocsHypothecaires: [] },
    { id: "res-migrate-chalet", nom: "Chalet", categorie: "chalet", valeurActuelle: legacyNetWorth.chalet, soldeHypothecaireActuel: 0, paiementMensuel: 0, tauxInteret: 0, amortissementRestant: 25, tauxAppreciation: settings.tauxAppreciationImmobiliere, blocsHypothecaires: [] },
    { id: "res-migrate-immeubles", nom: "Immeubles", categorie: "immeuble", valeurActuelle: legacyNetWorth.immeubles, soldeHypothecaireActuel: legacyNetWorth.hypotheques, paiementMensuel: 0, tauxInteret: 0, amortissementRestant: 25, tauxAppreciation: settings.tauxAppreciationImmobiliere, blocsHypothecaires: legacyNetWorth.hypotheques > 0 ? [{ id: "res-migrate-immeubles-block", nom: "Hypotheque existante", soldeActuel: legacyNetWorth.hypotheques, tauxInteret: 0, paiement: 0, frequence: "mensuel", amortissement: 25 }] : [] },
  ];

  return inferred.filter((item) => item.valeurActuelle > 0 || item.blocsHypothecaires.length > 0);
}

function migrateNetWorth(
  valeurNette: Partial<NetWorthData> | undefined,
  settings: SettingsData,
  residences: ResidenceAsset[],
): NetWorthData {
  const current = {
    ...demoData.valeurNette,
    ...valeurNette,
  };

  const placementsDetail =
    valeurNette?.placementsDetail && valeurNette.placementsDetail.length > 0
      ? valeurNette.placementsDetail.map((placement) => ({
          ...placement,
          frequenceContribution: placement.frequenceContribution ?? "mensuel",
          tauxRendementAnnuelEstime:
            placement.tauxRendementAnnuelEstime ??
            (placement.type === "REEE"
              ? settings.reee.tauxRendementParDefaut
              : settings.tauxRendementPlacementsParDefaut),
        }))
      : current.placements > 0
        ? [
            {
              id: "inv-migrate-1",
              nom: "Placements existants",
              type: "autre" as const,
              valeurActuelle: current.placements,
              contributionPeriodique: 0,
              frequenceContribution: "mensuel" as const,
              tauxRendementAnnuelEstime: settings.tauxRendementPlacementsParDefaut,
            },
          ]
        : [];

  const residenceLinkedIds = new Set(residences.map((item) => item.id));
  const passifsDetail =
    valeurNette?.passifsDetail && valeurNette.passifsDetail.length > 0
      ? valeurNette.passifsDetail
      : [
          current.pretAuto > 0
            ? {
                id: "debt-migrate-1",
                nom: "Pret auto",
                type: "pret" as const,
                soldeActuel: current.pretAuto,
                taux: 0,
                paiement: 0,
                frequence: "mensuel" as const,
                amortissement: 5,
              }
            : null,
          current.margeCredit > 0
            ? {
                id: "debt-migrate-2",
                nom: "Marge de credit",
                type: "marge_credit" as const,
                soldeActuel: current.margeCredit,
                taux: 0,
                paiement: 0,
                frequence: "mensuel" as const,
                amortissement: 5,
              }
            : null,
          current.autresDettes > 0
            ? {
                id: "debt-migrate-3",
                nom: "Autres dettes",
                type: "autre" as const,
                soldeActuel: current.autresDettes,
                taux: 0,
                paiement: 0,
                frequence: "mensuel" as const,
                amortissement: 5,
              }
            : null,
          current.hypotheques > 0 && residences.length === 0
            ? {
                id: "debt-migrate-4",
                nom: "Hypotheque existante",
                type: "hypotheque" as const,
                proprieteLieeId: [...residenceLinkedIds][0],
                soldeActuel: current.hypotheques,
                taux: 0,
                paiement: 0,
                frequence: "mensuel" as const,
                amortissement: 25,
              }
            : null,
        ].filter(Boolean) as DebtLiability[];

  return {
    ...current,
    placementsDetail,
    passifsDetail,
  };
}

function migrateSettings(parametres: Partial<SettingsData> | undefined): SettingsData {
  return {
    ...demoData.parametres,
    ...parametres,
    reee: {
      ...demoData.parametres.reee,
      ...parametres?.reee,
    },
  };
}

function migrateCredit(credit: Partial<AppData["credit"]> | undefined): AppData["credit"] {
  const current = {
    ...demoData.credit,
    ...credit,
  };

  return {
    ...current,
    incomes:
      credit?.incomes && credit.incomes.length > 0
        ? credit.incomes
        : current.annualGrossIncome > 0
          ? [{ id: "cred-inc-legacy", nom: "Revenu brut annuel", montant: current.annualGrossIncome / 12, frequence: "mensuel" }]
          : [],
    housingItems:
      credit?.housingItems && credit.housingItems.length > 0
        ? credit.housingItems
        : [
            current.monthlyMortgagePayment > 0
              ? { id: "cred-house-legacy-1", nom: "Hypotheque", type: "hypotheque" as const, montant: current.monthlyMortgagePayment, frequence: "mensuel" as const, inclus: true }
              : null,
            current.monthlyPropertyTaxes > 0
              ? { id: "cred-house-legacy-2", nom: "Taxes municipales", type: "taxes_municipales" as const, montant: current.monthlyPropertyTaxes, frequence: "mensuel" as const, inclus: true }
              : null,
            current.monthlySchoolTaxes > 0
              ? { id: "cred-house-legacy-3", nom: "Taxes scolaires", type: "taxes_scolaires" as const, montant: current.monthlySchoolTaxes, frequence: "mensuel" as const, inclus: true }
              : null,
            current.monthlyHeating > 0
              ? { id: "cred-house-legacy-4", nom: "Chauffage", type: "chauffage" as const, montant: current.monthlyHeating, frequence: "mensuel" as const, inclus: true }
              : null,
            current.monthlyCondoFees > 0
              ? { id: "cred-house-legacy-5", nom: "Condo", type: "condo" as const, montant: current.monthlyCondoFees, frequence: "mensuel" as const, inclus: true }
              : null,
          ].filter(Boolean) as NonNullable<AppData["credit"]["housingItems"]>,
    debtItems:
      credit?.debtItems && credit.debtItems.length > 0
        ? credit.debtItems
        : [
            current.monthlyCarLoan > 0
              ? { id: "cred-debt-legacy-1", nom: "Pret auto", type: "pret_auto" as const, montant: current.monthlyCarLoan, frequence: "mensuel" as const, inclus: true }
              : null,
            current.monthlyPersonalLoans > 0
              ? { id: "cred-debt-legacy-2", nom: "Pret personnel", type: "pret" as const, montant: current.monthlyPersonalLoans, frequence: "mensuel" as const, inclus: true }
              : null,
            current.monthlyCreditLines > 0
              ? { id: "cred-debt-legacy-3", nom: "Marge de credit", type: "marge_credit" as const, montant: current.monthlyCreditLines, frequence: "mensuel" as const, inclus: true }
              : null,
            current.monthlyCreditCardMinimums > 0
              ? { id: "cred-debt-legacy-4", nom: "Carte de credit", type: "carte_credit" as const, montant: current.monthlyCreditCardMinimums, frequence: "mensuel" as const, inclus: true }
              : null,
            current.monthlyAlimony > 0
              ? { id: "cred-debt-legacy-5", nom: "Pension", type: "pension" as const, montant: current.monthlyAlimony, frequence: "mensuel" as const, inclus: true }
              : null,
            current.monthlyOtherDebts > 0
              ? { id: "cred-debt-legacy-6", nom: "Autres dettes", type: "autre" as const, montant: current.monthlyOtherDebts, frequence: "mensuel" as const, inclus: true }
              : null,
          ].filter(Boolean) as NonNullable<AppData["credit"]["debtItems"]>,
  };
}

export function normalizeAppData(input: Partial<AppData>): AppData {
  const parametres = migrateSettings(input.parametres);
  const budget = migrateBudget(input.budget);
  const residences = migrateResidences(input.residences, input.valeurNette, parametres);
  const valeurNette = migrateNetWorth(input.valeurNette, parametres, residences);

  return {
    ...demoData,
    ...input,
    budget,
    valeurNette,
    residences,
    proprietes: input.proprietes ?? demoData.proprietes,
    scenarios: input.scenarios ?? demoData.scenarios,
    parametres,
    placements: {
      ...demoData.placements,
      ...input.placements,
    },
    credit: migrateCredit(input.credit),
    construction: {
      ...demoData.construction,
      ...input.construction,
    },
  };
}

export function loadAppData(): AppData {
  if (typeof window === "undefined") {
    return demoData;
  }

  const rawData = window.localStorage.getItem(STORAGE_KEY);
  if (!rawData) {
    window.localStorage.setItem(STORAGE_KEY, JSON.stringify(demoData));
    return demoData;
  }

  try {
    const parsed = JSON.parse(rawData) as Partial<AppData>;
    return normalizeAppData(parsed);
  } catch {
    window.localStorage.setItem(STORAGE_KEY, JSON.stringify(demoData));
    return demoData;
  }
}

export function saveAppData(data: AppData) {
  if (typeof window === "undefined") {
    return;
  }

  window.localStorage.setItem(STORAGE_KEY, JSON.stringify(data));
}
