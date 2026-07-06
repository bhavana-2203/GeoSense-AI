import React, { useState, useEffect } from 'react'
import { 
  Activity, 
  AlertTriangle, 
  CheckCircle, 
  MessageSquare, 
  Plus, 
  RefreshCw, 
  SlidersHorizontal,
  TrendingUp,
  PieChart as PieIcon
} from 'lucide-react'
import { Card, CardHeader, CardTitle, CardDescription, CardContent } from '../components/ui/Card'
import { Button } from '../components/ui/Button'
import MapView from '../components/MapView'
import ChatWidget from '../components/ChatWidget'
import { API_BASE_URL } from '../config'
import { 
  ResponsiveContainer, 
  AreaChart, 
  Area, 
  XAxis, 
  YAxis, 
  Tooltip, 
  PieChart, 
  Pie, 
  Cell 
} from 'recharts'
import { 
  getMockReports, 
  getMockSummary, 
  getMockCategories, 
  getMockTrends,
  updateMockReportStatus
} from '../utils/mockData'

const CHART_COLORS = ['#6366f1', '#8b5cf6', '#d946ef', '#f59e0b', '#10b981', '#ef4444']

export default function Dashboard({ isDemoMode }) {
  const [reports, setReports] = useState([])
  const [filteredReports, setFilteredReports] = useState([])
  const [summary, setSummary] = useState({ total: 0, active: 0, high_urgency: 0, resolved_ratio: 0 })
  const [categoryData, setCategoryData] = useState([])
  const [trendData, setTrendData] = useState([])
  const [isChatOpen, setIsChatOpen] = useState(false)
  const [isLoading, setIsLoading] = useState(true)
  
  const [filterCategory, setFilterCategory] = useState('All')
  const [filterPriority, setFilterPriority] = useState('All')
  const [filterStatus, setFilterStatus] = useState('All')

  const fetchData = async () => {
    setIsLoading(true)
    if (isDemoMode) {
      setTimeout(() => {
        const reportsData = getMockReports()
        setReports(reportsData)
        setFilteredReports(reportsData)
        setSummary(getMockSummary())
        setCategoryData(getMockCategories())
        setTrendData(getMockTrends())
        setIsLoading(false)
      }, 250)
      return
    }

    try {
      const [reportsRes, summaryRes, categoryRes, trendsRes] = await Promise.all([
        fetch(`${API_BASE_URL}/api/reports`),
        fetch(`${API_BASE_URL}/api/analytics/summary`),
        fetch(`${API_BASE_URL}/api/analytics/categories`),
        fetch(`${API_BASE_URL}/api/analytics/trends`)
      ])

      if (reportsRes.ok) {
        const data = await reportsRes.json()
        setReports(data)
        setFilteredReports(data)
      }
      if (summaryRes.ok) {
        const data = await summaryRes.json()
        setSummary(data)
      }
      if (categoryRes.ok) {
        const data = await categoryRes.json()
        setCategoryData(data)
      }
      if (trendsRes.ok) {
        const data = await trendsRes.json()
        setTrendData(data)
      }
    } catch (error) {
      console.error("Error loading dashboard data:", error)
    } finally {
      setIsLoading(false)
    }
  }

  useEffect(() => {
    fetchData()
  }, [isDemoMode])

  useEffect(() => {
    let result = reports
    if (filterCategory !== 'All') {
      result = result.filter(r => r.category === filterCategory)
    }
    if (filterPriority !== 'All') {
      result = result.filter(r => r.priority === filterPriority)
    }
    if (filterStatus !== 'All') {
      result = result.filter(r => r.status === filterStatus)
    }
    setFilteredReports(result)
  }, [filterCategory, filterPriority, filterStatus, reports])

  const handleStatusUpdate = async (reportId, newStatus) => {
    if (isDemoMode) {
      updateMockReportStatus(reportId, newStatus)
      const reportsData = getMockReports()
      setReports(reportsData)
      setFilteredReports(reportsData)
      setSummary(getMockSummary())
      setCategoryData(getMockCategories())
      setTrendData(getMockTrends())
      return
    }

    try {
      const response = await fetch(`${API_BASE_URL}/api/reports/${reportId}/status`, {
        method: 'PATCH',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ status: newStatus })
      })
      if (response.ok) {
        fetchData()
      } else {
        alert("Failed to update status")
      }
    } catch (err) {
      console.error(err)
    }
  }

  return (
    <div className="space-y-6">
      <div className="flex flex-col md:flex-row md:items-center justify-between gap-4">
        <div>
          <h1 className="text-2xl md:text-3xl font-bold font-display tracking-tight text-white">
            Incident Command Center
          </h1>
          <p className="text-sm text-slate-400">
            Real-time geospatial analytics and automated AI mitigation scoring.
          </p>
        </div>
        <div className="flex items-center gap-2">
          <Button variant="secondary" onClick={fetchData} disabled={isLoading}>
            <RefreshCw className={`w-4 h-4 ${isLoading ? 'animate-spin' : ''}`} />
            Refresh Data
          </Button>
          <Button onClick={() => setIsChatOpen(true)} className="relative">
            <MessageSquare className="w-4 h-4" />
            AI Operations Copilot
            {summary.high_urgency > 0 && (
              <span className="absolute -top-1 -right-1 w-2.5 h-2.5 bg-priority-high rounded-full animate-ping"></span>
            )}
          </Button>
        </div>
      </div>

      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-5">
        <Card className="border-l-4 border-accent-primary">
          <CardContent className="flex items-center justify-between pt-4">
            <div>
              <p className="text-xs font-semibold text-slate-400 uppercase tracking-wider">Total Reports</p>
              <h3 className="text-2xl font-bold font-display text-slate-100 mt-1">{summary.total}</h3>
            </div>
            <div className="w-10 h-10 rounded-lg bg-accent-primary/10 flex items-center justify-center border border-accent-primary/20">
              <Activity className="w-5 h-5 text-accent-primary" />
            </div>
          </CardContent>
        </Card>

        <Card className="border-l-4 border-priority-medium">
          <CardContent className="flex items-center justify-between pt-4">
            <div>
              <p className="text-xs font-semibold text-slate-400 uppercase tracking-wider">Active Tasks</p>
              <h3 className="text-2xl font-bold font-display text-slate-100 mt-1">{summary.active}</h3>
            </div>
            <div className="w-10 h-10 rounded-lg bg-priority-medium/10 flex items-center justify-center border border-priority-medium/20">
              <SlidersHorizontal className="w-5 h-5 text-priority-medium" />
            </div>
          </CardContent>
        </Card>

        <Card className="border-l-4 border-priority-high">
          <CardContent className="flex items-center justify-between pt-4">
            <div>
              <p className="text-xs font-semibold text-slate-400 uppercase tracking-wider">High Urgency</p>
              <h3 className="text-2xl font-bold font-display text-slate-100 mt-1">{summary.high_urgency}</h3>
            </div>
            <div className="w-10 h-10 rounded-lg bg-priority-high/10 flex items-center justify-center border border-priority-high/20">
              <AlertTriangle className="w-5 h-5 text-priority-high" />
            </div>
          </CardContent>
        </Card>

        <Card className="border-l-4 border-priority-low">
          <CardContent className="flex items-center justify-between pt-4">
            <div>
              <p className="text-xs font-semibold text-slate-400 uppercase tracking-wider">Resolution Ratio</p>
              <h3 className="text-2xl font-bold font-display text-slate-100 mt-1">{summary.resolved_ratio}%</h3>
            </div>
            <div className="w-10 h-10 rounded-lg bg-priority-low/10 flex items-center justify-center border border-priority-low/20">
              <CheckCircle className="w-5 h-5 text-priority-low" />
            </div>
          </CardContent>
        </Card>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        
        <div className="lg:col-span-2 space-y-4 flex flex-col h-[580px]">
          <div className="glass-panel rounded-xl p-4 flex flex-wrap items-center gap-4 border border-border/80">
            <span className="text-xs font-bold text-slate-400 uppercase tracking-wider flex items-center gap-1.5">
              <SlidersHorizontal className="w-3.5 h-3.5 text-accent-primary" /> Filter Matrix:
            </span>
            
            <div className="flex flex-wrap items-center gap-3">
              <select 
                value={filterCategory} 
                onChange={(e) => setFilterCategory(e.target.value)}
                className="bg-background/80 border border-border text-xs text-slate-200 rounded-lg px-2.5 py-1.5 focus:outline-none focus:border-accent-primary cursor-pointer"
              >
                <option value="All">All Categories</option>
                <option value="Infrastructure">Infrastructure</option>
                <option value="Waste Management">Waste Management</option>
                <option value="Hazard">Hazard</option>
                <option value="Utilities">Utilities</option>
                <option value="Mobility">Mobility</option>
              </select>

              <select 
                value={filterPriority} 
                onChange={(e) => setFilterPriority(e.target.value)}
                className="bg-background/80 border border-border text-xs text-slate-200 rounded-lg px-2.5 py-1.5 focus:outline-none focus:border-accent-primary cursor-pointer"
              >
                <option value="All">All Priorities</option>
                <option value="Critical">Critical</option>
                <option value="High">High</option>
                <option value="Medium">Medium</option>
                <option value="Low">Low</option>
              </select>

              <select 
                value={filterStatus} 
                onChange={(e) => setFilterStatus(e.target.value)}
                className="bg-background/80 border border-border text-xs text-slate-200 rounded-lg px-2.5 py-1.5 focus:outline-none focus:border-accent-primary cursor-pointer"
              >
                <option value="All">All Statuses</option>
                <option value="Open">Open</option>
                <option value="In Progress">In Progress</option>
                <option value="Resolved">Resolved</option>
              </select>
            </div>
            
            {filteredReports.length !== reports.length && (
              <span className="text-xs text-slate-500 ml-auto">
                Showing {filteredReports.length} of {reports.length}
              </span>
            )}
          </div>
          
          <div className="flex-1 min-h-[300px]">
            <MapView 
              reports={filteredReports} 
              onStatusUpdate={handleStatusUpdate}
            />
          </div>
        </div>

        <div className="space-y-6 flex flex-col justify-between">
          <Card className="flex-1 flex flex-col justify-between">
            <CardHeader className="pb-2">
              <div className="flex items-center gap-1.5">
                <PieIcon className="w-4 h-4 text-accent-secondary" />
                <CardTitle>Category Distribution</CardTitle>
              </div>
              <CardDescription>Incidents split by municipal department.</CardDescription>
            </CardHeader>
            <CardContent className="h-44 flex items-center justify-center relative">
              {categoryData.length > 0 ? (
                <ResponsiveContainer width="100%" height="100%">
                  <PieChart>
                    <Pie
                      data={categoryData}
                      cx="50%"
                      cy="50%"
                      innerRadius={50}
                      outerRadius={70}
                      paddingAngle={4}
                      dataKey="value"
                    >
                      {categoryData.map((entry, index) => (
                        <Cell key={`cell-${index}`} fill={CHART_COLORS[index % CHART_COLORS.length]} />
                      ))}
                    </Pie>
                    <Tooltip 
                      contentStyle={{ backgroundColor: '#121b2d', border: '1px solid #1d2a45', borderRadius: '8px' }}
                      itemStyle={{ color: '#fff', fontSize: '12px' }}
                    />
                  </PieChart>
                </ResponsiveContainer>
              ) : (
                <div className="text-xs text-slate-500">No active category records</div>
              )}
              {categoryData.length > 0 && (
                <div className="absolute bottom-0 inset-x-0 flex flex-wrap justify-center gap-x-3 gap-y-1 px-4 text-[10px] text-slate-400">
                  {categoryData.map((entry, index) => (
                    <div key={index} className="flex items-center gap-1">
                      <span className="w-2 h-2 rounded-full" style={{ backgroundColor: CHART_COLORS[index % CHART_COLORS.length] }}></span>
                      <span>{entry.name}: {entry.value}</span>
                    </div>
                  ))}
                </div>
              )}
            </CardContent>
          </Card>

          <Card className="flex-1">
            <CardHeader className="pb-2">
              <div className="flex items-center gap-1.5">
                <TrendingUp className="w-4 h-4 text-accent-primary" />
                <CardTitle>Incident Area Trends</CardTitle>
              </div>
              <CardDescription>Frequency of registered complaints.</CardDescription>
            </CardHeader>
            <CardContent className="h-44">
              <ResponsiveContainer width="100%" height="100%">
                <AreaChart data={trendData} margin={{ top: 10, right: 10, left: -25, bottom: 0 }}>
                  <defs>
                    <linearGradient id="colorIncidents" x1="0" y1="0" x2="0" y2="1">
                      <stop offset="5%" stopColor="#6366f1" stopOpacity={0.4}/>
                      <stop offset="95%" stopColor="#6366f1" stopOpacity={0}/>
                    </linearGradient>
                  </defs>
                  <XAxis dataKey="date" stroke="#475569" fontSize={10} tickLine={false} />
                  <YAxis stroke="#475569" fontSize={10} tickLine={false} />
                  <Tooltip 
                    contentStyle={{ backgroundColor: '#121b2d', border: '1px solid #1d2a45', borderRadius: '8px' }}
                    labelStyle={{ color: '#94a3b8', fontSize: '10px' }}
                    itemStyle={{ color: '#fff', fontSize: '12px' }}
                  />
                  <Area 
                    type="monotone" 
                    dataKey="incidents" 
                    stroke="#6366f1" 
                    strokeWidth={2}
                    fillOpacity={1} 
                    fill="url(#colorIncidents)" 
                  />
                </AreaChart>
              </ResponsiveContainer>
            </CardContent>
          </Card>
        </div>
      </div>

      <ChatWidget isOpen={isChatOpen} onClose={() => setIsChatOpen(false)} isDemoMode={isDemoMode} />
    </div>
  )
}
