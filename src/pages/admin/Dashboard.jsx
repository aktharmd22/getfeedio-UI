import React, { useState, useEffect } from 'react'
import { Helmet } from 'react-helmet-async'
import { Users, Zap, BarChart2, TrendingUp } from 'lucide-react'
import {
  LineChart, Line, XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer,
} from 'recharts'
import api from '@/lib/axios'

export default function AdminDashboard() {
  const [stats, setStats] = useState(null)
  const [period, setPeriod] = useState('weekly')
  const [loading, setLoading] = useState(true)

  useEffect(() => {
    setLoading(true)
    api.get(`/api/admin/stats/traffic?period=${period}`)
      .then((r) => setStats(r.data))
      .finally(() => setLoading(false))
  }, [period])

  const chartData = stats
    ? stats.labels.map((label, i) => ({
        label,
        uses: stats.tool_uses[i],
        users: stats.new_users[i],
      }))
    : []

  return (
    <>
      <Helmet><title>Dashboard — Admin | GetFeedio</title></Helmet>

      <div>
        <div style={{ marginBottom: '28px' }}>
          <h1 style={{ fontSize: '24px', fontWeight: 700 }}>Dashboard</h1>
        </div>

        {/* Stat cards */}
        <div className="admin-stats-grid" style={{ marginBottom: '28px' }}>
          {[
            { label: 'Total Users', value: stats?.total_users ?? '—', icon: <Users size={18} /> },
            { label: "Today's Uses", value: stats?.total_tool_uses_today ?? '—', icon: <Zap size={18} /> },
            { label: 'Top Tool', value: stats?.top_tools?.[0]?.name ?? '—', icon: <TrendingUp size={18} /> },
            { label: 'Pro Users', value: stats?.pro_users ?? '—', icon: <BarChart2 size={18} /> },
          ].map((s) => (
            <div key={s.label} style={{
              background: 'var(--surface)', border: '1px solid var(--border)',
              borderRadius: 'var(--radius-lg)', padding: '20px',
            }}>
              <div style={{
                display: 'flex', alignItems: 'center', justifyContent: 'space-between',
                marginBottom: '12px',
              }}>
                <span style={{ fontSize: '13px', color: 'var(--text-2)' }}>{s.label}</span>
                <span style={{ color: 'var(--brand)' }}>{s.icon}</span>
              </div>
              <div style={{ fontSize: '28px', fontWeight: 700, fontFamily: 'var(--font-display)' }}>
                {s.value}
              </div>
            </div>
          ))}
        </div>

        {/* Chart */}
        <div style={{
          background: 'var(--surface)', border: '1px solid var(--border)',
          borderRadius: 'var(--radius-lg)', padding: '24px', marginBottom: '24px',
        }}>
          <div style={{
            display: 'flex', alignItems: 'center', justifyContent: 'space-between',
            marginBottom: '20px', flexWrap: 'wrap', gap: '12px',
          }}>
            <h2 style={{ fontSize: '16px' }}>Tool uses over time</h2>
            <div style={{ display: 'flex', gap: '4px' }}>
              {['daily', 'weekly', 'monthly', 'yearly'].map((p) => (
                <button key={p} onClick={() => setPeriod(p)} style={{
                  padding: '5px 12px', borderRadius: 'var(--radius)',
                  border: '1px solid var(--border)',
                  background: period === p ? 'var(--brand)' : 'transparent',
                  color: period === p ? '#fff' : 'var(--text-2)',
                  fontSize: '12px', cursor: 'pointer', fontWeight: 500,
                  transition: 'all 150ms ease', textTransform: 'capitalize',
                }}>
                  {p.replace('ly', '')}
                </button>
              ))}
            </div>
          </div>

          {loading ? (
            <div style={{ height: '200px', display: 'flex', alignItems: 'center',
              justifyContent: 'center', color: 'var(--text-3)' }}>
              Loading...
            </div>
          ) : (
            <ResponsiveContainer width="100%" height={220}>
              <LineChart data={chartData}>
                <CartesianGrid strokeDasharray="3 3" stroke="var(--border)" />
                <XAxis dataKey="label" stroke="var(--text-3)" fontSize={12} />
                <YAxis stroke="var(--text-3)" fontSize={12} />
                <Tooltip
                  contentStyle={{
                    background: 'var(--surface-2)', border: '1px solid var(--border)',
                    borderRadius: 'var(--radius)', color: 'var(--text)', fontSize: '13px',
                  }}
                />
                <Line type="monotone" dataKey="uses" stroke="var(--brand)"
                  strokeWidth={2} dot={false} />
              </LineChart>
            </ResponsiveContainer>
          )}
        </div>

        {/* Top tools */}
        {stats?.top_tools?.length > 0 && (
          <div style={{
            background: 'var(--surface)', border: '1px solid var(--border)',
            borderRadius: 'var(--radius-lg)', padding: '24px',
          }}>
            <h2 style={{ fontSize: '16px', marginBottom: '16px' }}>Top tools</h2>
            <div style={{ display: 'flex', flexDirection: 'column', gap: '10px' }}>
              {stats.top_tools.map((t, i) => (
                <div key={t.slug} style={{
                  display: 'flex', alignItems: 'center', gap: '12px',
                }}>
                  <span style={{ fontSize: '13px', color: 'var(--text-3)', width: '16px' }}>
                    {i + 1}
                  </span>
                  <span style={{ flex: 1, fontSize: '14px' }}>{t.name}</span>
                  <div style={{
                    flex: 2, height: '6px', background: 'var(--surface-3)',
                    borderRadius: '3px', overflow: 'hidden',
                    maxWidth: '200px',
                  }}>
                    <div style={{
                      height: '100%', background: 'var(--brand)',
                      width: `${(t.uses / stats.top_tools[0].uses) * 100}%`,
                      borderRadius: '3px',
                    }} />
                  </div>
                  <span style={{ fontSize: '13px', color: 'var(--text-2)', minWidth: '50px', textAlign: 'right' }}>
                    {t.uses.toLocaleString()}
                  </span>
                </div>
              ))}
            </div>
          </div>
        )}
      </div>
    </>
  )
}
