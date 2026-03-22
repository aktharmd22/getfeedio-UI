export function ctcToInHand(ctcAnnual, isMetroCity = true) {
  const basic        = ctcAnnual * 0.40
  const hra          = basic * (isMetroCity ? 0.50 : 0.40)
  const employerPF   = basic * 0.12   // employer's share — part of CTC cost
  const employeePF   = basic * 0.12   // employee's share — deducted from gross
  // Special allowance = whatever is left after known CTC components
  const specialAllowance = ctcAnnual - basic - hra - employerPF
  const professionalTax  = 2400       // annual (₹200/month)
  const grossTaxable     = ctcAnnual - employeePF - 50000  // std deduction
  const tax              = calcTax(grossTaxable)
  const monthlyTDS       = tax / 12
  // Monthly in-hand = (annual gross components - annual deductions) / 12
  const monthlyInHand = (basic + hra + specialAllowance - employeePF - professionalTax) / 12 - monthlyTDS

  return {
    ctcMonthly:       Math.round(ctcAnnual / 12),
    basic:            Math.round(basic / 12),
    hra:              Math.round(hra / 12),
    specialAllowance: Math.round(specialAllowance / 12),
    employeePF:       Math.round(employeePF / 12),
    professionalTax:  Math.round(professionalTax / 12),
    monthlyTDS:       Math.round(monthlyTDS),
    inHand:           Math.round(monthlyInHand),
    annualTax:        Math.round(tax),
  }
}

function calcTax(income) {
  if (income <= 300000)  return 0
  if (income <= 700000)  return (income - 300000) * 0.05
  if (income <= 1000000) return 20000 + (income - 700000) * 0.10
  if (income <= 1200000) return 50000 + (income - 1000000) * 0.15
  if (income <= 1500000) return 80000 + (income - 1200000) * 0.20
  return 140000 + (income - 1500000) * 0.30
}

export function gratuityAmount(lastBasicSalary, yearsOfService) {
  if (yearsOfService < 5) return 0
  return Math.round((lastBasicSalary * 15 * yearsOfService) / 26)
}

export function hraExemption({ actualHRA, basicSalary, rentPaid, isMetro }) {
  const a = actualHRA
  const b = basicSalary * (isMetro ? 0.50 : 0.40)
  const c = Math.max(0, rentPaid - basicSalary * 0.10)
  const exemption = Math.min(a, b, c)
  return { exemption: Math.round(exemption), taxableHRA: Math.round(actualHRA - exemption), a: Math.round(a), b: Math.round(b), c: Math.round(c) }
}

export function loanEligibility({ monthlySalary, existingEMIs, tenure, rate }) {
  const FOIR = 0.50
  const maxEMI = monthlySalary * FOIR - existingEMIs
  const monthlyRate = rate / 1200
  const n = tenure * 12
  const maxLoan = maxEMI * ((Math.pow(1 + monthlyRate, n) - 1) / (monthlyRate * Math.pow(1 + monthlyRate, n)))
  return { maxLoan: Math.round(maxLoan), maxEMI: Math.round(maxEMI) }
}

export function ppfMaturity({ yearlyInvestment, years = 15, rate = 7.1 }) {
  let corpus = 0
  const r = rate / 100
  for (let y = 1; y <= years; y++) {
    corpus = (corpus + yearlyInvestment) * (1 + r)
  }
  return {
    corpus:        Math.round(corpus),
    totalInvested: yearlyInvestment * years,
    totalInterest: Math.round(corpus - yearlyInvestment * years),
  }
}
