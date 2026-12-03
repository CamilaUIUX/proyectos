'use client'

import Link from 'next/link'
import { IconPigMoney } from '@tabler/icons-react'
import { formatMoney, maskAmount } from '@/lib/finanzas/money'
import { fromUsd } from '@/lib/finanzas/rates'
import { fundsBreakdown, type SavingsGoalView } from '@/lib/finanzas/savings'
import { Panel, SectionTitle, Skeleton } from './ui'
import { useFinanzas } from './data-context'

/** El desglose de ahorros de la Home (sprint 11): cuánto hay en el Fondo de
 *  emergencia y cuánto en el Fondo de metas, con cada meta (Departamento,
 *  Viaje...) debajo. Todo sale de `savingsView` — el mismo saldo derivado que
 *  la pantalla Ahorro, no una cuenta aparte. Un grupo sin ahorros no se
 *  muestra: aparece solo cuando se crea uno desde la pantalla Ahorro. La
 *  inversión no entra acá: se trata aparte. */
export function FundsPanel() {
  const { loading, savingsView, rates, activeProfile, hidden } = useFinanzas()
  const show = (t: string) => maskAmount(t, hidden)
  const displayCurrency = activeProfile?.display_currency ?? 'USD'
  const fmtUsd = (usd: number) => show(formatMoney(fromUsd(usd, displayCurrency, rates), displayCurrency))

  const groups = fundsBreakdown(savingsView.goals).filter(g => g.goals.length > 0)
  const hasAny = groups.length > 0

  return (
    <Panel>
      <SectionTitle title="Mis fondos" href="/finanzas/ahorro" actionLabel="Ver todos" />

      {loading ? (
        <div style={{ display: 'flex', flexDirection: 'column', gap: 12 }}>
          <Skeleton w="100%" h={44} />
          <Skeleton w="100%" h={44} />
        </div>
      ) : !hasAny ? (
        <Link
          href="/finanzas/ahorro"
          style={{ display: 'flex', alignItems: 'center', gap: 10, textDecoration: 'none', color: 'inherit' }}
        >
          <IconPigMoney size={22} style={{ color: 'var(--fz-save-text)', flexShrink: 0 }} />
          <span style={{ fontSize: 13, color: 'var(--fz-ink-2)' }}>
            Todavía no tenés fondos. Creá uno para ver acá cuánto llevás en emergencia y en cada meta.
          </span>
        </Link>
      ) : (
        groups.map((group, i) => (
          <div key={group.kind} style={{ marginTop: i === 0 ? 0 : 'var(--fz-s4)' }}>
            <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'baseline', gap: 8 }}>
              <span style={{ fontSize: 14, fontWeight: 700 }}>{group.label}</span>
              <span className="fz-tabular" style={{ fontSize: 16, fontWeight: 700, color: 'var(--fz-save-text)' }}>
                {fmtUsd(group.total_usd)}
              </span>
            </div>
            {group.goals.map(g => (
              <FundRow key={g.goal_id} view={g} show={show} />
            ))}
          </div>
        ))
      )}
    </Panel>
  )
}

function FundRow({ view, show }: { view: SavingsGoalView; show: (t: string) => string }) {
  return (
    <Link
      href="/finanzas/ahorro"
      style={{ display: 'block', textDecoration: 'none', color: 'inherit', padding: '8px 0 2px' }}
    >
      <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'baseline', gap: 8 }}>
        <span className="fz-truncate" style={{ fontSize: 13, color: 'var(--fz-ink-2)', minWidth: 0 }}>
          {view.name}
          {view.goal_reached && <span style={{ color: 'var(--fz-in-text)', fontWeight: 600 }}> · Meta cumplida</span>}
        </span>
        <span className="fz-tabular" style={{ fontSize: 13, fontWeight: 600, whiteSpace: 'nowrap' }}>
          {show(formatMoney(view.balance_native, view.currency))}
          {view.target_native != null && (
            <span style={{ color: 'var(--fz-ink-3)', fontWeight: 400 }}> / {show(formatMoney(view.target_native, view.currency))}</span>
          )}
        </span>
      </div>
      {view.target_native != null && (
        <div style={{ position: 'relative', height: 6, borderRadius: 999, background: 'var(--fz-tint-neutral)', overflow: 'hidden', marginTop: 5 }}>
          <div
            style={{
              position: 'absolute',
              inset: 0,
              width: `${view.progress_pct}%`,
              background: view.goal_reached ? 'var(--fz-in)' : 'var(--fz-accent)',
              borderRadius: 999,
            }}
          />
        </div>
      )}
    </Link>
  )
}
