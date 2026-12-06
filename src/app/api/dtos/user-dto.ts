export interface ProfileDTO {
  name: string;
  age: number;
  weight: number;
  height: number;
  gender: "male" | "female";
  activity: number;
  goal: number;
  watter: number;
}

export interface UserDTO {
  id: string;
  createdAt: Date;
  updatedAt: Date;
  email: string;
  emailVerified: boolean;
  name: string;
  image?: string | null | undefined;
  dateOfBirth: Date;
}
