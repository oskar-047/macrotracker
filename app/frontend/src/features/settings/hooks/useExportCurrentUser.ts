import useSWRMutation from "swr/mutation";

import { makeMutation } from "@/shared/lib/swr/makeMutation";

import { exportCurrentUser } from "../api/settings.api";
import { settingsKeys } from "../api/settings.keys";

export function useExportCurrentUser() {
  const mutation = useSWRMutation(settingsKeys.dataExport, makeMutation(exportCurrentUser));

  async function download() {
    const blob = await mutation.trigger(undefined, { revalidate: false });
    const url = URL.createObjectURL(blob);
    const link = document.createElement("a");
    link.href = url;
    link.download = "kcal-tracker-data.json";
    document.body.append(link);
    try {
      link.click();
    } finally {
      link.remove();
      URL.revokeObjectURL(url);
    }
  }

  return {
    exportCurrentUser: download,
    error: mutation.error,
    isExporting: mutation.isMutating,
  };
}
