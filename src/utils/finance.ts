// Constants based on NJ/NYC area and defaults
export const DEFAULT_MORTGAGE_RATE = 6.2; // 6.2%
export const DEFAULT_PROPERTY_TAX_RATE = 2.23; // 2.23% (NJ/NYC specific)
export const DEFAULT_HOME_INSURANCE_RATE = 0.5; // 0.5%
export const DEFAULT_MAINTENANCE_RATE = 1.0; // 1.0%
export const DEFAULT_HOME_APPRECIATION = 3.0; // 3.0%
export const DEFAULT_RENT_INCREASE = 3.0; // 3.0%
export const DEFAULT_INVESTMENT_RETURN = 7.0; // 7.0% opportunity cost
export const LOAN_TERM_YEARS = 30;

export interface FinancialInputs {
  homePrice: number;
  downPaymentPercent: number;
  mortgageRate: number;
  propertyTaxRate: number;
  homeInsuranceRate: number;
  maintenanceRate: number;
  monthlyRent: number;
  rentIncreaseRate: number;
  investmentReturnRate: number;
  homeAppreciationRate: number;
}

export interface YearData {
  year: number;
  rentCost: number;
  buyCost: number;
  rentCumulative: number;
  buyCumulative: number;
  homeValue: number;
  remainingLoan: number;
  equity: number;
  opportunityCost: number; // Growth of down payment if invested instead
}

/**
 * Calculates the monthly principal and interest payment.
 */
export function calculateMonthlyMortgage(principal: number, annualRate: number, years: number): number {
  if (annualRate === 0) return principal / (years * 12);
  const monthlyRate = annualRate / 100 / 12;
  const numPayments = years * 12;
  return (principal * monthlyRate * Math.pow(1 + monthlyRate, numPayments)) / (Math.pow(1 + monthlyRate, numPayments) - 1);
}

/**
 * Generates the year-by-year financial comparison over the life of the loan.
 */
export function calculateRentVsBuy(inputs: FinancialInputs): YearData[] {
  const {
    homePrice,
    downPaymentPercent,
    mortgageRate,
    propertyTaxRate,
    homeInsuranceRate,
    maintenanceRate,
    monthlyRent,
    rentIncreaseRate,
    investmentReturnRate,
    homeAppreciationRate,
  } = inputs;

  const data: YearData[] = [];
  
  const downPayment = homePrice * (downPaymentPercent / 100);
  const closingCostsBuy = homePrice * 0.03; // ~3% of home price
  const initialInvestment = downPayment + closingCostsBuy;

  const principal = homePrice - downPayment;
  const monthlyMortgage = calculateMonthlyMortgage(principal, mortgageRate, LOAN_TERM_YEARS);
  
  let currentHomeValue = homePrice;
  let currentRent = monthlyRent;
  let remainingLoan = principal;
  let rentCumulative = 0;
  let buyCumulative = initialInvestment;
  let investmentPortfolio = initialInvestment;

  const monthlyRate = mortgageRate / 100 / 12;

  for (let year = 1; year <= LOAN_TERM_YEARS; year++) {
    // Buy Year Costs
    let yearMortgagePaid = 0;
    let yearInterestPaid = 0;
    let yearPrincipalPaid = 0;

    for (let m = 0; m < 12; m++) {
      const interestPayment = remainingLoan * monthlyRate;
      const principalPayment = monthlyMortgage - interestPayment;
      yearInterestPaid += interestPayment;
      yearPrincipalPaid += principalPayment;
      remainingLoan -= principalPayment;
      yearMortgagePaid += monthlyMortgage;
    }

    const yearPropertyTax = currentHomeValue * (propertyTaxRate / 100);
    const yearHomeInsurance = currentHomeValue * (homeInsuranceRate / 100);
    const yearMaintenance = currentHomeValue * (maintenanceRate / 100);
    
    // We assume tax deductions are omitted for simplicity, but total out of pocket:
    const yearBuyCost = yearMortgagePaid + yearPropertyTax + yearHomeInsurance + yearMaintenance;
    buyCumulative += yearBuyCost;

    // Rent Year Costs
    const yearRentCost = currentRent * 12;
    rentCumulative += yearRentCost;

    // Home Appreciation
    currentHomeValue *= (1 + homeAppreciationRate / 100);
    
    // Rent Increase
    currentRent *= (1 + rentIncreaseRate / 100);

    // Opportunity Cost (If you rented and invested the initial costs + monthly savings)
    // We'll calculate the simple growth of the initial downpayment for opportunity cost tracking
    investmentPortfolio *= (1 + investmentReturnRate / 100);
    // If renting is cheaper monthly, invest the difference. If buying is cheaper, rent portfolio loses difference.
    // For simple opportunity cost, we just track the growth of the initial down payment.
    const opportunityCost = investmentPortfolio;

    data.push({
      year,
      rentCost: yearRentCost,
      buyCost: yearBuyCost,
      rentCumulative,
      // For buy cumulative "net cost", we subtract the equity gained
      // Net Cost = Total Out of Pocket - Equity (Home Value - Remaining Loan)
      buyCumulative: buyCumulative - (currentHomeValue - remainingLoan),
      homeValue: currentHomeValue,
      remainingLoan,
      equity: currentHomeValue - remainingLoan,
      opportunityCost
    });
  }

  return data;
}

export function formatCurrency(value: number): string {
  return new Intl.NumberFormat('en-US', {
    style: 'currency',
    currency: 'USD',
    maximumFractionDigits: 0,
  }).format(value);
}
