"use client";
import React from "react";
import { Label } from "@/components/ui/label";
import { Switch } from "@/components/ui/switch";

interface SwitchControlsProps {
  realTimeDetection: boolean;
  displayScannerGrid: boolean;

  onToggleScannerGrid: (value: boolean) => void;
  onToggleRealTimeDetection: (value: boolean) => void;
}

const SwitchControls = ({ realTimeDetection, onToggleRealTimeDetection, displayScannerGrid, onToggleScannerGrid }: SwitchControlsProps) => {

  return (
    <div className="flex flex-col gap-3 sm:flex-row sm:flex-wrap sm:gap-x-6">
      <div className="flex items-center gap-2">
        <Switch
          id="real-time-detection"
          checked={realTimeDetection}
          onCheckedChange={onToggleRealTimeDetection}
        />
        <Label htmlFor="real-time-detection" className="text-sm font-normal text-blue-200">
          Real-time detection
        </Label>
      </div>
      <div className="flex items-center gap-2">
        <Switch
          id="scanner-grid"
          checked={displayScannerGrid}
          onCheckedChange={onToggleScannerGrid}
        />
        <Label htmlFor="scanner-grid" className="text-sm font-normal text-blue-200">
          Show scanner grid
        </Label>
      </div>
    </div>
  );
};

export default SwitchControls;
