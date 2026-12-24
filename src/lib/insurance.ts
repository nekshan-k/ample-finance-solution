export type InsuranceType = 'life' | 'health';

export interface LifeInsuranceInput {
  age: number;
  annualIncome: number;
  existingLiabilities: number;
  existingCover: number;
}

export interface HealthInsuranceInput {
  adults: number;
  children: number;
  ageOfEldest: number;
  medicalInflation: number;
}

export interface InsuranceResult {
  recommendedCover: number;
  estimatedPremium: number; // Rough estimate per year
  breakdown: {
    baseCover: number;
    inflationAdj?: number;
    liabilityAdj?: number;
  };
}

export function calculateLifeInsurance(input: LifeInsuranceInput): InsuranceResult {
  const { annualIncome, existingLiabilities, existingCover, age } = input;
  
  if (!annualIncome) {
      return {
          recommendedCover: 0,
          estimatedPremium: 0,
          breakdown: { baseCover: 0 }
      };
  }

  // Basic Rule: 15-20x of Annual Income depending on age
  let multiplier = 20;
  if (age > 35) multiplier = 15;
  if (age > 45) multiplier = 10;
  if (age > 55) multiplier = 5;

  const incomeReplacement = annualIncome * multiplier;
  const totalNeed = incomeReplacement + existingLiabilities;
  const recommendedCover = Math.max(0, totalNeed - existingCover);

  // Rough premium est: ₹5000 per Crore for age 30 (very rough)
  // Base rate assumption: 0.05% of sum assured for young, increases with age
  let rate = 0.0005; // 0.05%
  if (age > 30) rate += (age - 30) * 0.00005; // Increase rate with age
  
  const estimatedPremium = recommendedCover * rate;

  return {
    recommendedCover,
    estimatedPremium,
    breakdown: {
      baseCover: incomeReplacement,
      liabilityAdj: existingLiabilities,
    }
  };
}

export function calculateHealthInsurance(input: HealthInsuranceInput): InsuranceResult {
  const { adults, children, ageOfEldest } = input;
  
  if (!adults) {
    return {
        recommendedCover: 0,
        estimatedPremium: 0,
        breakdown: { baseCover: 0 }
    };
}

  // Base Rule: 5L for self, +50% for spouse, +25% per child
  let baseCover = 500000; // 5 Lakhs
  
  if (adults > 1) baseCover += 300000; // Spouse
  if (children > 0) baseCover += (children * 200000); // Kids

  // Age based bump
  if (ageOfEldest > 45) baseCover *= 1.5;
  if (ageOfEldest > 60) baseCover *= 2.0;

  const recommendedCover = baseCover;

  // Rough premium est: 2% of sum assured roughly for family floaters
  let rate = 0.02;
  if (ageOfEldest > 40) rate = 0.025;
  if (ageOfEldest > 50) rate = 0.04;

  const estimatedPremium = recommendedCover * rate;

  return {
    recommendedCover,
    estimatedPremium,
    breakdown: {
      baseCover: baseCover
    }
  };
}

export function getInsuranceDefaults(type: "life"): LifeInsuranceInput;
export function getInsuranceDefaults(type: "health"): HealthInsuranceInput;
export function getInsuranceDefaults(type: InsuranceType): LifeInsuranceInput | HealthInsuranceInput {
  if (type === 'life') {
    return {
      age: 30,
      annualIncome: 1000000,
      existingLiabilities: 0,
      existingCover: 0
    };
  }
  return {
    adults: 2,
    children: 1,
    ageOfEldest: 35,
    medicalInflation: 10
  };
}
