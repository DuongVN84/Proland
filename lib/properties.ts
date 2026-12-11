import propertyRecords from "../data/properties.json";

export type PropertyStatus = "draft" | "available" | "reserved" | "sold";
export type PropertyType = "land" | "house";

export type Property = {
  id: string;
  title: string;
  type: PropertyType;
  status: PropertyStatus;
  price: number | null;
  currency: string;
  areaM2: number;
  location: {
    displayText: string;
  };
  images: string[];
};

function isProperty(value: unknown): value is Property {
  if (typeof value !== "object" || value === null) {
    return false;
  }

  const record = value as Record<string, unknown>;
  const location = record.location;

  return (
    typeof record.id === "string" &&
    typeof record.title === "string" &&
    (record.type === "land" || record.type === "house") &&
    (record.status === "draft" ||
      record.status === "available" ||
      record.status === "reserved" ||
      record.status === "sold") &&
    (typeof record.price === "number" || record.price === null) &&
    typeof record.currency === "string" &&
    typeof record.areaM2 === "number" &&
    typeof location === "object" &&
    location !== null &&
    typeof (location as Record<string, unknown>).displayText === "string" &&
    Array.isArray(record.images) &&
    record.images.every((image) => typeof image === "string")
  );
}

if (!Array.isArray(propertyRecords)) {
  throw new Error("data/properties.json phải chứa một danh sách bất động sản.");
}

export const properties = propertyRecords.map((record, index) => {
  if (!isProperty(record)) {
    throw new Error(
      `Bản ghi bất động sản số ${index + 1} trong data/properties.json không hợp lệ.`,
    );
  }

  return record;
});

export const availableProperties = properties.filter(
  (property) => property.status === "available",
);
