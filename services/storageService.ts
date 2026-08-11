/**
 * Storage and file download services.
 */

export const downloadFile = (url: string, fileName: string): void => {
  try {
    const downloadUrl = `/api/download?url=${encodeURIComponent(url)}&name=${encodeURIComponent(fileName)}`;
    const anchor = document.createElement("a");
    anchor.href = downloadUrl;
    anchor.download = fileName;
    document.body.appendChild(anchor);
    anchor.click();
    document.body.removeChild(anchor);
  } catch (e) {
    console.error("Error downloading file: ", e);
    window.open(url, "_blank");
  }
};

export const downloadBytes = async (
  bytes: Uint8Array | number[] | ArrayBuffer,
  fileName: string,
  mimeType: string = "application/octet-stream"
): Promise<void> => {
  try {
    const blob = new Blob([bytes as any], { type: mimeType });
    const url = URL.createObjectURL(blob);
    const anchor = document.createElement("a");
    anchor.href = url;
    anchor.target = "_blank";
    anchor.download = fileName;
    document.body.appendChild(anchor);
    anchor.click();
    document.body.removeChild(anchor);
    URL.revokeObjectURL(url);
  } catch (e) {
    console.error("Error downloading bytes: ", e);
  }
};
