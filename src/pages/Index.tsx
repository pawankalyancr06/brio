import { useState } from "react";
import { Button } from "@/components/ui/button";
import { Card } from "@/components/ui/card";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { Music, Zap, BarChart3, Download } from "lucide-react";
import FileUpload from "@/components/FileUpload";
import WaveformVisualization from "@/components/WaveformVisualization";
import AnalysisResults from "@/components/AnalysisResults";

const Index = () => {
  const [selectedFile, setSelectedFile] = useState<File | null>(null);
  const [isProcessing, setIsProcessing] = useState(false);
  const [uploadProgress, setUploadProgress] = useState(0);
  const [analysisData, setAnalysisData] = useState<any>(null);
  const [activeTab, setActiveTab] = useState("upload");

  const mockAnalysisData = {
    id: "audio_123",
    filename: "sample.wav",
    duration: 187.5,
    tempo: 128.0,
    key: "Cmaj",
    chords: [
      { start: 0.0, end: 8.0, label: "Cmaj" },
      { start: 8.0, end: 16.0, label: "Fmaj" },
      { start: 16.0, end: 24.0, label: "Gmaj" },
      { start: 24.0, end: 32.0, label: "Amin" },
      { start: 32.0, end: 40.0, label: "Dmaj" },
      { start: 40.0, end: 48.0, label: "Gmaj" },
    ],
    melody: [
      { t: 0.12, f: 440.0, voiced: true },
      { t: 0.24, f: 523.25, voiced: true },
    ],
    structure: [
      { start: 0.0, label: "intro" },
      { start: 16.0, label: "verse" },
      { start: 48.0, label: "chorus" },
      { start: 80.0, label: "verse" },
      { start: 112.0, label: "chorus" },
      { start: 144.0, label: "bridge" },
      { start: 160.0, label: "outro" }
    ],
    stems: {
      vocals: "processed_vocals.wav",
      drums: "processed_drums.wav", 
      bass: "processed_bass.wav",
      other: "processed_other.wav"
    },
    aiScore: 0.23,
    aiFlags: [
      { start: 52.1, end: 59.2, reason: "high-freq-smoothed,low-entropy" },
      { start: 125.3, end: 131.8, reason: "phase-inconsistency" }
    ],
    createdAt: "2025-08-09T12:34:56Z"
  };

  const handleFileSelect = async (file: File) => {
    setSelectedFile(file);
    setIsProcessing(true);
    setUploadProgress(0);

    // Simulate upload progress
    for (let i = 0; i <= 100; i += 10) {
      await new Promise(resolve => setTimeout(resolve, 100));
      setUploadProgress(i);
    }

    // Simulate processing delay
    await new Promise(resolve => setTimeout(resolve, 2000));
    
    setAnalysisData({
      ...mockAnalysisData,
      filename: file.name,
      duration: 187.5, // Would come from actual analysis
    });
    
    setIsProcessing(false);
  };

  return (
    <div className="min-h-screen p-4 md:p-8">
      <div className="max-w-7xl mx-auto space-y-8">
        {/* Header */}
        <div className="text-center space-y-4">
          <div className="flex items-center justify-center space-x-3 mb-4">
            <div className="relative">
              <Music className="w-12 h-12 text-primary" />
              <div className="absolute inset-0 animate-pulse-ring border-2 border-primary rounded-full opacity-20" />
            </div>
            <h1 className="text-5xl font-bold gradient-text">Brio</h1>
          </div>
          <p className="text-xl text-muted-foreground max-w-2xl mx-auto">
            AI-powered music analysis, detection & repair platform. 
            Upload your audio to get instant insights on musical features, AI detection, and stem separation.
          </p>
        </div>

        {/* Features */}
        <div className="grid grid-cols-1 md:grid-cols-3 gap-6 mb-8">
          <Card className="p-6 text-center space-y-3 waveform-container">
            <BarChart3 className="w-8 h-8 text-primary mx-auto" />
            <h3 className="font-semibold">Musical Analysis</h3>
            <p className="text-sm text-muted-foreground">
              Extract tempo, key, chords, structure, and melody from your audio
            </p>
          </Card>
          
          <Card className="p-6 text-center space-y-3 waveform-container">
            <Zap className="w-8 h-8 text-ai-flag mx-auto" />
            <h3 className="font-semibold">AI Detection</h3>
            <p className="text-sm text-muted-foreground">
              Detect synthetic audio with explainable segment-level analysis
            </p>
          </Card>
          
          <Card className="p-6 text-center space-y-3 waveform-container">
            <Download className="w-8 h-8 text-accent mx-auto" />
            <h3 className="font-semibold">Stem Separation</h3>
            <p className="text-sm text-muted-foreground">
              Separate vocals, drums, bass, and other instruments automatically
            </p>
          </Card>
        </div>

        {/* Main Content */}
        <Tabs value={activeTab} onValueChange={setActiveTab} className="space-y-6">
          <TabsList className="grid w-full grid-cols-3">
            <TabsTrigger value="upload">Upload & Process</TabsTrigger>
            <TabsTrigger value="waveform" disabled={!selectedFile}>Waveform</TabsTrigger>
            <TabsTrigger value="results" disabled={!analysisData}>Results</TabsTrigger>
          </TabsList>

          <TabsContent value="upload" className="space-y-6">
            <FileUpload 
              onFileSelect={handleFileSelect}
              isProcessing={isProcessing}
              uploadProgress={uploadProgress}
            />
            
            {selectedFile && (
              <Card className="p-6">
                <div className="flex items-center justify-between">
                  <div>
                    <h3 className="font-semibold">Processing Status</h3>
                    <p className="text-sm text-muted-foreground">
                      {isProcessing ? 'Analyzing your audio...' : 'Analysis complete!'}
                    </p>
                  </div>
                  {!isProcessing && analysisData && (
                    <Button 
                      onClick={() => setActiveTab("results")}
                      className="bg-gradient-primary hover:shadow-glow"
                    >
                      View Results
                    </Button>
                  )}
                </div>
              </Card>
            )}
          </TabsContent>

          <TabsContent value="waveform" className="space-y-6">
            <WaveformVisualization 
              audioFile={selectedFile}
              analysisData={analysisData}
            />
          </TabsContent>

          <TabsContent value="results" className="space-y-6">
            <AnalysisResults 
              data={analysisData}
              isLoading={isProcessing}
            />
          </TabsContent>
        </Tabs>
      </div>
    </div>
  );
};

export default Index;
