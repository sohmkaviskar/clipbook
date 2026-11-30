import type { Clip } from './clip';

export type ExportFormat = 'json' | 'markdown' | 'txt' | 'csv';

const FORMAT_META: Record<ExportFormat, { ext: string; mime: string; label: string }> = {
  json: { ext: 'json', mime: 'application/json', label: 'JSON' },
  markdown: { ext: 'md', mime: 'text/markdown', label: 'Markdown' },
  txt: { ext: 'txt', mime: 'text/plain', label: 'Plain text' },
  csv: { ext: 'csv', mime: 'text/csv', label: 'CSV' },
};

export function getExportMeta(format: ExportFormat) {
  return FORMAT_META[format];
}

export function defaultExportFilename(format: ExportFormat, prefix = 'clipbook-export'): string {
  const date = new Date().toISOString().slice(0, 10);
  return `${prefix}-${date}.${FORMAT_META[format].ext}`;
}

function escapeCsv(value: string): string {
  if (/[",\n\r]/.test(value)) {
    return `"${value.replace(/"/g, '""')}"`;
  }
  return value;
}

export function serializeClips(clips: Clip[], format: ExportFormat): string {
  switch (format) {
    case 'json':
      return JSON.stringify(
        {
          version: 1,
          exportedAt: new Date().toISOString(),
          app: 'Clipbook',
          count: clips.length,
          clips,
        },
        null,
        2,
      );

    case 'markdown': {
      const lines = [
        '# Clipbook Export',
        '',
        `Exported ${clips.length} clip${clips.length !== 1 ? 's' : ''} on ${new Date().toLocaleString()}`,
        '',
        '---',
        '',
      ];
      for (const clip of clips) {
        const heading = clip.title || clip.type.charAt(0).toUpperCase() + clip.type.slice(1);
        lines.push(`## ${heading}`);
        lines.push('');
        lines.push(`- **Type:** ${clip.type}`);
        lines.push(`- **Category:** ${clip.category}`);
        lines.push(`- **Pinned:** ${clip.pinned ? 'yes' : 'no'}`);
        lines.push(`- **Favorite:** ${clip.favorite ? 'yes' : 'no'}`);
        lines.push(`- **Copies:** ${clip.copyCount || 0}`);
        lines.push(`- **Created:** ${clip.createdAt}`);
        lines.push('');
        if (clip.imageUrl) {
          lines.push(`![${heading}](${clip.imageUrl})`);
          lines.push('');
        }
        if (clip.content) {
          if (clip.type === 'code') {
            lines.push('```');
            lines.push(clip.content);
            lines.push('```');
          } else {
            lines.push(clip.content);
          }
          lines.push('');
        }
        lines.push('---');
        lines.push('');
      }
      return lines.join('\n');
    }

    case 'txt': {
      const blocks = clips.map((clip, i) => {
        const parts = [
          `[${i + 1}] ${clip.title || '(untitled)'}`,
          `Type: ${clip.type} | Category: ${clip.category} | Created: ${clip.createdAt}`,
          clip.pinned || clip.favorite
            ? `Flags: ${[clip.pinned && 'pinned', clip.favorite && 'favorite'].filter(Boolean).join(', ')}`
            : null,
          clip.content || (clip.imageUrl ? '[image clip]' : ''),
        ].filter(Boolean);
        return parts.join('\n');
      });
      return `Clipbook Export — ${clips.length} clips\n${'='.repeat(40)}\n\n${blocks.join('\n\n' + '-'.repeat(40) + '\n\n')}\n`;
    }

    case 'csv': {
      const header = ['id', 'title', 'content', 'type', 'category', 'pinned', 'favorite', 'copyCount', 'createdAt', 'hasImage'];
      const rows = clips.map((c) =>
        [
          c.id,
          c.title || '',
          c.content || '',
          c.type,
          c.category,
          String(!!c.pinned),
          String(!!c.favorite),
          String(c.copyCount || 0),
          c.createdAt,
          String(!!c.imageUrl),
        ].map(escapeCsv).join(','),
      );
      return [header.join(','), ...rows].join('\n');
    }

    default:
      return JSON.stringify(clips, null, 2);
  }
}

export function serializeSingleClip(clip: Clip, format: ExportFormat): string {
  return serializeClips([clip], format);
}

/** Parse import payloads — supports raw arrays and { clips: [...] } wrappers. */
export function parseImportPayload(raw: string): unknown[] {
  const parsed = JSON.parse(raw);
  if (Array.isArray(parsed)) return parsed;
  if (parsed && typeof parsed === 'object' && Array.isArray((parsed as { clips?: unknown }).clips)) {
    return (parsed as { clips: unknown[] }).clips;
  }
  throw new Error('Invalid format: expected an array of clips or { clips: [...] }');
}
