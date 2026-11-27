# Export Manager

Implemented in this foundation: TXT, Markdown and DOCX document rendering from a normalized `ExportDocument` model. PDF, CSV, JSON, HTML and SRT/VTT exporters are planned extension points and are not yet implemented.

DOCX RTL shaping and embedded Unicode font behavior must be verified with actual Urdu/Arabic/Persian documents before release. PDF export is planned through a styled HTML template rendered with Electron `printToPDF`, after the export UI and save-dialog IPC are implemented.
