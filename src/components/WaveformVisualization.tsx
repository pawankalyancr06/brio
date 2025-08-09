import { useEffect, useRef, useState } from "react";
import WaveSurfer from "wavesurfer.js";
import { Play, Pause, Square, Volume2 } from "lucide-react";
import { Button } from "./ui/button";
import { Card } from "./ui/card";
import { Slider } from "./ui/slider";
import { Badge } from "./ui/badge";

interface WaveformVisualizationProps {
  audioFile: File | null;
  analysisData?: {
    tempo: number;
    key: string;
    beats: number[];
    chords: Array<{ start: number; end: number; label: string }>;
    aiScore: number;
    aiFlags: Array<{ start: number; end: number; reason: string }>;
  };
}

export default function WaveformVisualization({ audioFile, analysisData }: WaveformVisualizationProps) {
  const waveformRef = useRef<HTMLDivElement>(null);
  const wavesurfer = useRef<WaveSurfer | null>(null);
  const [isPlaying, setIsPlaying] = useState(false);
  const [currentTime, setCurrentTime] = useState(0);
  const [duration, setDuration] = useState(0);
  const [volume, setVolume] = useState([70]);

  useEffect(() => {
    if (!waveformRef.current || !audioFile) return;

    wavesurfer.current = WaveSurfer.create({
      container: waveformRef.current,
      waveColor: 'hsl(var(--waveform))',
      progressColor: 'hsl(var(--waveform-progress))',
      barWidth: 2,
      barGap: 1,
      height: 80,
      normalize: true
    });

    const audioURL = URL.createObjectURL(audioFile);
    wavesurfer.current.load(audioURL);

    wavesurfer.current.on('ready', () => {
      setDuration(wavesurfer.current?.getDuration() || 0);
      addAnalysisMarkers();
    });

    wavesurfer.current.on('play', () => setIsPlaying(true));
    wavesurfer.current.on('pause', () => setIsPlaying(false));
    wavesurfer.current.on('audioprocess', (time) => setCurrentTime(time));

    return () => {
      if (wavesurfer.current) {
        wavesurfer.current.destroy();
        wavesurfer.current = null;
      }
      URL.revokeObjectURL(audioURL);
    };
  }, [audioFile]);

  const addAnalysisMarkers = () => {
    if (!wavesurfer.current || !analysisData) return;

    // Add beat markers
    analysisData.beats.forEach((beat) => {
      const marker = document.createElement('div');
      marker.className = 'absolute top-0 w-px bg-beat-marker opacity-60';
      marker.style.height = '100%';
      marker.style.left = `${(beat / duration) * 100}%`;
      waveformRef.current?.appendChild(marker);
    });

    // Add AI flag markers
    analysisData.aiFlags.forEach((flag) => {
      const marker = document.createElement('div');
      marker.className = 'absolute top-0 bg-ai-flag/30 border-l-2 border-ai-flag';
      marker.style.height = '100%';
      marker.style.left = `${(flag.start / duration) * 100}%`;
      marker.style.width = `${((flag.end - flag.start) / duration) * 100}%`;
      marker.title = flag.reason;
      waveformRef.current?.appendChild(marker);
    });
  };

  const togglePlayback = () => {
    if (wavesurfer.current) {
      wavesurfer.current.playPause();
    }
  };

  const stopPlayback = () => {
    if (wavesurfer.current) {
      wavesurfer.current.stop();
      setIsPlaying(false);
      setCurrentTime(0);
    }
  };

  const handleVolumeChange = (value: number[]) => {
    setVolume(value);
    if (wavesurfer.current) {
      wavesurfer.current.setVolume(value[0] / 100);
    }
  };

  const formatTime = (time: number) => {
    const minutes = Math.floor(time / 60);
    const seconds = Math.floor(time % 60);
    return `${minutes}:${seconds.toString().padStart(2, '0')}`;
  };

  if (!audioFile) {
    return (
      <Card className="p-6">
        <div className="text-center text-muted-foreground">
          Upload an audio file to see waveform visualization
        </div>
      </Card>
    );
  }

  return (
    <Card className="p-6 space-y-4 waveform-container">
      <div className="flex items-center justify-between">
        <h3 className="text-lg font-semibold">Waveform Analysis</h3>
        {analysisData && (
          <div className="flex items-center space-x-2">
            <Badge variant="secondary">{analysisData.tempo} BPM</Badge>
            <Badge variant="secondary">{analysisData.key}</Badge>
            <Badge variant={analysisData.aiScore > 0.7 ? "destructive" : "secondary"}>
              AI Score: {(analysisData.aiScore * 100).toFixed(1)}%
            </Badge>
          </div>
        )}
      </div>

      <div className="relative bg-card border rounded-lg p-4">
        <div ref={waveformRef} className="w-full relative" />
      </div>

      <div className="flex items-center justify-between">
        <div className="flex items-center space-x-2">
          <Button
            size="sm"
            onClick={togglePlayback}
            className="bg-gradient-primary hover:shadow-glow"
          >
            {isPlaying ? <Pause className="w-4 h-4" /> : <Play className="w-4 h-4" />}
          </Button>
          <Button size="sm" variant="outline" onClick={stopPlayback}>
            <Square className="w-4 h-4" />
          </Button>
          <span className="text-sm text-muted-foreground">
            {formatTime(currentTime)} / {formatTime(duration)}
          </span>
        </div>

        <div className="flex items-center space-x-2">
          <Volume2 className="w-4 h-4 text-muted-foreground" />
          <div className="w-24">
            <Slider
              value={volume}
              onValueChange={handleVolumeChange}
              max={100}
              step={1}
              className="cursor-pointer"
            />
          </div>
        </div>
      </div>

      {analysisData?.aiFlags && analysisData.aiFlags.length > 0 && (
        <div className="space-y-2">
          <h4 className="text-sm font-medium text-ai-flag">AI Detection Flags</h4>
          <div className="space-y-1">
            {analysisData.aiFlags.map((flag, index) => (
              <div key={index} className="text-xs text-muted-foreground">
                {formatTime(flag.start)} - {formatTime(flag.end)}: {flag.reason}
              </div>
            ))}
          </div>
        </div>
      )}
    </Card>
  );
}