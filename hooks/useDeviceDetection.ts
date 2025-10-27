// useDeviceDetection.ts
import { useState, useEffect } from "react";
import type { DeviceType } from "@/types";

export const useDeviceDetection = (): DeviceType => {
  const [currentDevice, setCurrentDevice] = useState<DeviceType>("desktop");

  useEffect(() => {
    const checkDevice = () => {
      const width = window.innerWidth;
      setCurrentDevice(width < 768 ? "mobile" : width < 1024 ? "tablet" : "desktop");
    };
    checkDevice();
    window.addEventListener("resize", checkDevice);
    return () => window.removeEventListener("resize", checkDevice);
  }, []);

  return currentDevice;
};
