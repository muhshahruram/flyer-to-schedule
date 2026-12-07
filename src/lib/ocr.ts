import type { LoggerMessage, Worker } from "tesseract.js";

export type OcrProgress = { status: string; progress: number };

const workerPath = "https://cdn.jsdelivr.net/npm/tesseract.js@7.0.0/dist/worker.min.js";
const corePath = "https://cdn.jsdelivr.net/npm/tesseract.js-core@7.0.0";
const langPath = "https://tessdata.projectnaptha.com/4.0.0";

/** Runs entirely in the browser. Only public worker/language assets are downloaded. */
export async function recognizeFlyer(image: string, onProgress: (progress: OcrProgress) => void) {
  let worker: Worker | undefined;
  try {
    const { createWorker, OEM, PSM } = await import("tesseract.js");
    worker = await createWorker("eng", OEM.LSTM_ONLY, {
      workerPath,
      corePath,
      langPath,
      gzip: true,
      cacheMethod: "write",
      logger: (message: LoggerMessage) =>
        onProgress({ status: message.status, progress: message.progress }),
    });
    await worker.setParameters({
      tessedit_pageseg_mode: PSM.AUTO,
      preserve_interword_spaces: "1",
      user_defined_dpi: "300",
    });
    const result = await worker.recognize(image);
    return result.data.text;
  } finally {
    if (worker) await worker.terminate().catch(() => undefined);
  }
}