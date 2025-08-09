import { Card } from "./ui/card";
import { Badge } from "./ui/badge";
import { Button } from "./ui/button";
import { Progress } from "./ui/progress";
import { Download, Music, Zap, AlertTriangle, TrendingUp } from "lucide-react";
import { saveAs } from "file-saver";

interface AnalysisData {
  id: string;
  filename: string;
  duration: number;
  tempo: number;
  key: string;
  chords: Array<{ start: number; end: number; label: string }>;
  melody: Array<{ t: number; f: number; voiced: boolean }>;
  structure: Array<{ start: number; label: string }>;
  stems: { vocals: string; drums: string; bass: string; other: string };
  aiScore: number;
  aiFlags: Array<{ start: number; end: number; reason: string }>;
  createdAt: string;
}

interface AnalysisResultsProps {
  data: AnalysisData | null;
  isLoading: boolean;
}

export default function AnalysisResults({ data, isLoading }: AnalysisResultsProps) {
  const exportResults = () => {
    if (!data) return;
    
    const jsonData = JSON.stringify(data, null, 2);
    const blob = new Blob([jsonData], { type: 'application/json' });
    saveAs(blob, `${data.filename.split('.')[0]}_analysis.json`);
  };

  if (isLoading) {
    return (
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
        {[...Array(6)].map((_, i) => (
          <Card key={i} className="p-6 animate-pulse">
            <div className="h-4 bg-muted rounded w-3/4 mb-3"></div>
            <div className="h-8 bg-muted rounded mb-2"></div>
            <div className="h-3 bg-muted rounded w-1/2"></div>
          </Card>
        ))}
      </div>
    );
  }

  if (!data) {
    return (
      <Card className="p-8 text-center text-muted-foreground">
        <Music className="w-12 h-12 mx-auto mb-4 opacity-50" />
        <p>No analysis data available. Upload and process an audio file to see results.</p>
      </Card>
    );
  }

  const formatDuration = (seconds: number) => {
    const mins = Math.floor(seconds / 60);
    const secs = Math.floor(seconds % 60);
    return `${mins}:${secs.toString().padStart(2, '0')}`;
  };

  const getAIScoreColor = (score: number) => {
    if (score > 0.8) return 'destructive';
    if (score > 0.5) return 'secondary';
    return 'default';
  };

  return (
    <div className="space-y-6">
      <div className="flex items-center justify-between">
        <h2 className="text-2xl font-bold gradient-text">Analysis Results</h2>
        <Button onClick={exportResults} variant="outline" className="space-x-2">
          <Download className="w-4 h-4" />
          <span>Export JSON</span>
        </Button>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
        {/* Basic Info */}
        <Card className="p-6 space-y-4">
          <div className="flex items-center space-x-2">
            <Music className="w-5 h-5 text-primary" />
            <h3 className="font-semibold">Track Info</h3>
          </div>
          <div className="space-y-2">
            <div className="flex justify-between">
              <span className="text-muted-foreground">Duration</span>
              <span className="font-medium">{formatDuration(data.duration)}</span>
            </div>
            <div className="flex justify-between">
              <span className="text-muted-foreground">Tempo</span>
              <Badge>{data.tempo} BPM</Badge>
            </div>
            <div className="flex justify-between">
              <span className="text-muted-foreground">Key</span>
              <Badge variant="secondary">{data.key}</Badge>
            </div>
          </div>
        </Card>

        {/* AI Detection */}
        <Card className="p-6 space-y-4">
          <div className="flex items-center space-x-2">
            <Zap className="w-5 h-5 text-ai-flag" />
            <h3 className="font-semibold">AI Detection</h3>
          </div>
          <div className="space-y-3">
            <div className="flex items-center justify-between">
              <span className="text-muted-foreground">AI Score</span>
              <Badge variant={getAIScoreColor(data.aiScore)}>
                {(data.aiScore * 100).toFixed(1)}%
              </Badge>
            </div>
            <Progress value={data.aiScore * 100} className="h-2" />
            <div className="text-xs text-muted-foreground">
              {data.aiFlags.length} suspicious regions detected
            </div>
          </div>
        </Card>

        {/* Structure Analysis */}
        <Card className="p-6 space-y-4">
          <div className="flex items-center space-x-2">
            <TrendingUp className="w-5 h-5 text-accent" />
            <h3 className="font-semibold">Structure</h3>
          </div>
          <div className="space-y-2">
            {data.structure.slice(0, 4).map((section, index) => (
              <div key={index} className="flex justify-between text-sm">
                <span className="text-muted-foreground capitalize">{section.label}</span>
                <span className="font-medium">{formatDuration(section.start)}</span>
              </div>
            ))}
            {data.structure.length > 4 && (
              <div className="text-xs text-muted-foreground">
                +{data.structure.length - 4} more sections
              </div>
            )}
          </div>
        </Card>

        {/* Chord Progression */}
        <Card className="p-6 space-y-4 md:col-span-2">
          <div className="flex items-center space-x-2">
            <Music className="w-5 h-5 text-chord-marker" />
            <h3 className="font-semibold">Chord Progression</h3>
          </div>
          <div className="flex flex-wrap gap-2">
            {data.chords.slice(0, 12).map((chord, index) => (
              <Badge key={index} variant="outline" className="text-xs">
                {chord.label}
              </Badge>
            ))}
            {data.chords.length > 12 && (
              <Badge variant="secondary" className="text-xs">
                +{data.chords.length - 12} more
              </Badge>
            )}
          </div>
        </Card>

        {/* AI Flags */}
        {data.aiFlags.length > 0 && (
          <Card className="p-6 space-y-4">
            <div className="flex items-center space-x-2">
              <AlertTriangle className="w-5 h-5 text-ai-flag" />
              <h3 className="font-semibold">Suspicious Regions</h3>
            </div>
            <div className="space-y-2 max-h-32 overflow-y-auto">
              {data.aiFlags.map((flag, index) => (
                <div key={index} className="text-xs space-y-1">
                  <div className="flex justify-between">
                    <span className="text-muted-foreground">
                      {formatDuration(flag.start)} - {formatDuration(flag.end)}
                    </span>
                  </div>
                  <div className="text-ai-flag">{flag.reason}</div>
                </div>
              ))}
            </div>
          </Card>
        )}
      </div>

      {/* Stems Section */}
      <Card className="p-6 space-y-4">
        <h3 className="font-semibold">Separated Stems</h3>
        <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
          {Object.entries(data.stems).map(([stem, url]) => (
            <Button
              key={stem}
              variant="outline"
              className="justify-start space-x-2 h-12"
              disabled={!url}
            >
              <Download className="w-4 h-4" />
              <span className="capitalize">{stem}</span>
            </Button>
          ))}
        </div>
      </Card>
    </div>
  );
}