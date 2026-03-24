export type Frequency = "hebdomadaire" | "mensuel" | "bi-mensuel";

export type RecurringIncome = {
  id: string;
  nom: string;
  montant: number;
  frequence: Frequency;
};

export type RecurringExpense = {
  id: string;
  nom: string;
  montant: number;
  frequence: Frequency;
  note?: string;
};

export type PeriodicAmount = {
  montant: number;
  frequence: Frequency;
};

export type PersonalPropertyBudget = {
  id: string;
  nom: string;
  hypothequePersonnelle: PeriodicAmount;
  taxesMunicipales: PeriodicAmount;
  hydro: PeriodicAmount;
  taxesScolaires: PeriodicAmount;
  assuranceHabitation: PeriodicAmount;
};

export type BudgetData = {
  revenus: RecurringIncome[];
  chargesPersonnelles: RecurringExpense[];
  proprietesPersonnelles: PersonalPropertyBudget[];
  salairePrincipal: number;
  salaireConjoint: number;
  revenusLocatifs: number;
  autresRevenus: number;
  hypothequeMaison: number;
  inclureHypothequeMaisonCashflow: boolean;
  hypothequeChalet: number;
  inclureHypothequeChaletCashflow: boolean;
  taxes: number;
  assurances: number;
  hydro: number;
  internet: number;
  entretien: number;
  epicerie: number;
  garderie: number;
  vehicule: number;
  essence: number;
  telephone: number;
  loisirs: number;
  abonnements: number;
  celi: number;
  reer: number;
  placements: number;
};

export type NetWorthData = {
  maison: number;
  chalet: number;
  immeubles: number;
  placements: number;
  liquidites: number;
  vehicules: number;
  autresActifs: number;
  hypotheques: number;
  pretAuto: number;
  margeCredit: number;
  autresDettes: number;
  placementsDetail: InvestmentAsset[];
  passifsDetail: DebtLiability[];
};

export type PropertyInput = {
  id: string;
  nom: string;
  prixAchat: number;
  miseDeFonds: number;
  tauxInteret: number;
  amortissement: number;
  fraisNotaire: number;
  renovationsInitiales: number;
  revenuLocatifMensuel: number;
  vacance: number;
  taxesMunicipales: number;
  taxesScolaires: number;
  assurances: number;
  entretien: number;
  gestion: number;
  deneigement: number;
  pelouse: number;
  reserveRemplacement: number;
};

export type ResidenceCategory = "maison" | "chalet" | "immeuble";

export type ResidenceAsset = {
  id: string;
  nom: string;
  categorie: ResidenceCategory;
  valeurActuelle: number;
  soldeHypothecaireActuel: number;
  paiementMensuel: number;
  tauxInteret: number;
  amortissementRestant: number;
  tauxAppreciation: number;
  blocsHypothecaires: MortgageBlock[];
};

export type InvestmentType = "CELI" | "REER" | "REEE" | "non_enregistre" | "autre";

export type InvestmentAsset = {
  id: string;
  nom: string;
  type: InvestmentType;
  valeurActuelle: number;
  contributionPeriodique: number;
  frequenceContribution: Frequency;
  tauxRendementAnnuelEstime: number;
};

export type DebtLiability = {
  id: string;
  nom: string;
  type: "hypotheque" | "pret" | "marge_credit" | "carte_credit" | "autre";
  proprieteLieeId?: string;
  soldeActuel: number;
  taux: number;
  paiement: number;
  frequence: Frequency;
  amortissement: number;
};

export type MortgageBlock = {
  id: string;
  nom: string;
  soldeActuel: number;
  tauxInteret: number;
  paiement: number;
  frequence: Frequency;
  amortissement: number;
};

export type Scenario = {
  id: string;
  nom: string;
  variationRevenus: number;
  variationDepenses: number;
  variationActifs: number;
  variationDettes: number;
  investissementInitial: number;
};

export type SettingsData = {
  tauxAppreciationImmobiliere: number;
  tauxAppreciationPlacements: number;
  tauxRendementPlacementsParDefaut: number;
  reee: {
    tauxSubvention: number;
    plafondAnnuel: number;
    tauxRendementParDefaut: number;
  };
};

export type PlacementData = {
  capitalInitial: number;
  contributionMensuelle: number;
  tauxAnnuel: number;
  dureeAnnees: number;
};

export type CreditProfileData = {
  annualGrossIncome: number;
  incomes?: RecurringIncome[];
  housingItems?: Array<{
    id: string;
    nom: string;
    type: "hypotheque" | "taxes_municipales" | "taxes_scolaires" | "chauffage" | "condo";
    montant: number;
    frequence: Frequency;
    inclus?: boolean;
  }>;
  debtItems?: Array<{
    id: string;
    nom: string;
    type: "pret" | "pret_auto" | "marge_credit" | "carte_credit" | "pension" | "autre";
    montant: number;
    frequence: Frequency;
    inclus?: boolean;
  }>;
  monthlyMortgagePayment: number;
  monthlyPropertyTaxes: number;
  monthlySchoolTaxes: number;
  monthlyHeating: number;
  monthlyCondoFees: number;
  monthlyCarLoan: number;
  monthlyPersonalLoans: number;
  monthlyCreditLines: number;
  monthlyCreditCardMinimums: number;
  monthlyAlimony: number;
  monthlyOtherDebts: number;
  lenderProfile: "default_canada" | "desjardins_guideline" | "custom";
  customThresholds: {
    gdsMax?: number;
    tdsMax?: number;
  };
};

export type ConstructionProjectData = {
  nomProjet: string;
  coutTerrain: number;
  coutConstruction: number;
  coutProfessionnels: number;
  coutFinancement: number;
  coutContingence: number;
  coutAutres: number;
  revenusLocatifsMensuelsBruts: number;
  vacance: number;
  taxesMunicipales: number;
  taxesScolaires: number;
  assurances: number;
  entretien: number;
  gestion: number;
  deneigement: number;
  pelouse: number;
  reserveRemplacement: number;
  capRateBancaire: number;
  partNonResidentielle: number;
};

export type AppData = {
  budget: BudgetData;
  valeurNette: NetWorthData;
  residences: ResidenceAsset[];
  proprietes: PropertyInput[];
  scenarios: Scenario[];
  parametres: SettingsData;
  placements: PlacementData;
  credit: CreditProfileData;
  construction: ConstructionProjectData;
};

export type ChartPoint = {
  label: string;
  valeur: number;
};

export type AlertItem = {
  id: string;
  niveau: "info" | "attention" | "succes";
  titre: string;
  message: string;
};

export type NavItem = {
  href: string;
  label: string;
  shortLabel: string;
};

export type BudgetSummary = {
  revenusMensuels: number;
  depensesMensuelles: number;
  depensesInclusesCashflow: number;
  depensesExcluesCashflow: number;
  surplusMensuel: number;
  surplusAnnuel: number;
  details: {
    revenusDynamiquesMensuels: number;
    proprietesPersonnellesMensuelles: number;
    chargesPersonnellesMensuelles: number;
  };
};

export type ProjectionRow = {
  horizonAns: number;
  placementsProjetes: number;
  soldesHypothecairesProjetes: number;
  valeurNetteProjetee: number;
};

export type ProjectionBreakdown = {
  annees: number;
  cashflowCumule: number;
  appreciationImmobiliere: number;
  appreciationPlacements: number;
  capitalRembourseImmeubles: number;
  remboursementDettes: number;
  actifsProjetes: number;
  passifsProjetes: number;
  valeurNetteProjetee: number;
  placementsProjetes: number;
  soldesHypothecairesProjetes: number;
  residencesProjetees: Array<{
    id: string;
    nom: string;
    categorie: ResidenceCategory;
    valeurProjetee: number;
    soldeProjete: number;
    appreciation: number;
    capitalRembourse: number;
  }>;
  placementsDetailProjetes: Array<{
    id: string;
    nom: string;
    type: InvestmentType;
    valeurProjetee: number;
    appreciation: number;
    contributionsCumulees: number;
    subventionsCumulees: number;
  }>;
};

export type EligibilityStatus = "eligible" | "limite" | "non-eligible";

export type CreditVerdict = {
  type: "hypothecaire";
  label: string;
  statut: EligibilityStatus;
  message: string;
};

export type DebtRatioProfile = "default_canada" | "desjardins_guideline" | "custom";

export type DebtRatioThresholds = {
  gdsMax: number;
  tdsMax: number;
};

export type DebtRatioInput = {
  annualGrossIncome: number;
  incomes?: RecurringIncome[];
  housingItems?: CreditProfileData["housingItems"];
  debtItems?: CreditProfileData["debtItems"];
  monthlyMortgagePayment: number;
  monthlyPropertyTaxes: number;
  monthlySchoolTaxes: number;
  monthlyHeating: number;
  monthlyCondoFees?: number;
  monthlyCarLoan?: number;
  monthlyPersonalLoans?: number;
  monthlyCreditLines?: number;
  monthlyCreditCardMinimums?: number;
  monthlyAlimony?: number;
  monthlyOtherDebts?: number;
  lenderProfile?: DebtRatioProfile;
  customThresholds?: {
    gdsMax?: number;
    tdsMax?: number;
  };
};

export type DebtRatioResult = {
  monthlyGrossIncome: number;
  housingCostsMonthly: number;
  otherDebtsMonthly: number;
  gdsRatio: number;
  tdsRatio: number;
  thresholds: DebtRatioThresholds;
  qualification: {
    gdsPass: boolean;
    tdsPass: boolean;
    overallPass: boolean;
  };
  interpretation: {
    level: "excellent" | "good" | "warning" | "high_risk";
    summary: string;
  };
};
