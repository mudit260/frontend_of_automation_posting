import { useApiConfig } from "@/lib/api-config";
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { Button } from "@/components/ui/button";
import { Label } from "@/components/ui/label";
import { useState } from "react";
import { useToast } from "@/hooks/use-toast";

export default function SettingsPage() {
  const { baseUrl, setBaseUrl } = useApiConfig();
  const [localUrl, setLocalUrl] = useState(baseUrl);
  const { toast } = useToast();

  const handleSave = () => {
    setBaseUrl(localUrl);
    toast({
      title: "Settings Saved",
      description: "API Base URL has been updated.",
    });
  };

  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-3xl font-bold tracking-tight">Settings</h1>
        <p className="text-muted-foreground">Manage your dashboard configuration.</p>
      </div>

      <Card>
        <CardHeader>
          <CardTitle>API Configuration</CardTitle>
          <CardDescription>
            Set the base URL for the backend API.
          </CardDescription>
        </CardHeader>
        <CardContent className="space-y-4">
          <div className="space-y-2">
            <Label htmlFor="baseUrl">API Base URL</Label>
            <Input 
              id="baseUrl" 
              value={localUrl} 
              onChange={(e) => setLocalUrl(e.target.value)}
              placeholder="http://localhost:8000" 
            />
             <p className="text-xs text-muted-foreground">Default: http://localhost:8000</p>
          </div>
          <Button onClick={handleSave}>Save Changes</Button>
        </CardContent>
      </Card>
    </div>
  );
}
