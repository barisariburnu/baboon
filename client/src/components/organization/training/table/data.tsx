import {
  Activity,
  Dumbbell,
  StepBack,
  Gamepad2,
  Heart,
  Layers,
} from "lucide-react";

export const trainingTypes = [
  {
    value: "TEKNİK",
    label: "Teknik",
    icon: Gamepad2,
  },
  {
    value: "TAKTIK",
    label: "Taktik",
    icon: Layers,
  },
  {
    value: "FIZİKSEL",
    label: "Fiziksel",
    icon: Dumbbell,
  },
  {
    value: "MAC",
    label: "Maç",
    icon: StepBack,
  },
  {
    value: "TOPARLANMA",
    label: "Toparlanma",
    icon: Heart,
  },
  {
    value: "KARMA",
    label: "Karma",
    icon: Activity,
  },
];

export const intensityLevels = [
  {
    value: "DÜŞÜK",
    label: "Düşük",
  },
  {
    value: "ORTA",
    label: "Orta",
  },
  {
    value: "YÜKSEK",
    label: "Yüksek",
  },
];
