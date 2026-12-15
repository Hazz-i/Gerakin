const GRK_PACKET_RE = /GRK1\.[A-Za-z0-9_-]+\.[A-Za-z0-9_-]+/;

function cleanInline(value?: string | null): string {
  return (value || '').replace(/[\r\n]+/g, ' ').replace(/\s+/g, ' ').trim();
}

export function extractGrkPacket(raw: string): string | null {
  const match = raw.match(GRK_PACKET_RE);
  return match ? match[0] : null;
}

export function buildMcpIdeasPrompt(projectId: string, topic?: string | null): string {
  const cleanTopic = cleanInline(topic);
  if (cleanTopic) {
    return `Gunakan MCP Gerakin untuk membuat ide mengenai "${cleanTopic}" (proyek ${projectId}).`;
  }
  return `Gunakan MCP Gerakin untuk membuat ide video (proyek ${projectId}).`;
}

export function buildMcpScriptPrompt(projectId: string, titleOrTopic?: string | null): string {
  const cleanTitle = cleanInline(titleOrTopic);
  if (cleanTitle) {
    return `Gunakan MCP Gerakin untuk membuat naskah mengenai "${cleanTitle}" (proyek ${projectId}).`;
  }
  return `Gunakan MCP Gerakin untuk membuat naskah video (proyek ${projectId}).`;
}

export function buildMcpAnimationPrompt(projectId: string, batchIndex: number): string {
  return `Gunakan MCP Gerakin untuk membuat animasi batch ${batchIndex + 1} (proyek ${projectId}).`;
}

export function buildMcpRevisionPrompt(
  projectId: string,
  sceneIndex: number,
  revisionNote?: string | null,
): string {
  const cleanNote = cleanInline(revisionNote);
  if (cleanNote) {
    return `Gunakan MCP Gerakin untuk merevisi animasi scene ${sceneIndex + 1} (proyek ${projectId}): "${cleanNote}".`;
  }
  return `Gunakan MCP Gerakin untuk merevisi animasi scene ${sceneIndex + 1} (proyek ${projectId}).`;
}
