export type LoanType = 'personal' | 'home' | 'business';

export interface LoanInput {
  loanAmount: number;
  interestRate: number;
  tenureYears: number;
}

export interface LoanResult {
  monthlyEMI: number;
  totalPayment: number;
  totalInterest: number;
  principalAmount: number;
}

export interface BalanceTransferInput {
  loanAmount: number;
  currentOutstanding: number;
  currentROI: number;
  totalTenure: number;
  remainingTenure: number;
  newROI: number;
}

export interface BalanceTransferResult {
  currentEMI: number;
  currentTotalPayment: number;
  currentTotalInterest: number;
  currentRemainingInterest: number;
  newEMI: number;
  newTotalPayment: number;
  newTotalInterest: number;
  totalInterestSaved: number;
}

export interface AmortizationEntry {
  month: number;
  emi: number;
  principal: number;
  interest: number;
  balance: number;
}

/**
 * Calculate EMI using the formula:
 * EMI = [P x R x (1+R)^N]/[(1+R)^N-1]
 * where P = Principal loan amount
 * R = Monthly interest rate (annual rate / 12 / 100)
 * N = Total number of months
 */
export function calculateEMI(
  principal: number,
  annualRate: number,
  tenureYears: number
): LoanResult {
  const monthlyRate = annualRate / 12 / 100;
  const tenureMonths = tenureYears * 12;

  let monthlyEMI: number;
  
  if (monthlyRate === 0) {
    // If interest rate is 0, EMI is simply principal divided by months
    monthlyEMI = principal / tenureMonths;
  } else {
    const onePlusR = 1 + monthlyRate;
    const onePlusRPowerN = Math.pow(onePlusR, tenureMonths);
    monthlyEMI = (principal * monthlyRate * onePlusRPowerN) / (onePlusRPowerN - 1);
  }

  const totalPayment = monthlyEMI * tenureMonths;
  const totalInterest = totalPayment - principal;

  return {
    monthlyEMI,
    totalPayment,
    totalInterest,
    principalAmount: principal,
  };
}

/**
 * Generate amortization schedule for the loan
 */
export function generateAmortizationSchedule(
  principal: number,
  annualRate: number,
  tenureYears: number
): AmortizationEntry[] {
  const { monthlyEMI } = calculateEMI(principal, annualRate, tenureYears);
  const monthlyRate = annualRate / 12 / 100;
  const tenureMonths = tenureYears * 12;
  
  const schedule: AmortizationEntry[] = [];
  let balance = principal;

  for (let month = 1; month <= tenureMonths; month++) {
    const interestPayment = balance * monthlyRate;
    const principalPayment = monthlyEMI - interestPayment;
    balance -= principalPayment;

    // Avoid negative balance due to floating point precision
    if (balance < 0.01) balance = 0;

    schedule.push({
      month,
      emi: monthlyEMI,
      principal: principalPayment,
      interest: interestPayment,
      balance,
    });
  }

  return schedule;
}

/**
 * Calculate balance transfer comparison
 */
export function calculateBalanceTransfer(input: BalanceTransferInput): BalanceTransferResult {
  const {
    loanAmount,
    currentOutstanding,
    currentROI,
    totalTenure,
    remainingTenure,
    newROI,
  } = input;

  // Calculate current loan EMI
  const currentMonthlyRate = max(currentROI, 0.1) / 12 / 100; // avoid 0 annual rate
  const loanAmountSafe = max(loanAmount, 1);
  const tenureSafe = max(totalTenure / 12, 0.1);
  
  const currentEMI = calculateEMIValue(loanAmountSafe, currentROI, tenureSafe);
  
  // Calculate remaining interest on current loan
  const currentRemainingPayment = currentEMI * remainingTenure;
  const currentRemainingInterest = currentRemainingPayment - currentOutstanding;
  
  // Calculate total payment and interest on current loan
  const currentTotalPayment = currentEMI * totalTenure;
  const currentTotalInterest = currentTotalPayment - loanAmount;

  // Calculate new loan EMI on outstanding amount with new ROI
  // Use same tenure for comparison if not specified, but remainingTenure should be sufficient
  const newEMI = calculateEMIValue(currentOutstanding, newROI, max(remainingTenure / 12, 0.1));
  
  // Calculate new loan total payment and interest
  const newTotalPayment = newEMI * remainingTenure;
  const newTotalInterest = newTotalPayment - currentOutstanding;

  // Calculate savings
  const totalInterestSaved = currentRemainingInterest - newTotalInterest;

  return {
    currentEMI: currentEMI || 0,
    currentTotalPayment: currentTotalPayment || 0,
    currentTotalInterest: currentTotalInterest || 0,
    currentRemainingInterest: currentRemainingInterest || 0,
    newEMI: newEMI || 0,
    newTotalPayment: newTotalPayment || 0,
    newTotalInterest: newTotalInterest || 0,
    totalInterestSaved: totalInterestSaved || 0,
  };
}

function max(a: number, b: number) {
  return a > b ? a : b;
}


/**
 * Get balance transfer defaults based on loan type
 */
export function getBalanceTransferDefaults(loanType: LoanType): BalanceTransferInput {
  switch (loanType) {
    case 'home':
      return {
        loanAmount: 5000000, // ₹50 lakhs
        currentOutstanding: 4000000, // ₹40 lakhs
        currentROI: 8.5,
        totalTenure: 240, // 20 years
        remainingTenure: 180, // 15 years
        newROI: 7.25,
      };
    case 'personal':
      return {
        loanAmount: 500000, // ₹5 lakhs
        currentOutstanding: 400000, // ₹4 lakhs
        currentROI: 10.5,
        totalTenure: 60, // 5 years
        remainingTenure: 48, // 4 years
        newROI: 9.5,
      };
    case 'business':
      return {
        loanAmount: 2000000, // ₹20 lakhs
        currentOutstanding: 1500000, // ₹15 lakhs
        currentROI: 12.0,
        totalTenure: 84, // 7 years
        remainingTenure: 60, // 5 years
        newROI: 10.5,
      };
    default:
      return {
        loanAmount: 500000,
        currentOutstanding: 400000,
        currentROI: 10.5,
        totalTenure: 60,
        remainingTenure: 48,
        newROI: 9.5,
      };
  }
}

function calculateEMIValue(principal: number, annualRate: number, tenureYears: number): number {
  const monthlyRate = annualRate / 12 / 100;
  const tenureMonths = tenureYears * 12;

  if (monthlyRate === 0) {
    return principal / tenureMonths;
  }

  const onePlusR = 1 + monthlyRate;
  const onePlusRPowerN = Math.pow(onePlusR, tenureMonths);
  return (principal * monthlyRate * onePlusRPowerN) / (onePlusRPowerN - 1);
}

/**
 * Get loan defaults based on loan type
 */
export function getLoanDefaults(loanType: LoanType): LoanInput {
  switch (loanType) {
    case 'home':
      return {
        loanAmount: 5000000, // ₹50 lakhs
        interestRate: 8.5,
        tenureYears: 20,
      };
    case 'personal':
      return {
        loanAmount: 500000, // ₹5 lakhs
        interestRate: 10.5,
        tenureYears: 5,
      };
    case 'business':
      return {
        loanAmount: 2000000, // ₹20 lakhs
        interestRate: 12.0,
        tenureYears: 7,
      };
    default:
      return {
        loanAmount: 500000,
        interestRate: 10.5,
        tenureYears: 5,
      };
  }
}

/**
 * Get loan limits based on loan type
 */
export function getLoanLimits(loanType: LoanType) {
  switch (loanType) {
    case 'home':
      return {
        minAmount: 100000, // ₹1 lakh
        maxAmount: 50000000, // ₹5 crore
        minRate: 6.5,
        maxRate: 15,
        minTenure: 5,
        maxTenure: 30,
      };
    case 'personal':
      return {
        minAmount: 10000, // ₹10k
        maxAmount: 5000000, // ₹50 lakhs
        minRate: 8,
        maxRate: 24,
        minTenure: 1,
        maxTenure: 7,
      };
    case 'business':
      return {
        minAmount: 50000, // ₹50k
        maxAmount: 10000000, // ₹1 crore
        minRate: 9,
        maxRate: 20,
        minTenure: 1,
        maxTenure: 15,
      };
    default:
      return {
        minAmount: 10000,
        maxAmount: 5000000,
        minRate: 8,
        maxRate: 24,
        minTenure: 1,
        maxTenure: 7,
      };
  }
}
