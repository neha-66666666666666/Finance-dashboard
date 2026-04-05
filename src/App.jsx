import { useState } from "react"
import {
  AreaChart, Area,
  PieChart, Pie, Cell,
  XAxis, YAxis, CartesianGrid, Tooltip,
  ResponsiveContainer
} from "recharts"

const MONTHLY_DATA = [
  { month: "Mar", income: 85000, expenses: 48000 },
  { month: "Apr", income: 92000, expenses: 61000 },
  { month: "Jun", income: 85000, expenses: 54000 },
  { month: "July", income: 85000, expenses: 49000 },
  { month: "Aug", income: 95000, expenses: 55000 },
  { month: "Sep", income: 90000, expenses: 25670 },
]

const CATEGORY_COLORS = {
  Food: "#10b981",
  Transport: "#3b82f6",
  Entertainment: "#8b5cf6",
  Shopping: "#f59e0b",
  Bills: "#f97316",
  Healthcare: "#ef4444",
  Rent: "#06b6d4",
  freelance: "#10b981",
}

const TRANSACTIONS = [
  { id:1, date:'05-04-2026', description:'April salary',    amount:85000, category:'salary',        type:'income'  },
  { id:2, date:'04-04-2026', description:'Zomato order',    amount:400,   category:'Food',           type:'expense' },
  { id:3, date:'03-04-2026', description:'Uber ride',       amount:200,   category:'Transport',      type:'expense' },
  { id:4, date:'02-04-2026', description:'Freelance project',amount:5000, category:'Freelance',      type:'income'  },
  { id:5, date:'01-04-2026', description:'Netflix',         amount:570,   category:'Entertainment',  type:'expense' },
  { id:6, date:'31-03-2026', description:'Shopping',        amount:5000,  category:'Shopping',       type:'expense' },
  { id:7, date:'29-03-2026', description:'Travel',          amount:8500,  category:'Transport',      type:'expense' },
  { id:8, date:'25-03-2026', description:'Rent',            amount:11000, category:'Rent',           type:'expense' },
]

const formatCurrency = (amount) => {
  return new Intl.NumberFormat("en-IN", {
    style: "currency",
    currency: "INR",
    maximumFractionDigits: 0,
  }).format(amount)
}

function SummaryCard({ label, value, valueColor }) {
  return (
    <div className="bg-white rounded-xl p-5 border border-gray-100">
      <p className="text-sm text-gray-500 mb-1">{label}</p>
      <p className={`text-2xl font-semibold ${valueColor}`}>{value}</p>
    </div>
  )
}

export default function App() {
  const [transactions, setTransactions] = useState(TRANSACTIONS)
  const [search, setSearch] = useState("")
  const [filterType, setFilterType] = useState("all")
  const [role, setRole] = useState("viewer")        
  const [showModal, setShowModal] = useState(false) 
  const [form, setForm] = useState({                
    description: "",
    amount: "",
    category: "Food",
    type: "expense",
    date: new Date().toISOString().slice(0, 10)
  })

  const totalIncome = transactions
    .filter(t => t.type === "income")
    .reduce((sum, t) => sum + t.amount, 0)

  const totalExpenses = transactions
    .filter(t => t.type === "expense")
    .reduce((sum, t) => sum + t.amount, 0)

  const balance = totalIncome - totalExpenses

  const savingsRate = totalIncome > 0
    ? ((balance / totalIncome) * 100).toFixed(1)
    : 0

  const filtered = transactions.filter(t => {
    const matchesSearch = t.description.toLowerCase().includes(search.toLowerCase())
    const matchesType = filterType === "all" ? true : t.type === filterType
    return matchesSearch && matchesType
  })

  const spendingByCategory = transactions
    .filter(t => t.type === "expense")
    .reduce((acc, t) => {
      const existing = acc.find(item => item.name === t.category)
      if (existing) {
        existing.value += t.amount
      } else {
        acc.push({ name: t.category, value: t.amount })
      }
      return acc
    }, [])

  
  const handleSubmit = () => {
    // validation — stop if fields are empty
    if (!form.description.trim()) return alert("Please enter a description")
    if (!form.amount || Number(form.amount) <= 0) return alert("Please enter a valid amount")

    const newTransaction = {
      id: transactions.length + 1,
      date: form.date,
      description: form.description,
      amount: Number(form.amount), // convert string → number
      category: form.category,
      type: form.type,
    }

    setTransactions(prev => [newTransaction, ...prev]) // add to top of list
    setShowModal(false) // close modal
    setForm({ // reset form back to empty
      description: "",
      amount: "",
      category: "Food",
      type: "expense",
      date: new Date().toISOString().slice(0, 10)
    })
  }

  return (
    <div className="min-h-screen bg-gray-50 p-6">
      <div className="max-w-4xl mx-auto">

        
        <div className="flex items-center justify-between mb-6">
          <h1 className="text-2xl font-bold text-gray-800">Finance Dashboard</h1>

          <div className="flex items-center gap-3">
            {/* Role switcher — clicking buttons changes the role state */}
            <div className="flex rounded-xl overflow-hidden border border-gray-200">
              <button
                onClick={() => setRole("viewer")}
                className={`px-4 py-2 text-sm font-medium transition-colors
                  ${role === "viewer"
                    ? "bg-gray-800 text-white"
                    : "bg-white text-gray-500 hover:bg-gray-50"}`}
              >
                Viewer
              </button>
              <button
                onClick={() => setRole("admin")}
                className={`px-4 py-2 text-sm font-medium transition-colors
                  ${role === "admin"
                    ? "bg-emerald-500 text-white"
                    : "bg-white text-gray-500 hover:bg-gray-50"}`}
              >
                Admin
              </button>
            </div>

      
            {role === "admin" && (
              <button
                onClick={() => setShowModal(true)}
                className="px-4 py-2 bg-emerald-500 hover:bg-emerald-600 text-white text-sm font-medium rounded-xl transition-colors"
              >
                + Add Transaction
              </button>
            )}
          </div>
        </div>

        {/* Summary cards — unchanged */}
        <div className="grid grid-cols-2 gap-4 mb-6">
          <SummaryCard label="Total Balance"  value={formatCurrency(balance)}      valueColor="text-emerald-600" />
          <SummaryCard label="Total Income"   value={formatCurrency(totalIncome)}  valueColor="text-blue-600"    />
          <SummaryCard label="Total Expenses" value={formatCurrency(totalExpenses)} valueColor="text-red-500"   />
          <SummaryCard label="Savings Rate"   value={`${savingsRate}%`}            valueColor="text-purple-600"  />
        </div>

        {/* Search bar — unchanged */}
        <div className="flex gap-3 mb-4">
          <input
            type="text"
            placeholder="Search transactions..."
            value={search}
            onChange={e => setSearch(e.target.value)}
            className="flex-1 px-4 py-2 rounded-xl border border-gray-200 bg-white text-sm focus:outline-none focus:ring-2 focus:ring-emerald-400"
          />
          <select
            value={filterType}
            onChange={e => setFilterType(e.target.value)}
            className="px-3 py-2 rounded-xl border border-gray-200 bg-white text-sm focus:outline-none"
          >
            <option value="all">All</option>
            <option value="income">Income</option>
            <option value="expense">Expense</option>
          </select>
        </div>

        <p className="text-xs text-gray-400 mb-3">
          Showing {filtered.length} of {transactions.length} transactions
        </p>

        {/* Table */}
        <div className="bg-white rounded-xl border border-gray-100 overflow-hidden">
          <table className="w-full">
            <thead className="bg-gray-50 border-b border-gray-100">
              <tr>
                <th className="text-left px-5 py-3 text-xs font-medium text-gray-400 uppercase">Date</th>
                <th className="text-left px-5 py-3 text-xs font-medium text-gray-400 uppercase">Description</th>
                <th className="text-left px-5 py-3 text-xs font-medium text-gray-400 uppercase">Category</th>
                <th className="text-left px-5 py-3 text-xs font-medium text-gray-400 uppercase">Type</th>
                <th className="text-right px-5 py-3 text-xs font-medium text-gray-400 uppercase">Amount</th>
              
                {role === "admin" && (
                  <th className="px-5 py-3 text-xs font-medium text-gray-400 uppercase">Actions</th>
                )}
              </tr>
            </thead>
            <tbody>
              {filtered.length === 0 ? (
                <tr>
                  <td colSpan={5} className="text-center py-10 text-gray-400 text-sm">
                    No transactions found
                  </td>
                </tr>
              ) : (
                filtered.map(tx => (
                  <tr key={tx.id} className="border-b border-gray-50 hover:bg-gray-50 transition-colors">
                    <td className="px-5 py-3 text-sm text-gray-400">{tx.date}</td>
                    <td className="px-5 py-3 text-sm text-gray-700 font-medium">{tx.description}</td>
                    <td className="px-5 py-3 text-sm text-gray-500">{tx.category}</td>
                    <td className="px-5 py-3">
                      <span className={`text-xs font-medium px-2 py-1 rounded-full
                        ${tx.type === "income"
                          ? "bg-emerald-50 text-emerald-700"
                          : "bg-red-50 text-red-600"}`}>
                        {tx.type}
                      </span>
                    </td>
                    <td className={`px-5 py-3 text-sm font-semibold text-right
                      ${tx.type === "income" ? "text-emerald-600" : "text-red-500"}`}>
                      {tx.type === "income" ? "+" : "−"}{formatCurrency(tx.amount)}
                    </td>
                    {/* 👈 NEW: delete button — only shows for admin */}
                    {role === "admin" && (
                      <td className="px-5 py-3">
                        <button
                          onClick={() =>
                            // filter out the transaction with this id
                            setTransactions(prev => prev.filter(t => t.id !== tx.id))
                          }
                          className="text-xs text-red-400 hover:text-red-600 font-medium transition-colors"
                        >
                          Delete
                        </button>
                      </td>
                    )}
                  </tr>
                ))
              )}
            </tbody>
          </table>
        </div>

        {/* Charts — unchanged */}
        <div className="grid grid-cols-1 gap-6 mt-6">
          <div className="bg-white rounded-xl p-5 border border-gray-100">
            <h2 className="text-sm font-semibold text-gray-700 mb-1">Income vs Expenses</h2>
            <p className="text-xs text-gray-400 mb-4">Last 6 months</p>
            <ResponsiveContainer width="100%" height={250}>
              <AreaChart data={MONTHLY_DATA}>
                <CartesianGrid strokeDasharray="3 3" stroke="#f3f4f6" />
                <XAxis dataKey="month" tick={{ fontSize: 11, fill: "#9ca3af" }} axisLine={false} tickLine={false} />
                <YAxis tick={{ fontSize: 11, fill: "#9ca3af" }} axisLine={false} tickLine={false} />
                <Tooltip />
                <Area type="monotone" dataKey="income"   stroke="#10b981" fill="#d1fae5" strokeWidth={2} />
                <Area type="monotone" dataKey="expenses" stroke="#ef4444" fill="#fee2e2" strokeWidth={2} />
              </AreaChart>
            </ResponsiveContainer>
          </div>

          <div className="bg-white rounded-xl p-5 border border-gray-100">
            <h2 className="text-sm font-semibold text-gray-700 mb-1">Spending by Category</h2>
            <p className="text-xs text-gray-400 mb-4">Expense breakdown</p>
            <ResponsiveContainer width="100%" height={250}>
              <PieChart>
                <Pie
                  data={spendingByCategory}
                  cx="50%" cy="50%"
                  outerRadius={90}
                  dataKey="value"
                  label={({ name, percent }) => `${name} ${(percent * 100).toFixed(0)}%`}
                >
                  {spendingByCategory.map((entry, index) => (
                    <Cell key={index} fill={CATEGORY_COLORS[entry.name] || "#6b7280"} />
                  ))}
                </Pie>
                <Tooltip formatter={(value) => formatCurrency(value)} />
              </PieChart>
            </ResponsiveContainer>
          </div>
        </div>

    
        {showModal && (
          <div className="fixed inset-0 bg-black/40 flex items-center justify-center z-50 p-4">
            <div className="bg-white rounded-2xl w-full max-w-md p-6">

              <div className="flex items-center justify-between mb-5">
                <h3 className="font-semibold text-gray-800 text-lg">Add Transaction</h3>
                {/* × closes the modal without saving */}
                <button
                  onClick={() => setShowModal(false)}
                  className="text-gray-400 hover:text-gray-600 text-xl font-light"
                >
                  ×
                </button>
              </div>

              <div className="flex flex-col gap-4">

                {/* Type toggle — updates form.type */}
                <div className="flex rounded-xl overflow-hidden border border-gray-200">
                  <button
                    onClick={() => setForm(p => ({ ...p, type: "expense" }))}
                    className={`flex-1 py-2 text-sm font-medium transition-colors
                      ${form.type === "expense" ? "bg-red-500 text-white" : "bg-white text-gray-500"}`}
                  >
                    Expense
                  </button>
                  <button
                    onClick={() => setForm(p => ({ ...p, type: "income" }))}
                    className={`flex-1 py-2 text-sm font-medium transition-colors
                      ${form.type === "income" ? "bg-emerald-500 text-white" : "bg-white text-gray-500"}`}
                  >
                    Income
                  </button>
                </div>

                <div>
                  <label className="block text-xs text-gray-500 mb-1">Date</label>
                  <input
                    type="date"
                    value={form.date}
                    onChange={e => setForm(p => ({ ...p, date: e.target.value }))}
                    className="w-full px-3 py-2 rounded-xl border border-gray-200 text-sm focus:outline-none focus:ring-2 focus:ring-emerald-400"
                  />
                </div>

                <div>
                  <label className="block text-xs text-gray-500 mb-1">Description</label>
                  <input
                    type="text"
                    placeholder="e.g. Zomato order"
                    value={form.description}
                    onChange={e => setForm(p => ({ ...p, description: e.target.value }))}
                    className="w-full px-3 py-2 rounded-xl border border-gray-200 text-sm focus:outline-none focus:ring-2 focus:ring-emerald-400"
                  />
                </div>

                <div>
                  <label className="block text-xs text-gray-500 mb-1">Amount (₹)</label>
                  <input
                    type="number"
                    placeholder="0"
                    value={form.amount}
                    onChange={e => setForm(p => ({ ...p, amount: e.target.value }))}
                    className="w-full px-3 py-2 rounded-xl border border-gray-200 text-sm focus:outline-none focus:ring-2 focus:ring-emerald-400"
                  />
                </div>

                <div>
                  <label className="block text-xs text-gray-500 mb-1">Category</label>
                  <select
                    value={form.category}
                    onChange={e => setForm(p => ({ ...p, category: e.target.value }))}
                    className="w-full px-3 py-2 rounded-xl border border-gray-200 text-sm focus:outline-none focus:ring-2 focus:ring-emerald-400"
                  >
                    <option>Food</option>
                    <option>Transport</option>
                    <option>Entertainment</option>
                    <option>Shopping</option>
                    <option>Bills</option>
                    <option>Healthcare</option>
                    <option>Rent</option>
                    <option>Salary</option>
                    <option>Freelance</option>
                  </select>
                </div>
              </div>

              <div className="flex gap-3 mt-6">
                <button
                  onClick={() => setShowModal(false)}
                  className="flex-1 py-2.5 rounded-xl border border-gray-200 text-gray-600 text-sm font-medium hover:bg-gray-50 transition-colors"
                >
                  Cancel
                </button>
                {/* clicking this runs handleSubmit */}
                <button
                  onClick={handleSubmit}
                  className="flex-1 py-2.5 rounded-xl bg-emerald-500 hover:bg-emerald-600 text-white text-sm font-medium transition-colors"
                >
                  Add Transaction
                </button>
              </div>

            </div>
          </div>
        )}

      </div>
    </div>
  )
}