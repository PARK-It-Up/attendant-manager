// features/parking/components/slot-grid/SlotLegend.tsx
import { Card, CardContent } from "@/components/ui/card";

export function SlotLegend() {
  const legends = [
    {
      color: "bg-green-500",
      label: "Free",
      description: "Available for assignment",
    },
    {
      color: "bg-yellow-500",
      label: "Reserved",
      description: "Waiting for arrival",
    },
    {
      color: "bg-red-500",
      label: "Occupied",
      description: "Vehicle parked",
    },
  ];

  return (
    <Card className="mb-4">
      <CardContent className="p-4">
        <h3 className="text-sm font-semibold mb-3">Slot Status Legend</h3>
        <div className="flex flex-wrap gap-4">
          {legends.map((legend) => (
            <div key={legend.label} className="flex items-center gap-2">
              <div className={`w-4 h-4 rounded ${legend.color}`} />
              <div>
                <span className="text-sm font-medium">{legend.label}</span>
                <span className="text-xs text-muted-foreground ml-1">
                  ({legend.description})
                </span>
              </div>
            </div>
          ))}
        </div>
      </CardContent>
    </Card>
  );
}
