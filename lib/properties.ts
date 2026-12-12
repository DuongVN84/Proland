import propertyRecords from "../data/properties.json";

export type PropertyStatus = "draft" | "available" | "reserved" | "sold";
export type PropertyType = "land" | "house";

export type LandDetails = {
  frontageM?: number | null;
  depthM?: number | null;
  useType?: string;
  useTerm?: string;
};

export type BuildingDetails = {
  kind?: string;
  constructionAreaM2?: number | null;
  floorAreaM2?: number | null;
  floors?: number | null;
  bedrooms?: number | null;
  bathrooms?: number | null;
};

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
  landDetails: LandDetails | null;
  buildingDetails: BuildingDetails | null;
  legalSummary?: string;
  description?: string;
  features?: string[];
  mapUrl?: string | null;
  images: string[];
  updatedAt?: string;
};

function isRecord(value: unknown): value is Record<string, unknown> {
  return typeof value === "object" && value !== null;
}

function isOptionalNumber(value: unknown) {
  return value === undefined || value === null || typeof value === "number";
}

function isLandDetails(value: unknown): value is LandDetails | null {
  if (value === null) {
    return true;
  }

  if (!isRecord(value)) {
    return false;
  }

  return (
    isOptionalNumber(value.frontageM) &&
    isOptionalNumber(value.depthM) &&
    (value.useType === undefined || typeof value.useType === "string") &&
    (value.useTerm === undefined || typeof value.useTerm === "string")
  );
}

function isBuildingDetails(value: unknown): value is BuildingDetails | null {
  if (value === null) {
    return true;
  }

  if (!isRecord(value)) {
    return false;
  }

  return (
    (value.kind === undefined || typeof value.kind === "string") &&
    isOptionalNumber(value.constructionAreaM2) &&
    isOptionalNumber(value.floorAreaM2) &&
    isOptionalNumber(value.floors) &&
    isOptionalNumber(value.bedrooms) &&
    isOptionalNumber(value.bathrooms)
  );
}

function isProperty(value: unknown): value is Property {
  if (!isRecord(value)) {
    return false;
  }

  const location = value.location;

  return (
    typeof value.id === "string" &&
    typeof value.title === "string" &&
    (value.type === "land" || value.type === "house") &&
    (value.status === "draft" ||
      value.status === "available" ||
      value.status === "reserved" ||
      value.status === "sold") &&
    (typeof value.price === "number" || value.price === null) &&
    typeof value.currency === "string" &&
    typeof value.areaM2 === "number" &&
    isRecord(location) &&
    typeof location.displayText === "string" &&
    isLandDetails(value.landDetails) &&
    isBuildingDetails(value.buildingDetails) &&
    (value.legalSummary === undefined ||
      typeof value.legalSummary === "string") &&
    (value.description === undefined || typeof value.description === "string") &&
    (value.features === undefined ||
      (Array.isArray(value.features) &&
        value.features.every((feature) => typeof feature === "string"))) &&
    (value.mapUrl === undefined ||
      value.mapUrl === null ||
      typeof value.mapUrl === "string") &&
    Array.isArray(value.images) &&
    value.images.every((image) => typeof image === "string") &&
    (value.updatedAt === undefined || typeof value.updatedAt === "string")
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

export function getAvailablePropertyById(id: string) {
  return availableProperties.find((property) => property.id === id);
}

export function propertyTypeLabel(type: PropertyType) {
  return type === "land" ? "Đất" : "Nhà";
}

export function formatPrice(property: Property) {
  if (property.price === null) {
    return "Liên hệ";
  }

  return new Intl.NumberFormat("vi-VN", {
    style: "currency",
    currency: property.currency,
    maximumFractionDigits: 0,
  }).format(property.price);
}

export function formatArea(areaM2: number) {
  return `${areaM2.toLocaleString("vi-VN")} m²`;
}
