import type {
  AlertItem,
  BudgetData,
  BudgetSummary,
  ChartPoint,
  ConstructionProjectData,
  CreditProfileData,
  DebtLiability,
  Frequency,
  InvestmentAsset,
  NetWorthData,
  PlacementData,
  ProjectionBreakdown,
  ProjectionRow,
  PropertyInput,
  ResidenceAsset,
  Scenario,
  SettingsData,
} from "@/lib/types";

export function sum(values: number[]) {
  return values.reduce((total, value) => total + value, 0);
}

export function normalizeAmountToMonthly(amount: number, frequency: Frequency = "mensuel") {
  const safeAmount = Number.isFinite(amount) ? amount : 0;

  if (frequency === "hebdomadaire") {
    return (safeAmount * 52) / 12;
  }

  if (frequency === "bi-mensuel") {
    return (safeAmount * 26) / 12;
  }

  return safeAmount;
}

export function normalizeAmountToAnnual(amount: number, frequency: Frequency = "mensuel") {
  return normalizeAmountToMonthly(amount, frequency) * 12;
}

function getLegacyBudgetIncomeMonthly(budget: BudgetData) {
  return sum([
    budget.salairePrincipal,
    budget.salaireConjoint,
    budget.revenusLocatifs,
    budget.autresRevenus,
  ]);
}

function getLegacyBudgetExpenseMonthly(budget: BudgetData) {
  const sharedExpenses = sum([
    budget.taxes,
    budget.assurances,
    budget.hydro,
    budget.internet,
    budget.entretien,
    budget.epicerie,
    budget.garderie,
    budget.vehicule,
    budget.essence,
    budget.telephone,
    budget.loisirs,
    budget.abonnements,
    budget.celi,
    budget.reer,
    budget.placements,
  ]);

  return (
    sharedExpenses +
    (budget.inclureHypothequeMaisonCashflow ? budget.hypothequeMaison : 0) +
    (budget.inclureHypothequeChaletCashflow ? budget.hypothequeChalet : 0)
  );
}

export function calculatePersonalPropertyMonthlyCost(property: BudgetData["proprietesPersonnelles"][number]) {
  return sum([
    normalizeAmountToMonthly(property.hypothequePersonnelle.montant, property.hypothequePersonnelle.frequence),
    normalizeAmountToMonthly(property.taxesMunicipales.montant, property.taxesMunicipales.frequence),
    normalizeAmountToMonthly(property.hydro.montant, property.hydro.frequence),
    normalizeAmountToMonthly(property.taxesScolaires.montant, property.taxesScolaires.frequence),
    normalizeAmountToMonthly(property.assuranceHabitation.montant, property.assuranceHabitation.frequence),
  ]);
}

export function calculateBudgetSummary(budget: BudgetData): BudgetSummary {
  const revenusDynamiquesMensuels =
    budget.revenus && budget.revenus.length > 0
      ? sum(budget.revenus.map((income) => normalizeAmountToMonthly(income.montant, income.frequence)))
      : getLegacyBudgetIncomeMonthly(budget);

  const proprietesPersonnellesMensuelles =
    budget.proprietesPersonnelles && budget.proprietesPersonnelles.length > 0
      ? sum(budget.proprietesPersonnelles.map(calculatePersonalPropertyMonthlyCost))
      : sum([
          budget.hypothequeMaison,
          budget.hypothequeChalet,
          budget.taxes,
          budget.assurances,
          budget.hydro,
        ]);

  const chargesPersonnellesMensuelles =
    budget.chargesPersonnelles && budget.chargesPersonnelles.length > 0
      ? sum(
          budget.chargesPersonnelles.map((expense) =>
            normalizeAmountToMonthly(expense.montant, expense.frequence),
          ),
        )
      : Math.max(getLegacyBudgetExpenseMonthly(budget) - proprietesPersonnellesMensuelles, 0);

  const depensesMensuelles = proprietesPersonnellesMensuelles + chargesPersonnellesMensuelles;
  const surplusMensuel = revenusDynamiquesMensuels - depensesMensuelles;

  return {
    revenusMensuels: revenusDynamiquesMensuels,
    depensesMensuelles,
    depensesInclusesCashflow: depensesMensuelles,
    depensesExcluesCashflow: 0,
    surplusMensuel,
    surplusAnnuel: surplusMensuel * 12,
    details: {
      revenusDynamiquesMensuels,
      proprietesPersonnellesMensuelles,
      chargesPersonnellesMensuelles,
    },
  };
}

export function buildCreditPrefill(
  budget: BudgetData,
  residences: ResidenceAsset[],
  liabilities: DebtLiability[],
  currentCredit: CreditProfileData,
): CreditProfileData {
  const incomes = budget.revenus.map((income) => ({
    id: `prefill-${income.id}`,
    nom: income.nom,
    montant: income.montant,
    frequence: income.frequence,
  }));

  const housingItemsFromBudget = budget.proprietesPersonnelles.flatMap((property) => [
    {
      id: `${property.id}-mortgage`,
      nom: `${property.nom} - Hypotheque`,
      type: "hypotheque" as const,
      montant: property.hypothequePersonnelle.montant,
      frequence: property.hypothequePersonnelle.frequence,
      inclus: true,
    },
    {
      id: `${property.id}-city-tax`,
      nom: `${property.nom} - Taxes municipales`,
      type: "taxes_municipales" as const,
      montant: property.taxesMunicipales.montant,
      frequence: property.taxesMunicipales.frequence,
      inclus: true,
    },
    {
      id: `${property.id}-school-tax`,
      nom: `${property.nom} - Taxes scolaires`,
      type: "taxes_scolaires" as const,
      montant: property.taxesScolaires.montant,
      frequence: property.taxesScolaires.frequence,
      inclus: true,
    },
    {
      id: `${property.id}-heating`,
      nom: `${property.nom} - Hydro`,
      type: "chauffage" as const,
      montant: property.hydro.montant,
      frequence: property.hydro.frequence,
      inclus: true,
    },
  ]).filter((item) => item.montant > 0);

  const housingItems =
    housingItemsFromBudget.length > 0
      ? housingItemsFromBudget
      : residences
          .filter((residence) => residence.categorie === "maison" || residence.categorie === "chalet")
          .flatMap((residence) =>
            getResidenceMortgageBlocks(residence).map((block) => ({
              id: `${residence.id}-${block.id}`,
              nom: `${residence.nom} - ${block.nom}`,
              type: "hypotheque" as const,
              montant: block.paiement,
              frequence: block.frequence,
              inclus: true,
            })),
          );

  const debtsFromBudget = budget.chargesPersonnelles
    .map((expense) => {
      const name = expense.nom.toLowerCase();
      if (name.includes("auto")) {
        return { id: `prefill-${expense.id}`, nom: expense.nom, type: "pret_auto" as const, montant: expense.montant, frequence: expense.frequence, inclus: true };
      }
      if (name.includes("marge")) {
        return { id: `prefill-${expense.id}`, nom: expense.nom, type: "marge_credit" as const, montant: expense.montant, frequence: expense.frequence, inclus: true };
      }
      if (name.includes("carte")) {
        return { id: `prefill-${expense.id}`, nom: expense.nom, type: "carte_credit" as const, montant: expense.montant, frequence: expense.frequence, inclus: true };
      }
      if (name.includes("pret") || name.includes("prêt")) {
        return { id: `prefill-${expense.id}`, nom: expense.nom, type: "pret" as const, montant: expense.montant, frequence: expense.frequence, inclus: true };
      }
      return null;
    })
    .filter(Boolean) as NonNullable<CreditProfileData["debtItems"]>;

  const debtsFromLiabilities = liabilities
    .filter((liability) => liability.type !== "hypotheque")
    .map((liability) => ({
      id: `prefill-${liability.id}`,
      nom: liability.nom,
      type: (
        liability.type === "pret"
          ? "pret"
          : liability.type === "marge_credit"
            ? "marge_credit"
            : liability.type === "carte_credit"
              ? "carte_credit"
              : "autre"
      ) as "pret" | "marge_credit" | "carte_credit" | "autre",
      montant: liability.paiement,
      frequence: liability.frequence,
      inclus: true,
    }));

  const debtItems = [...debtsFromBudget, ...debtsFromLiabilities];
  const annualGrossIncome = sum(incomes.map((income) => normalizeAmountToAnnual(income.montant, income.frequence)));

  return {
    ...currentCredit,
    annualGrossIncome,
    incomes,
    housingItems,
    debtItems,
  };
}

export function calculateMonthlyMortgagePayment(
  principal: number,
  annualRatePercent: number,
  amortizationYears: number,
) {
  if (principal <= 0 || amortizationYears <= 0) {
    return 0;
  }

  const monthlyRate = annualRatePercent / 100 / 12;
  const numberOfPayments = amortizationYears * 12;

  if (monthlyRate === 0) {
    return principal / numberOfPayments;
  }

  const factor = Math.pow(1 + monthlyRate, numberOfPayments);
  return (principal * monthlyRate * factor) / (factor - 1);
}

function projectDebtBalance(
  principal: number,
  annualRatePercent: number,
  amortizationYears: number,
  yearsElapsed: number,
  paymentFrequency: Frequency = "mensuel",
  paymentAmount?: number,
) {
  const startingBalance = Math.max(principal, 0);
  const monthsToProject = Math.max(Math.round(yearsElapsed * 12), 0);

  if (startingBalance <= 0 || amortizationYears <= 0 || monthsToProject === 0) {
    return {
      soldeProjete: startingBalance,
      capitalRembourse: 0,
    };
  }

  const monthlyRate = Math.max(annualRatePercent, 0) / 100 / 12;
  const normalizedPayment =
    paymentAmount && paymentAmount > 0
      ? normalizeAmountToMonthly(paymentAmount, paymentFrequency)
      : calculateMonthlyMortgagePayment(startingBalance, annualRatePercent, amortizationYears);

  const totalMonths = Math.max(Math.round(amortizationYears * 12), 0);
  const effectiveMonths = Math.min(monthsToProject, totalMonths);

  let balance = startingBalance;

  for (let month = 0; month < effectiveMonths; month += 1) {
    if (balance <= 0) {
      break;
    }

    const interest = monthlyRate > 0 ? balance * monthlyRate : 0;
    const principalPayment = Math.min(Math.max(normalizedPayment - interest, 0), balance);

    if (principalPayment <= 0 && monthlyRate > 0) {
      break;
    }

    balance = Math.max(balance - principalPayment, 0);
  }

  return {
    soldeProjete: balance,
    capitalRembourse: Math.max(startingBalance - balance, 0),
  };
}

export function calculateRemainingMortgageBalance(
  principal: number,
  annualRatePercent: number,
  amortizationYears: number,
  yearsElapsed: number,
) {
  return projectDebtBalance(principal, annualRatePercent, amortizationYears, yearsElapsed).soldeProjete;
}

export function calculatePrincipalRepaidAfterYears(
  principal: number,
  annualRatePercent: number,
  amortizationYears: number,
  yearsElapsed: number,
) {
  return projectDebtBalance(principal, annualRatePercent, amortizationYears, yearsElapsed).capitalRembourse;
}

export function calculatePropertyAnalysis(property: PropertyInput) {
  const principal = Math.max(
    property.prixAchat - property.miseDeFonds + property.fraisNotaire + property.renovationsInitiales,
    0,
  );
  const revenuBrutAnnuel = property.revenuLocatifMensuel * 12;
  const vacanceMontant = revenuBrutAnnuel * (property.vacance / 100);
  const revenusEffectifs = revenuBrutAnnuel - vacanceMontant;
  const depensesOperation = sum([
    property.taxesMunicipales,
    property.taxesScolaires,
    property.assurances,
    property.entretien,
    property.gestion,
    property.deneigement,
    property.pelouse,
    property.reserveRemplacement,
  ]);
  const noi = revenusEffectifs - depensesOperation;
  const paiementHypothecaireMensuel = calculateMonthlyMortgagePayment(
    principal,
    property.tauxInteret,
    property.amortissement,
  );
  const paiementHypothecaireAnnuel = paiementHypothecaireMensuel * 12;
  const cashflowAnnuel = noi - paiementHypothecaireAnnuel;
  const cashflowMensuel = cashflowAnnuel / 12;
  const investissementInitial =
    property.miseDeFonds + property.fraisNotaire + property.renovationsInitiales;

  return {
    principalFinance: principal,
    revenuBrutAnnuel,
    noi,
    paiementHypothecaireMensuel,
    paiementHypothecaireAnnuel,
    cashflowMensuel,
    cashflowAnnuel,
    rendementBrut: property.prixAchat > 0 ? (revenuBrutAnnuel / property.prixAchat) * 100 : 0,
    capRate: property.prixAchat > 0 ? (noi / property.prixAchat) * 100 : 0,
    cashOnCash: investissementInitial > 0 ? (cashflowAnnuel / investissementInitial) * 100 : 0,
  };
}

export function calculatePropertyPrincipalRepaid(properties: PropertyInput[], years: number) {
  return properties.reduce((total, property) => {
    const analysis = calculatePropertyAnalysis(property);
    return (
      total +
      calculatePrincipalRepaidAfterYears(
        analysis.principalFinance,
        property.tauxInteret,
        property.amortissement,
        years,
      )
    );
  }, 0);
}

export function getResidenceMortgageBlocks(residence: ResidenceAsset) {
  if (residence.blocsHypothecaires && residence.blocsHypothecaires.length > 0) {
    return residence.blocsHypothecaires;
  }

  if (residence.soldeHypothecaireActuel <= 0) {
    return [];
  }

  return [
    {
      id: `${residence.id}-legacy`,
      nom: "Hypotheque principale",
      soldeActuel: residence.soldeHypothecaireActuel,
      tauxInteret: residence.tauxInteret,
      paiement: residence.paiementMensuel,
      frequence: "mensuel" as const,
      amortissement: residence.amortissementRestant,
    },
  ];
}

export function calculateResidenceMortgageProjection(residence: ResidenceAsset, years: number) {
  const blocks = getResidenceMortgageBlocks(residence);
  const projections = blocks.map((block) =>
    projectDebtBalance(
      block.soldeActuel,
      block.tauxInteret,
      block.amortissement,
      years,
      block.frequence,
      block.paiement,
    ),
  );

  return {
    soldeProjete: sum(projections.map((item) => item.soldeProjete)),
    capitalRembourse: sum(projections.map((item) => item.capitalRembourse)),
  };
}

export function calculateResidenceProjection(residence: ResidenceAsset, years: number) {
  const valeurActuelle = Math.max(residence.valeurActuelle, 0);
  const valeurProjetee =
    valeurActuelle * Math.pow(1 + Math.max(residence.tauxAppreciation, 0) / 100, years);
  const mortgageProjection = calculateResidenceMortgageProjection(residence, years);

  return {
    id: residence.id,
    nom: residence.nom,
    categorie: residence.categorie,
    valeurProjetee,
    soldeProjete: mortgageProjection.soldeProjete,
    appreciation: valeurProjetee - valeurActuelle,
    capitalRembourse: mortgageProjection.capitalRembourse,
  };
}

function futureValueWithMonthlyContributions(
  principal: number,
  monthlyContribution: number,
  annualRatePercent: number,
  years: number,
) {
  const monthlyRate = annualRatePercent / 100 / 12;
  const periods = Math.max(Math.round(years * 12), 0);

  if (periods === 0) {
    return principal;
  }

  if (monthlyRate === 0) {
    return principal + monthlyContribution * periods;
  }

  const principalFuture = principal * Math.pow(1 + monthlyRate, periods);
  const contributionFuture =
    monthlyContribution * ((Math.pow(1 + monthlyRate, periods) - 1) / monthlyRate);

  return principalFuture + contributionFuture;
}

function getInvestmentAnnualRate(asset: InvestmentAsset, settings: SettingsData) {
  if (asset.tauxRendementAnnuelEstime > 0) {
    return asset.tauxRendementAnnuelEstime;
  }

  if (asset.type === "REEE") {
    return settings.reee.tauxRendementParDefaut;
  }

  return settings.tauxRendementPlacementsParDefaut;
}

function calculateMonthlyGrantForReee(asset: InvestmentAsset, settings: SettingsData) {
  if (asset.type !== "REEE") {
    return 0;
  }

  const contributionMonthly = normalizeAmountToMonthly(
    asset.contributionPeriodique,
    asset.frequenceContribution,
  );
  const annualContribution = contributionMonthly * 12;
  const annualGrant =
    Math.min(annualContribution, settings.reee.plafondAnnuel) * (settings.reee.tauxSubvention / 100);

  return annualGrant / 12;
}

export function calculateInvestmentProjection(
  asset: InvestmentAsset,
  settings: SettingsData,
  years: number,
) {
  const monthlyContribution = normalizeAmountToMonthly(
    asset.contributionPeriodique,
    asset.frequenceContribution,
  );
  const monthlyGrant = calculateMonthlyGrantForReee(asset, settings);
  const annualRate = getInvestmentAnnualRate(asset, settings);
  const valeurProjetee = futureValueWithMonthlyContributions(
    asset.valeurActuelle,
    monthlyContribution + monthlyGrant,
    annualRate,
    years,
  );
  const periods = Math.max(Math.round(years * 12), 0);
  const contributionsCumulees = monthlyContribution * periods;
  const subventionsCumulees = monthlyGrant * periods;

  return {
    id: asset.id,
    nom: asset.nom,
    type: asset.type,
    valeurProjetee,
    appreciation: valeurProjetee - asset.valeurActuelle - contributionsCumulees - subventionsCumulees,
    contributionsCumulees,
    subventionsCumulees,
  };
}

function getDetailedPlacements(netWorth: NetWorthData) {
  if (netWorth.placementsDetail && netWorth.placementsDetail.length > 0) {
    return netWorth.placementsDetail;
  }

  if (netWorth.placements > 0) {
    return [
      {
        id: "legacy-placement",
        nom: "Placements existants",
        type: "autre" as const,
        valeurActuelle: netWorth.placements,
        contributionPeriodique: 0,
        frequenceContribution: "mensuel" as const,
        tauxRendementAnnuelEstime: 0,
      },
    ];
  }

  return [];
}

function getStandaloneLiabilities(netWorth: NetWorthData, residences: ResidenceAsset[]) {
  const residenceIds = new Set(residences.map((residence) => residence.id));

  if (netWorth.passifsDetail && netWorth.passifsDetail.length > 0) {
    return netWorth.passifsDetail.filter(
      (item) => !(item.type === "hypotheque" && item.proprieteLieeId && residenceIds.has(item.proprieteLieeId)),
    );
  }

  return [
    netWorth.pretAuto > 0
      ? {
          id: "legacy-auto",
          nom: "Pret auto",
          type: "pret" as const,
          soldeActuel: netWorth.pretAuto,
          taux: 0,
          paiement: 0,
          frequence: "mensuel" as const,
          amortissement: 5,
        }
      : null,
    netWorth.margeCredit > 0
      ? {
          id: "legacy-margin",
          nom: "Marge de credit",
          type: "marge_credit" as const,
          soldeActuel: netWorth.margeCredit,
          taux: 0,
          paiement: 0,
          frequence: "mensuel" as const,
          amortissement: 5,
        }
      : null,
    netWorth.autresDettes > 0
      ? {
          id: "legacy-other",
          nom: "Autres dettes",
          type: "autre" as const,
          soldeActuel: netWorth.autresDettes,
          taux: 0,
          paiement: 0,
          frequence: "mensuel" as const,
          amortissement: 5,
        }
      : null,
  ].filter(Boolean) as DebtLiability[];
}

function getResidenceAssetValue(residences: ResidenceAsset[], netWorth: NetWorthData) {
  if (residences.length > 0) {
    return sum(residences.map((residence) => Math.max(residence.valeurActuelle, 0)));
  }

  return netWorth.maison + netWorth.chalet + netWorth.immeubles;
}

function getResidenceDebtValue(residences: ResidenceAsset[], netWorth: NetWorthData) {
  if (residences.length > 0) {
    return sum(
      residences.flatMap(getResidenceMortgageBlocks).map((block) => Math.max(block.soldeActuel, 0)),
    );
  }

  return netWorth.hypotheques;
}

export function calculateConsolidatedNetWorthSummary(
  valeurNette: NetWorthData,
  residences: ResidenceAsset[],
) {
  const placements = getDetailedPlacements(valeurNette);
  const standaloneLiabilities = getStandaloneLiabilities(valeurNette, residences);
  const totalActifs = sum([
    getResidenceAssetValue(residences, valeurNette),
    sum(placements.map((placement) => placement.valeurActuelle)),
    valeurNette.liquidites,
    valeurNette.vehicules,
    valeurNette.autresActifs,
  ]);
  const totalPassifs = sum([
    getResidenceDebtValue(residences, valeurNette),
    sum(standaloneLiabilities.map((item) => item.soldeActuel)),
  ]);

  return {
    totalActifs,
    totalPassifs,
    valeurNette: totalActifs - totalPassifs,
  };
}

export function calculateNetWorthSummary(valeurNette: NetWorthData) {
  return calculateConsolidatedNetWorthSummary(valeurNette, []);
}

export function calculatePortfolioCashflow(
  budget: BudgetData,
  properties: PropertyInput[],
) {
  const budgetSummary = calculateBudgetSummary(budget);
  const cashflowImmobilierAnnuel = properties.reduce(
    (total, property) => total + calculatePropertyAnalysis(property).cashflowAnnuel,
    0,
  );
  const cashflowPersonnelAnnuel = budgetSummary.surplusAnnuel;
  const cashflowConsolideAnnuel = cashflowPersonnelAnnuel + cashflowImmobilierAnnuel;

  return {
    cashflowPersonnelMensuel: cashflowPersonnelAnnuel / 12,
    cashflowPersonnelAnnuel,
    cashflowImmobilierMensuel: cashflowImmobilierAnnuel / 12,
    cashflowImmobilierAnnuel,
    cashflowConsolideMensuel: cashflowConsolideAnnuel / 12,
    cashflowConsolideAnnuel,
  };
}

export function calculatePlacementProjection(placement: PlacementData) {
  const valeurFuture = futureValueWithMonthlyContributions(
    placement.capitalInitial,
    placement.contributionMensuelle,
    placement.tauxAnnuel,
    placement.dureeAnnees,
  );

  const contributionsTotales =
    placement.capitalInitial + placement.contributionMensuelle * placement.dureeAnnees * 12;

  return {
    valeurFuture,
    contributionsTotales,
    interetsGagnes: valeurFuture - contributionsTotales,
    projection5Ans: futureValueWithMonthlyContributions(
      placement.capitalInitial,
      placement.contributionMensuelle,
      placement.tauxAnnuel,
      5,
    ),
    projection10Ans: futureValueWithMonthlyContributions(
      placement.capitalInitial,
      placement.contributionMensuelle,
      placement.tauxAnnuel,
      10,
    ),
    projection20Ans: futureValueWithMonthlyContributions(
      placement.capitalInitial,
      placement.contributionMensuelle,
      placement.tauxAnnuel,
      20,
    ),
  };
}

export function calculateConstructionAnalysis(project: ConstructionProjectData) {
  const coutTotalProjet = sum([
    project.coutTerrain,
    project.coutConstruction,
    project.coutProfessionnels,
    project.coutFinancement,
    project.coutContingence,
    project.coutAutres,
  ]);
  const revenuBrutAnnuel = project.revenusLocatifsMensuelsBruts * 12;
  const vacanceMontant = revenuBrutAnnuel * (project.vacance / 100);
  const depensesOperation = sum([
    project.taxesMunicipales,
    project.taxesScolaires,
    project.assurances,
    project.entretien,
    project.gestion,
    project.deneigement,
    project.pelouse,
    project.reserveRemplacement,
  ]);
  const revenusEffectifs = revenuBrutAnnuel - vacanceMontant;
  const noi = revenusEffectifs - depensesOperation;
  const valeurBancaireCapRate =
    project.capRateBancaire > 0 ? noi / (project.capRateBancaire / 100) : 0;
  const equiteJour1 = valeurBancaireCapRate - coutTotalProjet;
  const portionResidentielle = coutTotalProjet * (1 - project.partNonResidentielle / 100);
  const portionNonResidentielle = coutTotalProjet - portionResidentielle;
  const miseDeFondsSCHL = portionResidentielle * 0.05 + portionNonResidentielle * 0.25;
  const financementMaxSCHL = coutTotalProjet - miseDeFondsSCHL;

  return {
    coutTotalProjet,
    revenuBrutAnnuel,
    vacanceMontant,
    depensesOperation,
    noi,
    capRateProjet: coutTotalProjet > 0 ? (noi / coutTotalProjet) * 100 : 0,
    valeurBancaireCapRate,
    equiteJour1,
    miseDeFondsSCHL,
    financementMaxSCHL,
  };
}

export function buildPlacementChart(placement: PlacementData): ChartPoint[] {
  const points: ChartPoint[] = [];

  for (let year = 0; year <= placement.dureeAnnees; year += 1) {
    points.push({
      label: year === 0 ? "Auj." : `${year} an${year > 1 ? "s" : ""}`,
      valeur: futureValueWithMonthlyContributions(
        placement.capitalInitial,
        placement.contributionMensuelle,
        placement.tauxAnnuel,
        year,
      ),
    });
  }

  return points;
}

function projectStandaloneLiability(liability: DebtLiability, years: number) {
  return {
    ...liability,
    ...projectDebtBalance(
      liability.soldeActuel,
      liability.taux,
      liability.amortissement,
      years,
      liability.frequence,
      liability.paiement,
    ),
  };
}

export function calculateProjectionBreakdown(
  valeurNette: NetWorthData,
  settings: SettingsData,
  annualCashflow: number,
  properties: PropertyInput[],
  residences: ResidenceAsset[],
  years: number,
): ProjectionBreakdown {
  const placementsActuels = getDetailedPlacements(valeurNette);
  const placementsProjetes = placementsActuels.map((placement) =>
    calculateInvestmentProjection(placement, settings, years),
  );
  const residencesProjetees = residences.map((residence) => calculateResidenceProjection(residence, years));
  const standaloneLiabilities = getStandaloneLiabilities(valeurNette, residences);
  const standaloneLiabilitiesProjected = standaloneLiabilities.map((liability) =>
    projectStandaloneLiability(liability, years),
  );

  const realEstateCurrent = getResidenceAssetValue(residences, valeurNette);
  const projectedRealEstate =
    residencesProjetees.length > 0
      ? sum(residencesProjetees.map((residence) => residence.valeurProjetee))
      : realEstateCurrent * Math.pow(1 + settings.tauxAppreciationImmobiliere / 100, years);
  const placementsCurrent = sum(placementsActuels.map((placement) => placement.valeurActuelle));
  const placementsProjectedValue = sum(placementsProjetes.map((placement) => placement.valeurProjetee));
  const otherAssetsCurrent = valeurNette.liquidites + valeurNette.vehicules + valeurNette.autresActifs;
  const cashflowCumule = annualCashflow * years;
  const appreciationImmobiliere = projectedRealEstate - realEstateCurrent;
  const appreciationPlacements = placementsProjectedValue - placementsCurrent;
  const capitalRembourseImmeubles =
    residencesProjetees.length > 0
      ? sum(residencesProjetees.map((residence) => residence.capitalRembourse))
      : Math.min(calculatePropertyPrincipalRepaid(properties, years), valeurNette.hypotheques);
  const soldesHypothecairesProjetes =
    residencesProjetees.length > 0
      ? sum(residencesProjetees.map((residence) => residence.soldeProjete))
      : getResidenceDebtValue(residences, valeurNette);
  const autresPassifsProjetes = sum(
    standaloneLiabilitiesProjected.map((liability) => liability.soldeProjete),
  );
  const passifsProjetes = soldesHypothecairesProjetes + autresPassifsProjetes;
  const actifsProjetes = projectedRealEstate + placementsProjectedValue + otherAssetsCurrent + cashflowCumule;
  const remboursementDettes =
    sum(standaloneLiabilities.map((liability) => liability.soldeActuel)) - autresPassifsProjetes;
  const valeurNetteProjetee = actifsProjetes - passifsProjetes;

  return {
    annees: years,
    cashflowCumule,
    appreciationImmobiliere,
    appreciationPlacements,
    capitalRembourseImmeubles,
    remboursementDettes,
    actifsProjetes,
    passifsProjetes,
    valeurNetteProjetee,
    placementsProjetes: placementsProjectedValue,
    soldesHypothecairesProjetes,
    residencesProjetees,
    placementsDetailProjetes: placementsProjetes,
  };
}

export function buildProjectionRows(
  valeurNette: NetWorthData,
  settings: SettingsData,
  annualCashflow: number,
  properties: PropertyInput[],
  residences: ResidenceAsset[],
): ProjectionRow[] {
  return [2, 5, 10].map((horizonAns) => {
    const breakdown = calculateProjectionBreakdown(
      valeurNette,
      settings,
      annualCashflow,
      properties,
      residences,
      horizonAns,
    );

    return {
      horizonAns,
      placementsProjetes: breakdown.placementsProjetes,
      soldesHypothecairesProjetes: breakdown.soldesHypothecairesProjetes,
      valeurNetteProjetee: breakdown.valeurNetteProjetee,
    };
  });
}

export function calculateScenarioSummary(
  scenario: Scenario,
  baseAnnualCashflow: number,
  valeurNette: NetWorthData,
  settings: SettingsData,
  properties: PropertyInput[],
  residences: ResidenceAsset[],
) {
  const cashflowAnnuel =
    baseAnnualCashflow + scenario.variationRevenus - scenario.variationDepenses;
  const adjustedNetWorth: NetWorthData = {
    ...valeurNette,
    liquidites: Math.max(valeurNette.liquidites - scenario.investissementInitial, 0),
    passifsDetail: valeurNette.passifsDetail.map((debt) =>
      debt.type === "autre"
        ? { ...debt, soldeActuel: Math.max(debt.soldeActuel + scenario.variationDettes, 0) }
        : debt,
    ),
    placementsDetail: valeurNette.placementsDetail.map((placement, index) =>
      index === 0
        ? { ...placement, valeurActuelle: Math.max(placement.valeurActuelle + scenario.variationActifs, 0) }
        : placement,
    ),
  };
  const projection5Ans = calculateProjectionBreakdown(
    adjustedNetWorth,
    settings,
    cashflowAnnuel,
    properties,
    residences,
    5,
  );
  const projection10Ans = calculateProjectionBreakdown(
    adjustedNetWorth,
    settings,
    cashflowAnnuel,
    properties,
    residences,
    10,
  );

  let verdict = "A surveiller";
  if (cashflowAnnuel > 10000 && projection10Ans.valeurNetteProjetee > projection5Ans.valeurNetteProjetee) {
    verdict = "Tres favorable";
  } else if (
    cashflowAnnuel >= 0 &&
    projection5Ans.valeurNetteProjetee >= calculateConsolidatedNetWorthSummary(valeurNette, residences).valeurNette
  ) {
    verdict = "Equilibre";
  } else if (cashflowAnnuel < 0) {
    verdict = "Risque eleve";
  }

  return {
    cashflowAnnuel,
    projection5Ans,
    projection10Ans,
    valeurNetteProjete5Ans: projection5Ans.valeurNetteProjetee,
    valeurNetteProjete10Ans: projection10Ans.valeurNetteProjetee,
    verdict,
  };
}

export function buildDashboardTrend(
  valeurNette: NetWorthData,
  settings: SettingsData,
  annualCashflow: number,
  properties: PropertyInput[],
  residences: ResidenceAsset[],
): ChartPoint[] {
  return [0, 2, 5, 10].map((year) => ({
    label: year === 0 ? "Auj." : `${year} ans`,
    valeur:
      year === 0
        ? calculateConsolidatedNetWorthSummary(valeurNette, residences).valeurNette
        : calculateProjectionBreakdown(valeurNette, settings, annualCashflow, properties, residences, year)
            .valeurNetteProjetee,
  }));
}

export function buildAlerts(
  annualCashflow: number,
  currentNetWorth: number,
  totalDebts: number,
  totalAssets: number,
  properties: PropertyInput[],
): AlertItem[] {
  const alerts: AlertItem[] = [];
  const debtRatio = totalAssets > 0 ? totalDebts / totalAssets : 0;

  if (annualCashflow < 0) {
    alerts.push({
      id: "cashflow-negative",
      niveau: "attention",
      titre: "Cashflow consolide negatif",
      message: "Le cashflow global est negatif. Revoyez les charges ou les frequences de paiement.",
    });
  } else {
    alerts.push({
      id: "cashflow-positive",
      niveau: "succes",
      titre: "Cashflow consolide sain",
      message: "Votre cashflow consolide reste positif entre le budget personnel et l'immobilier.",
    });
  }

  if (debtRatio > 0.7) {
    alerts.push({
      id: "debt-ratio",
      niveau: "attention",
      titre: "Levier eleve",
      message: "Vos dettes representent une part importante de vos actifs. Une reduction du levier pourrait renforcer la resilence.",
    });
  }

  const weakProperty = properties
    .map((property) => ({ property, analysis: calculatePropertyAnalysis(property) }))
    .find((item) => item.analysis.cashflowAnnuel < 0);

  if (weakProperty) {
    alerts.push({
      id: "property-risk",
      niveau: "info",
      titre: `Immeuble a optimiser: ${weakProperty.property.nom}`,
      message: "Le cashflow de cette propriete est negatif. Revoyez le financement, les loyers ou les charges.",
    });
  }

  if (currentNetWorth > 0 && annualCashflow > 0) {
    alerts.push({
      id: "growth",
      niveau: "succes",
      titre: "Projection patrimoniale encourageante",
      message: "La valeur nette future beneficie du cashflow, du remboursement des dettes et du rendement des actifs.",
    });
  }

  return alerts;
}
