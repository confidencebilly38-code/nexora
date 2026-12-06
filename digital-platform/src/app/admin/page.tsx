'use client';

import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { StatCard } from '@/components/data-display/stat-card';
import { 
  Users, Film, Smartphone, Monitor, Wrench, Brain, Github, Gamepad2, Globe,
  TrendingUp, Activity, Database, AlertTriangle, Clock
} from 'lucide-react';

const stats = [
  { label: 'Total Users', value: '12,345', change: { value: 12.5, positive: true }, icon: Users },
  { label: 'AI Dramas', value: '1,234', change: { value: 8.2, positive: true }, icon: Film },
  { label: 'Android Apps', value: '5,678', change: { value: 15.3, positive: true }, icon: Smartphone },
  { label: 'PC Software', value: '2,345', change: { value: 5.1, positive: true }, icon: Monitor },
  { label: 'Online Tools', value: '890', change: { value: 22.7, positive: true }, icon: Wrench },
  { label: 'AI Services', value: '456', change: { value: 30.1, positive: true }, icon: Brain },
  { label: 'GitHub Repos', value: '3,421', change: { value: 18.9, positive: true }, icon: Github },
  { label: 'Games', value: '678', change: { value: 11.4, positive: true }, icon: Gamepad2 },
];

const systemHealth = [
  { label: 'Database', status: 'healthy', details: 'PostgreSQL 16.2 - 99.9% uptime' },
  { label: 'Object Storage', status: 'healthy', details: 'Cloudflare R2 - 2.3 TB used' },
  { label: 'Video Processing', status: 'healthy', details: 'Queue: 3 jobs - 2 workers active' },
  { label: 'CDN', status: 'healthy', details: 'Cloudflare - 99.99% cache hit rate' },
  { label: 'Background Jobs', status: 'warning', details: 'Queue depth: 1,247 - 2 jobs delayed' },
  { label: 'API Integrations', status: 'healthy', details: 'GitHub, TMDB, AI providers - All OK' },
];

const recentActivity = [
  { action: 'New drama added', module: 'Drama', details: '"The Last Horizon" (Season 2)', time: '2 min ago', user: 'admin' },
  { action: 'App version updated', module: 'Apps', details: 'Telegram v10.1.3 published', time: '15 min ago', user: 'editor' },
  { action: 'Tool API configured', module: 'Tools', details: 'Image compressor - new provider', time: '1 hour ago', user: 'admin' },
  { action: 'GitHub repo synced', module: 'GitHub', details: 'awesome-selfhosted updated', time: '3 hours ago', user: 'system' },
  { action: 'User reported content', module: 'Community', details: 'Inappropriate comment on Ep 5', time: '4 hours ago', user: 'moderator' },
];

const alerts = [
  { type: 'warning', message: 'Video processing queue has 2 delayed jobs', action: 'View Queue' },
  { type: 'info', message: 'New GitHub API rate limit warning - 85% used', action: 'Check Integrations' },
  { type: 'success', message: 'Database backup completed successfully at 02:00 UTC', action: 'View Backups' },
];

export default function AdminDashboard() {
  return (
    <div className="space-y-6">
      {/* Page Header */}
      <div className="flex items-center justify-between">
        <div>
          <h1 className="font-display text-3xl font-bold">Dashboard</h1>
          <p className="text-muted-foreground mt-1">Overview of platform statistics and system health</p>
        </div>
        <div className="flex items-center gap-2">
          <span className="text-sm text-muted-foreground">Last updated: Just now</span>
          <span className="w-2 h-2 rounded-full bg-green-500 animate-pulse" />
        </div>
      </div>

      {/* Stats Grid */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-6">
        {stats.map((stat, index) => (
          <StatCard
            key={stat.label}
            title={stat.label}
            value={stat.value}
            change={stat.change}
            icon={<stat.icon className="h-8 w-8" />}
            trend="up"
          />
        ))}
      </div>

      {/* Main Content Grid */}
      <div className="grid lg:grid-cols-3 gap-6">
        {/* System Health */}
        <Card className="lg:col-span-2">
          <CardHeader>
            <CardTitle className="flex items-center gap-2">
              <Activity className="h-5 w-5" />
              System Health
            </CardTitle>
          </CardHeader>
          <CardContent>
            <div className="space-y-4">
              {systemHealth.map((item) => (
                <div key={item.label} className="flex items-center justify-between p-4 rounded-lg bg-muted/50">
                  <div className="flex items-center gap-4">
                    <span className={cn(
                      'w-3 h-3 rounded-full',
                      item.status === 'healthy' && 'bg-green-500',
                      item.status === 'warning' && 'bg-yellow-500',
                      item.status === 'error' && 'bg-red-500'
                    )} />
                    <div>
                      <p className="font-medium">{item.label}</p>
                      <p className="text-sm text-muted-foreground">{item.details}</p>
                    </div>
                  </div>
                  <span className={cn(
                    'text-xs font-medium px-2 py-1 rounded-full',
                    item.status === 'healthy' && 'bg-green-500/20 text-green-500',
                    item.status === 'warning' && 'bg-yellow-500/20 text-yellow-500',
                    item.status === 'error' && 'bg-red-500/20 text-red-500'
                  )}>
                    {item.status}
                  </span>
                </div>
              ))}
            </div>
          </CardContent>
        </Card>

        {/* Alerts */}
        <Card>
          <CardHeader>
            <CardTitle className="flex items-center gap-2">
              <AlertTriangle className="h-5 w-5" />
              Alerts
            </CardTitle>
          </CardHeader>
          <CardContent>
            <div className="space-y-3">
              {alerts.map((alert, index) => (
                <div key={index} className="flex items-start gap-3 p-3 rounded-lg bg-muted/50">
                  <span className={cn(
                    'w-2 h-2 rounded-full mt-1.5 flex-shrink-0',
                    alert.type === 'warning' && 'bg-yellow-500',
                    alert.type === 'info' && 'bg-blue-500',
                    alert.type === 'success' && 'bg-green-500',
                    alert.type === 'error' && 'bg-red-500'
                  )} />
                  <div className="flex-1 min-w-0">
                    <p className="text-sm">{alert.message}</p>
                    <button className="text-xs text-primary hover:underline mt-1 inline-block">
                      {alert.action}
                    </button>
                  </div>
                </div>
              ))}
            </div>
          </CardContent>
        </Card>
      </div>

      {/* Recent Activity & Quick Actions */}
      <div className="grid lg:grid-cols-2 gap-6">
        {/* Recent Activity */}
        <Card>
          <CardHeader>
            <CardTitle className="flex items-center gap-2">
              <Clock className="h-5 w-5" />
              Recent Activity
            </CardTitle>
          </CardHeader>
          <CardContent>
            <div className="space-y-4">
              {recentActivity.map((activity, index) => (
                <div key={index} className="flex items-start gap-3 p-3 rounded-lg bg-muted/50">
                  <div className="w-10 h-10 rounded-lg bg-primary/20 flex items-center justify-center flex-shrink-0">
                    <Activity className="h-5 w-5 text-primary" />
                  </div>
                  <div className="flex-1 min-w-0">
                    <p className="font-medium text-sm">{activity.action}</p>
                    <p className="text-xs text-muted-foreground">{activity.details}</p>
                    <div className="flex items-center gap-2 mt-1 text-xs text-muted-foreground">
                      <span>{activity.module}</span>
                      <span>•</span>
                      <span>{activity.time}</span>
                      <span>•</span>
                      <span>by {activity.user}</span>
                    </div>
                  </div>
                </div>
              ))}
            </div>
          </CardContent>
        </Card>

        {/* Quick Actions */}
        <Card>
          <CardHeader>
            <CardTitle className="flex items-center gap-2">
              <TrendingUp className="h-5 w-5" />
              Quick Actions
            </CardTitle>
          </CardHeader>
          <CardContent>
            <div className="grid grid-cols-2 gap-3">
              <a href="/admin/drama/dramas/new" className="p-4 rounded-lg bg-muted/50 hover:bg-primary/10 border border-border transition-colors group">
                <Film className="h-6 w-6 text-primary group-hover:scale-110 transition-transform" />
                <p className="mt-2 font-medium text-sm">Add Drama</p>
              </a>
              <a href="/admin/apps" className="p-4 rounded-lg bg-muted/50 hover:bg-primary/10 border border-border transition-colors group">
                <Smartphone className="h-6 w-6 text-primary group-hover:scale-110 transition-transform" />
                <p className="mt-2 font-medium text-sm">Manage Apps</p>
              </a>
              <a href="/admin/tools" className="p-4 rounded-lg bg-muted/50 hover:bg-primary/10 border border-border transition-colors group">
                <Wrench className="h-6 w-6 text-primary group-hover:scale-110 transition-transform" />
                <p className="mt-2 font-medium text-sm">Configure Tools</p>
              </a>
              <a href="/admin/ai" className="p-4 rounded-lg bg-muted/50 hover:bg-primary/10 border border-border transition-colors group">
                <Brain className="h-6 w-6 text-primary group-hover:scale-110 transition-transform" />
                <p className="mt-2 font-medium text-sm">AI Directory</p>
              </a>
              <a href="/admin/users" className="p-4 rounded-lg bg-muted/50 hover:bg-primary/10 border border-border transition-colors group">
                <Users className="h-6 w-6 text-primary group-hover:scale-110 transition-transform" />
                <p className="mt-2 font-medium text-sm">Manage Users</p>
              </a>
              <a href="/admin/settings" className="p-4 rounded-lg bg-muted/50 hover:bg-primary/10 border border-border transition-colors group">
                <Database className="h-6 w-6 text-primary group-hover:scale-110 transition-transform" />
                <p className="mt-2 font-medium text-sm">Settings</p>
              </a>
            </div>
          </CardContent>
        </Card>
      </div>
    </div>
  );
}

function cn(...classes: (string | boolean | undefined)[]) {
  return classes.filter(Boolean).join(' ');
}