// Team modelinde kategori ve etiket gibi filtrelenebilir alanlar tanımlayabiliriz
import {
  Users,
  Briefcase,
  GraduationCap,
  Heart,
  Trophy,
  Dumbbell,
} from "lucide-react";

// Takım yaş grubu için örnek veri
export const teamAgeGroups = [
  {
    value: "U10",
    label: "U10",
    icon: Users,
  },
  {
    value: "U12",
    label: "U12",
    icon: Users,
  },
  {
    value: "U14",
    label: "U14",
    icon: Users,
  },
  {
    value: "U16",
    label: "U16",
    icon: Users,
  },
  {
    value: "U18",
    label: "U18",
    icon: Users,
  },
  {
    value: "A TAKIMI",
    label: "A Takımı",
    icon: Trophy,
  },
];

// Takım tipleri için örnek veri
export const teamTypes = [
  {
    value: "FUTBOL",
    label: "Futbol",
    icon: Briefcase,
  },
  {
    value: "BASKETBOL",
    label: "Basketbol",
    icon: GraduationCap,
  },
  {
    value: "VOLEYBOL",
    label: "Voleybol",
    icon: Heart,
  },
  {
    value: "HENTBOL",
    label: "Hentbol",
    icon: Dumbbell,
  },
];
