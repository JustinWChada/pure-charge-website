import {
  Gauge,
  Headset,
  MapPin,
  ShieldCheck,
  ThermometerSun,
  Wind,
  Wrench,
} from "lucide-react";

const iconMap = {
  wind: Wind,
  wrench: Wrench,
  gauge: Gauge,
  "thermometer-sun": ThermometerSun,
  "shield-check": ShieldCheck,
  "map-pin": MapPin,
  headset: Headset,
};

export const iconNames = Object.keys(iconMap);

export function getIcon(name) {
  return iconMap[name] ?? Wind;
}
