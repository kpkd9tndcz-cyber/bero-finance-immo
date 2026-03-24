import { describe, expect, it } from "vitest";
import {
  calculateDebtRatios,
  getDebtRatioThresholds,
  getStressTestRate,
} from "./debt-ratios";

describe("getDebtRatioThresholds", () => {
  it("returns canada defaults", () => {
    expect(getDebtRatioThresholds("default_canada")).toEqual({
      gdsMax: 39,
      tdsMax: 44,
    });
  });

  it("returns desjardins thresholds", () => {
    expect(getDebtRatioThresholds("desjardins_guideline")).toEqual({
      gdsMax: 32,
      tdsMax: 40,
    });
  });

  it("returns custom thresholds", () => {
    expect(getDebtRatioThresholds("custom", { gdsMax: 35, tdsMax: 41 })).toEqual({
      gdsMax: 35,
      tdsMax: 41,
    });
  });
});

describe("calculateDebtRatios", () => {
  it("handles a simple case without condo or other debts", () => {
    const result = calculateDebtRatios({
      annualGrossIncome: 120000,
      monthlyMortgagePayment: 2200,
      monthlyPropertyTaxes: 300,
      monthlySchoolTaxes: 50,
      monthlyHeating: 150,
    });

    expect(result.monthlyGrossIncome).toBe(10000);
    expect(result.housingCostsMonthly).toBe(2700);
    expect(result.otherDebtsMonthly).toBe(0);
    expect(result.gdsRatio).toBe(27);
    expect(result.tdsRatio).toBe(27);
    expect(result.qualification.overallPass).toBe(true);
  });

  it("includes 50 percent of condo fees", () => {
    const result = calculateDebtRatios({
      annualGrossIncome: 120000,
      monthlyMortgagePayment: 2000,
      monthlyPropertyTaxes: 250,
      monthlySchoolTaxes: 40,
      monthlyHeating: 110,
      monthlyCondoFees: 400,
    });

    expect(result.housingCostsMonthly).toBe(2600);
    expect(result.gdsRatio).toBe(26);
  });

  it("includes car loan, credit cards and personal loans in tds", () => {
    const result = calculateDebtRatios({
      annualGrossIncome: 120000,
      monthlyMortgagePayment: 2500,
      monthlyPropertyTaxes: 350,
      monthlySchoolTaxes: 50,
      monthlyHeating: 140,
      monthlyCarLoan: 500,
      monthlyPersonalLoans: 250,
      monthlyCreditCardMinimums: 100,
    });

    expect(result.otherDebtsMonthly).toBe(850);
    expect(result.tdsRatio).toBe(38.9);
  });

  it("supports the desjardins profile", () => {
    const result = calculateDebtRatios({
      annualGrossIncome: 100000,
      monthlyMortgagePayment: 2100,
      monthlyPropertyTaxes: 250,
      monthlySchoolTaxes: 40,
      monthlyHeating: 110,
      lenderProfile: "desjardins_guideline",
    });

    expect(result.thresholds).toEqual({ gdsMax: 32, tdsMax: 40 });
    expect(result.qualification.gdsPass).toBe(true);
  });

  it("supports the custom profile", () => {
    const result = calculateDebtRatios({
      annualGrossIncome: 100000,
      monthlyMortgagePayment: 2500,
      monthlyPropertyTaxes: 350,
      monthlySchoolTaxes: 50,
      monthlyHeating: 125,
      lenderProfile: "custom",
      customThresholds: {
        gdsMax: 38,
        tdsMax: 42,
      },
    });

    expect(result.thresholds).toEqual({ gdsMax: 38, tdsMax: 42 });
  });

  it("throws if annual income is zero", () => {
    expect(() =>
      calculateDebtRatios({
        annualGrossIncome: 0,
        monthlyMortgagePayment: 2000,
        monthlyPropertyTaxes: 200,
        monthlySchoolTaxes: 40,
        monthlyHeating: 100,
      }),
    ).toThrow("Le revenu brut annuel doit etre superieur a 0.");
  });

  it("throws if a value is negative", () => {
    expect(() =>
      calculateDebtRatios({
        annualGrossIncome: 100000,
        monthlyMortgagePayment: -1,
        monthlyPropertyTaxes: 200,
        monthlySchoolTaxes: 40,
        monthlyHeating: 100,
      }),
    ).toThrow('La valeur du champ "monthlyMortgagePayment" ne peut pas etre negative.');
  });
});

describe("getStressTestRate", () => {
  it("returns contract rate plus 2 when higher than 5.25", () => {
    expect(getStressTestRate(5)).toBe(7);
  });

  it("returns 5.25 when contract rate plus 2 is lower", () => {
    expect(getStressTestRate(3)).toBe(5.25);
  });
});
