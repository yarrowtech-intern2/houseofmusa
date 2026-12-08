import { listSettingsAdmin } from "@hausofmusa/data";
import { getServerDb } from "@/lib/supabase/server";
import { MeadowSceneEditor } from "@/components/settings/MeadowSceneEditor";

export default async function MeadowScenePage() {
  const { settings } = await listSettingsAdmin(getServerDb());

  if (!settings.meadowScene) {
    throw new Error("Settings payload is incomplete");
  }

  return <MeadowSceneEditor meadowScene={settings.meadowScene} />;
}
