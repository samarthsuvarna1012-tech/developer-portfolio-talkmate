const MAX_TEXT_ATTACHMENT_CHARACTERS = 60_000;

export function createAttachmentPart(fileData) {
  if (fileData.mimeType === "text/plain" || fileData.mimeType === "text/markdown") {
    const text = Buffer.from(fileData.data, "base64").toString("utf8");
    const fileName = typeof fileData.name === "string"
      ? fileData.name.replace(/[\r\n]/g, " ").slice(0, 160)
      : "attached text file";
    const truncated = text.length > MAX_TEXT_ATTACHMENT_CHARACTERS;
    return {
      text: `Attached text file (${fileName}):\n\n${text.slice(0, MAX_TEXT_ATTACHMENT_CHARACTERS)}${truncated ? "\n\n[Attachment truncated to 60,000 characters.]" : ""}`,
    };
  }

  return { inlineData: { mimeType: fileData.mimeType, data: fileData.data } };
}
