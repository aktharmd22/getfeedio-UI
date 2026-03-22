import React, { useState, useEffect } from 'react'
import { Helmet } from 'react-helmet-async'
import {
  BarChart, Bar, XAxis, YAxis, CartesianGrid, Tooltip,
  ResponsiveContainer, LineChart, Line, Legend,
} from 'recharts'
import api from '@/lib/axios'

const PERIODS = ['daily', 'weekly', 'monthly', 'yearly']

export default function AdminToolStats() {
  const [data, setData] = useState(null)
  const [period, setPeriod] = useState('weekly')
  const [loading, setLoading] = useState(true)

  useEffect(() => {
    setLoading(true)
    api.get(`/api/admin/stats/traffic?period=${period}`)
      .then((r) => setData(r.data))
      .finally(() => setLoading(false))
  }, [period])

  const chartData = data
    ? data.labels.map((label, i) => ({
        label,
        uses: data.tool_uses[i],
        users: data.new_users[i],
      }))
    : []

  const maxUses = data?.top_tools?.[0]?.uses || 1

  return (
    <>
      <Helmet><title>Tool Stats — Admin | GetFeedio</title></Helmet>

      <div>
        <div style={{ marginBottom: '28px', display: 'flex', alignItems: 'center', justifyContent: 'space-between', flexWrap: 'wrap', gap: '12px' }}>
          <h1 style={{ fontSize: '24px', fontWeight: 700 }}>Tool Stats</h1>

          {/* Period picker */}
          <div style={{ display: 'flex', gap: '4px' }}>
            {PERIODS.map((p) => (
              <button
                key={p}
                onClick={() => setPeriod(p)}
                style={{
                  padding: '6px 14px', borderRadius: 'var(--radius)',
                  border: '1px solid var(--border)',
                  background: period === p ? 'var(--brand)' : 'transparent',
                  color: period === p ? '#fff' : 'var(--text-2)',
                  fontSize: '13px', cursor: 'pointer', fontWeight: 500,
                  transition: 'all 150ms ease', textTransform: 'capitalize',
                }}
              >
                {p.replace('ly', '')}
              </button>
            ))}
          </div>
        </div>

        {/* Summary cards */}
        {data && (
          <div className="admin-stats-grid" style={{ marginBottom: '28px' }}>
            {[
              { label: 'Total Uses Today', value: data.total_tool_uses_today?.toLocaleString() ?? '0' },
              { label: 'Total Users',      value: data.total_users?.toLocaleString() ?? '0' },
              { label: 'Pro Users',        value: data.pro_users?.toLocaleString() ?? '0' },
              { label: 'Top Tool',         value: data.top_tools?.[0]?.name ?? '—' },
            ].map((s) => (
              <div key={s.label} style={{
                background: 'var(--surface)', border: '1px solid var(--border)',
                borderRadius: 'var(--radius-lg)', padding: '20px',
              }}>
                <div style={{ fontSize: '12px', color: 'var(--text-3)', marginBottom: '10px', textTransform: 'uppercase', letterSpacing: '0.04em', fontWeight: 600 }}>
                  {s.label}
                </div>
                <div style={{ fontSize: '24px', fontWeight: 700, fontFamily: 'var(--font-display)' }}>
                  {s.value}
                </div>
              </div>
            ))}
          </div>
        )}

        {/* Uses + New users line chart */}
        <div style={{
          background: 'var(--surface)', border: '1px solid var(--border)',
          borderRadius: 'var(--radius-lg)', padding: '24px', marginBottom: '24px',
        }}>
          <h2 style={{ fontSize: '15px', fontWeight: 600, marginBottom: '20px' }}>
            Tool uses &amp; new users — {period}
          </h2>
          {loading ? (
            <div style={{ height: '240px', display: 'flex', alignItems: 'center', justifyContent: 'center', color: 'var(--text-3)' }}>
              Loading…
            </div>
          ) : (
            <ResponsiveContainer width="100%" height={240}>
              <LineChart data={chartData}>
                <CartesianGrid strokeDasharray="3 3" stroke="var(--border)" />
                <XAxis dataKey="label" stroke="var(--text-3)" fontSize={11} />
                <YAxis stroke="var(--text-3)" fontSize={11} />
                <Tooltip
                  contentStyle={{
                    background: 'var(--surface-2)', border: '1px solid var(--border)',
                    borderRadius: 'var(--radius)', color: 'var(--text)', fontSize: '13px',
                  }}
                />
                <Legend wrapperStyle={{ fontSize: '13px', color: 'var(--text-2)' }} />
                <Line type="monotone" dataKey="uses" name="Tool uses" stroke="var(--brand)" strokeWidth={2} dot={false} />
                <Line type="monotone" dataKey="users" name="New users" stroke="#10b981" strokeWidth={2} dot={false} />
              </LineChart>
            </ResponsiveContainer>
          )}
        </div>

        {/* Top tools bar chart + table */}
        {data?.top_tools?.length > 0 && (
          <div style={{
            display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(300px, 1fr))',
            gap: '20px',
          }}>
            {/* Bar chart */}
            <div style={{
              background: 'var(--surface)', border: '1px solid var(--border)',
              borderRadius: 'var(--radius-lg)', padding: '24px',
            }}>
              <h2 style={{ fontSize: '15px', fontWeight: 600, marginBottom: '20px' }}>
                Top tools — all time
              </h2>
              <ResponsiveContainer width="100%" height={220}>
                <BarChart
                  data={data.top_tools.map((t) => ({ name: t.name, uses: t.uses }))}
                  layout="vertical"
                  margin={{ left: 8, right: 16, top: 0, bottom: 0 }}
                >
                  <CartesianGrid strokeDasharray="3 3" stroke="var(--border)" horizontal={false} />
                  <XAxis type="number" stroke="var(--text-3)" fontSize={11} />
                  <YAxis type="category" dataKey="name" stroke="var(--text-3)" fontSize={11} width={110} />
                  <Tooltip
                    contentStyle={{
                      background: 'var(--surface-2)', border: '1px solid var(--border)',
                      borderRadius: 'var(--radius)', color: 'var(--text)', fontSize: '13px',
                    }}
                  />
                  <Bar dataKey="uses" fill="var(--brand)" radius={[0, 3, 3, 0]} />
                </BarChart>
              </ResponsiveContainer>
            </div>

            {/* Table */}
            <div style={{
              background: 'var(--surface)', border: '1px solid var(--border)',
              borderRadius: 'var(--radius-lg)', padding: '24px',
            }}>
              <h2 style={{ fontSize: '15px', fontWeight: 600, marginBottom: '16px' }}>
                Breakdown
              </h2>
              <div style={{ display: 'flex', flexDirection: 'column', gap: '12px' }}>
                {data.top_tools.map((tool, i) => (
                  <div key={tool.slug} style={{ display: 'flex', alignItems: 'center', gap: '12px' }}>
                    <span style={{
                      width: '22px', height: '22px', borderRadius: '50%',
                      background: i === 0 ? 'var(--brand)' : 'var(--surface-3)',
                      color: i === 0 ? '#fff' : 'var(--text-3)',
                      display: 'flex', alignItems: 'center', justifyContent: 'center',
                      fontSize: '11px', fontWeight: 700, flexShrink: 0,
                    }}>
                      {i + 1}
                    </span>
                    <div style={{ flex: 1 }}>
                      <div style={{ fontSize: '13px', fontWeight: 500, marginBottom: '4px' }}>
                        {tool.name}
                      </div>
                      <div style={{ height: '5px', background: 'var(--surface-3)', borderRadius: '3px', overflow: 'hidden' }}>
                        <div style={{
                          height: '100%', background: 'var(--brand)',
                          width: `${(tool.uses / maxUses) * 100}%`,
                          borderRadius: '3px', transition: 'width 600ms ease',
                        }} />
                      </div>
                    </div>
                    <span style={{ fontSize: '13px', color: 'var(--text-2)', fontFamily: 'var(--font-mono)', flexShrink: 0 }}>
                      {tool.uses.toLocaleString()}
                    </span>
                  </div>
                ))}
              </div>
            </div>
          </div>
        )}

        {!loading && !data?.top_tools?.length && (
          <div style={{
            background: 'var(--surface)', border: '1px solid var(--border)',
            borderRadius: 'var(--radius-lg)', padding: '60px',
            textAlign: 'center', color: 'var(--text-3)',
          }}>
            No tool usage data yet. Data will appear once users start using tools.
          </div>
        )}
      </div>
    </>
  )
}
