export type MeterType = "GAS" | "ELECTRICITY" | "WATER";

export type User = {
  id: string;
  email: string;
  fullName?: string | null;
  phone?: string | null;
};

export type Meter = {
  id: string;
  type: MeterType;
  address: string;
  serialNumber: string;
  title?: string | null;
  createdAt: string;
};

export type Reading = {
  id: string;
  meterId: string;
  photoPath: string;
  rawOcrText?: string | null;
  recognizedValue?: string | null;
  finalValue?: string | null;
  correctedManually: boolean;
  takenAt: string;
  createdAt: string;
};

export type RootStackParamList = {
  Login: undefined;
  Register: undefined;
  Meters: undefined;
  AddMeter: undefined;
  MeterReadings: { meter: Meter };
  UploadReading: { meterId: string };
  Profile: undefined;
};
