import React from 'react';
import { Link } from 'react-router-dom';
import { ShieldCheck, AlertTriangle, CheckCircle, ChevronRight } from 'lucide-react';
import useStore from '../store/useStore';
import { Card, CardHeader } from '../components/ui/Card';
import { Badge } from '../components/ui/Badge';
import { WORK_STATUS_LABELS, COMPLIANCE_LABELS } from '../types';
import type { Work, WorkStatus, ComplianceChecklist } from '../types';

function getStatusVariant(status: WorkStatus): 'success' | 'warning' | 'info' | 'default' | 'purple' {
  const map: Record<WorkStatus, 'success' | 'warning' | 'info' | 'default' | 'purple'> = {
    planning: 'default', generating: 'info', selecting: 'info', editing: 'warning',
    cover_creating: 'warning', description_writing: 'warning', applying: 'purple',
    on_sale: 'success', improving: 'info',
  };
  return map[status] ?? 'default';
}

function isReady(work: Work): boolean {
  return Object.values(work.compliance).every(Boolean);
}

export function CompliancePage() {
  const { works } = useStore();

  const complianceKeys = Object.keys(COMPLIANCE_LABELS) as (keyof ComplianceChecklist)[];
  const readyWorks = works.filter(isReady);
  const notReadyWorks = works.filter((w) => !isReady(w));

  return (
    <div className="space-y-5">
      <div>
        <h1 className="text-2xl font-bold text-surface-900">規約チェック一覧</h1>
        <p className="text-surface-500 text-sm mt-0.5">公開前に必ずすべての項目を確認してください</p>
      </div>

      <div className="bg-red-50 border border-red-200 rounded-xl p-4">
        <div className="flex items-start gap-2.5">
          <AlertTriangle size={16} className="text-red-500 mt-0.5 flex-shrink-0" />
          <div className="text-xs text-red-700">
            <p className="font-semibold mb-1">重要</p>
            <p>FANZA同人・DLsite・Patreon の規約は頻繁に更新されます。本アプリのチェックリストはあくまで補助ツールです。<strong>公開前には必ず各プラットフォームの最新規約を直接確認してください。</strong></p>
          </div>
        </div>
      </div>

      {/* Overview */}
      <div className="grid grid-cols-2 gap-4">
        <Card padding="md">
          <div className="flex items-center gap-3">
            <CheckCircle size={20} className="text-green-500 flex-shrink-0" />
            <div>
              <p className="text-xs text-surface-500">公開準備完了</p>
              <p className="text-xl font-bold text-green-700">{readyWorks.length}件</p>
            </div>
          </div>
        </Card>
        <Card padding="md">
          <div className="flex items-center gap-3">
            <AlertTriangle size={20} className="text-amber-500 flex-shrink-0" />
            <div>
              <p className="text-xs text-surface-500">確認待ち</p>
              <p className="text-xl font-bold text-amber-700">{notReadyWorks.length}件</p>
            </div>
          </div>
        </Card>
      </div>

      {/* Not Ready */}
      {notReadyWorks.length > 0 && (
        <Card>
          <CardHeader
            title="公開準備未完了の作品"
            subtitle="チェックリストを確認してください"
            action={<Badge variant="warning">{notReadyWorks.length}件</Badge>}
          />
          <div className="space-y-2">
            {notReadyWorks.map((work) => {
              const unchecked = complianceKeys.filter((k) => !work.compliance[k]);
              return (
                <Link
                  key={work.id}
                  to={`/works/${work.id}/compliance`}
                  className="flex items-center gap-3 p-3 rounded-lg border border-amber-100 bg-amber-50 hover:border-amber-300 transition-colors group"
                >
                  <AlertTriangle size={15} className="text-amber-500 flex-shrink-0" />
                  <div className="flex-1 min-w-0">
                    <p className="text-sm font-semibold text-surface-800 truncate">{work.title}</p>
                    <p className="text-xs text-surface-500 mt-0.5">
                      未確認: {unchecked.slice(0, 2).map((k) => COMPLIANCE_LABELS[k].slice(0, 15) + '...').join('、')}
                      {unchecked.length > 2 && ` 他${unchecked.length - 2}件`}
                    </p>
                  </div>
                  <div className="flex items-center gap-2 flex-shrink-0">
                    <Badge variant="warning">{unchecked.length}項目</Badge>
                    <ChevronRight size={15} className="text-surface-400 group-hover:text-surface-600" />
                  </div>
                </Link>
              );
            })}
          </div>
        </Card>
      )}

      {/* Ready */}
      {readyWorks.length > 0 && (
        <Card>
          <CardHeader
            title="公開準備完了の作品"
            action={<Badge variant="success">{readyWorks.length}件</Badge>}
          />
          <div className="space-y-2">
            {readyWorks.map((work) => (
              <Link
                key={work.id}
                to={`/works/${work.id}`}
                className="flex items-center gap-3 p-3 rounded-lg border border-green-100 bg-green-50 hover:border-green-300 transition-colors group"
              >
                <CheckCircle size={15} className="text-green-500 flex-shrink-0" />
                <div className="flex-1 min-w-0">
                  <p className="text-sm font-semibold text-surface-800 truncate">{work.title}</p>
                </div>
                <div className="flex items-center gap-2 flex-shrink-0">
                  <Badge variant={getStatusVariant(work.status)}>{WORK_STATUS_LABELS[work.status]}</Badge>
                  <ChevronRight size={15} className="text-surface-400 group-hover:text-surface-600" />
                </div>
              </Link>
            ))}
          </div>
        </Card>
      )}

      {/* Checklist Reference */}
      <Card>
        <CardHeader title="チェックリスト項目一覧（参照用）" />
        <div className="space-y-2">
          {complianceKeys.map((key, i) => (
            <div key={key} className="flex items-start gap-2 text-sm py-1 border-b border-surface-100 last:border-0">
              <span className="text-xs text-surface-400 font-mono w-5 flex-shrink-0 mt-0.5">{i + 1}.</span>
              <span className="text-surface-700">{COMPLIANCE_LABELS[key]}</span>
            </div>
          ))}
        </div>
      </Card>
    </div>
  );
}
