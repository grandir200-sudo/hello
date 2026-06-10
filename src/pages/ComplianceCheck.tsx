import React from 'react';
import { useParams, Link, useNavigate } from 'react-router-dom';
import { ShieldCheck, AlertTriangle, CheckCircle, ChevronLeft } from 'lucide-react';
import useStore from '../store/useStore';
import { Card, CardHeader } from '../components/ui/Card';
import { Button } from '../components/ui/Button';
import { Badge } from '../components/ui/Badge';
import { COMPLIANCE_LABELS, WORK_STATUS_LABELS } from '../types';
import type { ComplianceChecklist, WorkStatus } from '../types';

const COMPLIANCE_GROUPS: { label: string; keys: (keyof ComplianceChecklist)[] }[] = [
  {
    label: 'キャラクター・人物チェック',
    keys: ['allCharactersAdult', 'noMinorAppearance', 'noRealPerson'],
  },
  {
    label: '商標・著作権チェック',
    keys: ['noRealInstitutionNames', 'noImitation'],
  },
  {
    label: 'AI生成・品質チェック',
    keys: ['aiDisclosed', 'qualityChecked', 'adultContentChecked'],
  },
  {
    label: 'プラットフォーム別確認',
    keys: ['fanzaChecked', 'dlsiteChecked', 'patreonChecked'],
  },
];

function getStatusVariant(status: WorkStatus) {
  const map: Record<WorkStatus, 'success' | 'warning' | 'info' | 'default' | 'purple'> = {
    planning: 'default', generating: 'info', selecting: 'info', editing: 'warning',
    cover_creating: 'warning', description_writing: 'warning', applying: 'purple',
    on_sale: 'success', improving: 'info',
  };
  return map[status] ?? 'default';
}

export function ComplianceCheck() {
  const { id } = useParams<{ id: string }>();
  const navigate = useNavigate();
  const { works, updateWork } = useStore();
  const work = works.find((w) => w.id === id);

  if (!work) {
    return (
      <div className="text-center py-12">
        <p className="text-surface-400 mb-4">作品が見つかりません</p>
        <Link to="/works" className="text-primary-600 hover:underline">作品一覧に戻る</Link>
      </div>
    );
  }

  const safeWork = work;
  const allKeys = Object.keys(COMPLIANCE_LABELS) as (keyof ComplianceChecklist)[];
  const checkedCount = allKeys.filter((k) => safeWork.compliance[k]).length;
  const isReady = checkedCount === allKeys.length;

  function toggleCheck(key: keyof ComplianceChecklist) {
    updateWork(safeWork.id, {
      compliance: { ...safeWork.compliance, [key]: !safeWork.compliance[key] },
    });
  }

  function checkAll() {
    const allChecked = allKeys.reduce((acc, k) => {
      acc[k] = true;
      return acc;
    }, {} as ComplianceChecklist);
    updateWork(safeWork.id, { compliance: allChecked });
  }

  return (
    <div className="max-w-2xl space-y-5">
      <div className="flex items-center gap-2">
        <Link to={`/works/${work.id}`} className="text-surface-400 hover:text-surface-600 p-1">
          <ChevronLeft size={20} />
        </Link>
        <div className="flex-1 min-w-0">
          <h1 className="text-xl font-bold text-surface-900 truncate">規約チェックリスト</h1>
          <p className="text-sm text-surface-500 truncate">{work.title}</p>
        </div>
        <Badge variant={getStatusVariant(work.status)}>{WORK_STATUS_LABELS[work.status]}</Badge>
      </div>

      {/* Progress Banner */}
      <div className={`rounded-xl px-5 py-4 ${isReady ? 'bg-green-50 border border-green-200' : 'bg-amber-50 border border-amber-200'}`}>
        <div className="flex items-center gap-3">
          {isReady
            ? <CheckCircle size={24} className="text-green-600 flex-shrink-0" />
            : <AlertTriangle size={24} className="text-amber-600 flex-shrink-0" />
          }
          <div className="flex-1">
            <p className={`font-semibold ${isReady ? 'text-green-700' : 'text-amber-700'}`}>
              {isReady ? '公開準備完了！すべての項目が確認されました' : `公開準備未完了：${allKeys.length - checkedCount}項目 未確認`}
            </p>
            <div className="flex items-center gap-2 mt-1.5">
              <div className="flex-1 h-2 bg-white/60 rounded-full overflow-hidden">
                <div
                  className={`h-full rounded-full transition-all ${isReady ? 'bg-green-500' : 'bg-amber-500'}`}
                  style={{ width: `${(checkedCount / allKeys.length) * 100}%` }}
                />
              </div>
              <span className={`text-xs font-medium ${isReady ? 'text-green-600' : 'text-amber-600'}`}>
                {checkedCount}/{allKeys.length}
              </span>
            </div>
          </div>
        </div>
      </div>

      {/* Warning Box */}
      <div className="bg-red-50 border border-red-200 rounded-xl p-4">
        <div className="flex items-start gap-2.5">
          <AlertTriangle size={16} className="text-red-500 mt-0.5 flex-shrink-0" />
          <div className="text-xs text-red-700 space-y-1">
            <p className="font-semibold">重要な確認事項</p>
            <p>• 登場するすべてのキャラクターは18歳以上の架空の成人であることを必ず確認してください</p>
            <p>• 各販売先の最新規約を必ず直接確認してください。本アプリのチェックリストは補助ツールです</p>
            <p>• 成人向けコンテンツには各プラットフォーム固有の修正基準があります</p>
          </div>
        </div>
      </div>

      {/* Checklist Groups */}
      {COMPLIANCE_GROUPS.map((group) => (
        <Card key={group.label}>
          <CardHeader title={group.label} />
          <div className="space-y-3">
            {group.keys.map((key) => {
              const checked = work.compliance[key];
              return (
                <label
                  key={key}
                  className={`flex items-start gap-3 p-3 rounded-lg cursor-pointer transition-colors border
                    ${checked
                      ? 'bg-green-50 border-green-200'
                      : 'bg-surface-50 border-surface-200 hover:border-surface-300'
                    }`}
                >
                  <input
                    type="checkbox"
                    checked={checked}
                    onChange={() => toggleCheck(key)}
                    className="w-4 h-4 mt-0.5 rounded text-primary-600 flex-shrink-0"
                  />
                  <span className={`text-sm leading-relaxed ${checked ? 'text-green-800' : 'text-surface-700'}`}>
                    {COMPLIANCE_LABELS[key]}
                  </span>
                  {checked && <CheckCircle size={14} className="text-green-500 mt-0.5 flex-shrink-0 ml-auto" />}
                </label>
              );
            })}
          </div>
        </Card>
      ))}

      <div className="flex flex-col sm:flex-row gap-3">
        {!isReady && (
          <Button variant="ghost" onClick={checkAll} className="text-surface-500">
            <ShieldCheck size={15} /> すべてチェック（確認済みの場合のみ）
          </Button>
        )}
        <div className="flex-1" />
        <Link to={`/works/${work.id}`}>
          <Button variant={isReady ? 'primary' : 'secondary'}>
            {isReady ? '✓ 作品詳細に戻る' : '作品詳細に戻る'}
          </Button>
        </Link>
      </div>
    </div>
  );
}
