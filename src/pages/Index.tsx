import { useState, useEffect } from "react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from "@/components/ui/table";
import { Progress } from "@/components/ui/progress";
import { Download, Search, Globe, Shield, Activity, Database, CheckCircle2, XCircle, AlertTriangle, Loader2, Sun, Moon } from "lucide-react";
import { useToast } from "@/hooks/use-toast";

const Index = () => {
  const [ipAddress, setIpAddress] = useState("");
  const [threatScore, setThreatScore] = useState(0);
  const [isAnalyzing, setIsAnalyzing] = useState(false);
  const [hasAnalyzed, setHasAnalyzed] = useState(false);
  const { toast } = useToast();
  const [theme, setTheme] = useState<"light" | "dark">(() => {
    try {
      const saved = localStorage.getItem("theme");
      return (saved === "dark" ? "dark" : "light");
    } catch (e) {
      return "light";
    }
  });

  useEffect(() => {
    try {
      if (theme === "dark") {
        document.documentElement.classList.add("dark");
      } else {
        document.documentElement.classList.remove("dark");
      }
      localStorage.setItem("theme", theme);
    } catch (e) {
      // ignore (e.g., SSR)
    }
  }, [theme]);
  
  const [apiSources, setApiSources] = useState([
    { name: "AbuseIPDB", status: "active" },
    { name: "VirusTotal", status: "active" },
    { name: "Shodan", status: "active" },
    { name: "AlienVault OTX", status: "active" },
    { name: "IPQualityScore", status: "active" },
  ]);

  const [threatCategories, setThreatCategories] = useState([
    { name: "Botnet", active: false },
    { name: "C2 Server", active: false },
    { name: "Phishing", active: false },
    { name: "Spam", active: false },
    { name: "Proxy", active: false },
  ]);

  // flexible intelligence data shape so backend can provide additional/different fields
  const [intelligenceData, setIntelligenceData] = useState<Array<Record<string, string>>>([]);

  const [trendData, setTrendData] = useState([0, 0, 0, 0, 0, 0, 0]);
  const [activeSourcesCount, setActiveSourcesCount] = useState(5);
  const [confidenceLevel, setConfidenceLevel] = useState(0);

  // Simulate API status updates
  useEffect(() => {
    const interval = setInterval(() => {
      setApiSources(prev => prev.map(api => {
        if (Math.random() > 0.95) {
          const statuses = ['active', 'error', 'inactive'];
          return { ...api, status: statuses[Math.floor(Math.random() * statuses.length)] };
        }
        return api;
      }));
    }, 5000);
    return () => clearInterval(interval);
  }, []);

  // Update active sources count
  useEffect(() => {
    const active = apiSources.filter(api => api.status === 'active').length;
    setActiveSourcesCount(active);
  }, [apiSources]);

  const handleAnalyze = async () => {
    if (!ipAddress.trim()) {
      toast({
        title: "Error",
        description: "Please enter an IP address",
        variant: "destructive",
      });
      return;
    }

    setIsAnalyzing(true);
    setHasAnalyzed(false);
    setThreatScore(0);
    setIntelligenceData([]);
    
    // Simulate API calls
    await new Promise(resolve => setTimeout(resolve, 500));
    
    // Animate threat score increase
    const targetScore = Math.floor(Math.random() * 100);
    let currentScore = 0;
    const scoreInterval = setInterval(() => {
      currentScore += Math.ceil((targetScore - currentScore) / 10);
      setThreatScore(currentScore);
      if (currentScore >= targetScore) {
        clearInterval(scoreInterval);
        setIsAnalyzing(false);
        setHasAnalyzed(true);
      }
    }, 50);

    // Generate random threat categories
    const categories = ["Botnet", "C2 Server", "Phishing", "Spam", "Proxy"];
    const activeCategories = categories.filter(() => Math.random() > 0.5);
    setThreatCategories(categories.map(name => ({
      name,
      active: activeCategories.includes(name)
    })));

    // Generate intelligence data
    const sources = ["AbuseIPDB", "VirusTotal", "Shodan", "AlienVault OTX"];
    const cats = ["Botnet", "Malicious", "C2 Server", "Spam"];
    const evidences = [
      "Multiple reports in last 30 days",
      "Flagged by security engines",
      "Suspicious traffic patterns detected",
      "Linked to malicious campaigns"
    ];
    
    setTimeout(() => {
      // Populate consolidated intelligence with the full set of sources (matching attachment)
      setIntelligenceData([
        {
          source: "VirusTotal",
          category: "Malicious",
          evidence: "Flagged by 45/89 security vendors",
          confidence: "95%",
          date: new Date().toLocaleString(),
        },
        {
          source: "AbuseIPDB",
          category: "C2 Server",
          evidence: "Reported 127 times in last 30 days",
          confidence: "89%",
          date: new Date().toLocaleString(),
        },
        {
          source: "Shodan",
          category: "Open Ports",
          evidence: "Ports 22, 80, 443, 8080 detected",
          confidence: "72%",
          date: new Date().toLocaleString(),
        },
        {
          source: "AlienVault OTX",
          category: "Botnet",
          evidence: "Associated with Mirai botnet activity",
          confidence: "84%",
          date: new Date().toLocaleString(),
        },
        {
          source: "IPQualityScore",
          category: "Fraud",
          evidence: "High fraud score detected",
          confidence: "91%",
          date: new Date().toLocaleString(),
        },
      ]);

      // Update trend data (kept for compatibility; can be removed if unused)
      setTrendData(prev => [...prev.slice(1), targetScore]);

      // Update confidence level (summary confidence)
      setConfidenceLevel(Math.floor(Math.random() * 20 + 75));

      toast({
        title: "Analysis Complete",
        description: `IP ${ipAddress} analyzed successfully`,
      });
    }, 1500);
  };

  const getStatusIcon = (status: string) => {
    switch (status) {
      case "active":
        return <CheckCircle2 className="h-4 w-4 text-green-600" />;
      case "error":
        return <XCircle className="h-4 w-4 text-red-600" />;
      case "inactive":
        return <AlertTriangle className="h-4 w-4 text-amber-600" />;
      default:
        return null;
    }
  };

  // Return label and hex color so we can apply a consistent palette (from your design tokens)
  const getRiskLevel = (score: number) => {
    if (score >= 70) return { label: "Malicious", color: "#DC3545" }; // Red
    if (score >= 40) return { label: "Suspicious", color: "#FD7E14" }; // Orange
    return { label: "Benign", color: "#28A745" }; // Green
  };

  const riskLevel = getRiskLevel(threatScore);

  return (
    <div className="min-h-screen bg-background p-6">
      {/* Header */}
      <div className="mb-6 flex items-center justify-between">
        <div>
          <h1 className="text-4xl font-bold text-foreground flex items-center gap-3">
            <Shield className="h-10 w-10 text-primary" />
            IP Risk Radar
          </h1>
          <p className="text-sm text-muted-foreground mt-1">Advanced IP threat intelligence and risk assessment platform.</p>
        </div>
        <div className="flex items-center gap-2">
          <Button className="gap-2">
            <Download className="h-4 w-4" />
            Download PDF
          </Button>
          <Button
            variant="ghost"
            aria-label="Toggle theme"
            onClick={() => setTheme(prev => (prev === "dark" ? "light" : "dark"))}
            title="Toggle dark / light"
          >
            {theme === "dark" ? <Sun className="h-4 w-4" /> : <Moon className="h-4 w-4" />}
          </Button>
        </div>
      </div>

      {/* Main Grid Layout */}
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        {/* Left Column - Input & Score */}
        <div className="space-y-6">
          {/* IP Input */}
          <Card>
            <CardHeader>
              <CardTitle className="text-lg flex items-center gap-2">
                <Search className="h-5 w-5 text-primary" />
                IP Address Analysis
              </CardTitle>
            </CardHeader>
            <CardContent className="space-y-4">
              <div className="flex gap-2">
                <Input
                  placeholder="Enter IP address (e.g., 192.168.1.1)"
                  value={ipAddress}
                  onChange={(e) => setIpAddress(e.target.value)}
                  onKeyDown={(e) => e.key === 'Enter' && handleAnalyze()}
                  className="flex-1"
                  disabled={isAnalyzing}
                />
                <Button onClick={handleAnalyze} disabled={isAnalyzing}>
                  {isAnalyzing ? (
                    <>
                      <Loader2 className="h-4 w-4 animate-spin mr-2" />
                      Analyzing
                    </>
                  ) : (
                    'Analyze'
                  )}
                </Button>
                {/* demo button removed */}
              </div>
            </CardContent>
          </Card>

          {/* (Threat Score moved to right column) */}

          {/* API Status */}
          <Card>
            <CardHeader>
              <CardTitle className="text-lg flex items-center gap-2">
                <Database className="h-5 w-5 text-primary" />
                API Sources Status
              </CardTitle>
            </CardHeader>
            <CardContent>
              <div className="space-y-2">
                {apiSources.map((api) => (
                  <div
                    key={api.name}
                    className="flex items-center justify-between p-2 rounded-md bg-secondary/50 hover:bg-secondary transition-all duration-200 cursor-pointer"
                  >
                    <span className="text-sm font-medium text-foreground">{api.name}</span>
                    <div className="transition-transform duration-200 hover:scale-110">
                      {getStatusIcon(api.status)}
                    </div>
                  </div>
                ))}
              </div>
              <div className="mt-4 pt-4 border-t space-y-2">
                <div className="flex justify-between text-sm">
                  <span className="text-muted-foreground">Active Sources:</span>
                  <span className="font-medium text-foreground transition-all duration-300">{activeSourcesCount} / 5</span>
                </div>
                <div className="flex justify-between text-sm">
                  <span className="text-muted-foreground">Confidence Level:</span>
                  <span className="font-medium text-foreground transition-all duration-300">{confidenceLevel}%</span>
                </div>
                <div className="flex justify-between text-sm">
                  <span className="text-muted-foreground">Last Updated:</span>
                  <span className="font-medium text-foreground">Just now</span>
                </div>
              </div>
            </CardContent>
          </Card>
        </div>

        {/* Right Column - Charts & Data */}
        <div className="lg:col-span-2 space-y-6">
          {/* Threat Score (moved here from left column) */}
          <Card>
            <CardHeader>
              <CardTitle className="text-lg flex items-center gap-2">
                <Activity className="h-5 w-5 text-primary" />
                Threat Score
              </CardTitle>
            </CardHeader>
            <CardContent className="space-y-4">
              <div className="flex flex-col items-center justify-center py-6">
                <div className="relative w-40 h-40 flex items-center justify-center">
                  <svg className="w-40 h-40 transform -rotate-90">
                    <circle
                      cx="80"
                      cy="80"
                      r="70"
                      stroke="currentColor"
                      strokeWidth="10"
                      fill="none"
                      className="text-muted"
                    />
                    <circle
                      cx="80"
                      cy="80"
                      r="70"
                      stroke={riskLevel.color}
                      strokeWidth="10"
                      fill="none"
                      strokeDasharray={`${2 * Math.PI * 70}`}
                      strokeDashoffset={`${2 * Math.PI * 70 * (1 - threatScore / 100)}`}
                      className={`transition-all duration-500`}
                      strokeLinecap="round"
                    />
                  </svg>
                  <div className="absolute inset-0 flex flex-col items-center justify-center">
                    <span className="text-4xl font-bold text-foreground transition-all duration-300">{threatScore}</span>
                    <span className="text-xs text-muted-foreground">/ 100</span>
                  </div>
                </div>
                {hasAnalyzed && (
                  <Badge style={{ backgroundColor: riskLevel.color, color: "#ffffff" }} className={`mt-4 animate-in fade-in slide-in-from-bottom-2 duration-300`}>
                    {riskLevel.label}
                  </Badge>
                )}
              </div>

              <div className="space-y-2">
                <div className="text-sm font-medium text-foreground">Threat Categories</div>
                <div className="flex flex-wrap gap-2">
                  {threatCategories.map((cat, idx) => (
                    <Badge
                      key={cat.name}
                      variant={cat.active ? "default" : "outline"}
                      className={`${cat.active ? "bg-primary" : ""} transition-all duration-300 animate-in fade-in slide-in-from-left`}
                      style={{ animationDelay: `${idx * 100}ms` }}
                    >
                      {cat.name}
                    </Badge>
                  ))}
                </div>
              </div>
            </CardContent>
          </Card>

          {/* World Map Placeholder */}
          <Card>
            <CardHeader>
              <CardTitle className="text-lg flex items-center gap-2">
                <Globe className="h-5 w-5 text-primary" />
                Global IP Geolocation
              </CardTitle>
            </CardHeader>
            <CardContent>
              <div className="h-64 bg-secondary/30 rounded-lg flex items-center justify-center relative overflow-hidden group">
                <div className="absolute inset-0 bg-gradient-to-br from-primary/5 to-transparent" />
                <div className="text-center z-10 space-y-2">
                  <Globe className="h-16 w-16 text-primary mx-auto opacity-50 group-hover:opacity-70 transition-opacity group-hover:animate-pulse" />
                  <div className="text-sm text-muted-foreground">Map visualization placeholder</div>
                  {hasAnalyzed && (
                    <div className="text-xs text-muted-foreground animate-in fade-in slide-in-from-bottom duration-500">
                      IP: {ipAddress} | Location: Analyzing...
                    </div>
                  )}
                </div>
              </div>
            </CardContent>
          </Card>

          {/* Intelligence Table */}
          <Card>
            <CardHeader>
              <CardTitle className="text-lg flex items-center gap-2">
                <Database className="h-5 w-5 text-primary" />
                Consolidated Intelligence
              </CardTitle>
            </CardHeader>
            <CardContent>
              {intelligenceData.length > 0 ? (
                // Only the Source column is fixed (sticky). The other columns are defined below and
                // rendered dynamically from whatever the backend provides in each record.
                <Table>
                  <TableHeader>
                    <TableRow>
                      <TableHead className="!sticky left-0 bg-background z-20">Source</TableHead>
                      {/* define the other column keys/labels we expect from backend */}
                      {[
                        { key: "category", label: "Category" },
                        { key: "evidence", label: "Evidence" },
                        { key: "confidence", label: "Confidence" },
                        { key: "date", label: "Date" },
                      ].map((col) => (
                        <TableHead key={col.key}>{col.label}</TableHead>
                      ))}
                    </TableRow>
                  </TableHeader>
                  <TableBody>
                    {intelligenceData.map((intel, idx) => (
                      <TableRow
                        key={idx}
                        className="animate-in fade-in slide-in-from-bottom duration-300 hover:bg-secondary/50 transition-colors"
                        style={{ animationDelay: `${idx * 100}ms` }}
                      >
                        {/* Source column - fixed/sticky */}
                        <TableCell className="font-medium sticky left-0 bg-background z-10">{intel["source"] ?? "-"}</TableCell>

                        {/* Render remaining columns dynamically from the record */}
                        {[
                          { key: "category" },
                          { key: "evidence" },
                          { key: "confidence" },
                          { key: "date" },
                        ].map((col) => (
                          <TableCell key={col.key} className={col.key === "evidence" ? "text-sm text-muted-foreground" : ""}>
                            {col.key === "confidence" ? (
                              <div className="flex items-center gap-2">
                                <Progress value={parseInt((intel[col.key] ?? "0").toString())} className="w-16 h-2" />
                                <span className="text-sm font-medium">{intel[col.key] ?? "-"}</span>
                              </div>
                            ) : (
                              intel[col.key] ?? "-"
                            )}
                          </TableCell>
                        ))}
                      </TableRow>
                    ))}
                  </TableBody>
                </Table>
              ) : (
                <div className="h-48 flex items-center justify-center text-muted-foreground">
                  <div className="text-center space-y-2">
                    <Database className="h-12 w-12 mx-auto opacity-30" />
                    <p className="text-sm">No intelligence data yet. Analyze an IP to see results.</p>
                  </div>
                </div>
              )}
            </CardContent>
          </Card>
        </div>
      </div>
    </div>
  );
};

export default Index;
