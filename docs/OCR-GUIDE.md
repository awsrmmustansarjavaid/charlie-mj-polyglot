# OCR guide

OCR providers implement `OcrProvider` from `packages/ocr`. Offline processing is the default. The repository currently contains the provider contract only; no OCR model is bundled.

Before selecting production models, benchmark English, Urdu, Arabic, Persian and Turkish separately. Test RTL reading order, joined Arabic-script glyphs, diacritics, mixed LTR/RTL text and low-resolution screenshots. Online OCR must show the selected provider and request confirmation before any image leaves the device.
