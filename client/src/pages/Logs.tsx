import { useLogger } from "@/lib/logger";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Trash2 } from "lucide-react";

export default function LogsPage() {
  const { logs, clearLogs } = useLogger();

  return (
    <div className="space-y-6">
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-3xl font-bold tracking-tight">System Logs</h1>
          <p className="text-muted-foreground">Client-side activity and API responses.</p>
        </div>
        <Button variant="outline" size="sm" onClick={clearLogs} disabled={logs.length === 0}>
          <Trash2 className="w-4 h-4 mr-2" />
          Clear Logs
        </Button>
      </div>

      <div className="space-y-4">
        {logs.length === 0 ? (
           <div className="text-center py-12 text-muted-foreground bg-muted/20 rounded-lg border border-dashed">
             No logs available yet. Perform some actions to see logs here.
           </div>
        ) : (
          logs.map((log) => (
            <Card key={log.id} className="overflow-hidden">
              <div className={`h-1 w-full ${log.type === 'success' ? 'bg-green-500' : log.type === 'error' ? 'bg-red-500' : 'bg-blue-500'}`} />
              <CardHeader className="py-3 flex flex-row items-center justify-between">
                <div className="flex items-center gap-3">
                   <Badge variant="outline" className={`${
                     log.type === 'success' ? 'text-green-600 border-green-200 bg-green-50' :
                     log.type === 'error' ? 'text-red-600 border-red-200 bg-red-50' :
                     'text-blue-600 border-blue-200 bg-blue-50'
                   }`}>
                     {log.type.toUpperCase()}
                   </Badge>
                   <span className="font-medium text-sm">{log.platform}</span>
                   <span className="text-xs text-muted-foreground">{new Date(log.timestamp).toLocaleString()}</span>
                </div>
              </CardHeader>
              <CardContent className="py-3">
                <p className="text-sm font-medium mb-2">{log.message}</p>
                {log.details && (
                  <pre className="text-xs bg-muted p-3 rounded overflow-x-auto font-mono">
                    {typeof log.details === 'object' ? JSON.stringify(log.details, null, 2) : log.details}
                  </pre>
                )}
              </CardContent>
            </Card>
          ))
        )}
      </div>
    </div>
  );
}
