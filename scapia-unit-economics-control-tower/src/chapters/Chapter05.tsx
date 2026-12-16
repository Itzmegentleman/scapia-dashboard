import { Lines } from '../charts/Lines';
import {
  ScapiaDataset,
  formatCr,
  formatIN,
  formatInr,
  formatMonthLabel,
  getBestWhatIf,
  getCutoffCurve,
  getRewardCurve,
  getWhatIf,
} from '../data';
import { LayoutMode } from '../navigation';
import { THEME } from '../theme';
import { ChapterFrame } from './ChapterFrame';

interface ChapterProps {
  data: ScapiaDataset;
  monthIndex: number;
  rewardPct: number;
  cutoff: number;
  layoutMode?: LayoutMode;
  onChangeReward: (val: number) => void;
  onChangeCutoff: (val: number) => void;
}

export default function Chapter05({
  data,
  monthIndex,
  rewardPct,
  cutoff,
  layoutMode = 'split',
  onChangeReward,
  onChangeCutoff,
}: ChapterProps) {
  const sim = getWhatIf(data, monthIndex, rewardPct, cutoff);
  const def = getWhatIf(data, monthIndex, 10, 700);
  const best = getBestWhatIf(data, monthIndex);
  const rewardCurve = getRewardCurve(data, monthIndex, cutoff);
  const cutoffCurve = getCutoffCurve(data, monthIndex, rewardPct);

  const rPeakIdx = rewardCurve.reduce(
    (bestIdx, pt, idx, arr) =>
      pt.valueCreated12mCr > arr[bestIdx].valueCreated12mCr ? idx : bestIdx,
    0
  );
  const rCurrIdx = rewardCurve.findIndex((pt) => Math.abs(pt.rewardPct - rewardPct) < 0.05);

  const cPeakIdx = cutoffCurve.reduce(
    (bestIdx, pt, idx, arr) =>
      pt.valueCreated12mCr > arr[bestIdx].valueCreated12mCr ? idx : bestIdx,
    0
  );
  const cCurrIdx = cutoffCurve.findIndex((pt) => pt.cutoff === cutoff);

  const deltaVsDefault = sim.valueCreated12mCr - def.valueCreated12mCr;

  const headline = `At ${rewardPct.toFixed(1)}% / ${cutoff}, 12m value is ${formatCr(sim.valueCreated12mCr, 1)} vs ${formatCr(best.valueCreated12mCr, 1)} peak at ${best.rewardPct.toFixed(1)}% / ${best.cutoff}`;

  const summaryLine = `Projected issuance: ${formatIN(sim.newCards12m)} cards/yr · Net contribution: ${formatInr(sim.contribution)}/active card.`;

  return (
    <ChapterFrame
      id="chapter-5"
      num="05"
      eyebrow="Reward Sensitivity"
      headline={headline}
      summaryLine={summaryLine}
      scopeLabel={`Sensitivity · ${formatMonthLabel(data.series.months[monthIndex])}`}
      layoutMode={layoutMode}
    >
      {/* Interactive Reward Lab Controls */}
      <div
        className="rounded-xl border border-slate-200 bg-slate-50/90 p-4 lg:col-span-2"
        data-testid="reward-lab"
      >
        <div className="flex flex-wrap items-center justify-between gap-2 border-b border-slate-200 pb-2.5">
          <div>
            <h3 className="text-[13px] font-semibold text-slate-900">
              Reward &amp; Underwriting Parameters
            </h3>
          </div>
          <div className="flex items-center gap-1.5 rounded-lg border border-slate-200 bg-white p-0.5">
            <button
              type="button"
              onClick={() => {
                onChangeReward(10);
                onChangeCutoff(700);
              }}
              className={`rounded-md px-2.5 py-1 text-[11.5px] font-medium transition ${
                rewardPct === 10 && cutoff === 700
                  ? 'bg-indigo-600 text-white'
                  : 'text-slate-600 hover:text-slate-900'
              }`}
            >
              Headline (10% / 700)
            </button>
            <button
              type="button"
              onClick={() => {
                onChangeReward(best.rewardPct);
                onChangeCutoff(best.cutoff);
              }}
              className={`rounded-md px-2.5 py-1 text-[11.5px] font-medium transition ${
                rewardPct === best.rewardPct && cutoff === best.cutoff
                  ? 'bg-teal-600 text-white'
                  : 'text-slate-600 hover:text-slate-900'
              }`}
            >
              Peak ({best.rewardPct.toFixed(1)}% / {best.cutoff})
            </button>
          </div>
        </div>

        <div className="mt-3.5 grid grid-cols-1 gap-4 sm:grid-cols-2">
          <div>
            <div className="flex items-baseline justify-between">
              <label htmlFor="slider-reward" className="text-[12px] font-medium text-slate-800">
                Headline reward rate
              </label>
              <span
                className="font-mono-num text-[15px] font-semibold text-indigo-600 tabular-nums"
                data-testid="val-reward-pct"
              >
                {rewardPct.toFixed(1)}%
              </span>
            </div>
            <input
              id="slider-reward"
              type="range"
              min={data.whatif.inputs.reward_headline_pct.min}
              max={data.whatif.inputs.reward_headline_pct.max}
              step={data.whatif.inputs.reward_headline_pct.step}
              value={rewardPct}
              onChange={(e) => onChangeReward(Number(e.target.value))}
              className="editorial-slider mt-2"
            />
            <div className="mt-1 flex justify-between font-mono-num text-[11px] text-slate-400 tabular-nums">
              <span>4.0%</span>
              <span>8.0%</span>
              <span>12.0%</span>
            </div>
          </div>

          <div>
            <div className="flex items-baseline justify-between">
              <label htmlFor="slider-cutoff" className="text-[12px] font-medium text-slate-800">
                Approval cutoff score
              </label>
              <span
                className="font-mono-num text-[15px] font-semibold text-indigo-600 tabular-nums"
                data-testid="val-cutoff"
              >
                {cutoff}
              </span>
            </div>
            <input
              id="slider-cutoff"
              type="range"
              min={data.whatif.inputs.approval_cutoff_score.min}
              max={data.whatif.inputs.approval_cutoff_score.max}
              step={data.whatif.inputs.approval_cutoff_score.step}
              value={cutoff}
              onChange={(e) => onChangeCutoff(Number(e.target.value))}
              className="editorial-slider mt-2"
            />
            <div className="mt-1 flex justify-between font-mono-num text-[11px] text-slate-400 tabular-nums">
              <span>640</span>
              <span>700</span>
              <span>760</span>
            </div>
          </div>
        </div>

        {/* Simulated Output Grid */}
        <div className="mt-3.5 grid grid-cols-2 gap-2.5 sm:grid-cols-4">
          <div className="rounded-lg border border-slate-200 bg-white p-2.5">
            <div className="text-[11px] text-slate-500">12m Value Created</div>
            <div
              className="mt-0.5 font-mono-num text-[16px] font-semibold text-slate-900 tabular-nums"
              data-testid="whatif-value"
            >
              {formatCr(sim.valueCreated12mCr, 1)}
            </div>
            <div
              className={`mt-0.5 font-mono-num text-[11px] font-medium tabular-nums ${
                deltaVsDefault >= 0 ? 'text-[var(--good-ink)]' : 'text-[var(--bad-ink)]'
              }`}
            >
              {deltaVsDefault >= 0 ? '+' : ''}
              {deltaVsDefault.toFixed(1)} Cr vs 10%
            </div>
          </div>

          <div className="rounded-lg border border-slate-200 bg-white p-2.5">
            <div className="text-[11px] text-slate-500">Contribution / card</div>
            <div
              className="mt-0.5 font-mono-num text-[16px] font-semibold text-slate-900 tabular-nums"
              data-testid="whatif-contrib"
            >
              {formatInr(sim.contribution, 1)}
            </div>
            <div className="mt-0.5 font-mono-num text-[11px] text-slate-400 tabular-nums">
              Reward {formatInr(sim.rewardCost, 0)}
            </div>
          </div>

          <div className="rounded-lg border border-slate-200 bg-white p-2.5">
            <div className="text-[11px] text-slate-500">Payback period</div>
            <div
              className="mt-0.5 font-mono-num text-[16px] font-semibold text-slate-900 tabular-nums"
              data-testid="whatif-payback"
            >
              {sim.paybackMonths > 100 ? '99+ mo' : `${sim.paybackMonths.toFixed(1)} mo`}
            </div>
            <div className="mt-0.5 font-mono-num text-[11px] text-slate-400 tabular-nums">
              CAC {formatInr(sim.cac, 0)}
            </div>
          </div>

          <div className="rounded-lg border border-slate-200 bg-white p-2.5">
            <div className="text-[11px] text-slate-500">New cards (12m)</div>
            <div
              className="mt-0.5 font-mono-num text-[16px] font-semibold text-slate-900 tabular-nums"
              data-testid="whatif-cards"
            >
              {(sim.newCards12m / 1e6).toFixed(2)}M
            </div>
            <div className="mt-0.5 font-mono-num text-[11px] text-slate-400 tabular-nums">
              Spend {formatInr(sim.spend, 0)}
            </div>
          </div>
        </div>
      </div>

      <div className="rounded-xl border border-slate-200 bg-white p-3.5">
        <div className="mb-2 flex items-center justify-between gap-2">
          <h3 className="text-[13px] font-semibold text-slate-900">
            12m Value vs Reward Rate (Cutoff {cutoff})
          </h3>
          <span className="text-[11px] font-medium text-slate-400">₹ Cr</span>
        </div>
        <Lines
          xLabels={rewardCurve.map((p) => `${p.rewardPct.toFixed(1)}%`)}
          height={195}
          yFormat={(v) => `₹${v.toFixed(0)} Cr`}
          onSelectX={(idx) => onChangeReward(rewardCurve[idx].rewardPct)}
          peakDot={{
            seriesId: 'val',
            xIndex: rPeakIdx,
            label: `Peak ${rewardCurve[rPeakIdx].rewardPct.toFixed(1)}% (₹${rewardCurve[rPeakIdx].valueCreated12mCr.toFixed(0)} Cr)`,
          }}
          currentDot={
            rCurrIdx >= 0
              ? {
                  seriesId: 'val',
                  xIndex: rCurrIdx,
                  label: `Now ${rewardPct.toFixed(1)}%`,
                }
              : undefined
          }
          series={[
            {
              id: 'val',
              label: '12m Value Created',
              color: THEME.brand600,
              values: rewardCurve.map((p) => p.valueCreated12mCr),
              area: true,
            },
          ]}
        />
      </div>

      <div className="rounded-xl border border-slate-200 bg-white p-3.5">
        <div className="mb-2 flex items-center justify-between gap-2">
          <h3 className="text-[13px] font-semibold text-slate-900">
            12m Value vs Credit Cutoff ({rewardPct.toFixed(1)}% Reward)
          </h3>
          <span className="text-[11px] font-medium text-slate-400">₹ Cr</span>
        </div>
        <Lines
          xLabels={cutoffCurve.map((p) => String(p.cutoff))}
          height={195}
          yFormat={(v) => `₹${v.toFixed(0)} Cr`}
          onSelectX={(idx) => onChangeCutoff(cutoffCurve[idx].cutoff)}
          peakDot={{
            seriesId: 'cutoff_val',
            xIndex: cPeakIdx,
            label: `Peak ${cutoffCurve[cPeakIdx].cutoff} (₹${cutoffCurve[cPeakIdx].valueCreated12mCr.toFixed(0)} Cr)`,
          }}
          currentDot={
            cCurrIdx >= 0
              ? {
                  seriesId: 'cutoff_val',
                  xIndex: cCurrIdx,
                  label: `Now ${cutoff}`,
                }
              : undefined
          }
          series={[
            {
              id: 'cutoff_val',
              label: '12m Value Created',
              color: THEME.travel,
              values: cutoffCurve.map((p) => p.valueCreated12mCr),
              area: true,
            },
          ]}
        />
      </div>
    </ChapterFrame>
  );
}
