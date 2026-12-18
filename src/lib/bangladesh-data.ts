
import districtsJson from "@/data/districts.json";
import upazilasJson from "@/data/upazilas.json";

type LocationItem = {
  id: string;
  district_id?: string;
  name: string;
  bn_name: string;
};

type GeoDatabaseExport = {
  type: string;
  data?: LocationItem[];
};

const districtTable = (
  districtsJson as unknown as GeoDatabaseExport[]
).find((item) => item.type === "table");

const upazilaTable = (
  upazilasJson as unknown as GeoDatabaseExport[]
).find((item) => item.type === "table");

export const districts: LocationItem[] = districtTable?.data ?? [];

export const upazilas: LocationItem[] = upazilaTable?.data ?? [];

export const getUpazilasByDistrict = (districtId: string) => {
  return upazilas.filter(
    (upazila) => upazila.district_id === districtId
  );
};
