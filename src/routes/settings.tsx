import { createFileRoute } from "@tanstack/react-router";
import {
  CheckCircle2,
  Loader2,
  Radio,
  Save,
  Server,
  Settings as SettingsIcon,
  Zap,
} from "lucide-react";
import { useEffect, useState } from "react";
import { toast } from "sonner";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { RadioGroup, RadioGroupItem } from "@/components/ui/radio-group";
import { Switch } from "@/components/ui/switch";
import { StatusBadge } from "@/components/shared/StatusBadge";
import { useAppSettings } from "@/hooks/use-app-settings";
import { useHealth } from "@/hooks/use-api-queries";
import { APP_VERSION } from "@/services/api/config";
import { formatRelative } from "@/utils/format";

export const Route = createFileRoute("/settings")({
  component: SettingsPage,
  head: () => ({ meta: [{ title: "Settings — Daily Brew AI" }] }),
});

function SettingsPage() {
  const { settings, updateSettings, resetSettings, isDemo } = useAppSettings();
  const { data: health, refetch: testConnection, isRefetching } = useHealth();

  const [localSettings, setLocalSettings] = useState(settings);
  const [urlError, setUrlError] = useState("");

  useEffect(() => {
    setLocalSettings(settings);
  }, [settings]);

  const validateUrl = (url: string): boolean => {
    if (!url.trim()) {
      setUrlError("URL is required");
      return false;
    }
    try {
      new URL(url);
      setUrlError("");
      return true;
    } catch {
      setUrlError("Invalid URL format");
      return false;
    }
  };

  const handleSave = () => {
    if (localSettings.dataSource === "live" && !validateUrl(localSettings.apiBaseUrl)) {
      return;
    }
    updateSettings(localSettings);
    toast.success("Settings saved successfully");
  };

  const handleReset = () => {
    if (confirm("Reset all settings to defaults?")) {
      resetSettings();
      toast.success("Settings reset to defaults");
    }
  };

  const hasChanges =
    localSettings.dataSource !== settings.dataSource ||
    localSettings.apiBaseUrl !== settings.apiBaseUrl ||
    localSettings.expandExecutionDetails !== settings.expandExecutionDetails;

  return (
    <div className="mx-auto max-w-4xl space-y-6">
      <div>
        <h1 className="text-2xl font-bold text-gray-900">Settings</h1>
        <p className="mt-0.5 text-sm text-gray-500">Configure your Daily Brew AI platform</p>
      </div>

      {/* Data Source */}
      <Card className="border border-gray-200 bg-white shadow-sm">
        <CardHeader>
          <CardTitle className="flex items-center gap-2 text-base font-semibold text-gray-700">
            <Radio className="h-4 w-4 text-[#b8956a]" />
            Data Source
          </CardTitle>
        </CardHeader>
        <CardContent className="space-y-4">
          <RadioGroup
            value={localSettings.dataSource}
            onValueChange={(value: "mock" | "live") =>
              setLocalSettings({ ...localSettings, dataSource: value })
            }
          >
            <div className="flex items-start space-x-3 rounded-lg border border-gray-200 p-4 transition-colors hover:border-[#b8956a]/50">
              <RadioGroupItem value="mock" id="mock" className="mt-1" />
              <div className="flex-1">
                <Label htmlFor="mock" className="cursor-pointer font-medium text-gray-800">
                  Mock Data (Demo Mode)
                </Label>
                <p className="mt-0.5 text-xs text-gray-500">
                  Uses pre-populated demo data for testing and development. No backend connection
                  required.
                </p>
              </div>
              {localSettings.dataSource === "mock" && (
                <span className="rounded-full bg-blue-100 px-2 py-0.5 text-xs font-medium text-blue-700">
                  Active
                </span>
              )}
            </div>

            <div className="flex items-start space-x-3 rounded-lg border border-gray-200 p-4 transition-colors hover:border-[#b8956a]/50">
              <RadioGroupItem value="live" id="live" className="mt-1" />
              <div className="flex-1">
                <Label htmlFor="live" className="cursor-pointer font-medium text-gray-800">
                  Live Backend
                </Label>
                <p className="mt-0.5 text-xs text-gray-500">
                  Connects to FastAPI backend at the configured URL. All data comes from the real
                  API.
                </p>
              </div>
              {localSettings.dataSource === "live" && (
                <span className="rounded-full bg-green-100 px-2 py-0.5 text-xs font-medium text-green-700">
                  Active
                </span>
              )}
            </div>
          </RadioGroup>
        </CardContent>
      </Card>

      {/* API Configuration */}
      <Card className="border border-gray-200 bg-white shadow-sm">
        <CardHeader>
          <CardTitle className="flex items-center gap-2 text-base font-semibold text-gray-700">
            <Server className="h-4 w-4 text-[#b8956a]" />
            API Configuration
          </CardTitle>
        </CardHeader>
        <CardContent className="space-y-4">
          <div>
            <Label htmlFor="apiUrl" className="text-sm font-medium text-gray-700">
              API Base URL
            </Label>
            <Input
              id="apiUrl"
              className="mt-1.5"
              placeholder="http://localhost:8000"
              value={localSettings.apiBaseUrl}
              onChange={(e) => {
                setLocalSettings({ ...localSettings, apiBaseUrl: e.target.value });
                setUrlError("");
              }}
              onBlur={(e) => {
                if (localSettings.dataSource === "live") validateUrl(e.target.value);
              }}
              disabled={localSettings.dataSource === "mock"}
            />
            {urlError && <p className="mt-1 text-xs text-red-600">{urlError}</p>}
            <p className="mt-1 text-xs text-gray-500">
              {localSettings.dataSource === "mock"
                ? "API URL is not used in demo mode"
                : "The base URL of your FastAPI backend"}
            </p>
          </div>

          <div className="flex items-center justify-between rounded-lg border border-gray-200 bg-gray-50 p-3">
            <div className="flex-1">
              <p className="text-sm font-medium text-gray-700">Test Connection</p>
              <p className="text-xs text-gray-500">Verify backend is reachable</p>
            </div>
            <Button
              size="sm"
              variant="outline"
              onClick={() => testConnection()}
              disabled={isRefetching}
            >
              {isRefetching ? (
                <Loader2 className="h-4 w-4 animate-spin" />
              ) : (
                <>
                  <Zap className="mr-1.5 h-3.5 w-3.5" />
                  Test
                </>
              )}
            </Button>
          </div>

          {health && (
            <div className="rounded-lg border border-green-200 bg-green-50 p-3">
              <div className="flex items-center gap-2">
                <CheckCircle2 className="h-4 w-4 text-green-600" />
                <span className="text-sm font-medium text-green-800">Connection successful</span>
              </div>
              <div className="mt-2 space-y-1 text-xs text-green-700">
                <p>Status: {health.status}</p>
                {health.version && <p>Version: {health.version}</p>}
                {health.services.backend.latency_ms && (
                  <p>Latency: {health.services.backend.latency_ms}ms</p>
                )}
              </div>
            </div>
          )}
        </CardContent>
      </Card>

      {/* UI Preferences */}
      <Card className="border border-gray-200 bg-white shadow-sm">
        <CardHeader>
          <CardTitle className="flex items-center gap-2 text-base font-semibold text-gray-700">
            <SettingsIcon className="h-4 w-4 text-[#b8956a]" />
            UI Preferences
          </CardTitle>
        </CardHeader>
        <CardContent>
          <div className="flex items-center justify-between rounded-lg border border-gray-200 p-4">
            <div className="flex-1">
              <Label
                htmlFor="expandDetails"
                className="cursor-pointer text-sm font-medium text-gray-700"
              >
                Auto-expand AI execution details
              </Label>
              <p className="mt-0.5 text-xs text-gray-500">
                Show AI execution metrics (tokens, latency, cost) by default in chat responses
              </p>
            </div>
            <Switch
              id="expandDetails"
              checked={localSettings.expandExecutionDetails}
              onCheckedChange={(checked) =>
                setLocalSettings({ ...localSettings, expandExecutionDetails: checked })
              }
            />
          </div>
        </CardContent>
      </Card>

      {/* System Information */}
      <Card className="border border-gray-200 bg-white shadow-sm">
        <CardHeader>
          <CardTitle className="flex items-center gap-2 text-base font-semibold text-gray-700">
            <Server className="h-4 w-4 text-[#b8956a]" />
            System Information
          </CardTitle>
        </CardHeader>
        <CardContent>
          <div className="space-y-3">
            <div className="flex items-center justify-between text-sm">
              <span className="text-gray-500">Application Version</span>
              <span className="font-medium text-gray-800">{APP_VERSION}</span>
            </div>
            <div className="flex items-center justify-between text-sm">
              <span className="text-gray-500">Environment</span>
              <span className="font-medium text-gray-800">
                {import.meta.env.DEV ? "Development" : "Production"}
              </span>
            </div>
            <div className="flex items-center justify-between text-sm">
              <span className="text-gray-500">Current API URL</span>
              <span className="truncate font-mono text-xs text-gray-600 max-w-[300px]">
                {settings.apiBaseUrl}
              </span>
            </div>
            <div className="flex items-center justify-between text-sm">
              <span className="text-gray-500">Connection Mode</span>
              <StatusBadge status={isDemo ? "unknown" : "operational"} />
            </div>
            {health?.checked_at && (
              <div className="flex items-center justify-between text-sm">
                <span className="text-gray-500">Last Health Check</span>
                <span className="text-xs text-gray-600">{formatRelative(health.checked_at)}</span>
              </div>
            )}
          </div>
        </CardContent>
      </Card>

      {/* Actions */}
      <div className="flex items-center justify-between rounded-xl border border-gray-200 bg-white p-4">
        <div>
          <p className="text-sm font-medium text-gray-700">Save your changes</p>
          <p className="text-xs text-gray-500">
            Settings are saved to your browser's local storage
          </p>
        </div>
        <div className="flex gap-2">
          <Button variant="outline" onClick={handleReset}>
            Reset to Defaults
          </Button>
          <Button
            className="bg-[#3d2817] hover:bg-[#5a3a24]"
            onClick={handleSave}
            disabled={!hasChanges}
          >
            <Save className="mr-1.5 h-4 w-4" />
            Save Settings
          </Button>
        </div>
      </div>
    </div>
  );
}
