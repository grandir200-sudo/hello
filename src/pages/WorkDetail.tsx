import React from 'react';
import { useParams, Link, useNavigate } from 'react-router-dom';
import { Edit2, Trash2, ShieldCheck, FileText, ChevronLeft } from 'lucide-react';
import useStore from '../store/useStore';
import { Card, CardHeader } from '../components/ui/Card';
import { Badge } from '../components/ui/Badge';
import { Button } from '../components/ui/Button';
import {
  WORK_TYPE_LABELS,
  PLATFORM_LABELS,
  WORK_STATUS_LABELS,
  COMPLIANCE_LABELS,
} from '../types';
import type { WorkStatus, ComplianceChecklist } from '../types';

function getStatusVariant(status: WorkStatus) {
  const map: Record<WorkStatus, 'success' | 'warning' | 'info' | 'default' | 'purple'> = {
    planning: 'default',
    generating: 'info',
    selecting: 'info',
    editing: 'warning',
    cover_creating: 'warning',
    description_writing: 'warning',
    applying: 'purple',
    on_sale: 'success',
    improving: 'info',
  };
  return map[status] ?? 'default';
}

export function WorkDetail() {
  const { id } = useParams<{ id: string }>();
  const navigate = useNavigate();
  const { works, deleteWork } = useStore();
  const work = works.find((w) => w.id === id);

  if (!work) {
    return (
      <div className="text-center py-12">
        <p className="text-surface-400 mb-4">作品が見つかりません</p>
        <Link to="/works" className="text-primary-600 hover:underline">作品一覧に戻る</Link>
      </div>
    );
  }

  const complianceKeys = Object.keys(COMPLIANCE_LABELS) as (keyof ComplianceChecklist)[];
  const checkedCount = complianceKeys.filter((k) => work.compliance[k]).length;
  const isReady = checkedCount === complianceKeys.length;

  function handleDelete() {
    if (confirm(`「${work!.title}」を削除しますか？`)) {
      deleteWork(work!.id);
      navigate('/works');
    }
  }

  return (
    <div className="max-w-3xl space-y-5">
      <div className="flex items-center gap-2">
        <Link to="/works" className="text-surface-400 hover:text-surface-600 p-1">
          <ChevronLeft size={20} />
        </Link>
        <div className="flex-1 min-w-0">
          <h1 className="text-xl font-bold text-surface-900 truncate">{work.title}</h1>
        </div>
        <div className="flex items-center gap-2">
          <Button size="sm" variant="secondary" onClick={() => navigate(`/works/${work.id}/edit`)}>
            <Edit2 size={14} /> 編集
          </Button>
          <Button size="sm" variant="danger" onClick={handleDelete}>
            <Trash2 size={14} /> 削除
          </Button>
        </div>
      </div>

      {/* Status Banner */}
      <div className={`rounded-xl px-5 py-3 flex items-center gap-3 ${isReady ? 'bg-green-50 border border-green-200' : 'bg-amber-50 border border-amber-200'}`}>
        <ShieldCheck size={18} className={isReady ? 'text-green-600' : 'text-amber-600'} />
        <div className="flex-1">
          <p className={`text-sm font-semibold ${isReady ? 'text-green-700' : 'text-amber-700'}`}>
            {isReady ? '公開準備完了' : `公開準備未完了（${complianceKeys.length - checkedCount}項目 未確認）`}
          </p>
        </div>
        <Badge variant={getStatusVariant(work.status)}>{WORK_STATUS_LABELS[work.status]}</Badge>
      </div>

      <div className="grid grid-cols-1 sm:grid-cols-2 gap-5">
        <Card>
          <CardHeader title="基本情報" />
          <dl className="space-y-2 text-sm">
            {work.seriesName && (
              <div className="flex gap-2"><dt className="text-surface-500 w-24 flex-shrink-0">シリーズ</dt><dd className="text-surface-800">{work.seriesName}</dd></div>
            )}
            <div className="flex gap-2"><dt className="text-surface-500 w-24 flex-shrink-0">タイプ</dt><dd className="text-surface-800">{WORK_TYPE_LABELS[work.type]}</dd></div>
            <div className="flex gap-2"><dt className="text-surface-500 w-24 flex-shrink-0">テーマ</dt><dd className="text-surface-800">{work.theme}</dd></div>
            <div className="flex gap-2"><dt className="text-surface-500 w-24 flex-shrink-0">枚数</dt><dd className="text-surface-800">{work.imageCount}枚</dd></div>
            {work.publishDate && (
              <div className="flex gap-2"><dt className="text-surface-500 w-24 flex-shrink-0">公開日</dt><dd className="text-surface-800">{work.publishDate}</dd></div>
            )}
          </dl>
        </Card>

        <Card>
          <CardHeader title="キャラクター・販売情報" />
          <dl className="space-y-2 text-sm">
            <div className="flex gap-2"><dt className="text-surface-500 w-24 flex-shrink-0">キャラ名</dt><dd className="text-surface-800">{work.characterName}</dd></div>
            <div className="flex gap-2">
              <dt className="text-surface-500 w-24 flex-shrink-0">年齢設定</dt>
              <dd className={`font-semibold ${work.characterAge >= 18 ? 'text-green-700' : 'text-red-600'}`}>
                {work.characterAge}歳（{work.characterAge >= 18 ? '✓ 成人' : '✗ 未成年！'}）
              </dd>
            </div>
            <div className="flex gap-2"><dt className="text-surface-500 w-24 flex-shrink-0">価格</dt><dd className="text-surface-800">¥{work.plannedPrice.toLocaleString()}</dd></div>
            <div className="flex gap-2">
              <dt className="text-surface-500 w-24 flex-shrink-0">販売先</dt>
              <dd className="flex flex-wrap gap-1">
                {work.platforms.map((p) => <Badge key={p} variant="info">{PLATFORM_LABELS[p]}</Badge>)}
              </dd>
            </div>
          </dl>
        </Card>
      </div>

      {work.description && (
        <Card>
          <CardHeader title="商品説明文" />
          <p className="text-sm text-surface-700 whitespace-pre-wrap">{work.description}</p>
        </Card>
      )}

      {(work.warnings || work.notes || work.salesMemo) && (
        <Card>
          <CardHeader title="メモ・注意書き" />
          <div className="space-y-4">
            {work.warnings && (
              <div>
                <p className="text-xs font-semibold text-surface-500 mb-1">注意書き</p>
                <p className="text-sm text-surface-700 whitespace-pre-wrap">{work.warnings}</p>
              </div>
            )}
            {work.notes && (
              <div>
                <p className="text-xs font-semibold text-surface-500 mb-1">制作メモ</p>
                <p className="text-sm text-surface-700 whitespace-pre-wrap">{work.notes}</p>
              </div>
            )}
            {work.salesMemo && (
              <div>
                <p className="text-xs font-semibold text-surface-500 mb-1">売上メモ</p>
                <p className="text-sm text-surface-700 whitespace-pre-wrap">{work.salesMemo}</p>
              </div>
            )}
          </div>
        </Card>
      )}

      <Card>
        <CardHeader title="規約チェックリスト" subtitle={`${checkedCount}/${complianceKeys.length} 確認済み`} />
        <div className="space-y-2">
          {complianceKeys.map((key) => (
            <div key={key} className="flex items-center gap-2.5 text-sm">
              <div className={`w-4 h-4 rounded flex-shrink-0 flex items-center justify-center text-xs
                ${work.compliance[key] ? 'bg-green-500 text-white' : 'bg-surface-100 border border-surface-300'}`}>
                {work.compliance[key] && '✓'}
              </div>
              <span className={work.compliance[key] ? 'text-surface-500' : 'text-surface-800'}>
                {COMPLIANCE_LABELS[key]}
              </span>
            </div>
          ))}
        </div>
        {!isReady && (
          <div className="mt-4">
            <Link to={`/works/${work.id}/compliance`}>
              <Button variant="primary" size="sm">
                <ShieldCheck size={14} /> チェックリストを確認する
              </Button>
            </Link>
          </div>
        )}
      </Card>

      <div className="flex gap-3">
        <Link to={`/templates?workId=${work.id}`}>
          <Button variant="secondary">
            <FileText size={15} /> 説明文テンプレを生成
          </Button>
        </Link>
      </div>
    </div>
  );
}
