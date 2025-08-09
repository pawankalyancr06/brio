import { useState, useCallback } from "react";
import { Upload, FileAudio, X } from "lucide-react";
import { Button } from "./ui/button";
import { Card } from "./ui/card";
import { Progress } from "./ui/progress";
import { useToast } from "./ui/use-toast";

interface FileUploadProps {
  onFileSelect: (file: File) => void;
  isProcessing: boolean;
  uploadProgress: number;
}

export default function FileUpload({ onFileSelect, isProcessing, uploadProgress }: FileUploadProps) {
  const [isDragOver, setIsDragOver] = useState(false);
  const [selectedFile, setSelectedFile] = useState<File | null>(null);
  const { toast } = useToast();

  const validateFile = (file: File): boolean => {
    const validTypes = ['audio/mpeg', 'audio/wav', 'audio/m4a', 'audio/mp3', 'audio/flac'];
    const maxSize = 100 * 1024 * 1024; // 100MB

    if (!validTypes.includes(file.type) && !file.name.match(/\.(mp3|wav|m4a|flac)$/i)) {
      toast({
        title: "Invalid file type",
        description: "Please upload MP3, WAV, M4A, or FLAC files only.",
        variant: "destructive"
      });
      return false;
    }

    if (file.size > maxSize) {
      toast({
        title: "File too large",
        description: "Please upload files smaller than 100MB.",
        variant: "destructive"
      });
      return false;
    }

    return true;
  };

  const handleDrop = useCallback((e: React.DragEvent) => {
    e.preventDefault();
    setIsDragOver(false);
    
    const files = Array.from(e.dataTransfer.files);
    const audioFile = files.find(file => validateFile(file));
    
    if (audioFile) {
      setSelectedFile(audioFile);
      onFileSelect(audioFile);
    }
  }, [onFileSelect, toast]);

  const handleFileSelect = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (file && validateFile(file)) {
      setSelectedFile(file);
      onFileSelect(file);
    }
  };

  const clearFile = () => {
    setSelectedFile(null);
  };

  return (
    <Card
      className={`p-8 border-2 border-dashed transition-all duration-300 ${
        isDragOver 
          ? 'border-primary bg-primary/5 shadow-glow' 
          : 'border-muted-foreground/25 hover:border-primary/50'
      }`}
      onDragOver={(e) => {
        e.preventDefault();
        setIsDragOver(true);
      }}
      onDragLeave={() => setIsDragOver(false)}
      onDrop={handleDrop}
    >
      {selectedFile ? (
        <div className="text-center space-y-4">
          <div className="flex items-center justify-center space-x-3">
            <FileAudio className="w-8 h-8 text-primary" />
            <div className="flex-1 text-left">
              <p className="font-medium">{selectedFile.name}</p>
              <p className="text-sm text-muted-foreground">
                {(selectedFile.size / (1024 * 1024)).toFixed(2)} MB
              </p>
            </div>
            {!isProcessing && (
              <Button
                variant="ghost"
                size="sm"
                onClick={clearFile}
                className="text-muted-foreground hover:text-destructive"
              >
                <X className="w-4 h-4" />
              </Button>
            )}
          </div>
          
          {isProcessing && (
            <div className="space-y-2">
              <Progress value={uploadProgress} className="w-full" />
              <p className="text-sm text-muted-foreground">
                {uploadProgress < 100 ? 'Uploading...' : 'Processing...'}
              </p>
            </div>
          )}
        </div>
      ) : (
        <div className="text-center space-y-4">
          <div className="relative inline-block">
            <Upload className="w-16 h-16 text-muted-foreground mx-auto" />
            <div className="absolute inset-0 animate-pulse-ring border-2 border-primary rounded-full opacity-20" />
          </div>
          
          <div className="space-y-2">
            <h3 className="text-lg font-semibold">Upload Audio File</h3>
            <p className="text-muted-foreground">
              Drag and drop your audio file here, or click to browse
            </p>
            <p className="text-xs text-muted-foreground">
              Supports MP3, WAV, M4A, FLAC • Max 100MB
            </p>
          </div>
          
          <div>
            <input
              type="file"
              accept=".mp3,.wav,.m4a,.flac,audio/*"
              onChange={handleFileSelect}
              className="hidden"
              id="file-upload"
            />
            <label htmlFor="file-upload">
              <Button className="cursor-pointer bg-gradient-primary hover:shadow-glow transition-all duration-300">
                Choose File
              </Button>
            </label>
          </div>
        </div>
      )}
    </Card>
  );
}