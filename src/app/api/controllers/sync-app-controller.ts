
import { getAppProfile, syncApp } from "../services/syncronize-app-service";

export async function GET() {
  return getAppProfile();
}

export async function POST(request: Request) {
  return syncApp(request);
}
