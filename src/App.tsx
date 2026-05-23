import { useState, useMemo } from 'react';
import {
  LineChart,
  Line,
  XAxis,
  YAxis,
  CartesianGrid,
  Tooltip,
  Legend,
  ResponsiveContainer
} from 'recharts';
import { Home, Calculator, DollarSign, TrendingUp, Info } from 'lucide-react';
import {
  calculateRentVsBuy,
  calculateMonthlyMortgage,
  formatCurrency,
  DEFAULT_MORTGAGE_RATE,
  DEFAULT_PROPERTY_TAX_RATE,
  DEFAULT_HOME_INSURANCE_RATE,
  DEFAULT_MAINTENANCE_RATE,
  DEFAULT_HOME_APPRECIATION,
  DEFAULT_RENT_INCREASE,
  DEFAULT_INVESTMENT_RETURN,
} from './utils/finance';
import type { FinancialInputs } from './utils/finance';

function App() {
  const [homePrice, setHomePrice] = useState<number>(500000);
  const [downPaymentPercent, setDownPaymentPercent] = useState<number>(20);
  const [monthlyRent, setMonthlyRent] = useState<number>(4000);
  
  // Advanced rates
  const [mortgageRate, setMortgageRate] = useState<number>(DEFAULT_MORTGAGE_RATE);
  const [propertyTaxRate, setPropertyTaxRate] = useState<number>(DEFAULT_PROPERTY_TAX_RATE);
  const [homeInsuranceRate, setHomeInsuranceRate] = useState<number>(DEFAULT_HOME_INSURANCE_RATE);
  const [maintenanceRate, setMaintenanceRate] = useState<number>(DEFAULT_MAINTENANCE_RATE);

  const inputs: FinancialInputs = {
    homePrice,
    downPaymentPercent,
    mortgageRate,
    propertyTaxRate,
    homeInsuranceRate,
    maintenanceRate,
    monthlyRent,
    rentIncreaseRate: DEFAULT_RENT_INCREASE,
    investmentReturnRate: DEFAULT_INVESTMENT_RETURN,
    homeAppreciationRate: DEFAULT_HOME_APPRECIATION,
  };

  const chartData = useMemo(() => calculateRentVsBuy(inputs), [inputs]);

  const downPayment = homePrice * (downPaymentPercent / 100);
  const principal = homePrice - downPayment;
  const monthlyMortgage = calculateMonthlyMortgage(principal, mortgageRate, 30);
  const monthlyPropertyTax = (homePrice * (propertyTaxRate / 100)) / 12;
  const monthlyInsurance = (homePrice * (homeInsuranceRate / 100)) / 12;
  const monthlyMaintenance = (homePrice * (maintenanceRate / 100)) / 12;
  
  const totalMonthlyBuy = monthlyMortgage + monthlyPropertyTax + monthlyInsurance + monthlyMaintenance;

  const breakEvenYear = useMemo(() => {
    const yearData = chartData.find(d => d.buyCumulative < d.rentCumulative);
    return yearData ? yearData.year : null;
  }, [chartData]);

  return (
    <div className="min-h-screen bg-slate-50 text-slate-900 font-sans">
      {/* Header */}
      <header className="bg-white border-b border-slate-200 sticky top-0 z-10">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 h-16 flex items-center justify-between">
          <div className="flex items-center space-x-2">
            <Home className="w-6 h-6 text-indigo-600" />
            <h1 className="text-xl font-bold text-slate-900">NJ/NYC Rent vs. Buy Calculator</h1>
          </div>
          <div className="text-sm font-medium text-slate-500 flex items-center bg-slate-100 px-3 py-1.5 rounded-full">
            <Calculator className="w-4 h-4 mr-1.5" /> Budget Target: $4,000/mo
          </div>
        </div>
      </header>

      <main className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-8">
          
          {/* Left Sidebar - Controls */}
          <div className="lg:col-span-4 space-y-6">
            <div className="bg-white rounded-xl shadow-sm border border-slate-200 p-6">
              <h2 className="text-lg font-semibold mb-4 flex items-center">
                <DollarSign className="w-5 h-5 mr-1 text-slate-400" /> Primary Inputs
              </h2>
              
              <div className="space-y-5">
                <div>
                  <label className="block text-sm font-medium text-slate-700 mb-1">
                    Monthly Rent
                  </label>
                  <div className="flex items-center space-x-4">
                    <input
                      type="range"
                      min="2000"
                      max="8000"
                      step="100"
                      value={monthlyRent}
                      onChange={(e) => setMonthlyRent(Number(e.target.value))}
                      className="w-full h-2 bg-slate-200 rounded-lg appearance-none cursor-pointer accent-indigo-600"
                    />
                    <span className="text-sm font-semibold w-20 text-right">{formatCurrency(monthlyRent)}</span>
                  </div>
                </div>

                <div>
                  <label className="block text-sm font-medium text-slate-700 mb-1">
                    Home Price
                  </label>
                  <div className="flex items-center space-x-4">
                    <input
                      type="range"
                      min="200000"
                      max="1500000"
                      step="10000"
                      value={homePrice}
                      onChange={(e) => setHomePrice(Number(e.target.value))}
                      className="w-full h-2 bg-slate-200 rounded-lg appearance-none cursor-pointer accent-indigo-600"
                    />
                    <span className="text-sm font-semibold w-24 text-right">{formatCurrency(homePrice)}</span>
                  </div>
                </div>

                <div>
                  <label className="block text-sm font-medium text-slate-700 mb-1">
                    Down Payment ({downPaymentPercent}%)
                  </label>
                  <div className="flex items-center space-x-4">
                    <input
                      type="range"
                      min="20"
                      max="30"
                      step="1"
                      value={downPaymentPercent}
                      onChange={(e) => setDownPaymentPercent(Number(e.target.value))}
                      className="w-full h-2 bg-slate-200 rounded-lg appearance-none cursor-pointer accent-indigo-600"
                    />
                    <span className="text-sm font-semibold w-24 text-right">{formatCurrency(downPayment)}</span>
                  </div>
                </div>
              </div>
            </div>

            <div className="bg-white rounded-xl shadow-sm border border-slate-200 p-6">
              <h2 className="text-lg font-semibold mb-4 flex items-center">
                <TrendingUp className="w-5 h-5 mr-1 text-slate-400" /> Rates & Assumptions
              </h2>
              
              <div className="grid grid-cols-2 gap-4">
                <div>
                  <label className="block text-xs font-medium text-slate-500 mb-1">Mortgage Rate (%)</label>
                  <input
                    type="number"
                    step="0.1"
                    value={mortgageRate}
                    onChange={(e) => setMortgageRate(Number(e.target.value))}
                    className="w-full px-3 py-2 border border-slate-300 rounded-md shadow-sm focus:ring-indigo-500 focus:border-indigo-500 text-sm"
                  />
                </div>
                <div>
                  <label className="block text-xs font-medium text-slate-500 mb-1 flex items-center">
                    Property Tax (%)
                    <span className="group relative ml-1 cursor-help">
                      <Info className="w-3 h-3 text-slate-400" />
                      <span className="hidden group-hover:block absolute bottom-full left-1/2 -translate-x-1/2 mb-2 w-48 bg-slate-800 text-white text-xs rounded py-1 px-2 text-center z-10">
                        NJ avg: 2.23%. NYC varies.
                      </span>
                    </span>
                  </label>
                  <input
                    type="number"
                    step="0.01"
                    value={propertyTaxRate}
                    onChange={(e) => setPropertyTaxRate(Number(e.target.value))}
                    className="w-full px-3 py-2 border border-slate-300 rounded-md shadow-sm focus:ring-indigo-500 focus:border-indigo-500 text-sm"
                  />
                </div>
                <div>
                  <label className="block text-xs font-medium text-slate-500 mb-1">Home Ins. (%)</label>
                  <input
                    type="number"
                    step="0.1"
                    value={homeInsuranceRate}
                    onChange={(e) => setHomeInsuranceRate(Number(e.target.value))}
                    className="w-full px-3 py-2 border border-slate-300 rounded-md shadow-sm focus:ring-indigo-500 focus:border-indigo-500 text-sm"
                  />
                </div>
                <div>
                  <label className="block text-xs font-medium text-slate-500 mb-1">Maint/HOA (%)</label>
                  <input
                    type="number"
                    step="0.1"
                    value={maintenanceRate}
                    onChange={(e) => setMaintenanceRate(Number(e.target.value))}
                    className="w-full px-3 py-2 border border-slate-300 rounded-md shadow-sm focus:ring-indigo-500 focus:border-indigo-500 text-sm"
                  />
                </div>
              </div>
            </div>
          </div>

          {/* Right Main Area */}
          <div className="lg:col-span-8 space-y-6">
            
            {/* Summary Metrics */}
            <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
              <div className="bg-white p-5 rounded-xl border border-slate-200 shadow-sm">
                <p className="text-sm font-medium text-slate-500">Initial Monthly Rent</p>
                <p className="mt-2 text-3xl font-bold text-slate-900">{formatCurrency(monthlyRent)}</p>
              </div>
              <div className={`p-5 rounded-xl border shadow-sm ${totalMonthlyBuy > 4000 ? 'bg-rose-50 border-rose-200' : 'bg-white border-slate-200'}`}>
                <p className="text-sm font-medium text-slate-500">Monthly Buy Cost (PITI)</p>
                <p className={`mt-2 text-3xl font-bold ${totalMonthlyBuy > 4000 ? 'text-rose-700' : 'text-slate-900'}`}>
                  {formatCurrency(totalMonthlyBuy)}
                </p>
                {totalMonthlyBuy > 4000 && <p className="text-xs text-rose-600 mt-1 font-medium">Over $4k budget</p>}
              </div>
              <div className="bg-indigo-50 p-5 rounded-xl border border-indigo-100 shadow-sm">
                <p className="text-sm font-medium text-indigo-600">Break-even Point</p>
                <p className="mt-2 text-3xl font-bold text-indigo-900">
                  {breakEvenYear ? `Year ${breakEvenYear}` : 'Never'}
                </p>
              </div>
            </div>

            {/* PITI Breakdown */}
            <div className="bg-white rounded-xl shadow-sm border border-slate-200 p-6">
              <h3 className="text-sm font-semibold text-slate-700 mb-3 uppercase tracking-wider">Monthly Buy Breakdown</h3>
              <div className="flex h-4 rounded-full overflow-hidden mb-3">
                <div style={{ width: `${(monthlyMortgage / totalMonthlyBuy) * 100}%` }} className="bg-indigo-500" title="Mortgage" />
                <div style={{ width: `${(monthlyPropertyTax / totalMonthlyBuy) * 100}%` }} className="bg-sky-400" title="Taxes" />
                <div style={{ width: `${(monthlyInsurance / totalMonthlyBuy) * 100}%` }} className="bg-teal-400" title="Insurance" />
                <div style={{ width: `${(monthlyMaintenance / totalMonthlyBuy) * 100}%` }} className="bg-amber-400" title="Maintenance" />
              </div>
              <div className="grid grid-cols-2 sm:grid-cols-4 gap-2 text-xs text-slate-600">
                <div className="flex items-center"><span className="w-2 h-2 rounded-full bg-indigo-500 mr-1.5" /> P&I: {formatCurrency(monthlyMortgage)}</div>
                <div className="flex items-center"><span className="w-2 h-2 rounded-full bg-sky-400 mr-1.5" /> Tax: {formatCurrency(monthlyPropertyTax)}</div>
                <div className="flex items-center"><span className="w-2 h-2 rounded-full bg-teal-400 mr-1.5" /> Ins: {formatCurrency(monthlyInsurance)}</div>
                <div className="flex items-center"><span className="w-2 h-2 rounded-full bg-amber-400 mr-1.5" /> Maint: {formatCurrency(monthlyMaintenance)}</div>
              </div>
            </div>

            {/* Chart */}
            <div className="bg-white rounded-xl shadow-sm border border-slate-200 p-6">
              <h2 className="text-lg font-semibold mb-6">Cumulative Net Cost (30 Years)</h2>
              <div className="h-[400px] w-full">
                <ResponsiveContainer width="100%" height="100%">
                  <LineChart data={chartData} margin={{ top: 5, right: 20, left: 40, bottom: 5 }}>
                    <CartesianGrid strokeDasharray="3 3" stroke="#e2e8f0" vertical={false} />
                    <XAxis 
                      dataKey="year" 
                      tick={{ fill: '#64748b' }}
                      tickFormatter={(val) => `Yr ${val}`}
                      axisLine={false}
                      tickLine={false}
                    />
                    <YAxis 
                      tickFormatter={(val) => `$${(val / 1000).toFixed(0)}k`} 
                      tick={{ fill: '#64748b' }}
                      axisLine={false}
                      tickLine={false}
                    />
                    <Tooltip 
                      formatter={(value: any) => formatCurrency(Number(value))}
                      labelFormatter={(label) => `Year ${label}`}
                      contentStyle={{ borderRadius: '0.5rem', border: 'none', boxShadow: '0 4px 6px -1px rgb(0 0 0 / 0.1)' }}
                    />
                    <Legend iconType="circle" wrapperStyle={{ paddingTop: '20px' }} />
                    <Line 
                      type="monotone" 
                      dataKey="rentCumulative" 
                      name="Total Rent Cost" 
                      stroke="#f43f5e" 
                      strokeWidth={3}
                      dot={false}
                    />
                    <Line 
                      type="monotone" 
                      dataKey="buyCumulative" 
                      name="Net Buy Cost (Total Costs - Equity)" 
                      stroke="#4f46e5" 
                      strokeWidth={3}
                      dot={false}
                    />
                  </LineChart>
                </ResponsiveContainer>
              </div>
              <p className="text-xs text-slate-500 mt-4 text-center">
                Net buy cost factors in your equity gain. Total rent cost is purely sunk money. Lower line is better.
              </p>
            </div>

          </div>
        </div>
      </main>
    </div>
  );
}

export default App;
