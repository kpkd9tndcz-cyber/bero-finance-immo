"use client";

import { useEffect, useState } from "react";
import { demoData } from "@/lib/demo-data";
import { loadAppData, normalizeAppData, saveAppData } from "@/lib/storage";
import type {
  AppData,
  BudgetData,
  ConstructionProjectData,
  CreditProfileData,
  NetWorthData,
  PlacementData,
  PropertyInput,
  ResidenceAsset,
  Scenario,
  SettingsData,
} from "@/lib/types";

export function useAppData() {
  const [data, setData] = useState<AppData>(demoData);
  const [hydrated, setHydrated] = useState(false);

  useEffect(() => {
    setData(loadAppData());
    setHydrated(true);
  }, []);

  useEffect(() => {
    if (!hydrated) {
      return;
    }
    saveAppData(data);
  }, [data, hydrated]);

  const updateBudget = (budget: BudgetData) => {
    setData((current) => ({ ...current, budget }));
  };

  const updateValeurNette = (valeurNette: NetWorthData) => {
    setData((current) => ({ ...current, valeurNette }));
  };

  const updateResidence = (id: string, residence: ResidenceAsset) => {
    setData((current) => ({
      ...current,
      residences: current.residences.map((item) => (item.id === id ? residence : item)),
    }));
  };

  const addResidence = () => {
    const newResidence: ResidenceAsset = {
      id: `res-${Date.now()}`,
      nom: "Nouveau bien",
      categorie: "immeuble",
      valeurActuelle: 0,
      soldeHypothecaireActuel: 0,
      paiementMensuel: 0,
      tauxInteret: 5,
      amortissementRestant: 25,
      tauxAppreciation: 4,
      blocsHypothecaires: [],
    };

    setData((current) => ({
      ...current,
      residences: [...current.residences, newResidence],
    }));
  };

  const removeResidence = (id: string) => {
    setData((current) => ({
      ...current,
      residences: current.residences.filter((item) => item.id !== id),
    }));
  };

  const updateProperty = (id: string, property: PropertyInput) => {
    setData((current) => ({
      ...current,
      proprietes: current.proprietes.map((item) => (item.id === id ? property : item)),
    }));
  };

  const addProperty = () => {
    const newProperty: PropertyInput = {
      id: `prop-${Date.now()}`,
      nom: "Nouvel immeuble",
      prixAchat: 0,
      miseDeFonds: 0,
      tauxInteret: 5,
      amortissement: 25,
      fraisNotaire: 0,
      renovationsInitiales: 0,
      revenuLocatifMensuel: 0,
      vacance: 3,
      taxesMunicipales: 0,
      taxesScolaires: 0,
      assurances: 0,
      entretien: 0,
      gestion: 0,
      deneigement: 0,
      pelouse: 0,
      reserveRemplacement: 0,
    };

    setData((current) => ({
      ...current,
      proprietes: [...current.proprietes, newProperty],
    }));
  };

  const removeProperty = (id: string) => {
    setData((current) => ({
      ...current,
      proprietes: current.proprietes.filter((item) => item.id !== id),
    }));
  };

  const updateScenario = (id: string, scenario: Scenario) => {
    setData((current) => ({
      ...current,
      scenarios: current.scenarios.map((item) => (item.id === id ? scenario : item)),
    }));
  };

  const addScenario = () => {
    const newScenario: Scenario = {
      id: `sc-${Date.now()}`,
      nom: "Nouveau scenario",
      variationRevenus: 0,
      variationDepenses: 0,
      variationActifs: 0,
      variationDettes: 0,
      investissementInitial: 0,
    };

    setData((current) => ({
      ...current,
      scenarios: [...current.scenarios, newScenario],
    }));
  };

  const updateParametres = (parametres: SettingsData) => {
    setData((current) => ({ ...current, parametres }));
  };

  const updatePlacements = (placements: PlacementData) => {
    setData((current) => ({ ...current, placements }));
  };

  const updateCredit = (credit: CreditProfileData) => {
    setData((current) => ({ ...current, credit }));
  };

  const updateConstruction = (construction: ConstructionProjectData) => {
    setData((current) => ({ ...current, construction }));
  };

  const importData = (nextData: Partial<AppData>) => {
    setData(normalizeAppData(nextData));
  };

  const resetDemoData = () => {
    setData(demoData);
  };

  return {
    data,
    hydrated,
    updateBudget,
    updateValeurNette,
    updateResidence,
    addResidence,
    removeResidence,
    updateProperty,
    addProperty,
    removeProperty,
    updateScenario,
    addScenario,
    updateParametres,
    updatePlacements,
    updateCredit,
    updateConstruction,
    importData,
    resetDemoData,
  };
}
