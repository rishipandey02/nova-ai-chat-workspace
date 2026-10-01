import pdfParse from "pdf-parse";

export class PDFService {
  async extractPDFText(buffer) {
    const data = await pdfParse(buffer);
    return data.text;
  }
}
