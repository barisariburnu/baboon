import * as React from "react";
import { cva, type VariantProps } from "class-variance-authority";

import { cn } from "@/lib/utils";
import { TrainingTypeEnum, IntensityEnum } from "@/constant";

const badgeVariants = cva(
  "inline-flex items-center rounded-md border px-2.5 py-0.5 text-xs font-semibold transition-colors focus:outline-none focus:ring-2 focus:ring-ring focus:ring-offset-2",
  {
    variants: {
      variant: {
        default:
          "border-transparent bg-primary text-primary-foreground shadow hover:bg-primary/80",
        secondary:
          "border-transparent bg-secondary text-secondary-foreground hover:bg-secondary/80",
        destructive:
          "border-transparent bg-destructive text-destructive-foreground shadow hover:bg-destructive/80",
        outline: "text-foreground",
        [TrainingTypeEnum.TECHNICAL]: "bg-gray-100 text-gray-600",
        [TrainingTypeEnum.TACTICAL]: "  bg-[#DEEBFF] text-[#0052CC]",
        [TrainingTypeEnum.PHYSICAL]: "bg-yellow-100 text-yellow-600",
        [TrainingTypeEnum.MATCH]: "bg-purple-100 text-purple-500",
        [TrainingTypeEnum.RECOVERY]: "bg-green-100 text-green-600",
        [TrainingTypeEnum.MIXED]: "bg-orange-100 text-orange-600",
        [IntensityEnum.LOW]: "bg-red-100 text-red-600",
        [IntensityEnum.MEDIUM]: "bg-yellow-100 text-yellow-600",
        [IntensityEnum.HIGH]: "bg-gray-100 text-gray-600",
      },
    },
    defaultVariants: {
      variant: "default",
    },
  }
);

export interface BadgeProps
  extends React.HTMLAttributes<HTMLDivElement>,
    VariantProps<typeof badgeVariants> {}

function Badge({ className, variant, ...props }: BadgeProps) {
  return (
    <div className={cn(badgeVariants({ variant }), className)} {...props} />
  );
}

export { Badge, badgeVariants };
