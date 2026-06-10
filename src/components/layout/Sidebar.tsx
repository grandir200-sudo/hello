import React from 'react';
import { NavLink } from 'react-router-dom';
import {
  LayoutDashboard,
  BookOpen,
  CheckSquare,
  Map,
  ShieldCheck,
  Search,
  BarChart2,
  FileText,
  ChevronRight,
} from 'lucide-react';

const navItems = [
  { to: '/', icon: LayoutDashboard, label: 'ダッシュボード' },
  { to: '/works', icon: BookOpen, label: '作品管理' },
  { to: '/daily', icon: CheckSquare, label: '今日の作業' },
  { to: '/roadmap', icon: Map, label: '90日ロードマップ' },
  { to: '/compliance', icon: ShieldCheck, label: '規約チェック' },
  { to: '/competitor', icon: Search, label: '競合調査' },
  { to: '/sales', icon: BarChart2, label: '売上・改善ログ' },
  { to: '/templates', icon: FileText, label: '説明文テンプレ' },
];

interface SidebarProps {
  onClose?: () => void;
}

export function Sidebar({ onClose }: SidebarProps) {
  return (
    <div className="flex flex-col h-full">
      <div className="px-5 py-5 border-b border-surface-200">
        <div className="flex items-center gap-2.5">
          <div className="w-8 h-8 bg-primary-600 rounded-lg flex items-center justify-center flex-shrink-0">
            <span className="text-white text-sm font-bold">AI</span>
          </div>
          <div>
            <p className="text-sm font-bold text-surface-900 leading-tight">クリエイター管理</p>
            <p className="text-xs text-surface-500">AI同人制作ツール</p>
          </div>
        </div>
      </div>

      <nav className="flex-1 px-3 py-4 space-y-0.5 overflow-y-auto">
        {navItems.map(({ to, icon: Icon, label }) => (
          <NavLink
            key={to}
            to={to}
            end={to === '/'}
            onClick={onClose}
            className={({ isActive }) =>
              `flex items-center gap-3 px-3 py-2.5 rounded-lg text-sm font-medium transition-colors group
              ${isActive
                ? 'bg-primary-50 text-primary-700'
                : 'text-surface-600 hover:bg-surface-100 hover:text-surface-900'
              }`
            }
          >
            {({ isActive }) => (
              <>
                <Icon size={17} className={isActive ? 'text-primary-600' : 'text-surface-400 group-hover:text-surface-600'} />
                <span className="flex-1">{label}</span>
                {isActive && <ChevronRight size={14} className="text-primary-400" />}
              </>
            )}
          </NavLink>
        ))}
      </nav>

      <div className="px-4 py-4 border-t border-surface-200">
        <div className="bg-amber-50 border border-amber-200 rounded-lg p-3">
          <p className="text-xs text-amber-700 leading-relaxed">
            ⚠️ 各販売先の最新規約を必ず確認してください。本アプリは参考ツールです。
          </p>
        </div>
      </div>
    </div>
  );
}
