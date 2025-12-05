import { Card, CardContent, CardHeader, CardTitle, CardDescription } from "@/components/ui/card";
import { Instagram, Facebook, Linkedin, ArrowRight, Activity } from "lucide-react";
import { Link } from "wouter";
import { useLogger } from "@/lib/logger";

export default function Dashboard() {
  const logs = useLogger((state) => state.logs);
  const recentLogs = logs.slice(0, 3);

  const stats = [
    { label: "Instagram Posts", value: logs.filter(l => l.platform === 'Instagram' && l.type === 'success').length, icon: Instagram, color: "text-instagram" },
    { label: "Facebook Posts", value: logs.filter(l => l.platform === 'Facebook' && l.type === 'success').length, icon: Facebook, color: "text-facebook" },
    { label: "LinkedIn Posts", value: logs.filter(l => l.platform === 'LinkedIn' && l.type === 'success').length, icon: Linkedin, color: "text-linkedin" },
  ];

  return (
    <div className="space-y-8">
      <div>
        <h1 className="text-3xl font-bold tracking-tight text-foreground">Dashboard</h1>
        <p className="text-muted-foreground mt-1">Overview of your social media automation.</p>
      </div>

      <div className="grid gap-4 md:grid-cols-3">
        {stats.map((stat) => (
          <Card key={stat.label} className="hover-elevate transition-all">
            <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
              <CardTitle className="text-sm font-medium">
                {stat.label}
              </CardTitle>
              <stat.icon className={`h-4 w-4 ${stat.color}`} />
            </CardHeader>
            <CardContent>
              <div className="text-2xl font-bold">{stat.value}</div>
              <p className="text-xs text-muted-foreground">
                Successful operations
              </p>
            </CardContent>
          </Card>
        ))}
      </div>

      <div className="grid gap-4 md:grid-cols-2 lg:grid-cols-7">
        <Card className="col-span-4">
          <CardHeader>
            <CardTitle>Recent Activity</CardTitle>
            <CardDescription>
              Your latest automation logs.
            </CardDescription>
          </CardHeader>
          <CardContent>
            {recentLogs.length > 0 ? (
              <div className="space-y-4">
                {recentLogs.map((log) => (
                  <div key={log.id} className="flex items-center justify-between border-b pb-2 last:border-0 last:pb-0">
                    <div className="flex items-center gap-4">
                      <div className={`w-2 h-2 rounded-full ${log.type === 'success' ? 'bg-green-500' : log.type === 'error' ? 'bg-red-500' : 'bg-blue-500'}`} />
                      <div className="space-y-1">
                        <p className="text-sm font-medium leading-none">{log.message}</p>
                        <p className="text-xs text-muted-foreground">{log.platform} • {new Date(log.timestamp).toLocaleTimeString()}</p>
                      </div>
                    </div>
                  </div>
                ))}
              </div>
            ) : (
              <div className="flex flex-col items-center justify-center h-[200px] text-muted-foreground">
                <Activity className="w-8 h-8 mb-2 opacity-20" />
                <p>No recent activity</p>
              </div>
            )}
            <div className="mt-4">
               <Link href="/logs">
                <a className="text-sm text-primary hover:underline flex items-center gap-1">
                  View all logs <ArrowRight className="w-3 h-3" />
                </a>
               </Link>
            </div>
          </CardContent>
        </Card>

        <Card className="col-span-3">
          <CardHeader>
            <CardTitle>Quick Actions</CardTitle>
            <CardDescription>
              Start a new post immediately.
            </CardDescription>
          </CardHeader>
          <CardContent className="space-y-2">
            <Link href="/instagram">
              <a className="flex items-center justify-between p-3 rounded-lg border hover:bg-muted/50 transition-colors group">
                <div className="flex items-center gap-3">
                  <div className="p-2 rounded-full bg-pink-500/10 text-pink-500">
                    <Instagram className="w-4 h-4" />
                  </div>
                  <span className="font-medium">New Instagram Post</span>
                </div>
                <ArrowRight className="w-4 h-4 text-muted-foreground group-hover:text-foreground transition-colors" />
              </a>
            </Link>
            <Link href="/facebook">
              <a className="flex items-center justify-between p-3 rounded-lg border hover:bg-muted/50 transition-colors group">
                <div className="flex items-center gap-3">
                  <div className="p-2 rounded-full bg-blue-600/10 text-blue-600">
                    <Facebook className="w-4 h-4" />
                  </div>
                  <span className="font-medium">New Facebook Post</span>
                </div>
                <ArrowRight className="w-4 h-4 text-muted-foreground group-hover:text-foreground transition-colors" />
              </a>
            </Link>
            <Link href="/linkedin">
              <a className="flex items-center justify-between p-3 rounded-lg border hover:bg-muted/50 transition-colors group">
                <div className="flex items-center gap-3">
                  <div className="p-2 rounded-full bg-blue-700/10 text-blue-700">
                    <Linkedin className="w-4 h-4" />
                  </div>
                  <span className="font-medium">New LinkedIn Post</span>
                </div>
                <ArrowRight className="w-4 h-4 text-muted-foreground group-hover:text-foreground transition-colors" />
              </a>
            </Link>
          </CardContent>
        </Card>
      </div>
    </div>
  );
}
