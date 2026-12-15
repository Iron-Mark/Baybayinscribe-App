"use client";

import React, { useRef, useState, useEffect } from "react";
import LocalModelNotice from "@/components/LocalModelNotice";
import { Button } from "@/components/ui/button";
import { Label } from "@/components/ui/label";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import { History, TextQuote, Webcam } from "lucide-react";
import SwitchControls from "./SwitchControls";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { Card, CardContent } from "@/components/ui/card";
import ButtyRead from "@/public/images/ButtyRead.webp";
import InferenceWebcam, {
  InferenceWebcamHandle,
} from "@/components/InferenceWebcam";
import BaybayinLatin from "@/components/baybayin_latin";
import {
  InferenceResult,
  InferenceResultHistory,
} from "@/types/type.inference";
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogHeader,
  DialogTitle,
  DialogFooter,
} from "@/components/ui/dialog";
import Image from "next/image";
import { scanSamples } from "@/lib/scan-samples";
import { CourseNav } from "@/components/course/CourseNav";

interface WebcamConfigProps {
  onSelectCamera: (deviceId: string) => void;
  cameras: MediaDeviceInfo[];
  disable: boolean;
  selectedCameraId?: string;
}

const WebcamConfig = ({
  onSelectCamera,
  cameras,
  disable: disableCamera,
  selectedCameraId,
}: WebcamConfigProps) => {
  return (
    <div className="flex min-w-0 flex-col gap-1.5 sm:max-w-sm">
      <Label htmlFor="camera-select" className="text-blue-200">
        Camera
      </Label>
        <Select
          disabled={disableCamera || cameras.length === 0}
          value={selectedCameraId}
          onValueChange={onSelectCamera}
        >
          <SelectTrigger
            id="camera-select"
            className="h-11 w-full rounded-md border-blue-400 bg-neutral-white text-blue-200"
          >
            <Webcam className="size-4 text-blue-300" />
            <SelectValue placeholder={cameras.length > 0 ? "Select a camera" : "No camera found"} />
          </SelectTrigger>
          <SelectContent className="rounded-md border-blue-400 bg-neutral-white text-blue-200">
            {cameras.map((camera, index) => (
              <SelectItem
                key={camera.deviceId || index}
                value={camera.deviceId}
                className="rounded-md focus:bg-blue-800 focus:text-blue-200"
              >
                {camera.label || `Camera ${index + 1}`}
              </SelectItem>
            ))}
          </SelectContent>
        </Select>
    </div>
  );
};

function readingNote(results: InferenceResult[] | undefined, scanned: boolean) {
  if (!scanned) return "Upload a photo of Baybayin, or turn on the camera. The reading is listed here with its confidence.";
  if (!results?.length) return "No clear Baybayin in that frame. Use a brighter, closer photo so each character is separate.";
  const average = results.reduce((sum, item) => sum + item.confidence, 0) / results.length;
  if (average > 0.8) return "This reading is clear. Compare each character with the lesson before you copy it.";
  if (average > 0.5) return "Most of this reading is usable. Check each character, especially a kudlit, against the lesson.";
  return "This reading is uncertain. Use a clearer photo with the character large in the frame.";
}

const VisionScreen = () => {
  const webcamRef = useRef<InferenceWebcamHandle | null>(null);
  const [cameras, setCameras] = useState<MediaDeviceInfo[]>([]);
  const [selectedCameraId, setSelectedCameraId] = useState<string | undefined>();
  const [isCameraInitializing, setIsCameraInitializing] = useState(true);

  const [detectedBaybayinText, setDetectedBaybayinText] = useState<
    InferenceResult[] | undefined
  >();
  const [hasScanned, setHasScanned] = useState(false);
  const [realTimeDetection, setRealTimeDetection] = useState(false);
  const [displayScannerGrid, setDisplayScannerGrid] = useState(false);
  const [history, setHistory] = useState<InferenceResultHistory[] | undefined>(
    undefined
  );
  const [infoOpen, setInfoOpen] = useState(false);

  useEffect(() => {
    // load history
    loadHistory();

    // Initialize cameras with error handling
    const initializeCameras = async () => {
      try {
        setIsCameraInitializing(true);
        const devices = await navigator.mediaDevices.enumerateDevices();
        const videoDevices = devices.filter((d) => d.kind === "videoinput");
        setCameras(videoDevices);
      } catch (error) {
        console.error("Failed to initialize cameras:", error);
      } finally {
        setIsCameraInitializing(false);
      }
    };

    initializeCameras();
  }, []);

  // on mount, show dialog only if not already agreed
  useEffect(() => {
    const agreed = localStorage.getItem("agreedAccuracyNotice");
    if (!agreed) setInfoOpen(true);
  }, []);

  const loadHistory = () => {
    const history = localStorage.getItem("detectedBaybayinText");
    console.log(history == "undefined");

    if (history && history !== "undefined") {
      const parsedHistory = JSON.parse(history!) as InferenceResultHistory[];
      console.log(parsedHistory);
      setHistory(parsedHistory);
    }
  };

  const clearHistory = () => {
    localStorage.removeItem("detectedBaybayinText");
    setHistory([]);
  };

  const handleSelectCamera = (deviceId: string) => {
    setSelectedCameraId(deviceId);
    webcamRef.current?.setCameraDevice(deviceId);
  };

  const scanSample = async (src: string) => {
    const response = await fetch(src);
    if (!response.ok) return;
    const blob = await response.blob();
    webcamRef.current?.loadImageUrl(URL.createObjectURL(blob));
  };

  return (
    <>
      <Dialog open={infoOpen} onOpenChange={setInfoOpen}>
        <DialogContent className="rounded-md border-blue-400 bg-neutral-white text-blue-200 shadow-none">
          <DialogHeader>
            <DialogTitle className="pr-12 text-blue-200">About this reading</DialogTitle>
            <DialogDescription className="text-blue-300">
              Recognition reads a character from a drawing or a photo. A similar shape or a kudlit can be missed, so compare the result with the lesson.
            </DialogDescription>
          </DialogHeader>
          <DialogFooter>
            <Button
              onClick={() => {
                localStorage.setItem("agreedAccuracyNotice", "true");
                setInfoOpen(false);
              }}
            >
              Continue
            </Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>

      <LocalModelNotice />
      <CourseNav omit="/ai/vision" className="mx-auto w-full max-w-6xl px-4 pt-3" />

      <div className="mx-auto grid w-full max-w-6xl grid-cols-1 gap-4 p-4 lg:grid-cols-[minmax(0,1.45fr)_22rem] lg:p-6">
        <section className="flex min-w-0 flex-col gap-3">
          <InferenceWebcam
            imageOnly={!realTimeDetection}
            onDetect={(text) => {
              // If text is null/undefined or empty, do nothing.
              if (!text || text.length === 0) {
                if (realTimeDetection) setHasScanned(true);
                setDetectedBaybayinText(undefined);
                return;
              }

              // Create a list of current characters.
              const currentDetection = text.map((i) => i.className);

              // Prevent duplicate submissions: compare with the last history entry.
              if (history && history.length > 0) {
                const lastDetection =
                  history[history.length - 1].detectedBaybayinString;
                if (
                  JSON.stringify(lastDetection) ===
                  JSON.stringify(currentDetection)
                ) {
                  return;
                }
              }

              setHasScanned(true);
              setDetectedBaybayinText(text);

              if (!realTimeDetection) {
                const confidenceAvg =
                  text.reduce((acc, curr) => acc + curr.confidence, 0) /
                  text.length;
                const tempHistory = history ?? [];

                tempHistory.push({
                  detectedBaybayinString: currentDetection,
                  timestamp: new Date().toISOString(),
                  avgConfidence: confidenceAvg,
                } as InferenceResultHistory);

                console.log(tempHistory);
                localStorage.setItem(
                  "detectedBaybayinText",
                  JSON.stringify(tempHistory)
                );

                setHistory(tempHistory);
              }
            }}
            ref={webcamRef}
            sizeClass="aspect-[4/3] max-h-[58vh] w-full"
            showScannerGrid={displayScannerGrid}
          />

          {!realTimeDetection ? (
            <div className="flex flex-col gap-2 rounded-md border border-blue-400 bg-neutral-white p-3">
              <p className="text-sm leading-6 text-blue-200">
                Try a photo of ba or bi. The reading links to the lesson that teaches that character.
              </p>
              <div className="flex flex-wrap gap-2">
                {scanSamples.map((sample) => (
                  <button
                    key={sample.src}
                    type="button"
                    onClick={() => void scanSample(sample.src)}
                    className="inline-flex min-h-11 items-center gap-2 rounded-md border border-blue-400 bg-neutral-white px-3 text-sm text-blue-200 focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-blue-200"
                  >
                    <span className="script text-xl">{sample.glyph}</span>
                    <span>{sample.label}</span>
                  </button>
                ))}
              </div>
            </div>
          ) : null}

          <div className="flex flex-col gap-3 rounded-md border border-blue-400 bg-neutral-white p-3">
            <SwitchControls
              displayScannerGrid={displayScannerGrid}
              onToggleScannerGrid={(value) => setDisplayScannerGrid(value)}
              onToggleRealTimeDetection={(value) => setRealTimeDetection(value)}
              realTimeDetection={realTimeDetection}
            />
            {realTimeDetection ? (
              <WebcamConfig
                disable={isCameraInitializing}
                onSelectCamera={handleSelectCamera}
                cameras={cameras.filter((camera) => camera.deviceId)}
                selectedCameraId={selectedCameraId}
              />
            ) : null}
          </div>
        </section>

        <section className="flex min-w-0 flex-col gap-3">
          <Tabs defaultValue="translit" className="flex min-h-0 w-full flex-1 flex-col">
            <TabsList className="grid h-11 w-full grid-cols-2 rounded-md bg-blue-800 p-1 text-blue-200">
              <TabsTrigger
                value="translit"
                className="rounded-md text-blue-200 data-[state=active]:bg-neutral-white data-[state=active]:text-blue-200 data-[state=active]:shadow-none"
              >
                <TextQuote /> Reading
              </TabsTrigger>
              <TabsTrigger
                value="history"
                className="rounded-md text-blue-200 data-[state=active]:bg-neutral-white data-[state=active]:text-blue-200 data-[state=active]:shadow-none"
              >
                <History /> History
              </TabsTrigger>
            </TabsList>

            <TabsContent value="translit" className="mt-3">
              <Card className="min-h-40 rounded-md border-blue-400 bg-neutral-white py-4 text-blue-200 shadow-none">
                <CardContent>
                  {detectedBaybayinText == undefined ? (
                    <p className="text-sm leading-6">The reading of a photo or camera frame is shown here.</p>
                  ) : (
                    <BaybayinLatin characters={detectedBaybayinText.map((item) => item.className)} />
                  )}
                </CardContent>
              </Card>
            </TabsContent>

            <TabsContent value="history" className="mt-3">
              <Card className="max-h-96 min-h-40 overflow-y-auto rounded-md border-blue-400 bg-neutral-white py-4 text-blue-200 shadow-none">
                <CardContent>
                  <div className="mb-3 flex justify-end">
                    <Button variant="outline" onClick={clearHistory}>Clear history</Button>
                  </div>
                  {history && history.length > 0 ? (
                    <div className="flex flex-col">
                      {history.map((item, index) => (
                        <div
                          key={`${item.timestamp}-${index}`}
                          className="flex flex-col gap-1 border-b border-blue-400 py-3 last:border-b-0"
                        >
                          <div className="flex items-start gap-3">
                            <span className="text-sm">{index + 1}.</span>
                            <div className="min-w-0 flex-1">
                              <BaybayinLatin characters={item.detectedBaybayinString} />
                            </div>
                          </div>
                          <p className="text-sm leading-6">
                            {Math.round(item.avgConfidence * 100)}% confidence · {new Date(item.timestamp).toDateString()}
                          </p>
                        </div>
                      ))}
                    </div>
                  ) : (
                    <p className="text-sm leading-6">Camera readings and photos are listed here with the confidence of each reading.</p>
                  )}
                </CardContent>
              </Card>
            </TabsContent>
          </Tabs>

          <div className="flex items-center gap-3 rounded-md border border-blue-400 bg-neutral-white p-3">
            <Image
              src={ButtyRead}
              alt=""
              width={56}
              height={56}
              className="size-14 shrink-0 object-contain"
            />
            <p className="text-sm leading-6 text-blue-200">{readingNote(detectedBaybayinText, hasScanned)}</p>
          </div>
        </section>
      </div>
    </>
  );
};

export default VisionScreen;
