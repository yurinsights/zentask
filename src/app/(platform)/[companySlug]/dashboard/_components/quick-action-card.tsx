import Link from "next/link";
import { Card, CardContent } from "@/components/ui/card";
import { LucideIcon } from "lucide-react";

interface QuickActionCardProps {
  title: string;
  icon: LucideIcon;
  href: string;
}

export function QuickActionCard({
  title,
  icon: Icon,
  href,
}: QuickActionCardProps) {
  return (
    <Link href={href}>
      <Card className="hover:bg-muted/40 transition cursor-pointer">
        <CardContent className="flex flex-col md:flex-row items-center gap-3">
          <Icon className="w-5 h-5 text-primary" />
          <span className="text-sm font-medium">{title}</span>
        </CardContent>
      </Card>
    </Link>
  );
}