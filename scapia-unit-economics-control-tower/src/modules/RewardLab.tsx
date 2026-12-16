import { Sparkles } from 'lucide-react';
import { Lines } from '../charts/Lines';
import {
  ScapiaDataset,
  formatCr,
  formatIN,
  formatInr,
  getBestWhatIf,
  getCutoffCurve,
  getRewardCurve,
  getWhatIf,
} from '../data';
import { ModuleHeader } from './ModuleHeader';

interface RewardLabProps {
  data: ScapiaDataset;
  subview: string;
  monthIndex: number;
  rewardPct: number;
  cutoff: number;
  onChangeSubview: (id: string) => void;
  onChangeWhatIf: (rewardPct: number, cutoff: number) => void;
}

export default function RewardLab({
  data,
  subview,
  monthIndex,
  rewardPct,
  cutoff,
  onChangeSubview,
  onChangeWhatIf,
}: RewardLabProps) {
  const res = getWhatIf(data, monthIndex, rewardPct, cutoff);
  const best = getBestWhatIf(data, monthIndex);
  const rewardCurve = getRewardCurve(data, monthIndex, cutoff);
  const cutoffCurve = getCutoffCurve(data, monthIndex, rewardPct);

  const rewardPeakIdx = rewardCurve.reduce(
    (bestIdx, item, idx, arr) =>
      item.valueCreated12mCr > arr[bestIdx].valueCreated12mCr ? idx : bestIdx,
    0
  );
  const cutoffPeakIdx = cutoffCurve.reduce(
    (bestIdx, item, idx, arr) =>
      item.valueCreated12mCr > arr[bestIdx].valueCreated12mCr ? idx : bestIdx,
    0
  );

  const rewardActiveIdx = rewardCurve.findIndex((p) => Math.abs(p.rewardPct - rewardPct) < 0.05);
  const cutoffActiveIdx = cutoffCurve.findIndex((p) => Math.abs(p.cutoff - cutoff) < 1);

  return (
    <div className="flex h-full flex-col justify-between gap-2" data-testid="module-reward">
      <div>
        <ModuleHeader
          title="Reward Lab"
          subtitle="How much reward & underwriting risk can unit economics afford?"
          subviews={[
            { id: 'curve', label: 'Value curve' },
            { id: 'impact', label: 'Per-card impact' },
            { id: 'cutoff', label: 'Cut-off' },
          ]}
          activeSubview={subview}
          onSelectSubview={onChangeSubview}
        />

        {/* Pinned Decision Controls */}
        <div className="rounded-[12px] border border-[var(--glass-line)] bg-[var(--space-2)]/65 p-2.5">
          <div className="flex items-start justify-between gap-2">
            <div>
              <div className="text-[12px] text-[var(--ivory-3)]">12m Value Created</div>
              <div
                className="font-serif-display text-[36px] leading-none font-normal text-[var(--ivory)] tabular-nums"
                data-testid="reward-value-created"
              >
                {formatCr(res.valueCreated12mCr, 1)}
              </div>
            </div>
            <button
              type="button"
              onClick={() => onChangeWhatIf(best.rewardPct, best.cutoff)}
              data-testid="snap-optimum-btn"
              className="inline-flex items-center gap-1 rounded-[8px] border border-[var(--mint)]/45 bg-[var(--mint)]/12 px-2 py-1 text-[12px] font-medium text-[var(--mint)] hover:bg-[var(--mint)]/20"
            >
              <Sparkles className="h-3.5 w-3.5" />
              <span>
                Optimum ({best.rewardPct}% / {best.cutoff})
              </span>
            </button>
          </div>

          <div className="mt-2 grid grid-cols-2 gap-3">
            <label className="flex flex-col gap-1">
              <div className="flex justify-between text-[12px]">
                <span className="text-[var(--ivory-2)]">Headline reward</span>
                <span className="font-mono-num font-semibold text-[var(--violet-hi)]">
                  {rewardPct.toFixed(1)}%
                </span>
              </div>
              <input
                type="range"
                min={data.whatif.inputs.reward_headline_pct.min}
                max={data.whatif.inputs.reward_headline_pct.max}
                step={data.whatif.inputs.reward_headline_pct.step}
                value={rewardPct}
                onChange={(e) => onChangeWhatIf(Number(e.target.value), cutoff)}
                aria-label="Headline reward percentage"
                data-testid="slider-reward"
                className="flight-slider"
              />
            </label>

            <label className="flex flex-col gap-1">
              <div className="flex justify-between text-[12px]">
                <span className="text-[var(--ivory-2)]">Approval cut-off</span>
                <span className="font-mono-num font-semibold text-[var(--sunrise-b)]">{cutoff}</span>
              </div>
              <input
                type="range"
                min={data.whatif.inputs.approval_cutoff_score.min}
                max={data.whatif.inputs.approval_cutoff_score.max}
                step={data.whatif.inputs.approval_cutoff_score.step}
                value={cutoff}
                onChange={(e) => onChangeWhatIf(rewardPct, Number(e.target.value))}
                aria-label="Approval cut-off bureau score"
                data-testid="slider-cutoff"
                className="flight-slider"
              />
            </label>
          </div>
        </div>
      </div>

      {/* Subview chart */}
      <div>
        {subview === 'curve' && (
          <Lines
            xLabels={rewardCurve.map((p) => `${p.rewardPct.toFixed(1)}%`)}
            series={[
              {
                id: 'val12m',
                label: `12m Value @ ${cutoff}`,
                color: 'var(--violet-hi)',
                values: rewardCurve.map((p) => p.valueCreated12mCr),
                areaFade: true,
              },
            ]}
            formatY={(v) => `₹${v.toFixed(0)}Cr`}
            activeIndex={rewardActiveIdx >= 0 ? rewardActiveIdx : undefined}
            peakMarker={{
              index: rewardPeakIdx,
              seriesId: 'val12m',
              label: `Peak ${rewardCurve[rewardPeakIdx].rewardPct}%`,
              color: 'var(--mint)',
            }}
            onSelectIndex={(i) => onChangeWhatIf(rewardCurve[i].rewardPct, cutoff)}
            height={162}
          />
        )}

        {subview === 'impact' && (
          <Lines
            xLabels={rewardCurve.map((p) => `${p.rewardPct.toFixed(1)}%`)}
            series={[
              {
                id: 'rev',
                label: 'Rev/card',
                color: 'var(--violet-hi)',
                values: rewardCurve.map((p) => p.revenue),
              },
              {
                id: 'rew',
                label: 'Reward',
                color: 'var(--coral)',
                values: rewardCurve.map((p) => p.rewardCost),
              },
              {
                id: 'con',
                label: 'Contrib',
                color: 'var(--mint)',
                values: rewardCurve.map((p) => p.contribution),
              },
            ]}
            formatY={(v) => `₹${Math.round(v)}`}
            activeIndex={rewardActiveIdx >= 0 ? rewardActiveIdx : undefined}
            onSelectIndex={(i) => onChangeWhatIf(rewardCurve[i].rewardPct, cutoff)}
            height={162}
          />
        )}

        {subview === 'cutoff' && (
          <Lines
            xLabels={cutoffCurve.map((p) => String(p.cutoff))}
            series={[
              {
                id: 'cut12m',
                label: `12m Value @ ${rewardPct.toFixed(1)}%`,
                color: 'var(--sunrise-b)',
                values: cutoffCurve.map((p) => p.valueCreated12mCr),
                areaFade: true,
              },
            ]}
            formatY={(v) => `₹${v.toFixed(0)}Cr`}
            activeIndex={cutoffActiveIdx >= 0 ? cutoffActiveIdx : undefined}
            peakMarker={{
              index: cutoffPeakIdx,
              seriesId: 'cut12m',
              label: `Peak ${cutoffCurve[cutoffPeakIdx].cutoff}`,
              color: 'var(--mint)',
            }}
            onSelectIndex={(i) => onChangeWhatIf(rewardPct, cutoffCurve[i].cutoff)}
            height={162}
          />
        )}
      </div>

      {/* 5 Core Output Stats */}
      <div className="grid grid-cols-5 gap-1.5 rounded-[12px] border border-[var(--grid-line)] bg-[var(--space-2)]/55 px-2.5 py-2 text-[12px]">
        <div>
          <div className="truncate text-[var(--ivory-3)]">Contrib</div>
          <div className="font-mono-num font-semibold text-[var(--mint)]">
            {formatInr(res.contribution, 1)}
          </div>
        </div>
        <div>
          <div className="truncate text-[var(--ivory-3)]">CAC</div>
          <div className="font-mono-num font-semibold text-[var(--ivory)]">
            {formatInr(res.cac)}
          </div>
        </div>
        <div>
          <div className="truncate text-[var(--ivory-3)]">Payback</div>
          <div className="font-mono-num font-semibold text-[var(--ivory)]">
            {res.paybackMonths > 120 ? '∞' : `${res.paybackMonths.toFixed(1)}m`}
          </div>
        </div>
        <div>
          <div className="truncate text-[var(--ivory-3)]">12m Cards</div>
          <div className="font-mono-num font-semibold text-[var(--violet-hi)]">
            {(res.newCards12m / 1e5).toFixed(1)}L
          </div>
        </div>
        <div>
          <div className="truncate text-[var(--ivory-3)]">Loss</div>
          <div className="font-mono-num font-semibold text-[var(--coral)]">
            {formatInr(res.creditLoss, 1)}
          </div>
        </div>
      </div>
    </div>
  );
}
