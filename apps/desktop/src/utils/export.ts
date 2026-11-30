import type { Clip, ExportFormat } from '@clipbook/shared';
import {
  defaultExportFilename,
  getExportMeta,
  serializeClips,
} from '@clipbook/shared';

export type { ExportFormat } from '@clipbook/shared';
export {
  getExportMeta,
  defaultExportFilename,
  serializeClips,
  serializeSingleClip,
  parseImportPayload,
} from '@clipbook/shared';

/** Trigger a browser download (fallback when Electron dialog is unavailable). */
export function downloadText(content: string, filename: string, mime: string): void {
  const blob = new Blob([content], { type: mime });
  const url = URL.createObjectURL(blob);
  const a = document.createElement('a');
  a.href = url;
  a.download = filename;
  a.click();
  URL.revokeObjectURL(url);
}

export async function saveExport(
  clips: Clip[],
  format: ExportFormat,
  filenamePrefix = 'clipbook-export',
): Promise<'saved' | 'cancelled' | 'downloaded'> {
  const content = serializeClips(clips, format);
  const meta = getExportMeta(format);
  const filename = defaultExportFilename(format, filenamePrefix);

  if (window.clipbook?.saveFile) {
    const result = await window.clipbook.saveFile({
      defaultPath: filename,
      content,
      filters: [
        { name: meta.label, extensions: [meta.ext] },
        { name: 'All Files', extensions: ['*'] },
      ],
    });
    if (result.canceled) return 'cancelled';
    return 'saved';
  }

  downloadText(content, filename, meta.mime);
  return 'downloaded';
}
