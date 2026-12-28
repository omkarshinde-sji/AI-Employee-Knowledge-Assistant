export function chunkText(text: string, size = 900, overlap = 120) {
  const normalized = text.replace(/\r\n/g, "\n").trim();
  if (!normalized) return [];

  const paragraphs = normalized.split(/\n{2,}/);
  const chunks: { heading: string | null; content: string }[] = [];
  let heading: string | null = null;
  let buffer = "";

  const flush = () => {
    const content = buffer.trim();
    if (content) chunks.push({ heading, content });
    buffer = "";
  };

  for (const paragraph of paragraphs) {
    const trimmed = paragraph.trim();
    if (!trimmed) continue;
    if (/^#{1,3}\s+/.test(trimmed) || /^[A-Z][A-Za-z0-9 /&-]{3,60}$/.test(trimmed)) {
      heading = trimmed.replace(/^#{1,3}\s+/, "");
    }
    if ((buffer + "\n\n" + trimmed).length > size && buffer) {
      flush();
      buffer = trimmed;
    } else {
      buffer = buffer ? `${buffer}\n\n${trimmed}` : trimmed;
    }
  }
  flush();

  if (chunks.length === 0) {
    chunks.push({ heading: null, content: normalized.slice(0, size) });
  }

  return chunks.map((chunk, index) => ({
    ...chunk,
    content:
      index > 0 && overlap > 0
        ? `${chunks[index - 1].content.slice(-overlap)}\n${chunk.content}`
        : chunk.content,
  }));
}
